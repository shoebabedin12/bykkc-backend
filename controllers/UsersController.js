const User = require("../models/usersModel");

const UsersController = async (req, res) => {
  try {
    res.json(await User.findAll());
  } catch (error) {
    console.error("Error fetching users:", error);
    res.status(500).send({ error: "Internal Server Error" });
  }
};

module.exports = UsersController;
