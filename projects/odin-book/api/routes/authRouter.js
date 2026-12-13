const { Router } = require('express');
const authController = require('../controllers/authController');
const requireAuth = require('./requireAuth');

const authRouter = Router();

authRouter.post('/signup', authController.signup);
authRouter.post('/login', authController.login);
authRouter.post('/guest', authController.guest);
authRouter.get('/me', requireAuth, authController.me);

module.exports = authRouter;
