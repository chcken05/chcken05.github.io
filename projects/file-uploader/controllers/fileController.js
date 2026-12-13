const multer = require('multer');
const prisma = require('../db/prisma');
const { findOwnFolder, getBreadcrumbs, renderFolder } = require('./folderController');

const MAX_SIZE = 5 * 1024 * 1024; // 5 MB

// Keep the upload in memory (it goes straight into the database).
// defParamCharset: read file names as UTF-8, so names like "café.pdf" stay correct.
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_SIZE, files: 1 },
  defParamCharset: 'utf8',
});

// The file with this id, if it belongs to the user. Otherwise null.
async function findOwnFile(userId, id, options = {}) {
  const fileId = Number(id);
  if (!Number.isInteger(fileId)) return null;
  return prisma.file.findFirst({ where: { id: fileId, ownerId: userId }, ...options });
}

// POST /files  (multipart form: file, folderId: empty for "My files")
async function uploadPost(req, res, next) {
  // Run multer here instead of as middleware, so a file that's too big gets a friendly message
  upload.single('file')(req, res, async (uploadErr) => {
    try {
      const folder = req.body?.folderId ? await findOwnFolder(req.user.id, req.body.folderId) : null;
      if (req.body?.folderId && !folder) return next();

      let message = null;
      if (uploadErr?.code === 'LIMIT_FILE_SIZE') message = 'That file is bigger than 5 MB.';
      else if (uploadErr) return next(uploadErr);
      else if (!req.file) message = 'Choose a file to upload.';
      else if (req.file.size === 0) message = 'That file is empty.';
      if (message) return renderFolder(req, res, folder, { status: 400, errors: [{ msg: message }] });

      await prisma.file.create({
        data: {
          name: req.file.originalname.trim().slice(0, 255) || 'Untitled',
          size: req.file.size,
          mimeType: req.file.mimetype || 'application/octet-stream',
          data: req.file.buffer,
          ownerId: req.user.id,
          folderId: folder ? folder.id : null,
        },
      });
      res.redirect(folder ? `/folders/${folder.id}` : '/');
    } catch (err) {
      next(err);
    }
  });
}

// GET /files/:id  (name, size, type, upload time)
async function fileGet(req, res, next) {
  const file = await findOwnFile(req.user.id, req.params.id, { include: { folder: true } });
  if (!file) return next();
  const trail = file.folder ? await getBreadcrumbs(file.folder) : [];
  res.render('file', {
    title: file.name,
    file,
    activeRootId: file.folder ? (trail[0]?.id ?? file.folder.id) : null,
  });
}

// Sends a file's contents as a download. Also used for shared folders.
function sendFile(res, file) {
  res.attachment(file.name); // Content-Disposition: attachment, so the browser saves it instead of opening it
  res.set('Content-Type', file.mimeType);
  res.set('X-Content-Type-Options', 'nosniff');
  res.set('Content-Length', String(file.size));
  res.end(Buffer.from(file.data));
}

// GET /files/:id/download
async function downloadGet(req, res, next) {
  const file = await findOwnFile(req.user.id, req.params.id, { omit: { data: false } });
  if (!file) return next();
  sendFile(res, file);
}

// POST /files/:id/delete
async function deletePost(req, res, next) {
  const file = await findOwnFile(req.user.id, req.params.id);
  if (!file) return next();
  await prisma.file.delete({ where: { id: file.id } });
  res.redirect(file.folderId ? `/folders/${file.folderId}` : '/');
}

module.exports = { uploadPost, fileGet, downloadGet, deletePost, sendFile, MAX_SIZE };
