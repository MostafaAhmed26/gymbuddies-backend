const express = require('express');
const { deleteComment } = require('../controllers/commentController');

const { verifyToken } = require('../middlewares/authMiddlewares');

const commentRouter = express.Router();

commentRouter.delete('/:id', verifyToken, deleteComment);

module.exports = commentRouter;