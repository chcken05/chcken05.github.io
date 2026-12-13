const { Router } = require('express');
const folderController = require('../controllers/folderController');
const { requireLogin } = require('../middleware/auth');

const folderRouter = Router();

folderRouter.get('/', requireLogin, folderController.rootGet);
folderRouter.post('/folders', requireLogin, folderController.createPost);
folderRouter.get('/folders/:id', requireLogin, folderController.folderGet);
folderRouter.post('/folders/:id/rename', requireLogin, folderController.renamePost);
folderRouter.post('/folders/:id/delete', requireLogin, folderController.deletePost);

module.exports = folderRouter;
