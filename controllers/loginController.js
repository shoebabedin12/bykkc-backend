const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const User = require("../models/usersModel");
const emailValidation = require("../helpers/emailValidation");

const loginController = async (req, res) => {
  const { email, password } = req.body;

  if (!email) {
    return res.send({ error: "Please enter your email" });
  } else if (!emailValidation(email)) {
    return res.send({ error: "Please enter your valid email" });
  } else if (!password) {
    return res.send({ error: "Please enter your password" });
  } else {
    try {
      const found = await User.findByEmailWithPassword(email);

      if (!found) {
        return res.send({ error: "Email not matched" });
      }

      const { password: hash, ...user } = found;

      if (!user.emailVerified) {
        res.locals.loginOk = true; // not a failed login
        return res.send({ otp: "Please verify your ID", email: user.email });
      }
      if (!(await bcrypt.compare(password, hash))) {
        return res.send({ error: "Password not matched" });
      }
      if (user.role === "student" && !user.paymentApproved) {
        res.locals.loginOk = true; // not a failed login
        return res.send({
          pending: "We are still checking your payment. You will get an email when your account is approved."
        });
      }

      res.locals.loginOk = true;
      const token = jwt.sign({ id: user.id }, process.env.JWT_SECRET, { expiresIn: "7d" });

      res.json({ success: "Login Successfull", user, token });
    } catch (error) {
      console.error("Error during login:", error);
      res.status(500).send({ error: "Internal Server Error" });
    }
  }
};

module.exports = loginController;
