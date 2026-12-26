const express = require("express");
const UsersController = require("../../controllers/UsersController");
const { getProfile, updateProfile, changePassword } = require("../../controllers/profileController");
const { listOwn } = require("../../controllers/attendanceController");
const passwordChangeLimiter = require("../../middleware/passwordChangeLimiter");
const { requireLogin, requireRole } = require("../../middleware/auth");
const _ = express.Router();

_.get("/users", requireLogin, requireRole("admin"), UsersController);
_.get("/me", requireLogin, getProfile);
_.put("/me", requireLogin, updateProfile);
_.put("/me/password", requireLogin, passwordChangeLimiter, changePassword);
_.get("/me/attendance", requireLogin, requireRole("student"), listOwn);


module.exports = _;