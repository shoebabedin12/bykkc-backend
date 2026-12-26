const bcrypt = require("bcrypt");
const Members = require("../models/membersModel");
const emailValidation = require("../helpers/emailValidation");
const { approvedEmail } = require("../helpers/emails");
const sendEmail = require("../helpers/sendEmail");
const { isDate, isId } = require("../helpers/validate");

const text = (value) => (typeof value === "string" ? value.trim() : "");

// Returns { error } or { member }.
const readMember = (body, passwordRequired) => {
  const member = {
    fullName: text(body.fullName),
    email: text(body.email),
    paymentID: text(body.paymentID),
    gender: text(body.gender) || null,
    belt: text(body.belt) || null,
    dob: text(body.dob) || null,
    admissionDate: text(body.admissionDate) || null,
  };
  const password = typeof body.password === "string" ? body.password : "";

  if (member.fullName.length < 3) return { error: "Name must be at least 3 characters" };
  if (!emailValidation(member.email)) return { error: "Please enter a valid email" };
  if ((passwordRequired || password) && password.length < 8) {
    return { error: "Password must be at least 8 characters" };
  }
  if (member.gender && !["male", "female", "other"].includes(member.gender)) {
    return { error: "Please choose a valid gender" };
  }
  if (member.belt && member.belt.length > 30) return { error: "Belt must be 30 characters or less" };
  if (member.dob && !isDate(member.dob)) return { error: "Please enter a valid date of birth" };
  if (member.admissionDate && !isDate(member.admissionDate)) {
    return { error: "Please enter a valid admission date" };
  }
  return { member, password };
};

// Builds the handlers for one role: "student" or "teacher".
const membersController = (role) => {
  const handle = (action) => async (req, res) => {
    try {
      await action(req, res);
    } catch (error) {
      if (error.code === "23505") {
        return res.status(409).send({ error: "Another account already uses this email" });
      }
      console.error(`Error in ${role} request:`, error);
      res.status(500).send({ error: "Internal Server Error" });
    }
  };
  const notFound = (res) => res.status(404).send({ error: `This ${role} no longer exists` });

  return {
    list: handle(async (req, res) => {
      const members = await Members.findByRole(role);
      // payment IDs are for admins only
      res.json(req.user.role === "admin" ? members : members.map(({ paymentID, ...rest }) => rest));
    }),

    create: handle(async (req, res) => {
      const { error, member, password } = readMember(req.body, true);
      if (error) return res.status(400).send({ error });
      member.password = await bcrypt.hash(password, 10);
      res.status(201).json(await Members.create(role, member));
    }),

    update: handle(async (req, res) => {
      if (!isId(req.params.id)) return notFound(res);
      const { error, member, password } = readMember(req.body, false);
      if (error) return res.status(400).send({ error });
      member.password = password ? await bcrypt.hash(password, 10) : null;
      const updated = await Members.update(role, req.params.id, member);
      return updated ? res.json(updated) : notFound(res);
    }),

    // confirms a payment and tells the member, or takes the approval back
    setPayment: handle(async (req, res) => {
      const { approved } = req.body;
      if (typeof approved !== "boolean") {
        return res.status(400).send({ error: "Please choose to approve or not" });
      }
      if (!isId(req.params.id)) return notFound(res);
      const updated = await Members.setPaymentApproved(role, req.params.id, approved);
      if (!updated) return notFound(res);

      if (approved) {
        sendEmail(approvedEmail(updated.email)).catch((error) =>
          console.error("Approval email could not be sent:", error.message)
        );
      }
      return res.json(updated);
    }),

    remove: handle(async (req, res) => {
      if (!isId(req.params.id) || !(await Members.remove(role, req.params.id))) return notFound(res);
      res.json({ success: true });
    }),
  };
};

module.exports = membersController;
