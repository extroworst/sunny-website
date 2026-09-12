import { NextResponse } from "next/server";
import { getCloudflareContext } from "@opennextjs/cloudflare";
import { requireAdminMutation } from "@/lib/server/adminAuth";
import { randomHex } from "@/lib/server/util";
import { logAudit } from "@/lib/server/audit";

export const runtime = "edge";
export const dynamic = "force-dynamic";

const MAX_BYTES = 5 * 1024 * 1024; // 5MB
const ALLOWED = new Map<string, string>([
  ["image/jpeg", "jpg"],
  ["image/png", "png"],
  ["image/webp", "webp"],
  ["image/gif", "gif"],
  ["image/avif", "avif"],
]);

/**
 * Upload an image to R2 (bucket `sunny-media`). The URL returned — /media/<key>
 * — is stored on the product, so editing a product replaces the image entry.
 */
export async function POST(request: Request) {
  const { error, admin } = await requireAdminMutation(request);
  if (error || !admin) return NextResponse.json({ error: "Unauthorized." }, { status: 401 });

  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return NextResponse.json({ error: "Expected multipart form data." }, { status: 400 });
  }

  const file = form.get("file");
  if (!(file instanceof File)) {
    return NextResponse.json({ error: "No file provided." }, { status: 422 });
  }
  const contentType = file.type || "";
  const ext = ALLOWED.get(contentType);
  if (!ext) {
    return NextResponse.json({ error: "Unsupported file type." }, { status: 415 });
  }
  if (file.size <= 0 || file.size > MAX_BYTES) {
    return NextResponse.json({ error: "File must be between 1 byte and 5MB." }, { status: 413 });
  }

  const bytes = new Uint8Array(await file.arrayBuffer());
  const key = `products/${new Date().toISOString().slice(0, 10)}/${randomHex(16)}.${ext}`;

  try {
    const bucket = getCloudflareContext().env.MEDIA_BUCKET;
    if (!bucket) return NextResponse.json({ error: "Media bucket not configured." }, { status: 500 });
    await bucket.put(key, bytes, { httpMetadata: { contentType } });
    await logAudit({
      admin,
      action: "image.uploaded",
      resource: "image",
      resourceId: key,
      detail: `${contentType} ${file.size} bytes`,
    });
    return NextResponse.json({ ok: true, url: `/media/${key}`, key });
  } catch (e) {
    return NextResponse.json({ error: e instanceof Error ? e.message : "Upload failed." }, { status: 500 });
  }
}