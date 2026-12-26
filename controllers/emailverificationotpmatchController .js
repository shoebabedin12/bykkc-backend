const User = require("../models/usersModel");

const emailverificationotpmatchController = async (req, res) => {
  const { email, randomOtp } = req.body;

  try {
    if (await User.verifyEmail(email, randomOtp)) {
      res.send({ success: true, message: "OTP Matched" });
    } else {
      res.send({ error: "OTP Not Matched" });
    }
  } catch (error) {
    console.error("Error during email verification:", error);
    res.status(500).send({ error: "Internal Server Error" });
  }
};

module.exports = emailverificationotpmatchController;
