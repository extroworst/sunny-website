import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/server/adminAuth";
import { dashboardSummary } from "@/lib/server/ops";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const { error } = await requireAdmin(request);
  if (error) return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  const summary = await dashboardSummary();
  return NextResponse.json(summary);
}