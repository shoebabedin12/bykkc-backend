const express = require("express");
const membersController = require("../../controllers/membersController");
const { requireRole } = require("../../middleware/auth");

// canView: roles that can see the list. Only admins can change it.
const memberRoutes = (role, canView) => {
  const _ = express.Router();
  const { list, create, update, setPayment, remove } = membersController(role);

  _.get("/", requireRole(...canView), list);
  _.post("/", requireRole("admin"), create);
  _.put("/:id", requireRole("admin"), update);
  if (role === "student") _.put("/:id/payment", requireRole("admin"), setPayment);
  _.delete("/:id", requireRole("admin"), remove);

  return _;
};

module.exports = memberRoutes;
