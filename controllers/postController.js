const { db } = require('../db');

// every post has a host
const retrieveAllPosts = async (req, res) => {
    try {
        const query = `SELECT p.ID, p.USER_ID, u.USERNAME, p.TITLE, p.DESCRIPTION, p.GYM_NAME,
            p.SESSION_DATE, p.SPOTS
            FROM POSTS AS p
            INNER JOIN USERS AS u ON p.USER_ID = u.ID
            ORDER BY p.SESSION_DATE`;
        const [posts] = await db.query(query);

        return res.status(200).json({
            status: "success",
            results: posts.length,
            data: posts
        });
    } catch (error) {
        return res.status(500).json({
            message: 'Database error',
        });
    }
};

// user creates a post
const createPost = async (req, res) => {
    const { title, description, gymName, sessionDate, spots } = req.body;

    try {
        const query = `INSERT INTO POSTS (USER_ID, TITLE, DESCRIPTION, GYM_NAME, SESSION_DATE, SPOTS)
            VALUES (?, ?, ?, ?, ?, ?)`;
        const [result] = await db.query(query, [
            req.user.id, title.trim(), description.trim(), gymName.trim(), new Date(sessionDate), spots
        ]);

        const [newPost] = await db.query("SELECT * FROM POSTS WHERE ID = ?", [result.insertId]);

        return res.status(201).json({
            message: "Post created successfully",
            data: newPost[0]
        });
    } catch (error) {
        return res.status(500).json({
            message: "Database error"
        });
    }
};

module.exports = {
    createPost,
    retrieveAllPosts
};