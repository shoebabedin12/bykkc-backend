const express = require("express")
const _ = express.Router()
const authRoutes = require("./auth")
const userRoutes = require("./user")
const memberRoutes = require("./members")
const attendanceRoutes = require("./attendance")
const { requireLogin, requireRole } = require("../../middleware/auth")


_.use("/auth", authRoutes);
_.use("/user", userRoutes);
_.use("/students", requireLogin, memberRoutes("student", ["admin", "teacher"]));
_.use("/teachers", requireLogin, memberRoutes("teacher", ["admin"]));
_.use("/attendance", requireLogin, requireRole("admin", "teacher"), attendanceRoutes);

module.exports = _;