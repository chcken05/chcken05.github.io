const { Router } = require('express');
const postController = require('../controllers/postController');
const commentController = require('../controllers/commentController');
const checkId = require('./checkId');

const postRouter = Router();
postRouter.param('postId', checkId);

// Public: anyone can read published posts and comment on them
postRouter.get('/', postController.listPublishedPosts);
postRouter.get('/:postId', postController.getPublishedPost);
postRouter.post('/:postId/comments', commentController.createComment);

module.exports = postRouter;
