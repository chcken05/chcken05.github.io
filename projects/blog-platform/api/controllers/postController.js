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

module.exports = {
  listPublishedPosts,
  getPublishedPost,
};
