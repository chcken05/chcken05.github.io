const bcrypt = require('bcryptjs');
const { body, validationResult } = require('express-validator');
const passport = require('passport');
const db = require('../db/queries');

// Rules for the sign-up form
const validateSignUp = [
  body('firstName').trim().notEmpty().withMessage('First name is required.')
    .isLength({ max: 100 }).withMessage('First name must be 100 characters or fewer.'),
  body('lastName').trim().notEmpty().withMessage('Last name is required.')
    .isLength({ max: 100 }).withMessage('Last name must be 100 characters or fewer.'),
  body('username').trim().isEmail().withMessage('Enter a valid email address.')
    .toLowerCase()
    // Custom check: the email can't already be used by someone else
    .custom(async (value) => {
      const user = await db.getUserByUsername(value);
      if (user) throw new Error('That email is already registered.');
    }),
  body('password').isLength({ min: 8 }).withMessage('Password must be at least 8 characters.'),
  // Custom validator from the assignment: confirmPassword must match password
  body('confirmPassword').custom((value, { req }) => {
    if (value !== req.body.password) throw new Error('Passwords do not match.');
    return true;
  }),
];

function signUpGet(req, res) {
  res.render('sign-up', { title: 'Sign up', errors: [], values: {} });
}

async function signUpPost(req, res) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).render('sign-up', {
      title: 'Sign up',
      errors: errors.array(),
      values: req.body,
    });
  }

  const { firstName, lastName, username, password } = req.body;
  const passwordHash = await bcrypt.hash(password, 10);
  await db.createUser(firstName, lastName, username, passwordHash);
  res.redirect('/log-in');
}

function logInGet(req, res) {
  // Passport puts failure messages in req.session.messages (because of failureMessage: true)
  const messages = req.session.messages || [];
  req.session.messages = [];
  res.render('log-in', {
    title: 'Log in',
    errors: messages.map((msg) => ({ msg })),
  });
}

const logInPost = passport.authenticate('local', {
  successRedirect: '/',
  failureRedirect: '/log-in',
  failureMessage: true,
});

function logOut(req, res, next) {
  req.logout((err) => {
    if (err) return next(err);
    res.redirect('/');
  });
}

module.exports = {
  logInGet,
  logInPost,
  logOut,
  signUpGet,
  signUpPost: [validateSignUp, signUpPost],
};
