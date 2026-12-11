const limiter = require('express-rate-limit');

const ratelimit = limiter.rateLimit({
    windowMs: 5 * 60 * 1000,
    limit: 10,
    message: "Too many attempts. Please try again after 5 minutes."
});

module.exports = ratelimit;