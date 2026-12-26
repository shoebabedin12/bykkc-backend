const { pool } = require("../config/dbConnection");
const {
  OTP_MINUTES,
  OTP_MAX_ATTEMPTS,
  OTP_RESEND_SECONDS,
  RESET_CODES_PER_DAY,
} = require("../helpers/otp");

// Saves a new reset code. Returns false if there is no such account, a code was
// sent moments ago, or the account used up its codes for the day.
const start = async (email, code) => {
  const { rowCount } = await pool.query(
    `UPDATE users SET reset_code = $2, reset_attempts = 0, reset_sent_at = now(),
       reset_expires_at = now() + make_interval(mins => $3),
       reset_count = CASE WHEN reset_day_start > now() - interval '1 day' THEN reset_count + 1 ELSE 1 END,
       reset_day_start = CASE WHEN reset_day_start > now() - interval '1 day' THEN reset_day_start ELSE now() END
     WHERE email = $1
       AND (reset_sent_at IS NULL OR reset_sent_at < now() - make_interval(secs => $4))
       AND (reset_day_start IS NULL OR reset_day_start <= now() - interval '1 day' OR reset_count < $5)`,
    [email, code, OTP_MINUTES, OTP_RESEND_SECONDS, RESET_CODES_PER_DAY]
  );
  return rowCount > 0;
};

// Every call uses up one attempt. Returns "ok", "wrong", or "unusable".
const checkCode = async (email, code) => {
  const { rows } = await pool.query(
    `UPDATE users SET reset_attempts = reset_attempts + 1
     WHERE email = $1 AND reset_code IS NOT NULL
       AND reset_expires_at > now() AND reset_attempts < $3
     RETURNING reset_code = $2 AS matched`,
    [email, code, OTP_MAX_ATTEMPTS]
  );
  if (!rows[0]) return "unusable";
  return rows[0].matched ? "ok" : "wrong";
};

// Sets the password and uses up the code. Receiving the code also proves the
// email address, so it counts as verified. Returns false if the code is gone.
const finish = async (email, code, passwordHash) => {
  const { rowCount } = await pool.query(
    `UPDATE users SET password = $3, password_changed_at = $4, updated = now(),
       reset_code = NULL, reset_expires_at = NULL,
       email_verified = true, random_otp = NULL, otp_expires_at = NULL
     WHERE email = $1 AND reset_code = $2`,
    [email, code, passwordHash, new Date()]
  );
  return rowCount > 0;
};

module.exports = { start, checkCode, finish };
