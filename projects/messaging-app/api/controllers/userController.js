const { body, validationResult } = require('express-validator');
const prisma = require('../db/prisma');
const publicUserFields = require('./publicUser');
const avatarColors = require('../avatarColors');

// GET /users/me: the logged-in user's own profile
async function getMe(req, res) {
  const user = await prisma.user.findUnique({ where: { id: req.user.id }, select: publicUserFields });
  if (!user) {
    return res.status(404).json({ errors: [{ msg: 'User not found' }] });
  }
  res.json(user);
}

const validateProfile = [
  body('displayName').trim().notEmpty().withMessage('Display name is required.')
    .isLength({ max: 40 }).withMessage('Display name must be 40 characters or fewer.'),
  body('bio').optional().trim()
    .isLength({ max: 200 }).withMessage('Bio must be 200 characters or fewer.'),
  body('avatarColor').isIn(avatarColors).withMessage('Pick one of the avatar colors.'),
];

// PUT /users/me: change your display name, bio and avatar color
async function updateMe(req, res) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  const user = await prisma.user.update({
    where: { id: req.user.id },
    data: {
      displayName: req.body.displayName,
      bio: req.body.bio || '',
      avatarColor: req.body.avatarColor,
    },
    select: publicUserFields,
  });
  res.json(user);
}

// GET /users?search=ana: find people to message (never yourself)
async function searchUsers(req, res) {
  const search = String(req.query.search || '').trim().slice(0, 40);
  const users = await prisma.user.findMany({
    where: {
      id: { not: req.user.id },
      OR: [
        { username: { contains: search, mode: 'insensitive' } },
        { displayName: { contains: search, mode: 'insensitive' } },
      ],
    },
    orderBy: { displayName: 'asc' },
    take: 20,
    select: publicUserFields,
  });
  res.json(users);
}

// GET /users/:username: someone's public profile
async function getUser(req, res) {
  const user = await prisma.user.findUnique({
    where: { username: req.params.username.toLowerCase() },
    select: publicUserFields,
  });
  if (!user) {
    return res.status(404).json({ errors: [{ msg: 'User not found' }] });
  }
  res.json(user);
}

module.exports = {
  getMe,
  updateMe: [validateProfile, updateMe],
  searchUsers,
  getUser,
};
