const express = require('express');
const {
    createPost,
    retrieveAllPosts,
    retrievePostById,
    getLastViewedPost,
    clearLastViewedPost,
    updatePost,
    deletePost,
    getMyPostReport
} = require('../controllers/postController');
const { likePost, unlikePost, getPostLikes } = require('../controllers/likeController');
const { getPostComments, addComment } = require('../controllers/commentController');
const { requestToJoin, getJoinRequests } = require('../controllers/joinRequestController');

const { verifyToken } = require('../middlewares/authMiddlewares');
const { validatePost } = require('../middlewares/validatePost');

const postRouter = express.Router();

postRouter.get('/last-viewed', verifyToken, getLastViewedPost);
postRouter.delete('/last-viewed', verifyToken, clearLastViewedPost);
postRouter.get('/my-report', verifyToken, getMyPostReport);

postRouter.post('/', verifyToken, validatePost, createPost);
postRouter.get('/', verifyToken, retrieveAllPosts);
postRouter.get('/:id', verifyToken, retrievePostById);
postRouter.put('/:id', verifyToken, updatePost);
postRouter.delete('/:id', verifyToken, deletePost);

postRouter.post('/:id/likes', verifyToken, likePost);
postRouter.delete('/:id/likes', verifyToken, unlikePost);
postRouter.get('/:id/likes', verifyToken, getPostLikes);
postRouter.get('/:id/comments', verifyToken, getPostComments);
postRouter.post('/:id/comments', verifyToken, addComment);

postRouter.post('/:id/join-requests', verifyToken, requestToJoin);
postRouter.get('/:id/join-requests', verifyToken, getJoinRequests);

module.exports = postRouter;