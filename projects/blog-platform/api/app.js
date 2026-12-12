require('dotenv').config({ quiet: true });
const express = require('express');
const cors = require('cors');
const postRouter = require('./routes/postRouter');

const app = express();

// Only the reader site and the author dashboard may call this API from a browser
app.use(cors({ origin: process.env.CLIENT_ORIGINS.split(',') }));
app.use(express.json());

app.get('/', (req, res) => {
  res.json({ message: 'Blog API is running' });
});

app.use('/posts', postRouter);

// Any route that doesn't exist
app.use((req, res) => {
  res.status(404).json({ errors: [{ msg: 'Not found' }] });
});

// Any error thrown in a route ends up here
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ errors: [{ msg: 'Something went wrong. Please try again.' }] });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Blog API running at http://localhost:${PORT}`));
