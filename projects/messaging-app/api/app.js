require('dotenv').config({ quiet: true });
const express = require('express');
const cors = require('cors');
const authRouter = require('./routes/authRouter');
const userRouter = require('./routes/userRouter');
const conversationRouter = require('./routes/conversationRouter');
const messageRouter = require('./routes/messageRouter');

// Without a secret, anyone could make their own valid login tokens
if (!process.env.JWT_SECRET) {
  throw new Error('JWT_SECRET is missing. Copy .env.example to .env and set it.');
}

const app = express();

// Only the client may call this API from a browser
app.use(cors({ origin: process.env.CLIENT_ORIGIN }));
app.use(express.json());

app.get('/', (req, res) => {
  res.json({ message: 'Messaging API is running' });
});

app.use('/auth', authRouter);
app.use('/users', userRouter);
app.use('/conversations', conversationRouter);
app.use('/messages', messageRouter);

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

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => console.log(`Messaging API running at http://localhost:${PORT}`));
