/**
 * Generated type declarations for Cloudflare bindings (equivalent to
 * `wrangler types`). Augments the global `CloudflareEnv` interface declared
 * by @opennextjs/cloudflare so server code can access the D1 database and
 * runtime secrets with full type safety.
 */

declare global {
  interface CloudflareEnv {
    AUTH_SECRET?: string;

    /** One-time bootstrap secret used to create the first admin. Server-side only. */
    ADMIN_SETUP_KEY?: string;

    /** D1 database "sunny-footwear-auth" — user accounts. */
    DB?: {
      prepare(query: string): D1Statement;
      batch(statements: Array<{ run(): Promise<unknown> }>): Promise<unknown[]>;
    };

    /** Server-side flag: enable R2 image storage. Must be exactly "true"
     *  (and MEDIA_BUCKET present) for the storage layer to activate. */
    R2_ENABLED?: string;

    /** R2 bucket for admin-uploaded product images. */
    MEDIA_BUCKET?: {
      put(key: string, value: ArrayBuffer | ArrayBufferView | ReadableStream | string, options?: Record<string, unknown>): Promise<unknown>;
      get(
        key: string,
        options?: Record<string, unknown>,
      ): Promise<{
        body: ReadableStream<Uint8Array> | null;
        httpMetadata?: { contentType?: string };
        httpEtag?: string;
      } | null>;
      delete(key: string): Promise<void>;
    };
  }

  /** Statement returned by D1 `prepare`. Bind is optional — D1 allows
   *  executing a statement without parameters. */
  interface D1Statement {
    bind(...values: unknown[]): D1Bound;
    first<T = unknown>(): Promise<T | null>;
    all<T = unknown>(): Promise<{ results: T[] }>;
    run(): Promise<{ meta: Record<string, unknown> }>;
  }

  interface D1Bound {
    first<T = unknown>(): Promise<T | null>;
    all<T = unknown>(): Promise<{ results: T[] }>;
    run(): Promise<{ meta: Record<string, unknown> }>;
  }
}

export {};

export {};