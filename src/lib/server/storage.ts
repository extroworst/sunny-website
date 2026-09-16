/**
 * Product image storage — a thin, server-side abstraction over the eventual
 * Cloudflare R2 bucket ("sunny-media", binding MEDIA_BUCKET).
 *
 * The storefront/admin UI must NOT call R2 (or this file) directly for URLs;
 * they consume public URLs (currently /media/<key>, served by the media
 * route). This layer centralizes the object-key convention and every storage
 * mutation so that R2 activation later is purely a config/binding change.
 *
 * R2 is currently DEFERRED on this account (billing pending). When the env
 * flag R2_ENABLED is not exactly "true" (or the MEDIA_BUCKET binding is not
 * present), the DisabledImageStorage provider is used: it fails uploads with a
 * clear message and never pretends storage succeeded — but the admin editor /
 * product / storefront flows keep working for everything non-image.
 */

import { getCloudflareContext } from "@opennextjs/cloudflare";
import { randomHex } from "./util";

export const STORAGE_UNAVAILABLE_MSG =
  "Image uploads are temporarily unavailable. Cloud storage is being configured.";

export type StorageStatus = { enabled: boolean; reason?: string; message?: string };

export type UploadedImage = {
  id: string;
  url: string;
  key: string;
  mimeType: string;
  size: number;
};

/** Allowed upload content types → file extension (kept central to the storage
 *  layer so providers share one validation). */
export const ALLOWED_MEDIA_TYPES = new Map<string, string>([
  ["image/jpeg", "jpg"],
  ["image/png", "png"],
  ["image/webp", "webp"],
  ["image/gif", "gif"],
  ["image/avif", "avif"],
]);

export interface ProductImageStorage {
  readonly enabled: boolean;
  status(): StorageStatus;
  uploadImage(input: {
    bytes: Uint8Array;
    contentType: string;
    size: number;
  }): Promise<UploadedImage>;
  deleteObject(key: string): Promise<void>;
  /** Public URL used by the storefront/admin for a stored object key. */
  getImageUrl(key: string): string;
}

export class StorageUnavailableError extends Error {
  constructor() {
    super(STORAGE_UNAVAILABLE_MSG);
    this.name = "StorageUnavailableError";
  }
}

/* ------------------------------------------------------------------ */
/*  Object-key convention                                              */
/* ------------------------------------------------------------------ */

/**
 * Central object-key convention: products/{yyyy}/{mm}/{imageId}.{ext}
 *
 * Images are uploaded BEFORE the product row exists (the editor uploads then
 * saves), so the key is dated by upload time and suffixed with the image's own
 * id — which doubles as the `admin_product_images.id` row id. This keeps the
 * object path stable across product edits and archive/reactivate cycles.
 */
export function productImageKey(date: Date, imageId: string, ext: string): string {
  const yyyy = String(date.getFullYear());
  const mm = String(date.getMonth() + 1).padStart(2, "0");
  return `products/${yyyy}/${mm}/${imageId}.${ext}`;
}

/** Strip the /media/ prefix from a stored URL to recover an object key. */
export function publicUrlToKey(url: string): string | null {
  if (url.startsWith("/media/")) return url.slice("/media/".length);
  return null;
}

export function storageErrorHttpStatus(e: unknown): number {
  return e instanceof StorageUnavailableError ? 503 : 500;
}

/* ------------------------------------------------------------------ */
/*  Disabled provider (current state: R2 deferred)                     */
/* ------------------------------------------------------------------ */

class DisabledImageStorage implements ProductImageStorage {
  readonly enabled = false;
  private readonly reason: string;

  constructor(reason: string) {
    this.reason = reason;
  }

  status(): StorageStatus {
    return { enabled: false, reason: this.reason, message: STORAGE_UNAVAILABLE_MSG };
  }

  uploadImage(): Promise<UploadedImage> {
    return Promise.reject(new StorageUnavailableError());
  }

  // No objects exist to delete; a no-op keeps image-row cleanup harmless.
  async deleteObject(): Promise<void> {}

  getImageUrl(key: string): string {
    return `/media/${key}`;
  }
}

/* ------------------------------------------------------------------ */
/*  R2 provider (used when R2_ENABLED=true + binding present)          */
/* ------------------------------------------------------------------ */

function getBucket(): NonNullable<CloudflareEnv["MEDIA_BUCKET"]> {
  const bucket = getCloudflareContext().env.MEDIA_BUCKET;
  if (!bucket) throw new StorageUnavailableError();
  return bucket;
}

class R2ImageStorage implements ProductImageStorage {
  readonly enabled = true;

  status(): StorageStatus {
    return { enabled: true };
  }

  async uploadImage(input: {
    bytes: Uint8Array;
    contentType: string;
    size: number;
  }): Promise<UploadedImage> {
    const ext = ALLOWED_MEDIA_TYPES.get(input.contentType);
    if (!ext) throw new Error("Unsupported file type.");
    const id = `pimg_${randomHex(12)}`;
    const key = productImageKey(new Date(), id, ext);
    await getBucket().put(key, input.bytes, { httpMetadata: { contentType: input.contentType } });
    return { id, url: this.getImageUrl(key), key, mimeType: input.contentType, size: input.size };
  }

  async deleteObject(key: string): Promise<void> {
    if (!key) return;
    try {
      await getBucket().delete(key);
    } catch {
      // Missing objects are not an error worth surfacing.
    }
  }

  getImageUrl(key: string): string {
    return `/media/${key}`;
  }
}

/* ------------------------------------------------------------------ */
/*  Provider resolution                                                */
/* ------------------------------------------------------------------ */

let cached: ProductImageStorage | null = null;

/**
 * Resolve the active image storage provider.
 *
 * Enabled only when BOTH the server-side flag R2_ENABLED is exactly "true"
 * AND the MEDIA_BUCKET binding is configured. Otherwise the feature is safely
 * disabled — no crashes, no missing-binding exceptions, clear admin messaging.
 *
 * The flag is server-side only (env/secret); it is never exposed to the
 * browser. There is intentionally NO fallback to filesystem/base64/database
 * blob storage — R2 is the production destination.
 */
export function getProductImageStorage(): ProductImageStorage {
  if (cached) return cached;
  const env = getCloudflareContext().env;
  const flag = (env.R2_ENABLED ?? process.env.R2_ENABLED ?? "false").trim().toLowerCase();
  const bucket = env.MEDIA_BUCKET;
  if (flag === "true" && bucket) {
    cached = new R2ImageStorage();
  } else if (flag === "true" && !bucket) {
    cached = new DisabledImageStorage(
      "R2_ENABLED=true but the MEDIA_BUCKET binding is not present in the Worker config.",
    );
  } else {
    cached = new DisabledImageStorage("R2_ENABLED=false");
  }
  return cached;
}

export function imageStorageStatus(): StorageStatus {
  return getProductImageStorage().status();
}