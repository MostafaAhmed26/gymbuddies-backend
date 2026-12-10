const express = require('express');
const {
    createPost
} = require('../controllers/postController');

const { verifyToken } = require('../middlewares/authMiddlewares');
const { validatePost } = require('../middlewares/validatePost');

const postRouter = express.Router();
postRouter.post('/', verifyToken, validatePost, createPost);

module.exports = postRouter;