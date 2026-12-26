const { OTP_MINUTES } = require("./otp");

function otpTemplate(otp) {
  return `<p>Your BYKKC verification code is: <b>${otp}</b></p><p>It works for ${OTP_MINUTES} minutes.</p>`;
}

module.exports = otpTemplate;
