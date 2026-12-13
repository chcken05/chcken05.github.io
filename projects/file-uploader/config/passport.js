const bcrypt = require('bcryptjs');
const passport = require('passport');
const LocalStrategy = require('passport-local').Strategy;
const prisma = require('../db/prisma');

// How to check an email + password when someone logs in
passport.use(
  new LocalStrategy({ usernameField: 'email' }, async (email, password, done) => {
    try {
      const user = await prisma.user.findUnique({ where: { username: email.trim().toLowerCase() } });
      const match = user && (await bcrypt.compare(password, user.passwordHash));
      if (!match) return done(null, false, { message: 'Incorrect email or password.' });
      return done(null, user);
    } catch (err) {
      return done(err);
    }
  }),
);

// Save only the user's id in the session...
passport.serializeUser((user, done) => {
  done(null, user.id);
});

// ...and look the user up again on every request
passport.deserializeUser(async (id, done) => {
  try {
    const user = await prisma.user.findUnique({ where: { id }, omit: { passwordHash: true } });
    done(null, user || false);
  } catch (err) {
    done(err);
  }
});

module.exports = passport;
