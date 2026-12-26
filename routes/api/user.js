const express = require("express");
const UsersController = require("../../controllers/UsersController");
const { requireLogin, requireRole } = require("../../middleware/auth");
const _ = express.Router();

_.get("/users", requireLogin, requireRole("admin"), UsersController);


module.exports = _;