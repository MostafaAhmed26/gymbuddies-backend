const { db } = require('../db');

// like a post
const likePost = async (req, res) => {
    const postId = Number(req.params.id);

    if (!Number.isSafeInteger(postId) || postId <= 0) {
        return res.status(400).json({
            message: "Invalid post ID"
        });
    }

    try {
        const [posts] = await db.query('SELECT ID FROM POSTS WHERE ID = ?', [postId]);

        if (posts.length === 0) {
            return res.status(404).json({
                message: "Post not found"
            });
        }

        await db.query('INSERT INTO POST_LIKES (USER_ID, POST_ID) VALUES (?, ?)', [req.user.id, postId]);

        return res.status(201).json({
            message: "Post liked"
        });
    } catch (error) {
        if (error.code === 'ER_DUP_ENTRY') {
            return res.status(409).json({
                message: 'You already liked this post'
            });
        }

        return res.status(500).json({
            message: "Database error"
        });
    }
};

// remove like
const unlikePost = async (req, res) => {
    const postId = Number(req.params.id);

    if (!Number.isSafeInteger(postId) || postId <= 0) {
        return res.status(400).json({
            message: "Invalid post ID"
        });
    }

    try {
        const [result] = await db.query(
            'DELETE FROM POST_LIKES WHERE USER_ID = ? AND POST_ID = ?', [req.user.id, postId]);

        if (result.affectedRows === 0) {
            return res.status(404).json({
                message: "You have not liked this post"
            });
        }

        return res.status(200).json({
            message: "Like removed"
        });
    } catch (error) {
        return res.status(500).json({
            message: "Database error"
        });
    }
};

// who liked a post
const getPostLikes = async (req, res) => {
    const postId = Number(req.params.id);

    if (!Number.isSafeInteger(postId) || postId <= 0) {
        return res.status(400).json({
            message: "Invalid post ID"
        });
    }

    try {
        const query = `
            SELECT u.ID, u.USERNAME
            FROM POST_LIKES AS l
            INNER JOIN USERS AS u ON l.USER_ID = u.ID
            WHERE l.POST_ID = ?`;
        const [rows] = await db.query(query, [postId]);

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
    likePost,
    unlikePost,
    getPostLikes
};