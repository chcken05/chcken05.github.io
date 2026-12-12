const { Router } = require('express');
const commentController = require('../controllers/commentController');
const requireAuth = require('./requireAuth');
const checkId = require('./checkId');

const commentRouter = Router();
commentRouter.param('commentId', checkId);

// Only the author can edit or delete comments
commentRouter.put('/:commentId', requireAuth, commentController.updateComment);
commentRouter.delete('/:commentId', requireAuth, commentController.deleteComment);

module.exports = commentRouter;
