const { Router } = require('express');
const sceneController = require('../controllers/sceneController');

const sceneRouter = Router();

sceneRouter.get('/', sceneController.listScenes);
sceneRouter.get('/:slug', sceneController.getScene);
sceneRouter.get('/:slug/scores', sceneController.getScores);

module.exports = sceneRouter;
