import { NextResponse, type NextRequest } from "next/server";
import { verifySession, SESSION_COOKIE } from "@/lib/server/session";
import { findUserById, toPublicUser } from "@/lib/server/db";

export async function GET(request: NextRequest) {
  const token = request.cookies.get(SESSION_COOKIE)?.value;
  if (!token) {
    return NextResponse.json({ user: null });
  }

  const session = await verifySession(token);
  if (!session) {
    return NextResponse.json({ user: null });
  }

  const user = await findUserById(session.sub);
  if (!user) {
    return NextResponse.json({ user: null });
  }

  return NextResponse.json({ user: toPublicUser(user) });
}
