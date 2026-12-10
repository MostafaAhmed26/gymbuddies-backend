const express = require('express');
const cookieParser = require('cookie-parser');
const rateLimit = require('express-rate-limit');
const cors = require('cors');

const securityLogger = require('./middlewares/securityLogger');

const userRouter = require('./routes/userRoutes');
const authRouter = require('./routes/authRoutes');
const postRouter = require('./routes/postRoutes');
const commentRouter = require('./routes/commentRoutes');
const joinRequestRouter = require('./routes/joinRequestRoutes');
const preferenceRouter = require('./routes/preferenceRoutes');

const app = express(); 

// middleware for spam
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 5, // Limit each IP to 5 requests per windowMs
  message: 'Too many requests from this IP, please try again later.'
});
 
// middleware to read JSON data from requests
app.use(express.json());
app.use(cors({
  origin: 'http://127.0.0.1:5500',
  credentials: true
}));

app.use(cookieParser());
app.use(limiter); 
app.use(securityLogger);
app.use('/users', userRouter);
app.use('/auth', authRouter);
app.use('/posts', postRouter);
app.use('/comments', commentRouter);
app.use('/join-requests', joinRequestRouter);
app.use('/preferences', preferenceRouter);

module.exports = {
  app,
};