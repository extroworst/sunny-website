/**
 * Seed / reset the local development admin account in D1.
 *
 * Reads ADMIN_DEV_EMAIL + ADMIN_DEV_PASSWORD from .dev.vars (never commits).
 * Uses the same PBKDF2 hash format as src/lib/server/password.ts.
 *
 * Usage: node scripts/seed-dev-admin.mjs
 */

import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { webcrypto } from "node:crypto";

const crypto = webcrypto;

function loadDevVars(filePath) {
  const out = {};
  if (!fs.existsSync(filePath)) return out;
  for (const line of fs.readFileSync(filePath, "utf8").split(/\r?\n/)) {
    if (!line || line.startsWith("#")) continue;
    const i = line.indexOf("=");
    if (i < 0) continue;
    out[line.slice(0, i).trim()] = line.slice(i + 1).trim();
  }
  return out;
}

function toHex(bytes) {
  return Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
}

async function hashPassword(password) {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(password),
    { name: "PBKDF2" },
    false,
    ["deriveBits"],
  );
  const hash = await crypto.subtle.deriveBits(
    { name: "PBKDF2", hash: "SHA-256", salt, iterations: 100_000 },
    key,
    256,
  );
  return `${toHex(salt)}:${toHex(new Uint8Array(hash))}`;
}

function sqlString(value) {
  return `'${String(value).replace(/'/g, "''")}'`;
}

async function main() {
  const root = process.cwd();
  const vars = {
    ...loadDevVars(path.join(root, ".dev.vars")),
    ...process.env,
  };

  const email = (vars.ADMIN_DEV_EMAIL || "admin@sunnyfootwear.demo").trim().toLowerCase();
  const password = vars.ADMIN_DEV_PASSWORD || "";
  if (!password || password.length < 8) {
    console.error("Set ADMIN_DEV_PASSWORD in .dev.vars (min 8 chars).");
    process.exit(1);
  }

  const passwordHash = await hashPassword(password);
  const id = `usr_devadmin${Date.now().toString(36).slice(-4)}`;
  const now = new Date().toISOString();

  // Upsert: update password+role if email exists, else insert.
  const sql = `
UPDATE users
SET password_hash = ${sqlString(passwordHash)},
    role = 'ADMIN',
    is_active = 1,
    updated_at = ${sqlString(now)}
WHERE email = ${sqlString(email)};

INSERT INTO users (id, first_name, last_name, email, password_hash, phone, created_at, updated_at, role, is_active)
SELECT ${sqlString(id)}, 'Sunny', 'Admin', ${sqlString(email)}, ${sqlString(passwordHash)}, NULL, ${sqlString(now)}, ${sqlString(now)}, 'ADMIN', 1
WHERE NOT EXISTS (SELECT 1 FROM users WHERE email = ${sqlString(email)});
`;

  const tmp = path.join(root, ".tmp-seed-admin.sql");
  fs.writeFileSync(tmp, sql);

  try {
    execFileSync(
      "npx",
      ["wrangler", "d1", "execute", "sunny-footwear-auth", "--local", `--file=${tmp}`],
      { stdio: "inherit", cwd: root, shell: true },
    );
  } finally {
    fs.unlinkSync(tmp);
  }

  console.log(`Dev admin ready: ${email}`);
  console.log("Password is stored only in .dev.vars (ADMIN_DEV_PASSWORD).");
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
