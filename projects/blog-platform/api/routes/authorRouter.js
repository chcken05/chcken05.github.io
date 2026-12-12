const { Router } = require('express');
const postController = require('../controllers/postController');
const requireAuth = require('./requireAuth');
const checkId = require('./checkId');

const authorRouter = Router();
authorRouter.param('postId', checkId);

// Everything here is for the logged-in author only, drafts included
authorRouter.use(requireAuth);
authorRouter.get('/posts', postController.listAuthorPosts);
authorRouter.get('/posts/:postId', postController.getAuthorPost);

module.exports = authorRouter;
