const { body } = require('express-validator');
const prisma = require('../db/prisma');
const { publicUser, userCard, postInclude, shapePost, AVATAR_COLORS } = require('../lib/shape');
const { fail, sendValidationErrors } = require('../lib/errors');

const PAGE = 10;

// How the viewer and another user are connected, both ways:
//   followStatus  'self' | 'none' | 'requested' | 'following'   (the viewer → them)
//   followsYou    'none' | 'requested' | 'following'            (them → the viewer)
async function relationship(viewerId, otherId) {
  if (viewerId === otherId) return { followStatus: 'self', followsYou: 'none' };
  const [out, back] = await Promise.all([
    prisma.follow.findUnique({ where: { followerId_followingId: { followerId: viewerId, followingId: otherId } } }),
    prisma.follow.findUnique({ where: { followerId_followingId: { followerId: otherId, followingId: viewerId } } }),
  ]);
  const word = (f) => (!f ? 'none' : f.status === 'ACCEPTED' ? 'following' : 'requested');
  return { followStatus: word(out), followsYou: word(back) };
}

async function findByUsername(username) {
  return prisma.user.findUnique({ where: { username: String(username).toLowerCase() }, select: publicUser });
}

// GET /users?q=   everyone else (or those matching q), with how you're connected
async function listUsers(req, res) {
  const q = String(req.query.q || '').trim().slice(0, 40);
  const users = await prisma.user.findMany({
    where: {
      id: { not: req.user.id },
      isGuest: false, // the shared guest account isn't someone to follow
      ...(q && {
        OR: [
          { username: { contains: q, mode: 'insensitive' } },
          { displayName: { contains: q, mode: 'insensitive' } },
        ],
      }),
    },
    select: { ...userCard, bio: true, followers: { where: { followerId: req.user.id }, select: { status: true } } },
    orderBy: { displayName: 'asc' },
    take: 50,
  });
  res.json(
    users.map(({ followers, ...u }) => ({
      ...u,
      followStatus: !followers[0] ? 'none' : followers[0].status === 'ACCEPTED' ? 'following' : 'requested',
    })),
  );
}

// GET /users/:username   a profile, with counts and how you're connected
async function getProfile(req, res) {
  const user = await findByUsername(req.params.username);
  if (!user) return fail(res, 404, 'User not found.');
  const [posts, followers, following, rel] = await Promise.all([
    prisma.post.count({ where: { authorId: user.id } }),
    prisma.follow.count({ where: { followingId: user.id, status: 'ACCEPTED' } }),
    prisma.follow.count({ where: { followerId: user.id, status: 'ACCEPTED' } }),
    relationship(req.user.id, user.id),
  ]);
  res.json({ ...user, counts: { posts, followers, following }, ...rel });
}

// GET /users/:username/posts?before=<post id>   their posts, newest first, 10 at a time
async function getUserPosts(req, res) {
  const user = await findByUsername(req.params.username);
  if (!user) return fail(res, 404, 'User not found.');
  const before = Number.parseInt(req.query.before, 10);
  const posts = await prisma.post.findMany({
    where: { authorId: user.id, ...(before > 0 && { id: { lt: before } }) },
    include: postInclude(req.user.id),
    orderBy: { id: 'desc' },
    take: PAGE + 1,
  });
  res.json({ posts: posts.slice(0, PAGE).map(shapePost), hasMore: posts.length > PAGE });
}

// GET /users/:username/followers  and  /following   (accepted follows only)
function listConnections(direction) {
  return async (req, res) => {
    const user = await findByUsername(req.params.username);
    if (!user) return fail(res, 404, 'User not found.');
    const follows = await prisma.follow.findMany({
      where: direction === 'followers' ? { followingId: user.id, status: 'ACCEPTED' } : { followerId: user.id, status: 'ACCEPTED' },
      include: { follower: { select: userCard }, following: { select: userCard } },
      orderBy: { createdAt: 'desc' },
    });
    res.json(follows.map((f) => (direction === 'followers' ? f.follower : f.following)));
  };
}

const validateProfile = [
  body('displayName').optional().trim().notEmpty().withMessage('Name is required.')
    .isLength({ max: 40 }).withMessage('Name must be 40 characters or fewer.'),
  body('bio').optional().trim().isLength({ max: 160 }).withMessage('Bio must be 160 characters or fewer.'),
  body('avatarColor').optional().isIn(AVATAR_COLORS).withMessage('Choose one of the colors.'),
];

// PATCH /users/me   { displayName?, bio?, avatarColor? }
async function updateMe(req, res) {
  if (sendValidationErrors(req, res)) return;
  const me = await prisma.user.findUnique({ where: { id: req.user.id } });
  if (!me) return fail(res, 401, 'Please log in again.');
  if (me.isGuest) return fail(res, 403, "The guest profile can't be changed. Sign up to have your own.");
  const { displayName, bio, avatarColor } = req.body;
  const user = await prisma.user.update({
    where: { id: me.id },
    data: { displayName, bio, avatarColor },
    select: publicUser,
  });
  res.json(user);
}

// ---------- following ----------

// POST /users/:username/follow   ask to follow someone
async function follow(req, res) {
  const user = await findByUsername(req.params.username);
  if (!user) return fail(res, 404, 'User not found.');
  if (user.id === req.user.id) return fail(res, 400, "You can't follow yourself.");
  await prisma.follow.upsert({
    where: { followerId_followingId: { followerId: req.user.id, followingId: user.id } },
    update: {},
    create: { followerId: req.user.id, followingId: user.id },
  });
  res.status(201).json(await relationship(req.user.id, user.id));
}

// DELETE /users/:username/follow   unfollow, or take back a request
async function unfollow(req, res) {
  const user = await findByUsername(req.params.username);
  if (!user) return fail(res, 404, 'User not found.');
  await prisma.follow.deleteMany({ where: { followerId: req.user.id, followingId: user.id } });
  res.json(await relationship(req.user.id, user.id));
}

// GET /follow-requests   people asking to follow you, newest first
async function listRequests(req, res) {
  const requests = await prisma.follow.findMany({
    where: { followingId: req.user.id, status: 'PENDING' },
    include: { follower: { select: { ...userCard, bio: true } } },
    orderBy: { createdAt: 'desc' },
  });
  res.json(requests.map((r) => ({ user: r.follower, createdAt: r.createdAt })));
}

// POST /follow-requests/:username/accept
async function acceptRequest(req, res) {
  const user = await findByUsername(req.params.username);
  if (!user) return fail(res, 404, 'User not found.');
  const { count } = await prisma.follow.updateMany({
    where: { followerId: user.id, followingId: req.user.id, status: 'PENDING' },
    data: { status: 'ACCEPTED' },
  });
  if (count === 0) return fail(res, 404, 'There is no request from this person.');
  res.json(await relationship(req.user.id, user.id));
}

// DELETE /follow-requests/:username   decline a request (or remove a follower)
async function declineRequest(req, res) {
  const user = await findByUsername(req.params.username);
  if (!user) return fail(res, 404, 'User not found.');
  await prisma.follow.deleteMany({ where: { followerId: user.id, followingId: req.user.id } });
  res.json(await relationship(req.user.id, user.id));
}

module.exports = {
  listUsers,
  getProfile,
  getUserPosts,
  listFollowers: listConnections('followers'),
  listFollowing: listConnections('following'),
  updateMe: [validateProfile, updateMe],
  follow,
  unfollow,
  listRequests,
  acceptRequest,
  declineRequest,
};
