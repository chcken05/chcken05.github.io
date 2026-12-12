const { Router } = require('express');
const clubController = require('../controllers/clubController');
const { isAuth } = require('./authMiddleware');

const clubRouter = Router();

// Every route here needs a logged-in user
clubRouter.use(isAuth);

clubRouter.get('/join', clubController.joinGet);
clubRouter.post('/join', clubController.joinPost);
clubRouter.get('/admin', clubController.adminGet);
clubRouter.post('/admin', clubController.adminPost);

module.exports = clubRouter;
