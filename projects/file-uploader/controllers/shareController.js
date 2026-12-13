const { body, validationResult } = require('express-validator');
const prisma = require('../db/prisma');
const { findOwnFolder, renderFolder } = require('./folderController');
const { sendFile } = require('./fileController');

const DURATIONS = { 1: '1 day', 7: '7 days', 30: '30 days' };

const validateDuration = [
  body('days').isIn(Object.keys(DURATIONS)).withMessage('Choose how long the link should work.'),
];

// POST /folders/:id/share  (days: 1, 7 or 30)
async function createPost(req, res, next) {
  const folder = await findOwnFolder(req.user.id, req.params.id);
  if (!folder) return next();
  const errors = validationResult(req);
  if (!errors.isEmpty()) return renderFolder(req, res, folder, { status: 400, errors: errors.array() });

  const expiresAt = new Date(Date.now() + Number(req.body.days) * 24 * 60 * 60 * 1000);
  await prisma.shareLink.create({ data: { folderId: folder.id, expiresAt } });
  res.redirect(`/folders/${folder.id}`);
}

// POST /share-links/:id/delete  ("Stop sharing")
async function deletePost(req, res, next) {
  const link = await prisma.shareLink.findFirst({
    where: { id: req.params.id, folder: { ownerId: req.user.id } },
  });
  if (!link) return next();
  await prisma.shareLink.delete({ where: { id: link.id } });
  res.redirect(`/folders/${link.folderId}`);
}

// Finds the link for /share/:token. Sends the "expired" page and returns null if it has run out.
async function findLiveLink(req, res, next) {
  // Not a valid uuid: treat it like any other page that doesn't exist
  if (!/^[0-9a-f-]{36}$/i.test(req.params.token)) {
    next();
    return null;
  }
  const link = await prisma.shareLink.findUnique({ where: { id: req.params.token }, include: { folder: true } });
  if (!link) {
    next();
    return null;
  }
  if (link.expiresAt <= new Date()) {
    res.status(410).render('error', {
      title: 'Link expired',
      message: 'This share link has expired. Ask the owner for a new one.',
    });
    return null;
  }
  return link;
}

// True if folderId is the shared folder or somewhere inside it
async function isInsideShared(folderId, sharedFolderId) {
  let id = folderId;
  while (id) {
    if (id === sharedFolderId) return true;
    const folder = await prisma.folder.findUnique({ where: { id }, select: { parentId: true } });
    id = folder?.parentId ?? null;
  }
  return false;
}

// The folders from the shared folder down to this one, for the breadcrumbs
async function sharedTrail(folder, sharedFolderId) {
  const trail = [folder];
  let current = folder;
  while (current.id !== sharedFolderId) {
    current = await prisma.folder.findUnique({ where: { id: current.parentId } });
    trail.unshift(current);
  }
  return trail;
}

async function renderShared(res, link, folder) {
  const [folders, files, trail] = await Promise.all([
    prisma.folder.findMany({ where: { parentId: folder.id }, orderBy: { name: 'asc' } }),
    prisma.file.findMany({ where: { folderId: folder.id }, orderBy: { name: 'asc' } }),
    sharedTrail(folder, link.folderId),
  ]);
  res.render('shared', { title: folder.name, link, folder, folders, files, trail });
}

// GET /share/:token
async function sharedRootGet(req, res, next) {
  const link = await findLiveLink(req, res, next);
  if (!link) return;
  return renderShared(res, link, link.folder);
}

// GET /share/:token/folders/:id  (a folder inside the shared one)
async function sharedFolderGet(req, res, next) {
  const link = await findLiveLink(req, res, next);
  if (!link) return;
  const folderId = Number(req.params.id);
  if (!Number.isInteger(folderId) || !(await isInsideShared(folderId, link.folderId))) return next();
  const folder = await prisma.folder.findUnique({ where: { id: folderId } });
  return renderShared(res, link, folder);
}

// GET /share/:token/files/:id/download
async function sharedDownloadGet(req, res, next) {
  const link = await findLiveLink(req, res, next);
  if (!link) return;
  const fileId = Number(req.params.id);
  if (!Number.isInteger(fileId)) return next();
  const file = await prisma.file.findUnique({ where: { id: fileId }, omit: { data: false } });
  if (!file || !file.folderId || !(await isInsideShared(file.folderId, link.folderId))) return next();
  sendFile(res, file);
}

module.exports = {
  DURATIONS,
  createPost: [validateDuration, createPost],
  deletePost,
  sharedRootGet,
  sharedFolderGet,
  sharedDownloadGet,
};
