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

const retrievePostById = async (req, res) => {
    const id = Number(req.params.id);

    if (!Number.isSafeInteger(id) || id <= 0) {
        return res.status(400).json({
            message: "Invalid post ID"
        });
    }

    try {
        const query = `SELECT p.ID, p.USER_ID, u.USERNAME, p.TITLE, p.DESCRIPTION, p.GYM_NAME,
            p.SESSION_DATE, p.SPOTS
            FROM POSTS AS p
            INNER JOIN USERS AS u ON p.USER_ID = u.ID
            WHERE p.ID = ?`;
        const [posts] = await db.query(query, [id]);

        if (posts.length === 0) {
            return res.status(404).json({
                message: "Post not found"
            });
        }

        // remember last viewed post
        res.cookie('lastViewedPost', String(id), {
            maxAge: 24 * 60 * 60 * 1000, 
            httpOnly: true,
            secure: false, 
            sameSite: 'lax'
        });

        return res.status(200).json({
            data: posts[0]
        });

    } catch (error) {
        return res.status(500).json({
            message: "Database error"
        });
    }
};

const getLastViewedPost = async (req, res) => {
    const id = Number(req.cookies.lastViewedPost);

    if (!Number.isSafeInteger(id) || id <= 0) {
        return res.status(400).json({
            message: "No valid last viewed post"
        });
    }

    try {
        const query = "SELECT * FROM POSTS WHERE ID = ?";
        const [posts] = await db.query(query, [id]);

        if (posts.length === 0) {
            return res.status(404).json({
                message: "Post not found"
            });
        }

        return res.status(200).json({
            data: posts[0]
        });

    } catch (error) {
        return res.status(500).json({
            message: "Database error"
        });
    }
};

const clearLastViewedPost = (req, res) => {
    res.clearCookie('lastViewedPost', {
        httpOnly: true,
        secure: false, 
        sameSite: 'lax'
    });

    return res.status(200).json({
        message: "Last viewed post cleared"
    });
};

module.exports = {
    createPost,
    retrieveAllPosts,
    retrievePostById,
    getLastViewedPost,
    clearLastViewedPost
};