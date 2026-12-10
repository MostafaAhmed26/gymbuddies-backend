const { db } = require('../db');
const { checkPost } = require('../middlewares/validatePost');

// every post has a host
const retrieveAllPosts = async (req, res) => {
    try {
        const query = `SELECT p.ID, p.USER_ID, u.USERNAME, p.TITLE, p.DESCRIPTION, p.GYM_NAME,
            p.SESSION_DATE, p.SPOTS, COUNT(l.ID) AS LIKE_COUNT
            FROM POSTS AS p
            INNER JOIN USERS AS u ON p.USER_ID = u.ID
            LEFT JOIN POST_LIKES AS l ON p.ID = l.POST_ID
            GROUP BY p.ID, u.USERNAME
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

const updatePost = async (req, res) => {
    const id = Number(req.params.id);
    const { title, description, gymName, sessionDate, spots } = req.body;

    if (!Number.isSafeInteger(id) || id <= 0) {
        return res.status(400).json({
            message: "Invalid post ID"
        });
    }

    if (!title && !description && !gymName && !sessionDate && !spots) {
        return res.status(400).json({
            message: "Please provide at least one field to update."
        });
    }

    try {
        const [posts] = await db.query("SELECT * FROM POSTS WHERE ID = ?", [id]);

        if (posts.length === 0) {
            return res.status(404).json({
                message: "Post not found"
            });
        }

        if (posts[0].USER_ID !== req.user.id) {
            return res.status(403).json({
                message: "You can only edit your own posts"
            });
        }

        const updatedPost = {
            title: title || posts[0].TITLE,
            description: description || posts[0].DESCRIPTION,
            gymName: gymName || posts[0].GYM_NAME,
            sessionDate: sessionDate || posts[0].SESSION_DATE,
            spots: spots || posts[0].SPOTS
        };

        const postError = checkPost(updatedPost);
        if (postError) {
            return res.status(400).json({
                message: postError
            });
        }

        const [accepted] = await db.query(
            "SELECT COUNT(*) AS TOTAL FROM JOIN_REQUESTS WHERE POST_ID = ? AND STATUS = 'accepted'", [id]);

        if (updatedPost.spots < accepted[0].TOTAL) {
            return res.status(400).json({
                message: "Spots cannot be less than the people already accepted"
            });
        }

        const query = `UPDATE POSTS
            SET TITLE = ?, DESCRIPTION = ?, GYM_NAME = ?, SESSION_DATE = ?, SPOTS = ?
            WHERE ID = ?`;
        await db.query(query, [
            updatedPost.title.trim(), updatedPost.description.trim(), updatedPost.gymName.trim(),
            new Date(updatedPost.sessionDate), updatedPost.spots, id
        ]);

        const [result] = await db.query("SELECT * FROM POSTS WHERE ID = ?", [id]);

        return res.status(200).json({
            message: "Post updated successfully",
            data: result[0]
        });
    } catch (error) {
        return res.status(500).json({
            message: "Database error"
        });
    }
};

// delete
const deletePost = async (req, res) => {
    const id = Number(req.params.id);

    if (!Number.isSafeInteger(id) || id <= 0) {
        return res.status(400).json({
            message: "Invalid post ID"
        });
    }

    try {
        const [posts] = await db.query("SELECT ID, USER_ID FROM POSTS WHERE ID = ?", [id]);

        if (posts.length === 0) {
            return res.status(404).json({
                message: "Post not found"
            });
        }

        if (posts[0].USER_ID !== req.user.id && req.user.role !== 'admin') {
            return res.status(403).json({
                message: "You can only delete your own posts"
            });
        }

        // deletes the post's likes and comments
        await db.query("DELETE FROM POSTS WHERE ID = ?", [id]);

        return res.status(200).json({
            message: "Post deleted successfully"
        });
    } catch (error) {
        return res.status(500).json({
            message: "Database error"
        });
    }
};

const getMyPostReport = async (req, res) => {
    try {
        const query = `SELECT p.ID, p.TITLE, p.SESSION_DATE, COUNT(l.ID) AS LIKE_COUNT
            FROM POSTS AS p
            LEFT JOIN POST_LIKES AS l ON p.ID = l.POST_ID
            WHERE p.USER_ID = ?
            GROUP BY p.ID`;
        const [rows] = await db.query(query, [req.user.id]);

        return res.status(200).json({
            status: "success",
            results: rows.length,
            data: rows
        });
    } catch (error) {
        return res.status(500).json({
            message: "Database error"
        });
    }
};

module.exports = {
    createPost,
    retrieveAllPosts,
    retrievePostById,
    getLastViewedPost,
    clearLastViewedPost,
    updatePost,
    deletePost,
    getMyPostReport
};