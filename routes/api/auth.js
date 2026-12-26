const express = require("express");
const registrationController = require("../../controllers/registrationController");
const loginController = require("../../controllers/loginController");
const emailverificationotpmatchController = require("../../controllers/emailverificationotpmatchController ");
const resendOtpController = require("../../controllers/resendOtpController");
const { forgotPassword, resetPassword } = require("../../controllers/passwordResetController");
const { loginLimiter } = require("../../middleware/loginLimiter");
const upload = require("../../controllers/imageController");
const _ = express.Router();


_.post("/registration", upload, registrationController);
_.post("/login", loginLimiter, loginController);
_.post("/email-verification", emailverificationotpmatchController);

_.post("/resend-otp", resendOtpController);
_.post("/forgot-password", forgotPassword);
_.post("/reset-password", resetPassword);

module.exports = _;
