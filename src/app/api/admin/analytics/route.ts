import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/server/adminAuth";
import { analyticsSummary } from "@/lib/server/ops";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const { error } = await requireAdmin(request);
  if (error) return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  return NextResponse.json(await analyticsSummary());
}