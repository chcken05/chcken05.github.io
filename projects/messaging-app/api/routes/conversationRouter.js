const { Router } = require('express');
const messageController = require('../controllers/messageController');
const requireAuth = require('./requireAuth');

const conversationRouter = Router();

conversationRouter.get('/', requireAuth, messageController.listConversations);

module.exports = conversationRouter;
