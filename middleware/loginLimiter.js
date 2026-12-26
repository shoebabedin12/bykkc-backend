const { rateLimit, ipKeyGenerator } = require("express-rate-limit");

const keyFor = (req, email) => `${ipKeyGenerator(req.ip)}|${String(email).trim().toLowerCase()}`;

// 10 failed logins per 15 minutes for the same account from the same address
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: (req) => keyFor(req, req.body.email),
  skipSuccessfulRequests: true,
  requestWasSuccessful: (req, res) => res.locals.loginOk === true,
  handler: (req, res) =>
    res.status(429).send({ error: "Too many failed logins. Try again in 15 minutes." }),
});

// lets someone log in right after resetting a forgotten password
const clearFailedLogins = (req, email) => loginLimiter.resetKey(keyFor(req, email));

module.exports = { loginLimiter, clearFailedLogins };
