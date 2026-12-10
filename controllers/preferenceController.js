// Preferences stored in a cookie not database
const themes = ['light', 'dark'];

const getPreferences = (req, res) => {
    const theme = themes.includes(req.cookies.theme) ? req.cookies.theme : 'light';

    return res.status(200).json({
        data: {
            theme: theme
        }
    });
};

const savePreferences = (req, res) => {
    const { theme } = req.body;

    if (!themes.includes(theme)) {
        return res.status(400).json({
            message: "theme must be light or dark"
        });
    }

    res.cookie('theme', theme, {
        maxAge: 30 * 24 * 60 * 60 * 1000, 
        httpOnly: false, 
        secure: false,
        sameSite: 'lax'
    });

    return res.status(200).json({
        message: "Preferences saved",
        data: {
            theme: theme
        }
    });
};

module.exports = {
    getPreferences,
    savePreferences
};