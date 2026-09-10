/**
 * D1 database helpers for user accounts.
 *
 * Runs server-only (API routes / middleware).
 * The D1 binding is accessed via OpenNext's getCloudflareContext().
 */

import { getCloudflareContext } from "@opennextjs/cloudflare";

/* ------------------------------------------------------------------ */
/*  Row type mirrors the SQL schema                                    */
/* ------------------------------------------------------------------ */

export type D1User = {
  id: string;
  first_name: string;
  last_name: string;
  email: string;
  password_hash: string;
  phone: string | null;
  created_at: string;
  updated_at: string;
};

/* ------------------------------------------------------------------ */
/*  Helpers                                                           */
/* ------------------------------------------------------------------ */

function db() {
  const { env } = getCloudflareContext();
  if (!env.DB) throw new Error("D1 binding `DB` is not configured.");
  return env.DB;
}

function makeId(): string {
  const rand = Math.random().toString(36).slice(2, 10);
  const time = Date.now().toString(36).slice(-4);
  return `usr_${rand}${time}`;
}

/* ------------------------------------------------------------------ */
/*  Queries                                                           */
/* ------------------------------------------------------------------ */

export async function findUserByEmail(email: string): Promise<D1User | null> {
  const row = await db()
    .prepare("SELECT * FROM users WHERE email = ?")
    .bind(email.toLowerCase().trim())
    .first<D1User>();
  return row ?? null;
}

export async function findUserById(id: string): Promise<D1User | null> {
  const row = await db()
    .prepare("SELECT * FROM users WHERE id = ?")
    .bind(id)
    .first<D1User>();
  return row ?? null;
}

export async function createUser(input: {
  firstName: string;
  lastName: string;
  email: string;
  passwordHash: string;
  phone?: string;
}): Promise<D1User> {
  const now = new Date().toISOString();
  const row: D1User = {
    id: makeId(),
    first_name: input.firstName.trim(),
    last_name: input.lastName.trim(),
    email: input.email.toLowerCase().trim(),
    password_hash: input.passwordHash,
    phone: input.phone?.trim() || null,
    created_at: now,
    updated_at: now,
  };
  await db()
    .prepare(
      `INSERT INTO users (id, first_name, last_name, email, password_hash, phone, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    )
    .bind(
      row.id,
      row.first_name,
      row.last_name,
      row.email,
      row.password_hash,
      row.phone,
      row.created_at,
      row.updated_at,
    )
    .run();
  return row;
}

/* ------------------------------------------------------------------ */
/*  Public shape (never exposes password_hash)                         */
/* ------------------------------------------------------------------ */

export function toPublicUser(row: D1User) {
  return {
    id: row.id,
    firstName: row.first_name,
    lastName: row.last_name,
    email: row.email,
    phone: row.phone ?? undefined,
    createdAt: row.created_at,
  };
}