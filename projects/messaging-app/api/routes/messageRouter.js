const { Router } = require('express');
const messageController = require('../controllers/messageController');
const requireAuth = require('./requireAuth');

const messageRouter = Router();

messageRouter.use(requireAuth);
messageRouter.get('/:username', messageController.getChat);
messageRouter.post('/:username', messageController.sendMessage);

module.exports = messageRouter;
