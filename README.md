# GymBuddies Backend

GymBuddies is a social fitness app where people post gym sessions they're planning (which gym, when, and how many spots are free). Other users can like or comment on a session and ask to join it, and the person hosting decides whether to accept them.

This repo is the backend for it. It's an Express REST API that talks to a MySQL database and sends/receives JSON. It was built on top of the KH5041CMD `web-backend-base` starter.

## Use cases

1. Manage session posts: users can create, view, edit and delete their own posts. Admins can delete any post.
2. Like and comment: users can like or unlike a post, see who liked it and leave comments. Admins can delete any comment.
3. Join a session: users can ask to join someone's session, the host accepts or declines, and the user can cancel their request.

The starter's login system (register, login, logout with a JWT cookie) and admin user management are kept. There is also a cookie that remembers the user's theme.

## Packages used

Only the packages that came with the starter: express, mysql2, bcrypt, jsonwebtoken, cookie-parser, cors, express-rate-limit and dotenv.

## How to run it

1. Install Node.js (LTS), MySQL Server 8 and MySQL Workbench.
2. In Workbench, run `CREATE DATABASE gymbuddies;`
3. Copy `.env.example` to a new file called `.env` and put in your MySQL username and password, `DB_NAME=gymbuddies` and a long random `JWT_SECRET`.
4. Open a terminal in the project folder and run `npm install`, then `node server.js`.
5. On the first run the server creates the tables and adds some sample data. It runs on http://localhost:5000.

Test accounts:
- admin@gymbuddies.test / Admin#2026
- sara@gymbuddies.test, omar@gymbuddies.test, mona@gymbuddies.test / User#2026

## Project structure

- server.js: creates the tables, inserts the sample data and starts the server
- index.js: sets up the Express app, middleware and routes
- db.js: MySQL connection pool and the CREATE TABLE queries
- routes/: connects each URL to its middleware and controller
- controllers/: the logic and SQL for each request
- middlewares/: verifyToken, verifyAdmin and validatePost
- utils/: input validators and signToken

## Endpoints

Auth (anyone)
- POST /auth/register
- POST /auth/login
- POST /auth/logout

Users (admin only)
- GET, POST /users
- GET, PUT, DELETE /users/:id

Posts (logged in users)
- GET, POST /posts
- GET, DELETE /posts/last-viewed (uses the lastViewedPost cookie)
- GET /posts/:id
- PUT /posts/:id (only the host of the post)
- DELETE /posts/:id (the host or an admin)

Likes and comments (logged in users)
- POST, DELETE, GET /posts/:id/likes
- GET, POST /posts/:id/comments
- DELETE /comments/:id (whoever wrote it, or an admin)

Join requests (logged in users)
- POST /posts/:id/join-requests (ask to join)
- GET /posts/:id/join-requests (only the host)
- PUT /join-requests/:id (the host sends `{ "status": "accepted" }` or `{ "status": "declined" }`)
- DELETE /join-requests/:id (the user who sent the request)

Preferences (anyone)
- GET, PUT /preferences (saves the theme cookie)

## Security

Passwords are hashed with bcrypt before they're stored. After logging in, the JWT is kept in an HttpOnly cookie called `jwt` that expires after an hour. All the queries I wrote use `?` placeholders so user input can't change the SQL. Inputs are validated before anything is saved, requests are rate limited, and users get a 403 if they try to edit or delete something that isn't theirs.