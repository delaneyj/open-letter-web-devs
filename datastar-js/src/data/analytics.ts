// Port of the Remix demo's `AnalyticsSnapshot` (app/utils/telemetry.ts), built from tuned's
// in-process telemetry (`@/lib/analytics` presence/page views/host stats, `@/lib/perf` latency).
import { buildDashboardPayload, type DashboardPayload, type LiveBusStats } from "@/lib/analytics";
import type { PerfMetric } from "@/lib/perf";

export type LatencyPercentileRow = {
  key: string;
  label: string;
  n: number;
  p50: number;
  p90: number;
  p99: number;
};

export type ActiveViewer = { tabId: string; label: string };

export type AnalyticsSnapshot = {
  activeViewers: number;
  totalViews: number;
  registeredUsers: number;
  processCpuPct: number;
  hostRamUsedMb: number;
  hostRamTotalMb: number;
  hostRamPct: number;
  sseConnections: number;
  viewers: ActiveViewer[];
  trends: { httpP50: number[]; ramPct: number[]; sseCount: number[] };
  percentiles: LatencyPercentileRow[];
};

function toSnapshot(p: DashboardPayload): AnalyticsSnapshot {
  return {
    activeViewers: p.activeViewerCount,
    totalViews: p.lifetimePageViews,
    registeredUsers: p.registeredUserCount,
    processCpuPct: Math.min(100, p.processCpuPercent),
    hostRamUsedMb: p.memory.machineUsedMb,
    hostRamTotalMb: p.memory.machineTotalMb,
    hostRamPct: p.memory.machineUsedPercent,
    sseConnections: p.live.analyticsStreamClients,
    viewers: p.viewers.slice(0, 30).map((v) => ({ tabId: v.tabId, label: v.label })),
    trends: {
      httpP50: p.series.httpPageP50,
      ramPct: p.series.machineUsedPercent,
      sseCount: p.series.sseConnections,
    },
    percentiles: (
      [
        { key: "http.page", label: "Page HTML" },
        { key: "http.api", label: "API" },
        { key: "http.static", label: "Static" },
        { key: "http.image", label: "Images" },
        { key: "db.query", label: "DB query" },
        { key: "sse.initial", label: "SSE initial" },
      ] satisfies { key: PerfMetric; label: string }[]
    ).map(({ key, label }) => {
      const s = p.perf[key];
      return { key, label, n: s.n, p50: s.p50, p90: s.p90, p99: s.p99 };
    }),
  };
}

/** Current snapshot; `recordSample` appends one point to the trend buffers (stream ticks only). */
export function analyticsSnapshot(
  live: LiveBusStats,
  options?: { recordSample?: boolean },
): AnalyticsSnapshot {
  const payload = buildDashboardPayload(live, { recordSample: options?.recordSample ?? false });
  // Like Remix's telemetry.snapshot: the first read seeds the trend buffers with one point.
  if (payload.series.httpPageP50.length === 0)
    return toSnapshot(buildDashboardPayload(live, { recordSample: true }));
  return toSnapshot(payload);
}

/** Active viewers per hub, in the Remix demo's WORLD_HUBS order (drives the globe's markers and arcs). */
export function hubViewerCounts(snapshot: AnalyticsSnapshot): number[] {
  // The 11 hubs of the Remix demo (WORLD_HUBS); Dublin first, arcs route into it.
  return [
    "Dublin",
    "London",
    "Paris",
    "New York",
    "Tokyo",
    "Singapore",
    "Sydney",
    "Mumbai",
    "São Paulo",
    "Berlin",
    "Dubai",
  ].map((hub) => snapshot.viewers.filter((v) => v.label === hub).length);
}
