const { OTP_MINUTES } = require("./otp");

const otpEmail = (to, otp) => ({
  to,
  subject: "Your BYKKC verification code",
  text: `Your BYKKC verification code is: ${otp}. It works for ${OTP_MINUTES} minutes.`,
  html: `<p>Your BYKKC verification code is: <b>${otp}</b></p><p>It works for ${OTP_MINUTES} minutes.</p>`,
});

const resetEmail = (to, code) => {
  const note = `It works for ${OTP_MINUTES} minutes. If you did not ask for it, you can ignore this email.`;
  return {
    to,
    subject: "Reset your BYKKC password",
    text: `Your BYKKC password reset code is: ${code}. ${note}`,
    html: `<p>Your BYKKC password reset code is: <b>${code}</b></p><p>${note}</p>`,
  };
};

const approvedEmail = (to) => {
  const text = "Your payment is confirmed and your BYKKC account is approved. You can log in now.";
  return { to, subject: "Your BYKKC account is approved", text, html: `<p>${text}</p>` };
};

module.exports = { otpEmail, resetEmail, approvedEmail };
