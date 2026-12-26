const crypto = require("crypto");

const OTP_MINUTES = 10;
const OTP_MAX_ATTEMPTS = 5;
const OTP_RESEND_SECONDS = 60;
const RESET_CODES_PER_DAY = 5;

const createOtp = () => crypto.randomInt(0, 1000000).toString().padStart(6, "0");

module.exports = {
  createOtp,
  OTP_MINUTES,
  OTP_MAX_ATTEMPTS,
  OTP_RESEND_SECONDS,
  RESET_CODES_PER_DAY,
};
