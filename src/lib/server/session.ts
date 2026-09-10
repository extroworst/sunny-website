/**
 * JWT session management via jose (edge-compatible).
 *
 * Sessions are signed HS256 JWTs stored in an HttpOnly cookie. The signing
 * secret comes from the Cloudflare context env (AUTH_SECRET — set in
 * .dev.vars locally, `wrangler secret put AUTH_SECRET` in production).
 * Runs server-only — never imported by client components.
 */

import { getCloudflareContext } from "@opennextjs/cloudflare";
import { SignJWT, jwtVerify } from "jose";

export const SESSION_COOKIE = "sf-session";
export const SESSION_MAX_AGE = 60 * 60 * 24 * 7; // 7 days

function secret(): Uint8Array {
  const raw = getCloudflareContext().env.AUTH_SECRET ?? process.env.AUTH_SECRET;
  if (!raw) throw new Error("AUTH_SECRET is not configured.");
  return new TextEncoder().encode(raw);
}

export async function createSession(userId: string): Promise<string> {
  return new SignJWT({ sub: userId })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(`${SESSION_MAX_AGE}s`)
    .sign(secret());
}

export async function verifySession(
  token: string,
): Promise<{ sub: string } | null> {
  try {
    const { payload } = await jwtVerify(token, secret());
    if (typeof payload.sub === "string") return { sub: payload.sub };
    return null;
  } catch {
    return null;
  }
}