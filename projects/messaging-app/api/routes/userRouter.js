const { Router } = require('express');
const userController = require('../controllers/userController');
const requireAuth = require('./requireAuth');

const userRouter = Router();

// You must be logged in to see anyone's profile
userRouter.use(requireAuth);
userRouter.get('/', userController.searchUsers);
userRouter.get('/me', userController.getMe);
userRouter.put('/me', userController.updateMe);
userRouter.get('/:username', userController.getUser);

module.exports = userRouter;
