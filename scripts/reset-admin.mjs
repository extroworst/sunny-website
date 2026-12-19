/**
 * Create or reset an administrator via POST /api/admin/bootstrap.
 *
 * Uses ADMIN_SETUP_KEY, ADMIN_DEV_EMAIL and ADMIN_DEV_PASSWORD from .dev.vars
 * (or process.env). Defaults to the deployed Worker; pass a base URL as the
 * first argument to target a local/dev server instead.
 *
 * Usage:
 *   node scripts/reset-admin.mjs
 *   node scripts/reset-admin.mjs http://localhost:3000
 *
 * Secrets are never printed. Set ADMIN_SETUP_KEY in the environment to
 * override the value from .dev.vars.
 */

import fs from "node:fs";
import path from "node:path";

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

const vars = {
  ...loadDevVars(path.join(process.cwd(), ".dev.vars")),
  ...process.env,
};

const base = (process.argv[2] || "https://sunny-footwear.extroworst.workers.dev").replace(/\/$/, "");
const email = (vars.ADMIN_DEV_EMAIL || "admin@sunnyfootwear.demo").trim().toLowerCase();
const password = vars.ADMIN_DEV_PASSWORD || "";
const setupKey = vars.ADMIN_SETUP_KEY || "";

if (password.length < 8) {
  console.error("ADMIN_DEV_PASSWORD must be at least 8 characters in .dev.vars.");
  process.exit(1);
}
if (!setupKey) {
  console.error("ADMIN_SETUP_KEY is missing. Set it in .dev.vars or the environment.");
  process.exit(1);
}

try {
  const response = await fetch(`${base}/api/admin/bootstrap`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      email,
      password,
      firstName: "Sunny",
      lastName: "Admin",
      setupKey,
    }),
  });

  const result = await response.json();
  console.log(`Target: ${base}`);
  console.log(`Status: ${response.status}`);
  console.log(JSON.stringify(result, null, 2));
  if (!response.ok) process.exit(1);
  console.log("\nAdmin ready. Sign in at /admin/login with the email and password from .dev.vars.");
} catch (error) {
  console.error("Request failed:", error.message);
  process.exit(1);
}
