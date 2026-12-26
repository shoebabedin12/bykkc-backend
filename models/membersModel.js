const { pool } = require("../config/dbConnection");

// Members are the students and teachers in the users table.
// The photo is left out, because it would make long lists slow to load.
const columns = `
  id, full_name AS "fullName", email, payment_id AS "paymentID",
  payment_approved AS "paymentApproved",
  email_verified AS "emailVerified", gender, belt, dob, admission_date AS "admissionDate"
`;

const findByRole = async (role) => {
  const { rows } = await pool.query(
    `SELECT ${columns} FROM users WHERE role = $1 ORDER BY lower(full_name), id`,
    [role]
  );
  return rows;
};

// accounts made by an admin do not need email verification or payment approval
const create = async (role, m) => {
  const { rows } = await pool.query(
    `INSERT INTO users (role, full_name, email, password, payment_id, gender, belt, dob, admission_date, email_verified, payment_approved)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, COALESCE($9::date, dhaka_today()), true, true)
     RETURNING ${columns}`,
    [role, m.fullName, m.email, m.password, m.paymentID, m.gender, m.belt, m.dob, m.admissionDate]
  );
  return rows[0];
};

// password is null when it should stay the same
const update = async (role, id, m) => {
  const { rows } = await pool.query(
    `UPDATE users SET full_name = $3, email = $4, password = COALESCE($5::text, password),
       password_changed_at = CASE WHEN $5::text IS NULL THEN password_changed_at ELSE $11::timestamptz END, payment_id = $6,
       gender = $7, belt = $8, dob = $9, admission_date = COALESCE($10::date, admission_date), updated = now()
     WHERE id = $1 AND role = $2
     RETURNING ${columns}`,
    [id, role, m.fullName, m.email, m.password, m.paymentID, m.gender, m.belt, m.dob, m.admissionDate, new Date()]
  );
  return rows[0];
};

const setPaymentApproved = async (role, id, approved) => {
  const { rows } = await pool.query(
    `UPDATE users SET payment_approved = $3, updated = now() WHERE id = $1 AND role = $2 RETURNING ${columns}`,
    [id, role, approved]
  );
  return rows[0];
};

const remove = async (role, id) => {
  const { rowCount } = await pool.query("DELETE FROM users WHERE id = $1 AND role = $2", [id, role]);
  return rowCount > 0;
};

module.exports = { findByRole, create, update, setPaymentApproved, remove };
