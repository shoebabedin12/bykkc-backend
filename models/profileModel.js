const { pool } = require("../config/dbConnection");

const columns = `
  id, full_name AS "fullName", email, payment_id AS "paymentID",
  payment_approved AS "paymentApproved", image, email_verified AS "emailVerified", role,
  gender, belt, dob, admission_date AS "admissionDate"
`;

const find = async (id) => {
  const { rows } = await pool.query(`SELECT ${columns} FROM users WHERE id = $1`, [id]);
  return rows[0];
};

// image is null when it should stay the same
const update = async (id, { fullName, gender, dob, image }) => {
  const { rows } = await pool.query(
    `UPDATE users SET full_name = $2, gender = $3, dob = $4, image = COALESCE($5, image), updated = now()
     WHERE id = $1 RETURNING ${columns}`,
    [id, fullName, gender, dob, image]
  );
  return rows[0];
};

const findPasswordHash = async (id) => {
  const { rows } = await pool.query("SELECT password FROM users WHERE id = $1", [id]);
  return rows[0]?.password;
};

const setPassword = (id, passwordHash) =>
  pool.query(
    "UPDATE users SET password = $2, password_changed_at = $3, updated = now() WHERE id = $1",
    [id, passwordHash, new Date()]
  );

module.exports = { find, update, findPasswordHash, setPassword };
