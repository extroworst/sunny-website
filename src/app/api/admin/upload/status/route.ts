import { NextResponse } from "next/server";
import { imageStorageStatus } from "@/lib/server/storage";
import { requireAdminMutation } from "@/lib/server/adminAuth";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

/**
 * Report whether image uploads are enabled and why not. Lets the admin
 * product editor render the storage status (e.g. "temporarily unavailable,
 * cloud storage is being configured") instead of assuming uploads work.
 */
export async function GET(request: Request) {
  const { error, admin } = await requireAdminMutation(request);
  if (error || !admin) return NextResponse.json({ error: "Unauthorized." }, { status: 401 });

  return NextResponse.json(imageStorageStatus());
}