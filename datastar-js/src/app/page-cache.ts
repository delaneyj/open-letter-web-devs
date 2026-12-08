import { randomBytes } from "node:crypto";
import { brotliCompressSync, brotliDecompressSync, constants, gzipSync } from "node:zlib";
import type { Context } from "hono";
import { catalogVersion } from "@/data/catalog";
import { LruCache } from "@/db/lru";
import { parseAccept } from "hono/utils/accept";

/**
 * Shared-shell page cache.
 *
 * Catalog pages are rendered once for an anonymous visitor with an empty cart and stored
 * pre-compressed. Signed-in visitors and guests with a cart are rendered per request instead
 * (see renderCachedPage).
 *
 * CSP: Datastar evaluates expressions by injecting `<script nonce>` (no 'unsafe-eval'), so
 * the shell must carry a nonce. Each entry mints its own random nonce and expires after
 * PAGE_CACHE_TTL_MS, so nonces rotate. The trade-off: every visitor of one entry shares
 * that nonce until it expires. Acceptable only because these pages render no
 * user-supplied content (seeded catalog data only).
 */
export const pageCacheEnabled = process.env.PAGE_CACHE !== "0";

const cache = new LruCache<
  string,
  {
    version: string;
    expires: number;
    nonce: string;
    status: number;
    etag: string;
    br: Uint8Array;
    gzip?: Uint8Array;
  }
>(Number(process.env.PAGE_CACHE_MAX ?? 20_000));

/**
 * Serve `key` from cache, or build it with `render(nonce)`. `render` must produce
 * visitor-independent HTML. The CSP header set by secureHeaders carries a per-request
 * nonce; it is rewritten to the entry's nonce.
 */
export async function serveCachedPage(
  c: Context,
  key: string,
  render: (nonce: string) => Promise<{ html: string; status: number }>,
): Promise<Response> {
  const version = catalogVersion();
  const now = Date.now();
  let entry = cache.get(key);
  if (!entry || entry.version !== version || entry.expires < now) {
    const nonce = randomBytes(16).toString("base64");
    const { html, status } = await render(nonce);
    entry = {
      version,
      expires: now + Number(process.env.PAGE_CACHE_TTL_MS ?? 10 * 60_000),
      nonce,
      status,
      etag: `W/"${Bun.hash(html).toString(36)}-${version}"`,
      br: brotliCompressSync(html, {
        params: {
          [constants.BROTLI_PARAM_QUALITY]: 9,
          [constants.BROTLI_PARAM_MODE]: constants.BROTLI_MODE_TEXT,
          [constants.BROTLI_PARAM_SIZE_HINT]: html.length,
        },
      }),
    };
    cache.set(key, entry);
  }

  // secureHeaders writes CSP after the handler; cspNonceOverrideMiddleware swaps the nonce.
  (c as Context<{ Variables: { cspNonceOverride?: string } }>).set("cspNonceOverride", entry.nonce);
  const headers = c.res.headers; // keeps Set-Cookie (tab_id) set by earlier middleware
  headers.set("Content-Type", "text/html; charset=UTF-8");
  headers.set("Cache-Control", "private, no-cache");
  headers.set("ETag", entry.etag);
  headers.set("Vary", "Accept-Encoding");

  if (c.req.header("If-None-Match") === entry.etag) {
    return new Response(null, { status: 304, headers });
  }

  const accepts = parseAccept(c.req.header("Accept-Encoding") ?? "");
  const q = (t: string) => accepts.find((a) => a.type.toLowerCase() === t)?.q ?? 0;
  const encoding = q("br") > 0 ? "br" : q("gzip") > 0 ? "gzip" : "identity";
  let body: Uint8Array | string;
  if (encoding === "br") {
    body = entry.br;
  } else {
    // Rare path (every browser sends br): decompress rather than keep raw HTML per entry.
    const html = brotliDecompressSync(entry.br).toString("utf8");
    if (encoding === "gzip") {
      entry.gzip ??= gzipSync(html, { level: 6 });
      body = entry.gzip;
    } else {
      body = html;
    }
  }
  if (encoding !== "identity") headers.set("Content-Encoding", encoding);
  return new Response(body as BodyInit, { status: entry.status, headers });
}

/** Must be registered before (outside) secureHeaders so it runs after it on the way out. */
export async function cspNonceOverrideMiddleware(
  c: Context<{ Variables: { cspNonceOverride?: string } }>,
  next: () => Promise<void>,
) {
  await next();
  const nonce = c.get("cspNonceOverride");
  if (!nonce) return;
  const csp = c.res.headers.get("Content-Security-Policy");
  if (csp) {
    c.res.headers.set("Content-Security-Policy", csp.replace(/'nonce-[^']*'/g, `'nonce-${nonce}'`));
  }
}
