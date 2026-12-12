require('dotenv').config({ quiet: true });
const express = require('express');
const cors = require('cors');
const authRouter = require('./routes/authRouter');
const authorRouter = require('./routes/authorRouter');
const postRouter = require('./routes/postRouter');
const commentRouter = require('./routes/commentRouter');

// Without a secret, anyone could make their own valid login tokens
if (!process.env.JWT_SECRET) {
  throw new Error('JWT_SECRET is missing. Copy .env.example to .env and set it.');
}

const app = express();

// Only the reader site and the author dashboard may call this API from a browser
app.use(cors({ origin: process.env.CLIENT_ORIGINS.split(',') }));
app.use(express.json());

app.get('/', (req, res) => {
  res.json({ message: 'Blog API is running' });
});

app.use('/auth', authRouter);
app.use('/author', authorRouter);
app.use('/posts', postRouter);
app.use('/comments', commentRouter);

// Any route that doesn't exist
app.use((req, res) => {
  res.status(404).json({ errors: [{ msg: 'Not found' }] });
});

// Any error thrown in a route ends up here
app.use((err, req, res, next) => {
  // The request body wasn't valid JSON: that's the client's mistake, not ours
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ errors: [{ msg: 'The request body is not valid JSON.' }] });
  }
  console.error(err);
  res.status(500).json({ errors: [{ msg: 'Something went wrong. Please try again.' }] });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Blog API running at http://localhost:${PORT}`));
