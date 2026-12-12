const { body, validationResult } = require('express-validator');
const prisma = require('../db/prisma');

const validateComment = [
  body('name').trim().notEmpty().withMessage('Name is required.')
    .isLength({ max: 50 }).withMessage('Name must be 50 characters or fewer.'),
  body('body').trim().notEmpty().withMessage('Comment is required.')
    .isLength({ max: 1000 }).withMessage('Comment must be 1000 characters or fewer.'),
];

// POST /posts/:postId/comments: anyone can comment on a published post
async function createComment(req, res) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  const postId = Number(req.params.postId);
  const post = await prisma.post.findFirst({ where: { id: postId, published: true } });
  if (!post) {
    return res.status(404).json({ errors: [{ msg: 'Post not found' }] });
  }

  const comment = await prisma.comment.create({
    data: { name: req.body.name, body: req.body.body, postId },
  });
  res.status(201).json(comment);
}

module.exports = {
  createComment: [validateComment, createComment],
};
