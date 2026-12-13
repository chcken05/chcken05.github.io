const { Router } = require('express');
const userController = require('../controllers/userController');

const userRouter = Router();

userRouter.get('/', userController.listUsers);
userRouter.patch('/me', userController.updateMe);
userRouter.get('/:username', userController.getProfile);
userRouter.get('/:username/posts', userController.getUserPosts);
userRouter.get('/:username/followers', userController.listFollowers);
userRouter.get('/:username/following', userController.listFollowing);
userRouter.post('/:username/follow', userController.follow);
userRouter.delete('/:username/follow', userController.unfollow);

module.exports = userRouter;
