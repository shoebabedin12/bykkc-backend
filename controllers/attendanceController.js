const Attendance = require("../models/attendanceModel");
const { isDate, isId } = require("../helpers/validate");

const list = async (req, res) => {
  const { date } = req.query;
  if (!isDate(date)) return res.status(400).send({ error: "Please choose a valid date" });

  try {
    res.json(await Attendance.findByDate(date));
  } catch (error) {
    console.error("Error fetching attendance:", error);
    res.status(500).send({ error: "Internal Server Error" });
  }
};

// status is "present", "absent", or null to remove the mark
const mark = async (req, res) => {
  const { studentId, date, status } = req.body;
  if (!isId(studentId)) return res.status(400).send({ error: "Please choose a student" });
  if (!isDate(date)) return res.status(400).send({ error: "Please choose a valid date" });
  if (!["present", "absent", null].includes(status)) {
    return res.status(400).send({ error: "Please choose present or absent" });
  }

  try {
    if (status === null) {
      await Attendance.clear(studentId, date);
    } else if (!(await Attendance.mark(studentId, date, status, req.user.id))) {
      return res.status(400).send({ error: "This student or date can’t be marked" });
    }
    res.json({ success: true });
  } catch (error) {
    console.error("Error saving attendance:", error);
    res.status(500).send({ error: "Internal Server Error" });
  }
};

// the logged-in student's own attendance
const listOwn = async (req, res) => {
  const { month } = req.query;
  if (!isDate(`${month}-01`)) return res.status(400).send({ error: "Please choose a valid month" });

  try {
    res.json(await Attendance.findByStudent(req.user.id, month));
  } catch (error) {
    console.error("Error fetching own attendance:", error);
    res.status(500).send({ error: "Internal Server Error" });
  }
};

module.exports = { list, mark, listOwn };
