const express = require('express');
const {
    registerUser, 
    loginUser,
    logoutUser,
    getMe
} = require('../controllers/authController');
const { verifyToken } = require('../middlewares/authMiddlewares');

const authRouter = express.Router();

// Register a new user
authRouter.post('/register', registerUser);

// Login a user
authRouter.post('/login', loginUser);

// Logout a user
authRouter.post('/logout', logoutUser);

authRouter.get('/me', verifyToken, getMe);

module.exports = authRouter;