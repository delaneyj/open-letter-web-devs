import type { Database, Statement } from "bun:sqlite";
import type { Context, Next } from "hono";
import { incrementPageViews } from "../lib/analytics";
import {
  isLongLivedSsePath,
  type PerfMetric,
  type RequestPerfStats,
  record,
  requestPerf,
} from "../lib/perf";
import { isOptimizedImagePath, isStaticAssetPath } from "../lib/static-paths";

/**
 * bun:sqlite's `db.query()` caches statements by SQL text and returns the *same* object on
 * every call. Without this guard, call sites that call `db.query(sql)` per request (getMeta
 * via isCatalogReady on every home page) wrap the cached statement again each time: the
 * wrapper chain grows by one per request until it overflows the stack (HTTP 500).
 */
const timedStatements = new WeakSet<object>();

/** Wrap db.query so every prepared statement is timed. */
export function instrumentDatabase(db: Database) {
  const query = db.query.bind(db);
  db.query = ((sql: string) => {
    const stmt: Statement<any, any> = query(sql);
    if (timedStatements.has(stmt)) return stmt;
    timedStatements.add(stmt);
    // Short single-line SQL for logs, once per statement, not per execution.
    const flat = sql.replace(/\s+/g, " ").trim();
    const sqlShort = flat.length > 90 ? `${flat.slice(0, 90)}…` : flat;
    for (const method of ["get", "all", "run", "values"] as const) {
      const original = (stmt as any)[method].bind(stmt);
      (stmt as any)[method] = (...args: unknown[]) => {
        const start = performance.now();
        const result = original(...args);
        const ms = performance.now() - start;
        const stats = requestPerf.getStore();
        if (stats) {
          stats.queries += 1;
          stats.dbMs += ms;
        }
        record(
          "db.query",
          ms,
          {
            method,
            rows: Array.isArray(result)
              ? `rows=${result.length}`
              : result && typeof result === "object" && "changes" in result
                ? `changes=${(result as { changes: number }).changes}`
                : result == null
                  ? "rows=0"
                  : "rows=1",
            route: stats?.route,
            sql: sqlShort,
          },
          "db",
        );
        return result;
      };
    }
    return stmt;
  }) as typeof db.query;
}

/** Per-request timing, Server-Timing on HTML, SSE-safe http metrics. */
export async function requestTimingMiddleware(c: Context, next: Next) {
  const route = `${c.req.method} ${c.req.path}`;
  const skipHttpTiming = isLongLivedSsePath(c.req.path);

  // Long-lived SSE must not hold AsyncLocalStorage open (Bun sticky timers / mis-attribution).
  if (skipHttpTiming) {
    await next();
    return;
  }

  const stats: RequestPerfStats = {
    queries: 0,
    dbMs: 0,
    route,
    skipHttpTiming,
  };
  const start = performance.now();

  await requestPerf.run(stats, async () => {
    await next();
  });

  const total = performance.now() - start;
  const isHtml =
    (c.res.headers.get("content-type")?.split(";")[0]?.trim().toLowerCase() ?? "") === "text/html";
  let metric: PerfMetric;
  let slowKind: "page" | "api" | "static" | "image";
  if (isHtml) {
    metric = "http.page";
    slowKind = "page";
  } else if (isOptimizedImagePath(c.req.path)) {
    metric = "http.image";
    slowKind = "image";
  } else if (isStaticAssetPath(c.req.path)) {
    metric = "http.static";
    slowKind = "static";
  } else {
    metric = "http.api";
    slowKind = "api";
  }

  record(
    metric,
    total,
    {
      route,
      status: c.res.status,
      db_ms: stats.dbMs.toFixed(2),
      queries: stats.queries,
    },
    slowKind,
  );

  if (isHtml) {
    const existing = c.res.headers.get("Server-Timing");
    const timing = `total;dur=${total.toFixed(1)}, db;dur=${stats.dbMs.toFixed(1)}, queries;desc="${stats.queries}"`;
    c.header("Server-Timing", existing ? `${existing}, ${timing}` : timing);
    if (c.res.status >= 200 && c.res.status < 300 && c.req.path !== "/analytics") {
      incrementPageViews();
    }
  }
}
