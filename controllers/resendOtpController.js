const User = require("../models/usersModel");
const { createOtp } = require("../helpers/otp");
const otpTemplate = require("../helpers/otpTemplate");
const sendEmail = require("../helpers/sendEmail");

const resendOtpController = async (req, res) => {
  const { email } = req.body;
  const randomOtp = createOtp();

  try {
    if (!(await User.renewOtp(email, randomOtp))) {
      return res.send({ error: "Please wait a minute before asking for another code" });
    }
  } catch (error) {
    console.error("Error during OTP resend:", error);
    return res.status(500).send({ error: "Internal Server Error" });
  }

  try {
    await sendEmail(email, randomOtp, otpTemplate);
    res.send({ success: true, message: "We sent you a new code" });
  } catch (error) {
    console.error("OTP email could not be sent:", error.message);
    res.send({ error: "The email could not be sent. Please try again in a minute" });
  }
};

module.exports = resendOtpController;
