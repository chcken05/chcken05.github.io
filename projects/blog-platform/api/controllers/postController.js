const { body, validationResult } = require('express-validator');
const prisma = require('../db/prisma');

// What readers get for each post. passwordHash is never sent.
const publicPostFields = {
  id: true,
  title: true,
  body: true,
  publishedAt: true,
  author: { select: { username: true } },
  _count: { select: { comments: true } },
};

// GET /posts: published posts only, newest first
async function listPublishedPosts(req, res) {
  const posts = await prisma.post.findMany({
    where: { published: true },
    orderBy: { publishedAt: 'desc' },
    select: publicPostFields,
  });
  res.json(posts);
}

// GET /posts/:postId: one published post with its comments
async function getPublishedPost(req, res) {
  const post = await prisma.post.findFirst({
    where: { id: Number(req.params.postId), published: true },
    select: {
      ...publicPostFields,
      comments: { orderBy: { createdAt: 'asc' } },
    },
  });
  if (!post) {
    return res.status(404).json({ errors: [{ msg: 'Post not found' }] });
  }
  res.json(post);
}

// ---------- Author only ----------

// GET /author/posts: every post by the logged-in author, drafts included
async function listAuthorPosts(req, res) {
  const posts = await prisma.post.findMany({
    where: { authorId: req.user.id },
    orderBy: { createdAt: 'desc' },
    include: { _count: { select: { comments: true } } },
  });
  res.json(posts);
}

// Finds one of the logged-in author's posts, or null
function findAuthorPost(req, include) {
  return prisma.post.findFirst({
    where: { id: Number(req.params.postId), authorId: req.user.id },
    include,
  });
}

// GET /author/posts/:postId: one post (published or not) with its comments
async function getAuthorPost(req, res) {
  const post = await findAuthorPost(req, { comments: { orderBy: { createdAt: 'asc' } } });
  if (!post) {
    return res.status(404).json({ errors: [{ msg: 'Post not found' }] });
  }
  res.json(post);
}

const validatePost = [
  body('title').trim().notEmpty().withMessage('Title is required.')
    .isLength({ max: 150 }).withMessage('Title must be 150 characters or fewer.'),
  body('body').trim().notEmpty().withMessage('Post text is required.')
    .isLength({ max: 20000 }).withMessage('Post text must be 20000 characters or fewer.'),
  body('published').optional().isBoolean({ strict: true }).withMessage('Published must be true or false.'),
];

// POST /posts: a new post. It stays a draft unless published is true.
async function createPost(req, res) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  const published = req.body.published === true;
  const post = await prisma.post.create({
    data: {
      title: req.body.title,
      body: req.body.body,
      published,
      publishedAt: published ? new Date() : null,
      authorId: req.user.id,
    },
  });
  res.status(201).json(post);
}

// PUT /posts/:postId: replace the title and text, and publish or unpublish
async function updatePost(req, res) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  const existing = await findAuthorPost(req);
  if (!existing) {
    return res.status(404).json({ errors: [{ msg: 'Post not found' }] });
  }

  const published = req.body.published === true;
  // Keep the first publish date, so unpublishing and publishing again doesn't move the post to the top
  const publishedAt = published && !existing.publishedAt ? new Date() : existing.publishedAt;

  const post = await prisma.post.update({
    where: { id: existing.id },
    data: { title: req.body.title, body: req.body.body, published, publishedAt },
  });
  res.json(post);
}

// DELETE /posts/:postId: its comments are deleted with it
async function deletePost(req, res) {
  const existing = await findAuthorPost(req);
  if (!existing) {
    return res.status(404).json({ errors: [{ msg: 'Post not found' }] });
  }

  await prisma.post.delete({ where: { id: existing.id } });
  res.status(204).end();
}

module.exports = {
  listPublishedPosts,
  getPublishedPost,
  listAuthorPosts,
  getAuthorPost,
  createPost: [validatePost, createPost],
  updatePost: [validatePost, updatePost],
  deletePost,
};
