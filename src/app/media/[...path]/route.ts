import { NextResponse } from "next/server";
import { getCloudflareContext } from "@opennextjs/cloudflare";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

/**
 * Serve product images from the R2 bucket. Keys are content-addressed-ish
 * (random per upload) and validated to live under `products/`.
 */
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ path: string[] }> },
) {
  const { path } = await params;
  const key = path.join("/");
  if (!key.startsWith("products/") || !key.match(/^[A-Za-z0-9_\-\/\.]+$/)) {
    return new NextResponse("Not found", { status: 404 });
  }
  try {
    const bucket = getCloudflareContext().env.MEDIA_BUCKET;
    if (!bucket) return new NextResponse("Not found", { status: 404 });
    const object = await bucket.get(key);
    if (!object) return new NextResponse("Not found", { status: 404 });
    return new NextResponse(object.body, {
      headers: {
        "Content-Type": object.httpMetadata?.contentType ?? "application/octet-stream",
        "Cache-Control": "public, max-age=31536000, immutable",
        "ETag": object.httpEtag ?? "",
      },
    });
  } catch {
    return new NextResponse("Not found", { status: 404 });
  }
}