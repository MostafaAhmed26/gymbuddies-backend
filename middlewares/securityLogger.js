const fs = require('fs');

const securityLogger = (req, res, next) => {
    res.on('finish', () => {
        let event = '';

        if (req.originalUrl === '/auth/login' && res.statusCode === 200) {
            event = 'LOGIN_SUCCESS';
        } else if (req.originalUrl === '/auth/login' && res.statusCode === 401) {
            event = 'LOGIN_FAILED';
        } else if (res.statusCode === 401) {
            event = 'NOT_LOGGED_IN';
        } else if (res.statusCode === 403) {
            event = 'ACCESS_DENIED';
        } else if (res.statusCode === 429) {
            event = 'TOO_MANY_REQUESTS';
        }

        if (event !== '') {
            const line = `${new Date().toISOString()} ${event} ${req.method} ${req.originalUrl} ip=${req.ip}\n`;
            fs.mkdirSync('logs', { recursive: true });
            fs.appendFileSync('logs/security.log', line);
        }
    });

    next();
};

module.exports = securityLogger;