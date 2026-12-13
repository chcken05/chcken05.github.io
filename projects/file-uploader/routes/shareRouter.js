const { Router } = require('express');
const shareController = require('../controllers/shareController');
const { requireLogin } = require('../middleware/auth');

const shareRouter = Router();

// The owner makes and removes links
shareRouter.post('/folders/:id/share', requireLogin, shareController.createPost);
shareRouter.post('/share-links/:id/delete', requireLogin, shareController.deletePost);

// Anyone with a live link can browse the folder and download its files, without logging in
shareRouter.get('/share/:token', shareController.sharedRootGet);
shareRouter.get('/share/:token/folders/:id', shareController.sharedFolderGet);
shareRouter.get('/share/:token/files/:id/download', shareController.sharedDownloadGet);

module.exports = shareRouter;
