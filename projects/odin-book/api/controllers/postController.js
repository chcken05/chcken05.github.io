const { body } = require('express-validator');
const multer = require('multer');
const prisma = require('../db/prisma');
const { userCard, postInclude, shapePost } = require('../lib/shape');
const { fail, sendValidationErrors } = require('../lib/errors');

const PAGE = 10;
const MAX_IMAGE = 2 * 1024 * 1024; // 2 MB
const IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];

// A post can have one photo. It's kept in memory and then saved in the database.
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_IMAGE, files: 1 },
  fileFilter: (req, file, cb) => {
    const ok = IMAGE_TYPES.includes(file.mimetype);
    if (!ok) req.rejectedImage = true;
    cb(null, ok);
  },
}).single('image');

function readUpload(req, res) {
  return new Promise((resolve) => {
    upload(req, res, (err) => {
      if (!err) return resolve(null);
      if (err.code === 'LIMIT_FILE_SIZE') return resolve('Photos can be up to 2 MB.');
      if (err.code === 'LIMIT_UNEXPECTED_FILE') return resolve('Attach one photo, in the "image" field.');
      resolve('The upload did not work. Please try again.');
    });
  });
}

async function findPost(id, viewerId) {
  const postId = Number.parseInt(id, 10);
  if (!(postId > 0)) return null;
  return prisma.post.findUnique({ where: { id: postId }, include: postInclude(viewerId) });
}

// GET /posts/feed?before=<post id>   your posts and those of people you follow, newest first
async function feed(req, res) {
  const before = Number.parseInt(req.query.before, 10);
  const following = await prisma.follow.findMany({
    where: { followerId: req.user.id, status: 'ACCEPTED' },
    select: { followingId: true },
  });
  const authors = [req.user.id, ...following.map((f) => f.followingId)];
  const posts = await prisma.post.findMany({
    where: { authorId: { in: authors }, ...(before > 0 && { id: { lt: before } }) },
    include: postInclude(req.user.id),
    orderBy: { id: 'desc' },
    take: PAGE + 1,
  });
  res.json({ posts: posts.slice(0, PAGE).map(shapePost), hasMore: posts.length > PAGE });
}

// POST /posts   multipart form: text, and an optional photo called "image"
async function createPost(req, res) {
  const uploadError = await readUpload(req, res);
  if (uploadError) return fail(res, 400, uploadError);
  if (req.rejectedImage) {
    return fail(res, 400, 'Photos must be JPEG, PNG, WebP or GIF.');
  }
  await body('text').trim().isLength({ max: 1000 }).withMessage('Posts can be up to 1000 characters.').run(req);
  if (sendValidationErrors(req, res)) return;
  const text = req.body?.text || '';
  if (!text && !req.file) return fail(res, 400, 'Write something or add a photo.');

  const post = await prisma.post.create({
    data: {
      text,
      author: { connect: { id: req.user.id } },
      ...(req.file && {
        image: { create: { mimeType: req.file.mimetype, size: req.file.size, data: req.file.buffer } },
      }),
    },
    include: postInclude(req.user.id),
  });
  res.status(201).json(shapePost(post));
}

// GET /posts/:id   one post with its comments, oldest first
async function getPost(req, res) {
  const post = await findPost(req.params.id, req.user.id);
  if (!post) return fail(res, 404, 'Post not found.');
  const comments = await prisma.comment.findMany({
    where: { postId: post.id },
    include: { author: { select: userCard } },
    orderBy: { createdAt: 'asc' },
  });
  res.json({ ...shapePost(post), comments });
}

// DELETE /posts/:id   only by its author
async function deletePost(req, res) {
  const post = await findPost(req.params.id, req.user.id);
  if (!post) return fail(res, 404, 'Post not found.');
  if (post.authorId !== req.user.id) return fail(res, 403, 'You can only delete your own posts.');
  await prisma.$transaction([
    prisma.post.delete({ where: { id: post.id } }),
    ...(post.imageId ? [prisma.image.delete({ where: { id: post.imageId } })] : []),
  ]);
  res.status(204).end();
}

// POST /posts/:id/like  and  DELETE /posts/:id/like
function setLike(liked) {
  return async (req, res) => {
    const post = await findPost(req.params.id, req.user.id);
    if (!post) return fail(res, 404, 'Post not found.');
    const key = { userId_postId: { userId: req.user.id, postId: post.id } };
    if (liked) await prisma.like.upsert({ where: key, update: {}, create: { userId: req.user.id, postId: post.id } });
    else await prisma.like.deleteMany({ where: { userId: req.user.id, postId: post.id } });
    const likeCount = await prisma.like.count({ where: { postId: post.id } });
    res.json({ likeCount, likedByMe: liked });
  };
}

// GET /posts/:id/likes   who liked it
async function listLikes(req, res) {
  const post = await findPost(req.params.id, req.user.id);
  if (!post) return fail(res, 404, 'Post not found.');
  const likes = await prisma.like.findMany({
    where: { postId: post.id },
    include: { user: { select: userCard } },
    orderBy: { createdAt: 'desc' },
  });
  res.json(likes.map((l) => l.user));
}

const validateComment = [
  body('text').trim().notEmpty().withMessage('Write a comment first.')
    .isLength({ max: 500 }).withMessage('Comments can be up to 500 characters.'),
];

// POST /posts/:id/comments   { text }
async function addComment(req, res) {
  if (sendValidationErrors(req, res)) return;
  const post = await findPost(req.params.id, req.user.id);
  if (!post) return fail(res, 404, 'Post not found.');
  const comment = await prisma.comment.create({
    data: { text: req.body.text, postId: post.id, authorId: req.user.id },
    include: { author: { select: userCard } },
  });
  res.status(201).json(comment);
}

// DELETE /comments/:id   by the comment's author, or the author of the post it's on
async function deleteComment(req, res) {
  const id = Number.parseInt(req.params.id, 10);
  const comment = id > 0 && (await prisma.comment.findUnique({ where: { id }, include: { post: true } }));
  if (!comment) return fail(res, 404, 'Comment not found.');
  if (comment.authorId !== req.user.id && comment.post.authorId !== req.user.id) {
    return fail(res, 403, 'You can only delete your own comments, or comments on your posts.');
  }
  await prisma.comment.delete({ where: { id } });
  res.status(204).end();
}

// GET /images/:id   a post's photo. No login needed: <img> tags can't send one.
async function getImage(req, res) {
  const id = String(req.params.id);
  if (!/^[0-9a-f-]{36}$/i.test(id)) return fail(res, 404, 'Image not found.');
  const image = await prisma.image.findUnique({ where: { id } });
  if (!image) return fail(res, 404, 'Image not found.');
  res.set({
    'Content-Type': image.mimeType,
    'Content-Length': image.size,
    'Cache-Control': 'private, max-age=86400, immutable',
    'X-Content-Type-Options': 'nosniff',
  });
  res.end(Buffer.from(image.data));
}

module.exports = {
  feed,
  createPost,
  getPost,
  deletePost,
  like: setLike(true),
  unlike: setLike(false),
  listLikes,
  addComment: [validateComment, addComment],
  deleteComment,
  getImage,
};
