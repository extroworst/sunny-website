/**
 * Development admin identity helpers.
 *
 * Credentials live in `.dev.vars` (ADMIN_DEV_EMAIL / ADMIN_DEV_PASSWORD),
 * never in committed source. Seed with: `node scripts/seed-dev-admin.mjs`
 */

import { getCloudflareContext } from "@opennextjs/cloudflare";

function readEnv(name: string): string | undefined {
  try {
    const fromCf = (getCloudflareContext().env as Record<string, string | undefined>)[name];
    if (fromCf) return fromCf;
  } catch {
    // Outside Cloudflare context — fall through to process.env
  }
  return process.env[name];
}

/** Local admin email (must exist in D1 — seed via script). */
export function getDevAdminEmail(): string {
  return (readEnv("ADMIN_DEV_EMAIL") ?? "admin@sunnyfootwear.demo").trim().toLowerCase();
}

/** True when running a local/dev runtime (never treat production as demo). */
export function isDevAdminRuntime(): boolean {
  const nextEnv = readEnv("NEXTJS_ENV") ?? process.env.NODE_ENV;
  return nextEnv === "development" || nextEnv === "test";
}
