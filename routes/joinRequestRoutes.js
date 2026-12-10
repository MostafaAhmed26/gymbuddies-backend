const express = require('express');
const { respondToRequest, cancelRequest } = require('../controllers/joinRequestController');

const { verifyToken } = require('../middlewares/authMiddlewares');

const joinRequestRouter = express.Router();

joinRequestRouter.put('/:id', verifyToken, respondToRequest);
joinRequestRouter.delete('/:id', verifyToken, cancelRequest);

module.exports = joinRequestRouter;