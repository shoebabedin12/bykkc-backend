const express = require("express");
const { list, mark } = require("../../controllers/attendanceController");
const _ = express.Router();

_.get("/", list);
_.put("/", mark);

module.exports = _;
