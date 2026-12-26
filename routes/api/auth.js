const express = require("express");
const registrationController = require("../../controllers/registrationController");
const loginController = require("../../controllers/loginController");
const emailverificationotpmatchController = require("../../controllers/emailverificationotpmatchController ");
const resendOtpController = require("../../controllers/resendOtpController");
const loginLimiter = require("../../middleware/loginLimiter");
const upload = require("../../controllers/imageController");
const _ = express.Router();


_.post("/registration", upload, registrationController);
_.post("/login", loginLimiter, loginController);
_.post("/email-verification", emailverificationotpmatchController);

_.post("/resend-otp", resendOtpController);

module.exports = _;
