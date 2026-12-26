const express = require("express")
const _ = express.Router()
const authRoutes = require("./auth")


_.use("/auth", authRoutes);
// ./user lists every user without a login check. Mount it again only behind admin auth.
// _.use("/user", require("./user"));

module.exports = _;