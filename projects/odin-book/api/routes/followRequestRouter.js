const { Router } = require('express');
const userController = require('../controllers/userController');

const followRequestRouter = Router();

followRequestRouter.get('/', userController.listRequests);
followRequestRouter.post('/:username/accept', userController.acceptRequest);
followRequestRouter.delete('/:username', userController.declineRequest);

module.exports = followRequestRouter;
