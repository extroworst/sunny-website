import { NextResponse } from "next/server";
import {
  getProductImageStorage,
  storageErrorHttpStatus,
  STORAGE_UNAVAILABLE_MSG,
} from "@/lib/server/storage";
import { requireAdminMutation } from "@/lib/server/adminAuth";
import { logAudit } from "@/lib/server/audit";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const MAX_BYTES = 5 * 1024 * 1024; // 5MB

/**
 * Upload an image via the active product-image storage provider. The returned
 * URL (/media/<key>) is stored on the product.
 *
 * When storage is disabled (R2 deferred), responds 503 with the friendly
 * message instead of crashing or pretending the upload succeeded.
 */
export async function POST(request: Request) {
  const { error, admin } = await requireAdminMutation(request);
  if (error || !admin) return NextResponse.json({ error: "Unauthorized." }, { status: 401 });

  const storage = getProductImageStorage();
  if (!storage.enabled) {
    return NextResponse.json({ error: STORAGE_UNAVAILABLE_MSG }, { status: 503 });
  }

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
  if (file.size <= 0 || file.size > MAX_BYTES) {
    return NextResponse.json({ error: "File must be between 1 byte and 5MB." }, { status: 413 });
  }

  const bytes = new Uint8Array(await file.arrayBuffer());

  try {
    const image = await storage.uploadImage({ bytes, contentType, size: file.size });
    await logAudit({
      admin,
      action: "image.uploaded",
      resource: "image",
      resourceId: image.key,
      detail: `${image.mimeType} ${image.size} bytes`,
    });
    return NextResponse.json({ ok: true, id: image.id, url: image.url, key: image.key });
  } catch (e) {
    const status = storageErrorHttpStatus(e);
    return NextResponse.json({
      error: e instanceof Error ? e.message : "Upload failed.",
    }, { status });
  }
}