const { Router } = require('express');
const authController = require('../controllers/authController');
const { loggedOutOnly } = require('../middleware/auth');

const authRouter = Router();

authRouter.get('/sign-up', loggedOutOnly, authController.signUpGet);
authRouter.post('/sign-up', loggedOutOnly, authController.signUpPost);
authRouter.get('/log-in', loggedOutOnly, authController.logInGet);
authRouter.post('/log-in', loggedOutOnly, authController.logInPost);
// POST, so a link or image elsewhere can't log you out
authRouter.post('/log-out', authController.logOut);

module.exports = authRouter;
