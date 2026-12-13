require('dotenv').config({ quiet: true });
const path = require('node:path');
const express = require('express');
const session = require('express-session');
const { PrismaSessionStore } = require('@quixo3/prisma-session-store');
const prisma = require('./db/prisma');
const passport = require('./config/passport');
const authRouter = require('./routes/authRouter');
const folderRouter = require('./routes/folderRouter');
const fileRouter = require('./routes/fileRouter');
const shareRouter = require('./routes/shareRouter');

const app = express();

app.set('views', path.join(__dirname, 'views'));
app.set('view engine', 'ejs');
// formatSize, formatDate and formatDateTime can be used in every view
Object.assign(app.locals, require('./lib/format'));

app.use(express.urlencoded({ extended: false }));
app.use(express.static(path.join(__dirname, 'public')));

// Sessions are stored in the Session table, so logins survive a server restart
app.use(
  session({
    store: new PrismaSessionStore(prisma, {
      checkPeriod: 1000 * 60 * 10, // remove expired sessions every 10 minutes
      dbRecordIdIsSessionId: true,
    }),
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: { maxAge: 1000 * 60 * 60 * 24 * 7, httpOnly: true, sameSite: 'lax' }, // 1 week
  }),
);
app.use(passport.session());

// Make the logged-in user available in every view as currentUser,
// and their top-level folders for the sidebar
app.use(async (req, res, next) => {
  res.locals.currentUser = req.user;
  res.locals.sidebarFolders = [];
  if (!req.user) return next();
  try {
    res.locals.sidebarFolders = await prisma.folder.findMany({
      where: { ownerId: req.user.id, parentId: null },
      orderBy: { name: 'asc' },
      select: { id: true, name: true },
    });
    next();
  } catch (err) {
    next(err);
  }
});

app.use('/', authRouter);
app.use('/', folderRouter);
app.use('/', fileRouter);
app.use('/', shareRouter);

// Any page that doesn't exist
app.use((req, res) => {
  res.status(404).render('error', { title: 'Page not found', message: "That page doesn't exist." });
});

// Any error thrown in a route ends up here
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).render('error', { title: 'Something went wrong', message: 'Please try again.' });
});

const PORT = process.env.PORT || 3002;
app.listen(PORT, () => console.log(`File Uploader running at http://localhost:${PORT}`));
