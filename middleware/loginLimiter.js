const { rateLimit, ipKeyGenerator } = require("express-rate-limit");

// 10 failed logins per 15 minutes for the same account from the same address
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: (req) =>
    `${ipKeyGenerator(req.ip)}|${String(req.body.email).trim().toLowerCase()}`,
  skipSuccessfulRequests: true,
  requestWasSuccessful: (req, res) => res.locals.loginOk === true,
  handler: (req, res) =>
    res.status(429).send({ error: "Too many failed logins. Try again in 15 minutes." }),
});

module.exports = loginLimiter;
