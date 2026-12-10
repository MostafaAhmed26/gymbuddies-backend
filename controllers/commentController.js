const { db } = require('../db');

// comments with the writer's name
const getPostComments = async (req, res) => {
    const postId = Number(req.params.id);

    if (!Number.isSafeInteger(postId) || postId <= 0) {
        return res.status(400).json({
            message: "Invalid post ID"
        });
    }

    try {
        const query = `
            SELECT c.ID, c.BODY, c.CREATED_AT, c.USER_ID, u.USERNAME
            FROM COMMENTS AS c
            INNER JOIN USERS AS u ON c.USER_ID = u.ID
            WHERE c.POST_ID = ?
            ORDER BY c.CREATED_AT`;
        const [comments] = await db.query(query, [postId]);

        return res.status(200).json({
            status: "success",
            results: comments.length,
            data: comments
        });
    } catch (error) {
        return res.status(500).json({
            message: "Database error"
        });
    }
};

const addComment = async (req, res) => {
    const postId = Number(req.params.id);

    if (!Number.isSafeInteger(postId) || postId <= 0) {
        return res.status(400).json({
            message: "Invalid post ID"
        });
    }
    const { body } = req.body;

    if (typeof body !== 'string' || body.trim().length < 1 || body.trim().length > 300) {
        return res.status(400).json({
            message: "Comment must be 1-300 characters"
        });
    }

    try {
        const [posts] = await db.query('SELECT ID FROM POSTS WHERE ID = ?', [postId]);

        if (posts.length === 0) {
            return res.status(404).json({
                message: "Post not found"
            });
        }

        const query = 'INSERT INTO COMMENTS (USER_ID, POST_ID, BODY) VALUES (?, ?, ?)';
        const [result] = await db.query(query, [req.user.id, postId, body.trim()]);

        const [newComment] = await db.query('SELECT * FROM COMMENTS WHERE ID = ?', [result.insertId]);

        return res.status(201).json({
            message: "Comment added successfully",
            data: newComment[0]
        });
    } catch (error) {
        return res.status(500).json({
            message: "Database error"
        });
    }
};

const deleteComment = async (req, res) => {
    const id = Number(req.params.id);

    if (!Number.isSafeInteger(id) || id <= 0) {
        return res.status(400).json({
            message: "Invalid comment ID"
        });
    }

    try {
        const [comments] = await db.query('SELECT ID, USER_ID FROM COMMENTS WHERE ID = ?', [id]);

        if (comments.length === 0) {
            return res.status(404).json({
                message: "Comment not found"
            });
        }

        if (comments[0].USER_ID !== req.user.id && req.user.role !== 'admin') {
            return res.status(403).json({
                message: "You can only delete your own comments"
            });
        }

        await db.query('DELETE FROM COMMENTS WHERE ID = ?', [id]);

        return res.status(200).json({
            message: "Comment deleted successfully"
        });
    } catch (error) {
        return res.status(500).json({
            message: "Database error"
        });
    }
};

module.exports = {
    getPostComments,
    addComment,
    deleteComment
};