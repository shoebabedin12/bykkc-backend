const bcrypt = require("bcrypt");
const Profile = require("../models/profileModel");
const createToken = require("../helpers/createToken");
const { isDate } = require("../helpers/validate");

const MAX_IMAGE_LENGTH = 1024 * 1024;
const IMAGE_PATTERN = /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/]+=*$/;

const text = (value) => (typeof value === "string" ? value.trim() : "");

const handle = (action) => async (req, res) => {
  try {
    await action(req, res);
  } catch (error) {
    console.error("Error in profile request:", error);
    res.status(500).send({ error: "Internal Server Error" });
  }
};

const getProfile = handle(async (req, res) => {
  res.json(await Profile.find(req.user.id));
});

// People can change only these fields. Email, belt, payment and role stay with the admin.
const updateProfile = handle(async (req, res) => {
  const profile = {
    fullName: text(req.body.fullName),
    gender: text(req.body.gender) || null,
    dob: text(req.body.dob) || null,
    image: text(req.body.image) || null,
  };

  if (profile.fullName.length < 3) {
    return res.status(400).send({ error: "Name must be at least 3 characters" });
  }
  if (profile.gender && !["male", "female", "other"].includes(profile.gender)) {
    return res.status(400).send({ error: "Please choose a valid gender" });
  }
  if (profile.dob && !isDate(profile.dob)) {
    return res.status(400).send({ error: "Please enter a valid date of birth" });
  }
  if (profile.image && (profile.image.length > MAX_IMAGE_LENGTH || !IMAGE_PATTERN.test(profile.image))) {
    return res.status(400).send({ error: "Please choose a JPG or PNG photo smaller than 700 KB" });
  }

  return res.json(await Profile.update(req.user.id, profile));
});

const changePassword = handle(async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  if (typeof currentPassword !== "string" || typeof newPassword !== "string" || newPassword.length < 8) {
    return res.status(400).send({ error: "Password must be at least 8 characters" });
  }
  if (!(await bcrypt.compare(currentPassword, await Profile.findPasswordHash(req.user.id)))) {
    return res.status(400).send({ error: "Your current password is not correct" });
  }

  await Profile.setPassword(req.user.id, await bcrypt.hash(newPassword, 10));
  // the change ends every older login, so this device gets a new token
  return res.json({ token: createToken(req.user.id) });
});

module.exports = { getProfile, updateProfile, changePassword };
