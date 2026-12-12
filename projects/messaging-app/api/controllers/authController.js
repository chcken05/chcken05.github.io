const { body, validationResult } = require('express-validator');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const prisma = require('../db/prisma');
const publicUserFields = require('./publicUser');

// A token (JWT) that proves who the user is. The client sends it with every request.
function makeToken(user) {
  return jwt.sign({ id: user.id, username: user.username }, process.env.JWT_SECRET, {
    expiresIn: '7d',
  });
}

const validateSignup = [
  body('username').trim().toLowerCase()
    .isLength({ min: 3, max: 20 }).withMessage('Username must be 3 to 20 characters.').bail()
    .matches(/^[a-z0-9_]+$/).withMessage('Username can only use letters, numbers and _.').bail()
    .custom(async (username) => {
      const taken = await prisma.user.findUnique({ where: { username } });
      if (taken) throw new Error('That username is taken.');
    }),
  body('displayName').trim().notEmpty().withMessage('Display name is required.')
    .isLength({ max: 40 }).withMessage('Display name must be 40 characters or fewer.'),
  body('password').isLength({ min: 8 }).withMessage('Password must be at least 8 characters.'),
  body('confirmPassword').custom((value, { req }) => {
    if (value !== req.body.password) throw new Error('Passwords do not match.');
    return true;
  }),
];

// POST /auth/signup: make an account and log in straight away
async function signup(req, res) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  const passwordHash = await bcrypt.hash(req.body.password, 10);
  const user = await prisma.user.create({
    data: { username: req.body.username, displayName: req.body.displayName, passwordHash },
    select: publicUserFields,
  });
  res.status(201).json({ token: makeToken(user), user });
}

const validateLogin = [
  body('username').trim().toLowerCase().notEmpty().withMessage('Username is required.'),
  body('password').notEmpty().withMessage('Password is required.'),
];

// POST /auth/login
async function login(req, res) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  const user = await prisma.user.findUnique({ where: { username: req.body.username } });
  const passwordMatches = user && (await bcrypt.compare(req.body.password, user.passwordHash));
  if (!passwordMatches) {
    // Same message for a wrong username and a wrong password, so nobody can guess usernames
    return res.status(401).json({ errors: [{ msg: 'Wrong username or password.' }] });
  }

  const { passwordHash, ...safeUser } = user;
  res.json({ token: makeToken(user), user: safeUser });
}

module.exports = {
  signup: [validateSignup, signup],
  login: [validateLogin, login],
};
