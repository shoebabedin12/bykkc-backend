const bcrypt = require("bcrypt");
const User = require("../models/usersModel");
const emailValidation = require("../helpers/emailValidation");
const otpTemplate = require("../helpers/otpTemplate");
const sendEmail = require("../helpers/sendEmail");
const { aleaRNGFactory } = require("number-generator");

const registrationController = async (req, res) => {
  const { fullName, email, image, password, paymentID } = req.body;

  if (!fullName) {
    return res.send({ error: "Please enter your full name" });
  } 
  if (!email) {
    return res.send({ error: "Please enter your email" });
  } 
  if (!emailValidation(email)) {
    return res.send({ error: "Please enter your valid email" });
  } 
  if (!password) {
    return res.send({ error: "Please enter your password" });
  }
  if (!paymentID) {
    return res.send({ error: "Please enter your payment ID" });
  }

  try {
    if (await User.emailExists(email)) {
      return res.send({ error: "Email Already exist" });
    }
    if (!image) {
      return res.status(400).json({ error: "No file uploaded" });
    }

    const hash = await bcrypt.hash(password, 10);
    const randomOtp = aleaRNGFactory(Date.now()).uInt32().toString().substring(0, 4);

    const user = await User.create({
      fullName,
      email,
      image,
      password: hash,
      paymentID,
      randomOtp
    });

    sendEmail(email, randomOtp, otpTemplate).catch((error) =>
      console.error("OTP email could not be sent:", error.message)
    );

    res.send({
      success: true,
      message: "Registration successful. Please check your email.",
      fullName: user.fullName,
      email: user.email
    });
  } catch (error) {
    // unique_violation: the same email was registered at the same moment
    if (error.code === "23505") {
      return res.send({ error: "Email Already exist" });
    }
    console.error("Error during registration:", error);
    res.status(500).send({ error: "Internal Server Error" });
  }
};


module.exports = registrationController;
