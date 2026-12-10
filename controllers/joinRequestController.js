const { db } = require('../db');

// ask to join session
const requestToJoin = async (req, res) => {
    const postId = Number(req.params.id);

    if (!Number.isSafeInteger(postId) || postId <= 0) {
        return res.status(400).json({
            message: "Invalid post ID"
        });
    }

    try {
        const [posts] = await db.query('SELECT ID, USER_ID, SESSION_DATE, SPOTS FROM POSTS WHERE ID = ?', [postId]);

        if (posts.length === 0) {
            return res.status(404).json({
                message: "Post not found"
            });
        }

        const post = posts[0];

        if (post.USER_ID === req.user.id) {
            return res.status(403).json({
                message: "You cannot join your own session"
            });
        }

        if (new Date(post.SESSION_DATE) <= new Date()) {
            return res.status(400).json({
                message: "This session has already started"
            });
        }

        // Check if there's a free spot
        const [accepted] = await db.query(
            "SELECT COUNT(*) AS TOTAL FROM JOIN_REQUESTS WHERE POST_ID = ? AND STATUS = 'accepted'", [postId]);

        if (accepted[0].TOTAL >= post.SPOTS) {
            return res.status(409).json({
                message: "This session is full"
            });
        }

        const [result] = await db.query(
            'INSERT INTO JOIN_REQUESTS (USER_ID, POST_ID) VALUES (?, ?)', [req.user.id, postId]);

        const [newRequest] = await db.query('SELECT * FROM JOIN_REQUESTS WHERE ID = ?', [result.insertId]);

        return res.status(201).json({
            message: "Join request sent",
            data: newRequest[0]
        });
    } catch (error) {
        if (error.code === 'ER_DUP_ENTRY') {
            return res.status(409).json({
                message: 'You already asked to join this session'
            });
        }

        return res.status(500).json({
            message: "Database error"
        });
    }
};

// only host sees who asked
const getJoinRequests = async (req, res) => {
    const postId = Number(req.params.id);

    if (!Number.isSafeInteger(postId) || postId <= 0) {
        return res.status(400).json({
            message: "Invalid post ID"
        });
    }

    try {
        const [posts] = await db.query('SELECT ID, USER_ID FROM POSTS WHERE ID = ?', [postId]);

        if (posts.length === 0) {
            return res.status(404).json({
                message: "Post not found"
            });
        }

        if (posts[0].USER_ID !== req.user.id) {
            return res.status(403).json({
                message: "Only the host can see the join requests"
            });
        }

        const query = `
            SELECT j.ID, j.STATUS, j.USER_ID, u.USERNAME
            FROM JOIN_REQUESTS AS j
            INNER JOIN USERS AS u ON j.USER_ID = u.ID
            WHERE j.POST_ID = ?`;
        const [requests] = await db.query(query, [postId]);

        return res.status(200).json({
            status: "success",
            results: requests.length,
            data: requests
        });
    } catch (error) {
        return res.status(500).json({
            message: "Database error"
        });
    }
};

const respondToRequest = async (req, res) => {
    const id = Number(req.params.id);

    if (!Number.isSafeInteger(id) || id <= 0) {
        return res.status(400).json({
            message: "Invalid request ID"
        });
    }

    const { status } = req.body;

    if (status !== 'accepted' && status !== 'declined') {
        return res.status(400).json({
            message: "status must be accepted or declined"
        });
    }

    try {
        const query = `
            SELECT j.ID, j.STATUS, j.POST_ID, p.USER_ID AS HOST_ID, p.SPOTS
            FROM JOIN_REQUESTS AS j
            INNER JOIN POSTS AS p ON j.POST_ID = p.ID
            WHERE j.ID = ?`;
        const [requests] = await db.query(query, [id]);

        if (requests.length === 0) {
            return res.status(404).json({
                message: "Join request not found"
            });
        }

        const request = requests[0];

        if (request.HOST_ID !== req.user.id) {
            return res.status(403).json({
                message: "Only the host can answer this request"
            });
        }

        if (request.STATUS !== 'pending') {
            return res.status(409).json({
                message: "This request was already answered"
            });
        }

        if (status === 'accepted') {
            const [accepted] = await db.query(
                "SELECT COUNT(*) AS TOTAL FROM JOIN_REQUESTS WHERE POST_ID = ? AND STATUS = 'accepted'", [request.POST_ID]);

            if (accepted[0].TOTAL >= request.SPOTS) {
                return res.status(409).json({
                    message: "This session is full"
                });
            }
        }

        await db.query('UPDATE JOIN_REQUESTS SET STATUS = ? WHERE ID = ?', [status, id]);

        const [updated] = await db.query('SELECT * FROM JOIN_REQUESTS WHERE ID = ?', [id]);

        return res.status(200).json({
            message: `Request ${status}`,
            data: updated[0]
        });
    } catch (error) {
        return res.status(500).json({
            message: "Database error"
        });
    }
};

// person who asked cancels
const cancelRequest = async (req, res) => {
    const id = Number(req.params.id);

    if (!Number.isSafeInteger(id) || id <= 0) {
        return res.status(400).json({
            message: "Invalid request ID"
        });
    }

    try {
        const [requests] = await db.query('SELECT ID, USER_ID FROM JOIN_REQUESTS WHERE ID = ?', [id]);

        if (requests.length === 0) {
            return res.status(404).json({
                message: "Join request not found"
            });
        }

        if (requests[0].USER_ID !== req.user.id) {
            return res.status(403).json({
                message: "You can only cancel your own request"
            });
        }

        await db.query('DELETE FROM JOIN_REQUESTS WHERE ID = ?', [id]);

        return res.status(200).json({
            message: "Join request cancelled"
        });
    } catch (error) {
        return res.status(500).json({
            message: "Database error"
        });
    }
};

module.exports = {
    requestToJoin,
    getJoinRequests,
    respondToRequest,
    cancelRequest
};