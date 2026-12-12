const { body, validationResult } = require('express-validator');
const db = require('../db/queries');

async function messageList(req, res) {
  const messages = await db.getAllMessages();
  res.render('index', { title: 'Home', messages });
}

function newMessageGet(req, res) {
  res.render('new-message', { title: 'New message', errors: [], values: {} });
}

const validateMessage = [
  body('title').trim().notEmpty().withMessage('Title is required.')
    .isLength({ max: 100 }).withMessage('Title must be 100 characters or fewer.'),
  body('text').trim().notEmpty().withMessage('Message is required.')
    .isLength({ max: 2000 }).withMessage('Message must be 2000 characters or fewer.'),
];

async function newMessagePost(req, res) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).render('new-message', {
      title: 'New message',
      errors: errors.array(),
      values: req.body,
    });
  }
  await db.createMessage(req.body.title, req.body.text, req.user.id);
  res.redirect('/');
}

async function deleteMessagePost(req, res) {
  await db.deleteMessage(req.params.id);
  res.redirect('/');
}

module.exports = {
  messageList,
  deleteMessagePost,
  newMessageGet,
  newMessagePost: [validateMessage, newMessagePost],
};
