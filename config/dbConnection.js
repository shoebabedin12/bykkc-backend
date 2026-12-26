const { Pool } = require("pg");

const pool = new Pool({ connectionString: process.env.DB_URL });

// an idle connection dropping must not crash the server
pool.on("error", (err) => console.error("PostgreSQL error:", err.message));

const createTables = `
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
  )
`;

async function dbConnection() {
  await pool.query(createTables);
  console.log("PostgreSQL connected!");
}

module.exports = { pool, dbConnection };
