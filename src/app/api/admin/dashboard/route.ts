import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/server/adminAuth";
import { dashboardSummary } from "@/lib/server/ops";
import { productDashboardMetrics } from "@/lib/server/adminProducts";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const { error } = await requireAdmin(request);
  if (error) return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  const [summary, products] = await Promise.all([dashboardSummary(), productDashboardMetrics()]);
  return NextResponse.json({ ...summary, products });
}