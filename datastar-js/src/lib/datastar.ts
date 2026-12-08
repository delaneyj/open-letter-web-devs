// Datastar server-sent events: patch-elements and patch-signals, as one-shot responses to a
// Datastar request, or written to the one long-lived stream (GET /analytics/stream).
import { brotliCompressSync, constants as zc, createBrotliCompress } from "node:zlib";
import type { Context } from "hono";
import type { SSEStreamingApi } from "hono/streaming";
import { record } from "./perf";

export type SseElementPatch =
  | string
  | {
      html: string;
      mode?: "outer" | "inner" | "replace" | "prepend" | "append" | "before" | "after" | "remove";
      /** CSS selector target (required by Datastar for modes other than outer/replace). */
      selector?: string;
    };

/** One SSE event, as Hono's writeSSE formats it (each data line prefixed). */
function sseEvent(event: string, lines: string[]): string {
  return `event: ${event}\n${lines.map((l) => `data: ${l}`).join("\n")}\n\n`;
}

function patchEvent(fragment: SseElementPatch): string {
  const { html, mode, selector } = typeof fragment === "string" ? { html: fragment } : fragment;
  const lines: string[] = [];
  if (selector) lines.push(`selector ${selector}`);
  if (mode) lines.push(`mode ${mode}`);
  for (const line of html.split(/\r\n|\r|\n/)) lines.push(`elements ${line}`);
  return sseEvent("datastar-patch-elements", lines);
}

function signalsEvent(signals: Record<string, unknown>): string {
  return sseEvent("datastar-patch-signals", [`signals ${JSON.stringify(signals)}`]);
}

/** Write element patches, then signals, to an open stream. */
export function writeEvents(
  stream: SSEStreamingApi,
  fragments: SseElementPatch[],
  signals?: Record<string, unknown>,
) {
  return stream.write(fragments.map(patchEvent).join("") + (signals ? signalsEvent(signals) : ""));
}

/**
 * Response to a Datastar command or query: element patches (and optional signals) as one SSE
 * body, built in full and brotli-compressed once. Nothing streams, so nothing stays open.
 */
export function sseElementPatches(
  c: Context,
  fragments: SseElementPatch[],
  signals?: Record<string, unknown>,
): Response {
  const t0 = performance.now();
  const body = fragments.map(patchEvent).join("") + (signals ? signalsEvent(signals) : "");
  const headers: Record<string, string> = {
    "Content-Type": "text/event-stream",
    "Cache-Control": "no-cache",
    Vary: "Accept-Encoding",
  };
  let out: string | Uint8Array<ArrayBuffer> = body;
  if (process.env.SSE_COMPRESSION !== "0" && /\bbr\b/.test(c.req.header("Accept-Encoding") ?? "")) {
    out = new Uint8Array(brotliCompressSync(body, { params: { [zc.BROTLI_PARAM_QUALITY]: 5 } }));
    headers["Content-Encoding"] = "br";
  }
  record(
    "sse.oneshot",
    performance.now() - t0,
    { path: `${c.req.method} ${c.req.path}` },
    "sse:oneshot",
  );
  // Through the context, so headers a route set first (Set-Cookie for theme and login) are kept.
  return c.body(out, 200, headers);
}

/**
 * Wraps a long-lived SSE response in one brotli encoder for the whole connection, flushed after
 * every write. The window persists across events, so a dashboard re-sent every tick compresses
 * to a few bytes per event.
 */
export function compressSseResponse(c: Context, res: Response): Response {
  if (
    process.env.SSE_COMPRESSION === "0" ||
    !/\bbr\b/.test(c.req.header("Accept-Encoding") ?? "") ||
    !res.body
  )
    return res;
  const z = createBrotliCompress({
    params: {
      [zc.BROTLI_PARAM_QUALITY]: 5,
      [zc.BROTLI_PARAM_MODE]: zc.BROTLI_MODE_TEXT,
      [zc.BROTLI_PARAM_LGWIN]: 22,
    },
  });
  let out: TransformStreamDefaultController<Uint8Array> | null = null;
  z.on("data", (chunk: Buffer) => out?.enqueue(new Uint8Array(chunk)));
  const headers = new Headers(res.headers);
  headers.set("Content-Encoding", "br");
  headers.set("Vary", "Accept-Encoding");
  headers.set("X-Accel-Buffering", "no");
  headers.delete("Content-Length");
  return new Response(
    res.body.pipeThrough(
      new TransformStream<Uint8Array, Uint8Array>({
        start(controller) {
          out = controller;
        },
        transform: (chunk) =>
          new Promise<void>((resolve, reject) => {
            z.write(chunk, (err) =>
              err ? reject(err) : z.flush(zc.BROTLI_OPERATION_FLUSH, () => resolve()),
            );
          }),
        flush: () =>
          new Promise<void>((resolve) => {
            z.once("end", () => resolve());
            z.end();
          }),
      }),
    ),
    { status: res.status, headers },
  );
}
