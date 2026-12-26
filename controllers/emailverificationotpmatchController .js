const User = require("../models/usersModel");

const emailverificationotpmatchController = async (req, res) => {
  const { email, randomOtp } = req.body;

  try {
    const result = await User.verifyEmail(email, randomOtp);

    if (result === "verified") {
      res.send({ success: true, message: "OTP Matched" });
    } else if (result === "wrong") {
      res.send({ error: "That code is not correct. Check the email and try again" });
    } else {
      res.send({ error: "This code no longer works. Please ask for a new one" });
    }
  } catch (error) {
    console.error("Error during email verification:", error);
    res.status(500).send({ error: "Internal Server Error" });
  }
};

module.exports = emailverificationotpmatchController;
