const express = require('express');
const {
    createPost,
    retrieveAllPosts
} = require('../controllers/postController');

const { verifyToken } = require('../middlewares/authMiddlewares');
const { validatePost } = require('../middlewares/validatePost');

const postRouter = express.Router();

postRouter.post('/', verifyToken, validatePost, createPost);
postRouter.get('/', verifyToken, retrieveAllPosts);

module.exports = postRouter;