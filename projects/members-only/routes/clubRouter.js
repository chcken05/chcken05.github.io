const { Router } = require('express');
const clubController = require('../controllers/clubController');
const { isAuth } = require('./authMiddleware');

const clubRouter = Router();

// isAuth goes on each route (not clubRouter.use), so it only runs for these paths
clubRouter.get('/join', isAuth, clubController.joinGet);
clubRouter.post('/join', isAuth, clubController.joinPost);
clubRouter.get('/admin', isAuth, clubController.adminGet);
clubRouter.post('/admin', isAuth, clubController.adminPost);

module.exports = clubRouter;
