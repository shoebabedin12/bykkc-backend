const bcrypt = require("bcrypt");
const PasswordReset = require("../models/passwordResetModel");
const emailValidation = require("../helpers/emailValidation");
const { resetEmail } = require("../helpers/emails");
const { createOtp } = require("../helpers/otp");
const sendEmail = require("../helpers/sendEmail");
const { clearFailedLogins } = require("../middleware/loginLimiter");

const text = (value) => (typeof value === "string" ? value.trim() : "");

// The answer is always the same, so nobody can use it to find out who has an account.
const forgotPassword = async (req, res) => {
  const email = text(req.body.email);
  if (!emailValidation(email)) return res.send({ error: "Please enter your valid email" });

  try {
    const code = createOtp();
    if (await PasswordReset.start(email, code)) {
      sendEmail(resetEmail(email, code)).catch((error) =>
        console.error("Reset email could not be sent:", error.message)
      );
    }
    res.send({ success: true });
  } catch (error) {
    console.error("Error during forgot password:", error);
    res.status(500).send({ error: "Internal Server Error" });
  }
};

const resetPassword = async (req, res) => {
  const email = text(req.body.email);
  const code = text(req.body.code);
  const password = typeof req.body.password === "string" ? req.body.password : "";

  if (password.length < 8) return res.send({ error: "Password must be at least 8 characters" });

  try {
    const result = await PasswordReset.checkCode(email, code);
    if (result === "wrong") {
      return res.send({ error: "That code is not correct. Check the email and try again" });
    }
    if (result !== "ok" || !(await PasswordReset.finish(email, code, await bcrypt.hash(password, 10)))) {
      return res.send({ error: "This code no longer works. Please ask for a new one" });
    }
    clearFailedLogins(req, email);
    res.send({ success: true });
  } catch (error) {
    console.error("Error during password reset:", error);
    res.status(500).send({ error: "Internal Server Error" });
  }
};

module.exports = { forgotPassword, resetPassword };
