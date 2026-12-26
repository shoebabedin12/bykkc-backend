const jwt = require("jsonwebtoken");
const User = require("../models/usersModel");

// Login check: needs an "Authorization: Bearer <token>" header.
const requireLogin = async (req, res, next) => {
  const [scheme, token] = (req.headers.authorization || "").split(" ");

  if (scheme !== "Bearer" || !token) {
    return res.status(401).send({ error: "Please login first" });
  }

  let payload;
  try {
    payload = jwt.verify(token, process.env.JWT_SECRET, { algorithms: ["HS256"] });
  } catch (error) {
    return res.status(401).send({ error: "Invalid or expired login. Please login again" });
  }

  try {
    // read from the database so role changes and deleted users apply immediately
    const user = await User.findById(payload.id);
    // a new password ends every login made before it
    const changedAt = user?.passwordChangedAt;
    if (!user || (changedAt && payload.iat < Math.floor(changedAt.getTime() / 1000))) {
      return res.status(401).send({ error: "Invalid or expired login. Please login again" });
    }
    if (user.role === "student" && !user.paymentApproved) {
      return res.status(401).send({ error: "Your payment is not approved" });
    }
    req.user = user;
  } catch (error) {
    console.error("Error during login check:", error);
    return res.status(500).send({ error: "Internal Server Error" });
  }

  next();
};

// Role check: use after requireLogin, e.g. requireRole("admin", "teacher")
const requireRole = (...roles) => (req, res, next) => {
  if (!roles.includes(req.user.role)) {
    return res.status(403).send({ error: "You do not have permission" });
  }
  next();
};

module.exports = { requireLogin, requireRole };
