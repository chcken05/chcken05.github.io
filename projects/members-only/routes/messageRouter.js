const { Router } = require('express');
const messageController = require('../controllers/messageController');
const { isAuth } = require('./authMiddleware');

const messageRouter = Router();

messageRouter.get('/', messageController.messageList);
messageRouter.get('/messages/new', isAuth, messageController.newMessageGet);
messageRouter.post('/messages/new', isAuth, messageController.newMessagePost);

module.exports = messageRouter;
