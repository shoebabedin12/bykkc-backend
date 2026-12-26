const { pool } = require("../config/dbConnection");

// active students (email verified and payment approved) with their status on the given date (null if not marked)
const findByDate = async (date) => {
  const { rows } = await pool.query(
    `SELECT u.id, u.full_name AS "fullName", a.status
     FROM users u LEFT JOIN attendance a ON a.student_id = u.id AND a.date = $1
     WHERE u.role = 'student' AND u.email_verified AND u.payment_approved
     ORDER BY lower(u.full_name), u.id`,
    [date]
  );
  return rows;
};

// returns false if there is no such active student or the date is in the future
const mark = async (studentId, date, status, markedBy) => {
  const { rowCount } = await pool.query(
    `INSERT INTO attendance (student_id, date, status, marked_by)
     SELECT id, $2::date, $3, $4 FROM users
     WHERE id = $1 AND role = 'student' AND email_verified AND payment_approved AND $2::date <= dhaka_today()
     ON CONFLICT (student_id, date)
     DO UPDATE SET status = EXCLUDED.status, marked_by = EXCLUDED.marked_by, updated = now()`,
    [studentId, date, status, markedBy]
  );
  return rowCount > 0;
};

const clear = (studentId, date) =>
  pool.query("DELETE FROM attendance WHERE student_id = $1 AND date = $2", [studentId, date]);

module.exports = { findByDate, mark, clear };
