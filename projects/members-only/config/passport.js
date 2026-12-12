const bcrypt = require('bcryptjs');
const passport = require('passport');
const LocalStrategy = require('passport-local').Strategy;
const db = require('../db/queries');

// How to check a username + password when someone logs in
passport.use(
  new LocalStrategy(async (username, password, done) => {
    try {
      const user = await db.getUserByUsername(username.trim().toLowerCase());
      if (!user) {
        return done(null, false, { message: 'Incorrect email or password.' });
      }
      const match = await bcrypt.compare(password, user.password_hash);
      if (!match) {
        return done(null, false, { message: 'Incorrect email or password.' });
      }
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

// ...and look the full user up again on every request
passport.deserializeUser(async (id, done) => {
  try {
    const user = await db.getUserById(id);
    done(null, user);
  } catch (err) {
    done(err);
  }
});

module.exports = passport;
