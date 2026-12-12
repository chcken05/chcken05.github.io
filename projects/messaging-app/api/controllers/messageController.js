const { body, validationResult } = require('express-validator');
const prisma = require('../db/prisma');
const publicUserFields = require('./publicUser');

// How many messages to load when a chat opens
const CHAT_LIMIT = 100;

// GET /conversations: everyone you've talked to, newest chat first, with the last message
async function listConversations(req, res) {
  const me = req.user.id;
  const messages = await prisma.message.findMany({
    where: { OR: [{ senderId: me }, { recipientId: me }] },
    orderBy: { id: 'desc' },
    include: { sender: { select: publicUserFields }, recipient: { select: publicUserFields } },
  });

  // Messages are newest first, so the first one we see for each person is the last message
  const conversations = [];
  const seen = new Set();
  for (const message of messages) {
    const otherUser = message.senderId === me ? message.recipient : message.sender;
    if (seen.has(otherUser.id)) continue;
    seen.add(otherUser.id);
    conversations.push({
      user: otherUser,
      lastMessage: { id: message.id, body: message.body, createdAt: message.createdAt, senderId: message.senderId },
    });
  }
  res.json(conversations);
}

// Finds the user in /messages/:username. Sends an error and returns null if they can't be messaged.
async function findChatPartner(req, res) {
  const otherUser = await prisma.user.findUnique({
    where: { username: req.params.username.toLowerCase() },
    select: publicUserFields,
  });
  if (!otherUser) {
    res.status(404).json({ errors: [{ msg: 'User not found' }] });
    return null;
  }
  if (otherUser.id === req.user.id) {
    res.status(400).json({ errors: [{ msg: "You can't message yourself." }] });
    return null;
  }
  return otherUser;
}

// GET /messages/:username: the chat between you and one person, oldest first.
// With ?after=<message id> it only sends newer messages. The client uses this to check for new ones every few seconds.
async function getChat(req, res) {
  const otherUser = await findChatPartner(req, res);
  if (!otherUser) return;

  const me = req.user.id;
  const betweenUs = {
    OR: [
      { senderId: me, recipientId: otherUser.id },
      { senderId: otherUser.id, recipientId: me },
    ],
  };

  const after = Number(req.query.after);
  let messages;
  if (Number.isInteger(after) && after > 0) {
    messages = await prisma.message.findMany({
      where: { ...betweenUs, id: { gt: after } },
      orderBy: { id: 'asc' },
    });
  } else {
    // The newest messages, then flip them so the oldest is at the top
    messages = await prisma.message.findMany({
      where: betweenUs,
      orderBy: { id: 'desc' },
      take: CHAT_LIMIT,
    });
    messages.reverse();
  }
  res.json({ user: otherUser, messages });
}

const validateMessage = [
  body('body').trim().notEmpty().withMessage('Message can’t be empty.')
    .isLength({ max: 2000 }).withMessage('Message must be 2000 characters or fewer.'),
];

// POST /messages/:username: send a message
async function sendMessage(req, res) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  const otherUser = await findChatPartner(req, res);
  if (!otherUser) return;

  const message = await prisma.message.create({
    data: { body: req.body.body, senderId: req.user.id, recipientId: otherUser.id },
  });
  res.status(201).json(message);
}

module.exports = {
  listConversations,
  getChat,
  sendMessage: [validateMessage, sendMessage],
};
