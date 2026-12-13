const { body, validationResult } = require('express-validator');
const prisma = require('../db/prisma');

const validateName = [
  body('name').trim().notEmpty().withMessage('Give the folder a name.')
    .isLength({ max: 100 }).withMessage('Folder names can be up to 100 characters.'),
];

// The folder with this id, if it belongs to the user. Otherwise null.
async function findOwnFolder(userId, id) {
  const folderId = Number(id);
  if (!Number.isInteger(folderId)) return null;
  return prisma.folder.findFirst({ where: { id: folderId, ownerId: userId } });
}

// The folders above this one, top first: [Projects, 2026] for Projects / 2026 / Photos
async function getBreadcrumbs(folder) {
  const trail = [];
  let parentId = folder.parentId;
  while (parentId) {
    const parent = await prisma.folder.findUnique({ where: { id: parentId } });
    trail.unshift(parent);
    parentId = parent.parentId;
  }
  return trail;
}

// Shows a folder (or "My files" when folder is null) with its folders and files
async function renderFolder(req, res, folder, { status = 200, errors = [] } = {}) {
  const userId = req.user.id;
  const folderId = folder ? folder.id : null;
  const [folders, files, breadcrumbs, shareLinks] = await Promise.all([
    prisma.folder.findMany({ where: { ownerId: userId, parentId: folderId }, orderBy: { name: 'asc' } }),
    prisma.file.findMany({ where: { ownerId: userId, folderId }, orderBy: { name: 'asc' } }),
    folder ? getBreadcrumbs(folder) : [],
    // Links that still work (only folders can be shared, not "My files")
    folder
      ? prisma.shareLink.findMany({
          where: { folderId, expiresAt: { gt: new Date() } },
          orderBy: { createdAt: 'desc' },
        })
      : [],
  ]);
  res.status(status).render('folder', {
    title: folder ? folder.name : 'My files',
    // The top-level folder this one is in, to highlight it in the sidebar (null = "My files")
    activeRootId: folder ? (breadcrumbs[0]?.id ?? folder.id) : null,
    folder,
    folders,
    files,
    breadcrumbs,
    shareLinks,
    shareBaseUrl: `${req.protocol}://${req.get('host')}/share/`,
    errors,
  });
}

// GET /
function rootGet(req, res) {
  return renderFolder(req, res, null);
}

// GET /folders/:id
async function folderGet(req, res, next) {
  const folder = await findOwnFolder(req.user.id, req.params.id);
  if (!folder) return next(); // 404
  return renderFolder(req, res, folder);
}

// POST /folders  (name, parentId: empty for "My files")
async function createPost(req, res, next) {
  const parent = req.body.parentId ? await findOwnFolder(req.user.id, req.body.parentId) : null;
  if (req.body.parentId && !parent) return next();
  const errors = validationResult(req);
  if (!errors.isEmpty()) return renderFolder(req, res, parent, { status: 400, errors: errors.array() });

  await prisma.folder.create({
    data: { name: req.body.name, ownerId: req.user.id, parentId: parent ? parent.id : null },
  });
  res.redirect(parent ? `/folders/${parent.id}` : '/');
}

// POST /folders/:id/rename
async function renamePost(req, res, next) {
  const folder = await findOwnFolder(req.user.id, req.params.id);
  if (!folder) return next();
  const errors = validationResult(req);
  if (!errors.isEmpty()) return renderFolder(req, res, folder, { status: 400, errors: errors.array() });

  await prisma.folder.update({ where: { id: folder.id }, data: { name: req.body.name } });
  res.redirect(`/folders/${folder.id}`);
}

// POST /folders/:id/delete  (also deletes every folder and file inside it)
async function deletePost(req, res, next) {
  const folder = await findOwnFolder(req.user.id, req.params.id);
  if (!folder) return next();
  await prisma.folder.delete({ where: { id: folder.id } });
  res.redirect(folder.parentId ? `/folders/${folder.parentId}` : '/');
}

module.exports = {
  findOwnFolder,
  getBreadcrumbs,
  renderFolder,
  rootGet,
  folderGet,
  createPost: [validateName, createPost],
  renamePost: [validateName, renamePost],
  deletePost,
};
