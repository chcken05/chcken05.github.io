const { body } = require('express-validator');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const prisma = require('../db/prisma');
const { publicUser, AVATAR_COLORS } = require('../lib/shape');
const { fail, sendValidationErrors } = require('../lib/errors');

// A token (JWT) that proves who the user is. The client sends it with every request.
function makeToken(user) {
  return jwt.sign({ id: user.id, username: user.username }, process.env.JWT_SECRET, { expiresIn: '7d' });
}

const validateSignup = [
  body('username').trim().toLowerCase()
    .isLength({ min: 3, max: 20 }).withMessage('Username must be 3 to 20 characters.').bail()
    .matches(/^[a-z0-9_]+$/).withMessage('Username can only use letters, numbers and _.').bail()
    .custom(async (username) => {
      const taken = await prisma.user.findUnique({ where: { username } });
      if (taken) throw new Error('That username is taken.');
    }),
  body('displayName').trim().notEmpty().withMessage('Name is required.')
    .isLength({ max: 40 }).withMessage('Name must be 40 characters or fewer.'),
  body('password').isLength({ min: 8 }).withMessage('Password must be at least 8 characters.'),
  body('confirmPassword').custom((value, { req }) => {
    if (value !== req.body.password) throw new Error('Passwords do not match.');
    return true;
  }),
];

// POST /auth/signup: make an account and log in straight away
async function signup(req, res) {
  if (sendValidationErrors(req, res)) return;
  const passwordHash = await bcrypt.hash(req.body.password, 10);
  const avatarColor = AVATAR_COLORS[Math.floor(Math.random() * AVATAR_COLORS.length)];
  const user = await prisma.user.create({
    data: { username: req.body.username, displayName: req.body.displayName, passwordHash, avatarColor },
    select: publicUser,
  });
  res.status(201).json({ token: makeToken(user), user });
}

const validateLogin = [
  body('username').trim().toLowerCase().notEmpty().withMessage('Username is required.'),
  body('password').notEmpty().withMessage('Password is required.'),
];

// POST /auth/login
async function login(req, res) {
  if (sendValidationErrors(req, res)) return;
  const user = await prisma.user.findUnique({ where: { username: req.body.username } });
  const passwordMatches = user && !user.isGuest && (await bcrypt.compare(req.body.password, user.passwordHash));
  if (!passwordMatches) {
    // Same message for a wrong username and a wrong password, so nobody can guess usernames
    return fail(res, 401, 'Wrong username or password.');
  }
  const safeUser = await prisma.user.findUnique({ where: { id: user.id }, select: publicUser });
  res.json({ token: makeToken(user), user: safeUser });
}

// POST /auth/guest: log in as the shared guest account, no password needed
async function guest(req, res) {
  const user = await prisma.user.findFirst({ where: { isGuest: true }, select: publicUser });
  if (!user) return fail(res, 503, 'Guest login is not set up. Run npm run seed in the API.');
  res.json({ token: makeToken(user), user });
}

// GET /auth/me: who is logged in (used when the app loads)
async function me(req, res) {
  const user = await prisma.user.findUnique({ where: { id: req.user.id }, select: publicUser });
  if (!user) return fail(res, 401, 'Your account no longer exists. Please log in again.');
  res.json(user);
}

module.exports = {
  signup: [validateSignup, signup],
  login: [validateLogin, login],
  guest,
  me,
};
