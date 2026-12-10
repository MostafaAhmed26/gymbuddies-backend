const express = require('express');
const {
    createPost,
    retrieveAllPosts,
    retrievePostById,
    getLastViewedPost,
    clearLastViewedPost,
    updatePost,
    deletePost
} = require('../controllers/postController');

const { verifyToken } = require('../middlewares/authMiddlewares');
const { validatePost } = require('../middlewares/validatePost');

const postRouter = express.Router();

postRouter.post('/', verifyToken, validatePost, createPost);
postRouter.get('/', verifyToken, retrieveAllPosts);
postRouter.get('/:id', verifyToken, retrievePostById);
postRouter.put('/:id', verifyToken, updatePost);
postRouter.delete('/:id', verifyToken, deletePost);

postRouter.get('/last-viewed', verifyToken, getLastViewedPost);
postRouter.delete('/last-viewed', verifyToken, clearLastViewedPost);

module.exports = postRouter;