import type { MiddlewareHandler } from "hono";
import { COMPRESSIBLE_CONTENT_TYPE_REGEX } from "hono/compress";
import { parseAccept } from "hono/utils/accept";
import { isStaticAssetPath } from "./static-paths";

/**
 * Bun CompressionStream format names differ from HTTP Content-Encoding for
 * Brotli (`brotli` vs `br`). Prefer br (best ratio) → zstd (fast) → gzip.
 */
const ENCODINGS = [
  { http: "br", stream: "brotli", level: 4 },
  { http: "zstd", stream: "zstd", level: 3 },
  { http: "gzip", stream: "gzip", level: 6 },
] as const;

const cacheControlNoTransformRegExp = /(?:^|,)\s*?no-transform\s*?(?:,|$)/i;
const varyAcceptEncodingRegExp = /(?:^|,)\s*accept-encoding\s*(?:,|$)/i;

/**
 * Response compression for Bun: Brotli, zstd, and gzip via CompressionStream.
 * Skips SSE (chunked + text/event-stream), images, and already-encoded bodies.
 */
export function bunCompress(options?: {
  /** Minimum body size in bytes before compressing. Default 1024. */
  threshold?: number;
}): MiddlewareHandler {
  return async function bunCompressMiddleware(ctx, next) {
    await next();

    // Static assets arrive pre-compressed (src/app/static-assets.ts).
    if (isStaticAssetPath(ctx.req.path) || ctx.res.headers.has("Content-Encoding")) {
      return;
    }

    const contentLength = ctx.res.headers.get("Content-Length");
    const contentType = ctx.res.headers.get("Content-Type");

    if (
      ctx.res.status === 206 ||
      ctx.res.headers.has("Content-Encoding") ||
      ctx.res.headers.has("Transfer-Encoding") ||
      ctx.req.method === "HEAD" ||
      (contentLength && Number(contentLength) < (options?.threshold ?? 1024)) ||
      !contentType ||
      !COMPRESSIBLE_CONTENT_TYPE_REGEX.test(contentType) ||
      // Cache-Control: no-transform
      cacheControlNoTransformRegExp.test(ctx.res.headers.get("Cache-Control") ?? "") ||
      !ctx.res.body
    ) {
      return;
    }

    const current = ctx.res.headers.get("Vary");
    if (current !== "*" && !(current && varyAcceptEncodingRegExp.test(current))) {
      ctx.header("Vary", current ? `${current}, Accept-Encoding` : "Accept-Encoding");
    }

    // Select the encoding: the first with q=1, else the highest q > 0 (ENCODINGS order breaks ties).
    const acceptEncoding = ctx.req.header("Accept-Encoding");
    if (acceptEncoding === undefined) return;
    const accepts = parseAccept(acceptEncoding);
    const wildcardQ = accepts.find((a) => a.type === "*")?.q;
    let best: { encoding: (typeof ENCODINGS)[number]; q: number } | undefined;
    for (const encoding of ENCODINGS) {
      const explicit = accepts.find((a) => a.type.toLowerCase() === encoding.http);
      const q = explicit ? explicit.q : (wildcardQ ?? 0);
      if (q === 1) {
        best = { encoding, q };
        break;
      }
      if (q > 0 && (!best || q > best.q)) {
        best = { encoding, q };
      }
    }
    if (!best) return;
    const { encoding } = best;

    ctx.res = new Response(
      ctx.res.body.pipeThrough(
        // DOM lib typings omit Bun's format names + `level`; runtime supports both.
        new (
          CompressionStream as unknown as {
            new (format: string, strategy?: { level?: number }): CompressionStream;
          }
        )(encoding.stream, { level: encoding.level }),
      ),
      ctx.res,
    );
    ctx.res.headers.delete("Content-Length");
    ctx.res.headers.set("Content-Encoding", encoding.http as (typeof ENCODINGS)[number]["http"]);

    const etag = ctx.res.headers.get("ETag");
    if (etag && !etag.startsWith("W/")) {
      ctx.res.headers.set("ETag", `W/${etag}`);
    }
  };
}
