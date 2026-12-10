const mysql = require("mysql2/promise");
const dotenv = require("dotenv");
dotenv.config();

const db = mysql.createPool({
    host: "localhost",
    port: 3306,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME
}); // configs

// Create User Table
const createUserTable = `CREATE TABLE IF NOT EXISTS USERS (
        ID INT AUTO_INCREMENT PRIMARY KEY,
        USERNAME VARCHAR(255) NOT NULL,
        EMAIL VARCHAR(255) UNIQUE NOT NULL,
        PASSWORD VARCHAR(255) NOT NULL,
        ROLE ENUM('admin', 'user') NOT NULL DEFAULT 'user',
        MANAGER_ID INT NULL,
        FOREIGN KEY (MANAGER_ID) REFERENCES USERS(ID)
    );
`;

// session post
const createPostTable = `CREATE TABLE IF NOT EXISTS POSTS (
        ID INT AUTO_INCREMENT PRIMARY KEY,
        USER_ID INT NOT NULL,
        TITLE VARCHAR(100) NOT NULL,
        DESCRIPTION VARCHAR(500) NOT NULL,
        GYM_NAME VARCHAR(100) NOT NULL,
        SESSION_DATE DATETIME NOT NULL,
        SPOTS INT NOT NULL CHECK (SPOTS BETWEEN 1 AND 10),
        FOREIGN KEY (USER_ID) REFERENCES USERS(ID) ON DELETE CASCADE
)`;

// likes
const createLikeTable = `CREATE TABLE IF NOT EXISTS POST_LIKES (
        ID INT AUTO_INCREMENT PRIMARY KEY,
        USER_ID INT NOT NULL,
        POST_ID INT NOT NULL,
        FOREIGN KEY (USER_ID) REFERENCES USERS(ID) ON DELETE CASCADE,
        FOREIGN KEY (POST_ID) REFERENCES POSTS(ID) ON DELETE CASCADE,
        UNIQUE (USER_ID, POST_ID)
)`;

// comments
const createCommentTable = `CREATE TABLE IF NOT EXISTS COMMENTS (
        ID INT AUTO_INCREMENT PRIMARY KEY,
        USER_ID INT NOT NULL,
        POST_ID INT NOT NULL,
        BODY VARCHAR(300) NOT NULL,
        CREATED_AT TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (USER_ID) REFERENCES USERS(ID) ON DELETE CASCADE,
        FOREIGN KEY (POST_ID) REFERENCES POSTS(ID) ON DELETE CASCADE
)`;

const createJoinRequestTable = `CREATE TABLE IF NOT EXISTS JOIN_REQUESTS (
        ID INT AUTO_INCREMENT PRIMARY KEY,
        USER_ID INT NOT NULL,
        POST_ID INT NOT NULL,
        STATUS ENUM('pending', 'accepted', 'declined') NOT NULL DEFAULT 'pending',
        FOREIGN KEY (USER_ID) REFERENCES USERS(ID) ON DELETE CASCADE,
        FOREIGN KEY (POST_ID) REFERENCES POSTS(ID) ON DELETE CASCADE,
        UNIQUE (USER_ID, POST_ID)
)`;

module.exports = {
    db,
    createUserTable,
    createPostTable,
    createLikeTable,
    createCommentTable,
    createJoinRequestTable
}