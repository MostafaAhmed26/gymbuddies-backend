const checkPost = (post) => {
    const { title, description, gymName, sessionDate, spots } = post;

    if (typeof title !== 'string' || title.trim().length < 3 || title.trim().length > 100) {
        return "title must be 3-100 characters";
    }

    if (typeof description !== 'string' || description.trim().length < 5 || description.trim().length > 500) {
        return "description must be 5-500 characters";
    }

    if (typeof gymName !== 'string' || gymName.trim().length < 2 || gymName.trim().length > 100) {
        return "gymName must be 2-100 characters";
    }

    const date = new Date(sessionDate);
    if (!sessionDate || isNaN(date.getTime()) || date <= new Date()) {
        return "sessionDate must be a valid date in the future";
    }

    if (!Number.isInteger(spots) || spots < 1 || spots > 10) {
        return "spots must be a whole number from 1 to 10";
    }

    return null;
};

const validatePost = (req, res, next) => {
    const error = checkPost(req.body);

    if (error) {
        return res.status(400).json({
            message: error
        });
    }

    next();
};

module.exports = {
    validatePost,
    checkPost
};