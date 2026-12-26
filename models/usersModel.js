const { pool } = require("../config/dbConnection");

// columns that are safe to send to the client (no password or OTP)
const publicColumns = `
  id, full_name AS "fullName", email, payment_id AS "paymentID", image,
  email_verified AS "emailVerified", role, updated
`;

const findAll = async () => {
  const { rows } = await pool.query(`SELECT ${publicColumns} FROM users ORDER BY id`);
  return rows;
};

const findById = async (id) => {
  const { rows } = await pool.query(`SELECT ${publicColumns} FROM users WHERE id = $1`, [id]);
  return rows[0];
};

// includes the password hash, for login only
const findByEmailWithPassword = async (email) => {
  const { rows } = await pool.query(
    `SELECT ${publicColumns}, password FROM users WHERE email = $1`,
    [email]
  );
  return rows[0];
};

const emailExists = async (email) => {
  const { rowCount } = await pool.query("SELECT 1 FROM users WHERE email = $1", [email]);
  return rowCount > 0;
};

const create = async ({ fullName, email, password, paymentID, image, randomOtp }) => {
  const { rows } = await pool.query(
    `INSERT INTO users (full_name, email, password, payment_id, image, random_otp)
     VALUES ($1, $2, $3, $4, $5, $6)
     RETURNING ${publicColumns}`,
    [fullName, email, password, paymentID, image, randomOtp]
  );
  return rows[0];
};

// returns true if the OTP matched
const verifyEmail = async (email, randomOtp) => {
  const { rowCount } = await pool.query(
    `UPDATE users SET email_verified = true, random_otp = NULL, updated = now()
     WHERE email = $1 AND random_otp = $2`,
    [email, randomOtp]
  );
  return rowCount > 0;
};

module.exports = { findAll, findById, findByEmailWithPassword, emailExists, create, verifyEmail };
