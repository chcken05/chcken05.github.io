const { Router } = require('express');
const gameController = require('../controllers/gameController');

const gameRouter = Router();

gameRouter.post('/', gameController.startGame);
gameRouter.get('/:id', gameController.getGame);
gameRouter.post('/:id/guesses', gameController.makeGuess);
gameRouter.post('/:id/score', gameController.saveScore);

module.exports = gameRouter;
