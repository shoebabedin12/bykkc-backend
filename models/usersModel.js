const { pool } = require("../config/dbConnection");
const { OTP_MINUTES, OTP_MAX_ATTEMPTS, OTP_RESEND_SECONDS } = require("../helpers/otp");

// columns that are safe to send to the client (no password or OTP)
const publicColumns = `
  id, full_name AS "fullName", email, payment_id AS "paymentID",
  payment_approved AS "paymentApproved", image,
  email_verified AS "emailVerified", role, updated
`;

const findAll = async () => {
  const { rows } = await pool.query(`SELECT ${publicColumns} FROM users ORDER BY id`);
  return rows;
};

// for the login check on each request
const findById = async (id) => {
  const { rows } = await pool.query(
    `SELECT ${publicColumns}, password_changed_at AS "passwordChangedAt" FROM users WHERE id = $1`,
    [id]
  );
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
    `INSERT INTO users (full_name, email, password, payment_id, image, random_otp, otp_sent_at, otp_expires_at)
     VALUES ($1, $2, $3, $4, $5, $6, now(), now() + make_interval(mins => $7))
     RETURNING ${publicColumns}`,
    [fullName, email, password, paymentID, image, randomOtp, OTP_MINUTES]
  );
  return rows[0];
};

// Every call uses up one attempt. Returns "verified", "wrong", or "unusable"
// (no code waiting, code expired, or too many attempts).
const verifyEmail = async (email, randomOtp) => {
  const { rows } = await pool.query(
    `UPDATE users SET otp_attempts = otp_attempts + 1
     WHERE email = $1 AND random_otp IS NOT NULL
       AND otp_expires_at > now() AND otp_attempts < $3
     RETURNING id, random_otp = $2 AS matched`,
    [email, randomOtp, OTP_MAX_ATTEMPTS]
  );
  if (!rows[0]) return "unusable";
  if (!rows[0].matched) return "wrong";

  await pool.query(
    `UPDATE users SET email_verified = true, random_otp = NULL, otp_expires_at = NULL, updated = now()
     WHERE id = $1`,
    [rows[0].id]
  );
  return "verified";
};

// Returns false if the account is not waiting for a code or one was sent moments ago.
const renewOtp = async (email, randomOtp) => {
  const { rowCount } = await pool.query(
    `UPDATE users SET random_otp = $2, otp_attempts = 0, otp_sent_at = now(),
       otp_expires_at = now() + make_interval(mins => $3)
     WHERE email = $1 AND NOT email_verified
       AND (otp_sent_at IS NULL OR otp_sent_at < now() - make_interval(secs => $4))`,
    [email, randomOtp, OTP_MINUTES, OTP_RESEND_SECONDS]
  );
  return rowCount > 0;
};

module.exports = { findAll, findById, findByEmailWithPassword, emailExists, create, verifyEmail, renewOtp };
