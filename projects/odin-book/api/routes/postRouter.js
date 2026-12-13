const { Router } = require('express');
const postController = require('../controllers/postController');

const postRouter = Router();

postRouter.get('/feed', postController.feed);
postRouter.post('/', postController.createPost);
postRouter.get('/:id', postController.getPost);
postRouter.delete('/:id', postController.deletePost);
postRouter.post('/:id/like', postController.like);
postRouter.delete('/:id/like', postController.unlike);
postRouter.get('/:id/likes', postController.listLikes);
postRouter.post('/:id/comments', postController.addComment);

module.exports = postRouter;
