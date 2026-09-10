-- Sunny Footwear — user accounts
-- Run: wrangler d1 execute sunny-footwear-auth --file=./migrations/0001_create_users.sql
-- Local: wrangler d1 execute sunny-footwear-auth --local --file=./migrations/0001_create_users.sql

CREATE TABLE IF NOT EXISTS users (
  id          TEXT PRIMARY KEY,
  first_name  TEXT NOT NULL,
  last_name   TEXT NOT NULL,
  email       TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  phone       TEXT,
  created_at  TEXT NOT NULL,
  updated_at  TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
