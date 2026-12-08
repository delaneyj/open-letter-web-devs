// Static files: read and compressed once at startup (brotli 11, gzip 9), served from memory with an
// ETag. /styles.css is the Remix demo's deferred stylesheet (src/ui/styles.ts).
import { readFileSync } from "node:fs";
import { brotliCompressSync, constants as zc, gzipSync } from "node:zlib";
import type { Hono } from "hono";
import { parseAccept } from "hono/utils/accept";
import type { AppVariables } from "@/lib/auth";
import { DEFERRED_STYLES } from "@/ui/styles";

const IMMUTABLE = "public, max-age=31536000, immutable";
const DAY = "public, max-age=86400, stale-while-revalidate=604800";

export function registerStaticAssets(app: Hono<{ Variables: AppVariables }>): void {
  const file = (name: string) => new Uint8Array(readFileSync(`${import.meta.dir}/../../public/${name}`)) as Uint8Array<ArrayBuffer>;
  const favicon = file("favicon.svg");
  const assets: Record<string, [body: Uint8Array<ArrayBuffer>, contentType: string, cacheControl: string]> = {
    "/styles.css": [new TextEncoder().encode(DEFERRED_STYLES), "text/css; charset=utf-8", IMMUTABLE],
    "/datastar-rocket.js": [file("datastar-rocket.js"), "application/javascript; charset=utf-8", IMMUTABLE],
    "/analytics-globe.js": [file("analytics-globe.js"), "application/javascript; charset=utf-8", DAY],
    "/favicon.svg": [favicon, "image/svg+xml", IMMUTABLE],
    "/favicon.ico": [favicon, "image/svg+xml", IMMUTABLE],
    "/placeholder.svg": [file("placeholder.svg"), "image/svg+xml", IMMUTABLE],
    // Delivered through the Speculation-Rules response header (no inline <script>).
    "/speculation-rules.json": [file("speculation-rules.json"), "application/speculationrules+json", DAY],
  };

  for (const [path, [raw, contentType, cacheControl]] of Object.entries(assets)) {
    const br = new Uint8Array(brotliCompressSync(raw, { params: { [zc.BROTLI_PARAM_QUALITY]: 11 } })) as Uint8Array<ArrayBuffer>;
    const gz = new Uint8Array(gzipSync(raw, { level: 9 })) as Uint8Array<ArrayBuffer>;
    const etag = `"${Bun.hash(raw).toString(36)}"`;
    app.get(path, (c) => {
      const headers: Record<string, string> = { "Content-Type": contentType, "Cache-Control": cacheControl, ETag: etag, Vary: "Accept-Encoding" };
      if (c.req.header("If-None-Match") === etag) return new Response(null, { status: 304, headers });
      const accepts = parseAccept(c.req.header("Accept-Encoding") ?? "");
      const q = (t: string) => accepts.find((a) => a.type.toLowerCase() === t)?.q ?? 0;
      if (q("br") > 0) return c.body(br, 200, { ...headers, "Content-Encoding": "br" });
      if (q("gzip") > 0) return c.body(gz, 200, { ...headers, "Content-Encoding": "gzip" });
      return c.body(raw, 200, headers);
    });
  }
}
