const { Router } = require('express');
const postController = require('../controllers/postController');
const commentController = require('../controllers/commentController');
const checkId = require('./checkId');
const requireAuth = require('./requireAuth');

const postRouter = Router();
postRouter.param('postId', checkId);

// Public: anyone can read published posts and comment on them
postRouter.get('/', postController.listPublishedPosts);
postRouter.get('/:postId', postController.getPublishedPost);
postRouter.post('/:postId/comments', commentController.createComment);

// Author only: write, edit (including publish/unpublish) and delete posts
postRouter.post('/', requireAuth, postController.createPost);
postRouter.put('/:postId', requireAuth, postController.updatePost);
postRouter.delete('/:postId', requireAuth, postController.deletePost);

module.exports = postRouter;
