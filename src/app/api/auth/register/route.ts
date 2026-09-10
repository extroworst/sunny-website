import { NextResponse } from "next/server";
import { hashPassword } from "@/lib/server/password";
import { createSession, SESSION_COOKIE, SESSION_MAX_AGE } from "@/lib/server/session";
import { createUser, findUserByEmail, toPublicUser } from "@/lib/server/db";

type RegisterBody = {
  firstName?: string;
  lastName?: string;
  email?: string;
  password?: string;
  phone?: string;
};

export async function POST(request: Request) {
  let body: RegisterBody;
  try {
    body = (await request.json()) as RegisterBody;
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  const firstName = body.firstName?.trim() ?? "";
  const lastName = body.lastName?.trim() ?? "";
  const email = body.email?.trim().toLowerCase() ?? "";
  const password = body.password ?? "";
  const phone = body.phone?.trim() ?? "";

  if (!firstName || firstName.length > 60) {
    return NextResponse.json({ error: "First name is required." }, { status: 422 });
  }
  if (!lastName || lastName.length > 60) {
    return NextResponse.json({ error: "Last name is required." }, { status: 422 });
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
    return NextResponse.json({ error: "Please enter a valid email address." }, { status: 422 });
  }
  if (!password || password.length < 8 || password.length > 128) {
    return NextResponse.json(
      { error: "Password must be at least 8 characters." },
      { status: 422 },
    );
  }
  if (phone && !/^(\+?91[- ]?|0)?[6-9]\d{9}$/.test(phone.replace(/[\s-]/g, ""))) {
    return NextResponse.json({ error: "Enter a valid 10-digit Indian mobile number." }, { status: 422 });
  }

  const existing = await findUserByEmail(email);
  if (existing) {
    return NextResponse.json({ error: "An account with this email already exists." }, { status: 409 });
  }

  const passwordHash = await hashPassword(password);
  const user = await createUser({ firstName, lastName, email, passwordHash, phone });
  const token = await createSession(user.id);

  const response = NextResponse.json({ user: toPublicUser(user) }, { status: 201 });
  response.cookies.set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_MAX_AGE,
  });
  return response;
}
