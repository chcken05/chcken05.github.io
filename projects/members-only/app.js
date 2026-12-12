require('dotenv').config({ quiet: true });
const path = require('node:path');
const express = require('express');
const session = require('express-session');
const PgSession = require('connect-pg-simple')(session);
const pool = require('./db/pool');
const passport = require('./config/passport');
const authRouter = require('./routes/authRouter');
const clubRouter = require('./routes/clubRouter');
const messageRouter = require('./routes/messageRouter');

const app = express();

app.set('views', path.join(__dirname, 'views'));
app.set('view engine', 'ejs');

app.use(express.urlencoded({ extended: false }));
app.use(express.static(path.join(__dirname, 'public')));

// Sessions are stored in the "session" table, so logins survive a server restart
app.use(
  session({
    store: new PgSession({ pool }),
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: { maxAge: 1000 * 60 * 60 * 24 * 7 }, // 1 week
  }),
);
app.use(passport.session());

// Make the logged-in user available in every view as currentUser
app.use((req, res, next) => {
  res.locals.currentUser = req.user;
  next();
});

app.use('/', messageRouter);
app.use('/', authRouter);
app.use('/', clubRouter);

// Any page that doesn't exist
app.use((req, res) => {
  res.status(404).render('error', { title: 'Page not found', message: "That page doesn't exist." });
});

// Any error thrown in a route ends up here
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).render('error', { title: 'Something went wrong', message: 'Please try again.' });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Members Only running at http://localhost:${PORT}`));
