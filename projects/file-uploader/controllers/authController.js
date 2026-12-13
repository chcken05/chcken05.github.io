const bcrypt = require('bcryptjs');
const { body, validationResult } = require('express-validator');
const passport = require('passport');
const prisma = require('../db/prisma');

const validateSignUp = [
  body('email').trim().isEmail().withMessage('Enter a valid email address.')
    .isLength({ max: 255 }).withMessage('That email is too long.')
    .toLowerCase()
    .custom(async (value) => {
      const user = await prisma.user.findUnique({ where: { username: value } });
      if (user) throw new Error('That email is already registered.');
    }),
  body('password').isLength({ min: 8 }).withMessage('Password must be at least 8 characters.'),
  body('confirmPassword').custom((value, { req }) => {
    if (value !== req.body.password) throw new Error('Passwords do not match.');
    return true;
  }),
];

function signUpGet(req, res) {
  res.render('sign-up', { title: 'Sign up', errors: [], values: {} });
}

async function signUpPost(req, res, next) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).render('sign-up', { title: 'Sign up', errors: errors.array(), values: req.body });
  }
  const passwordHash = await bcrypt.hash(req.body.password, 10);
  const user = await prisma.user.create({ data: { username: req.body.email, passwordHash } });
  // Log the new user straight in
  req.logIn(user, (err) => {
    if (err) return next(err);
    res.redirect('/');
  });
}

function logInGet(req, res) {
  res.render('log-in', { title: 'Log in', errors: [], values: {} });
}

// A wrong email or password shows the login page again with the error (no redirect,
// so the message can't get lost before the session is saved)
function logInPost(req, res, next) {
  passport.authenticate('local', (err, user, info) => {
    if (err) return next(err);
    if (!user) {
      return res.status(401).render('log-in', {
        title: 'Log in',
        errors: [{ msg: info?.message || 'Incorrect email or password.' }],
        values: { email: req.body.email },
      });
    }
    req.logIn(user, (loginErr) => {
      if (loginErr) return next(loginErr);
      res.redirect('/');
    });
  })(req, res, next);
}

function logOut(req, res, next) {
  req.logout((err) => {
    if (err) return next(err);
    res.redirect('/log-in');
  });
}

module.exports = {
  signUpGet,
  signUpPost: [validateSignUp, signUpPost],
  logInGet,
  logInPost,
  logOut,
};
