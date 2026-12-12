const { body, validationResult } = require('express-validator');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const prisma = require('../db/prisma');

const validateLogin = [
  body('username').trim().notEmpty().withMessage('Username is required.'),
  body('password').notEmpty().withMessage('Password is required.'),
];

// POST /auth/login: check the password and send back a token (JWT).
// The front-end keeps the token and sends it with every author request.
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

  const token = jwt.sign({ id: user.id, username: user.username }, process.env.JWT_SECRET, {
    expiresIn: '1d',
  });
  res.json({ token, user: { id: user.id, username: user.username } });
}

module.exports = {
  login: [validateLogin, login],
};
