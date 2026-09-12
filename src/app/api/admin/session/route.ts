import { NextResponse } from "next/server";
import { getAdmin } from "@/lib/server/adminAuth";

export async function GET(request: Request) {
  const admin = await getAdmin(request);
  if (!admin) {
    return NextResponse.json({ authenticated: false }, { status: 200 });
  }
  return NextResponse.json({
    authenticated: true,
    admin: {
      id: admin.id,
      email: admin.email,
      firstName: admin.first_name,
      lastName: admin.last_name,
      role: admin.role,
    },
  });
}