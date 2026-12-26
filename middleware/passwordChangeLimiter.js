const { rateLimit } = require("express-rate-limit");

// 10 failed password changes per 15 minutes for each account. Use after requireLogin.
const passwordChangeLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: (req) => String(req.user.id),
  skipSuccessfulRequests: true,
  handler: (req, res) =>
    res.status(429).send({ error: "Too many tries. Try again in 15 minutes." }),
});

module.exports = passwordChangeLimiter;
