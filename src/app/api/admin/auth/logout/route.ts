import { NextResponse } from "next/server";
import { SESSION_COOKIE } from "@/lib/server/session";
import { getAdmin } from "@/lib/server/adminAuth";
import { logAudit } from "@/lib/server/audit";

export async function POST(request: Request) {
  const admin = await getAdmin(request);
  if (admin) {
    await logAudit({ admin, action: "admin.logout", resource: "session" });
  }
  const response = NextResponse.json({ ok: true });
  response.cookies.set(SESSION_COOKIE, "", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  });
  return response;
}