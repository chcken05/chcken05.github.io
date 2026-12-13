const { Router } = require('express');
const fileController = require('../controllers/fileController');
const { requireLogin } = require('../middleware/auth');

const fileRouter = Router();

fileRouter.post('/files', requireLogin, fileController.uploadPost);
fileRouter.get('/files/:id', requireLogin, fileController.fileGet);
fileRouter.get('/files/:id/download', requireLogin, fileController.downloadGet);
fileRouter.post('/files/:id/delete', requireLogin, fileController.deletePost);

module.exports = fileRouter;
