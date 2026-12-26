const { Pool, types } = require("pg");

// keep DATE columns as "YYYY-MM-DD" text, so time zones can't shift the day
types.setTypeParser(types.builtins.DATE, (value) => value);

const pool = new Pool({ connectionString: process.env.DB_URL });

// an idle connection dropping must not crash the server
pool.on("error", (err) => console.error("PostgreSQL error:", err.message));

const createTables = `
  -- today's date in Bangladesh, wherever the server runs
  CREATE OR REPLACE FUNCTION dhaka_today() RETURNS date
    LANGUAGE sql STABLE AS $$ SELECT (now() AT TIME ZONE 'Asia/Dhaka')::date $$;

  CREATE TABLE IF NOT EXISTS users (
    id SERIAL PRIMARY KEY,
    full_name TEXT NOT NULL,
    email TEXT NOT NULL UNIQUE,
    password TEXT NOT NULL,
    payment_id TEXT NOT NULL,
    image TEXT,
    email_verified BOOLEAN NOT NULL DEFAULT false,
    role TEXT NOT NULL DEFAULT 'student' CHECK (role IN ('student', 'admin', 'teacher')),
    random_otp TEXT,
    updated TIMESTAMPTZ NOT NULL DEFAULT now()
  );

  ALTER TABLE users
    ADD COLUMN IF NOT EXISTS otp_expires_at TIMESTAMPTZ,
    ADD COLUMN IF NOT EXISTS otp_sent_at TIMESTAMPTZ,
    ADD COLUMN IF NOT EXISTS otp_attempts INTEGER NOT NULL DEFAULT 0,
    ADD COLUMN IF NOT EXISTS gender TEXT CHECK (gender IN ('male', 'female', 'other')),
    ADD COLUMN IF NOT EXISTS belt TEXT,
    ADD COLUMN IF NOT EXISTS dob DATE,
    ADD COLUMN IF NOT EXISTS admission_date DATE NOT NULL DEFAULT dhaka_today();

  -- accounts from before payment approval existed count as approved, new ones do not
  ALTER TABLE users ADD COLUMN IF NOT EXISTS payment_approved BOOLEAN NOT NULL DEFAULT true;
  ALTER TABLE users ALTER COLUMN payment_approved SET DEFAULT false;

  ALTER TABLE users
    ADD COLUMN IF NOT EXISTS password_changed_at TIMESTAMPTZ,
    ADD COLUMN IF NOT EXISTS reset_code TEXT,
    ADD COLUMN IF NOT EXISTS reset_expires_at TIMESTAMPTZ,
    ADD COLUMN IF NOT EXISTS reset_sent_at TIMESTAMPTZ,
    ADD COLUMN IF NOT EXISTS reset_attempts INTEGER NOT NULL DEFAULT 0,
    ADD COLUMN IF NOT EXISTS reset_count INTEGER NOT NULL DEFAULT 0,
    ADD COLUMN IF NOT EXISTS reset_day_start TIMESTAMPTZ;

  CREATE TABLE IF NOT EXISTS attendance (
    student_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    date DATE NOT NULL,
    status TEXT NOT NULL CHECK (status IN ('present', 'absent')),
    marked_by INTEGER REFERENCES users(id) ON DELETE SET NULL,
    updated TIMESTAMPTZ NOT NULL DEFAULT now(),
    PRIMARY KEY (student_id, date)
  );
`;

async function dbConnection() {
  await pool.query(createTables);
  console.log("PostgreSQL connected!");
}

module.exports = { pool, dbConnection };
