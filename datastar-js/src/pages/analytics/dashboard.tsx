// Markup of the Remix demo's AnalyticsLive island (app/actions/public/analytics-live.tsx).
// The page renders it once; /analytics/stream re-renders the body every tick and morphs it into
// #analytics-dashboard. The globe stage is `data-ignore-morph`: its canvas is drawn client-side.
import type { AnalyticsSnapshot } from "@/data/analytics";

const fmt = (n: number) => n.toLocaleString("en-US");

function formatRam(mb: number): { value: string; unit: string } {
  if (mb >= 1024) return { value: (mb / 1024).toFixed(1), unit: "GB" };
  return { value: mb.toFixed(1), unit: "MB" };
}

function Sparkline(props: { id: string; label: string; values: number[] }) {
  const pts = props.values.length > 0 ? props.values : [0];
  const min = Math.min(...pts);
  const range = Math.max(...pts) - min || 1;
  const width = 240;
  const height = 48;
  const step = pts.length > 1 ? width / (pts.length - 1) : width;
  const line = pts
    .map((v, i) => {
      const x = Math.round(i * step * 10) / 10;
      // Normalized value in [0, 1]; a single point sits mid-height.
      const y =
        Math.round(
          (height - 5 - (pts.length === 1 ? 0.5 : (v - min) / range) * (height - 10)) * 10,
        ) / 10;
      return `${x},${y}`;
    })
    .join(" ");
  return (
    <svg
      class="chart-canvas"
      viewBox="0 0 240 48"
      preserveAspectRatio="none"
      role="img"
      aria-label={props.label}
    >
      <defs>
        <linearGradient id={props.id} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="var(--accent1)" stop-opacity="0.35" />
          <stop offset="100%" stop-color="var(--accent1)" stop-opacity="0" />
        </linearGradient>
      </defs>
      <polygon points={`0,${height} ${line} ${width},${height}`} fill={`url(#${props.id})`} />
      <polyline points={line} fill="none" stroke="var(--accent1)" stroke-width="2" />
    </svg>
  );
}

export function AnalyticsDashboardBody(props: {
  data: AnalyticsSnapshot;
  status: "connecting" | "live" | "reconnecting" | "offline";
}) {
  const { data, status } = props;
  const latestHttp = (data.trends.httpP50.at(-1) ?? 0).toFixed(2);
  const usedRam = formatRam(data.hostRamUsedMb);
  const totalRam = formatRam(data.hostRamTotalMb);
  const ramPct = data.hostRamPct.toFixed(1);

  return (
    <>
      <header class="analytics-hero">
        <div>
          <p class="hero-eyebrow">Operations</p>
          <h1 id="main-heading" class="count-heading" tabindex="-1" style="margin-bottom: .4rem;">
            Live analytics
          </h1>
          <p class="hero-lede">
            Single-process health, traffic, and latency from an in-memory feed. Every dashboard tab
            shares one <code>/analytics/stream</code> hub—patches arrive every 2 seconds.
          </p>
        </div>
        <div
          class={`status-pill status-pill--${status}`}
          role="status"
          aria-live="polite"
          data-class={
            "{'status-pill--live': $_analytics.status === 'live', 'status-pill--reconnecting': $_analytics.status === 'reconnecting', " +
            "'status-pill--offline': $_analytics.status === 'offline', 'status-pill--connecting': $_analytics.status === 'connecting'}"
          }
        >
          <span class="status-dot" aria-hidden="true" />
          <span
            data-text={
              "$_analytics.status === 'live' ? 'Streaming' : $_analytics.status === 'reconnecting' ? 'Reconnecting…' : " +
              "$_analytics.status === 'offline' ? 'Offline' : 'Connecting…'"
            }
          >
            {
              {
                live: "Streaming",
                reconnecting: "Reconnecting…",
                offline: "Offline",
                connecting: "Connecting…",
              }[status]
            }
          </span>
        </div>
      </header>

      <section class="kpi-grid" aria-label="Key metrics">
        <article class="kpi-card kpi-card--lead">
          <div class="kpi-eyebrow">Audience</div>
          <h2 class="kpi-title">Active viewers</h2>
          <p class="kpi-sub">HTML pageviews in the last 45s</p>
          <div class="kpi-val">{fmt(data.activeViewers)}</div>
        </article>
        <article class="kpi-card kpi-card--lead">
          <div class="kpi-eyebrow">Traffic</div>
          <h2 class="kpi-title">Total views</h2>
          <p class="kpi-sub">All-time HTML responses (excludes /analytics)</p>
          <div class="kpi-val">{fmt(data.totalViews)}</div>
        </article>
        <article class="kpi-card kpi-card--lead">
          <div class="kpi-eyebrow">Accounts</div>
          <h2 class="kpi-title">Registered users</h2>
          <p class="kpi-sub">Accounts with password (non-guest)</p>
          <div class="kpi-val">{fmt(data.registeredUsers)}</div>
        </article>
        <article class="kpi-card">
          <div class="kpi-eyebrow">Compute</div>
          <h2 class="kpi-title">Process CPU</h2>
          <p class="kpi-sub">Since last tick</p>
          <div class="kpi-val">
            {data.processCpuPct.toFixed(1)}
            <span class="kpi-unit">%</span>
          </div>
        </article>
        <article class="kpi-card">
          <div class="kpi-eyebrow">Memory</div>
          <h2 class="kpi-title">Host RAM</h2>
          <p class="kpi-sub">Used / total system memory</p>
          <div class="kpi-val">
            {usedRam.value}
            <span class="kpi-unit">{usedRam.unit}</span>
            <span class="muted" style="font-size: .78rem; display: block;">
              / {totalRam.value} {totalRam.unit}
            </span>
          </div>
        </article>
        <article class="kpi-card">
          <div class="kpi-eyebrow">Realtime</div>
          <h2 class="kpi-title">SSE connections</h2>
          <p class="kpi-sub">Cart live + dashboard</p>
          <div class="kpi-val">{data.sseConnections}</div>
        </article>
      </section>

      <section class="panel-card">
        <h2>Trends</h2>
        <p class="muted">
          Rolling 60-sample sparklines from the same buffers as <code>/healthz/perf</code>.
        </p>
        <div class="chart-grid">
          <div class="chart-card">
            <div class="chart-head">
              <span>HTTP page p50</span>
              <span>{latestHttp} ms</span>
            </div>
            <Sparkline
              id="grad-http"
              label={`HTTP page p50 latency trend, latest ${latestHttp} ms`}
              values={data.trends.httpP50}
            />
          </div>
          <div class="chart-card">
            <div class="chart-head">
              <span>Host RAM used</span>
              <span>{ramPct}%</span>
            </div>
            <Sparkline
              id="grad-ram"
              label={`Host RAM utilization trend, latest ${ramPct}%`}
              values={data.trends.ramPct}
            />
          </div>
          <div class="chart-card">
            <div class="chart-head">
              <span>SSE connections</span>
              <span>{data.sseConnections}</span>
            </div>
            <Sparkline
              id="grad-sse"
              label={`Active SSE connections trend, latest ${data.sseConnections}`}
              values={data.trends.sseCount}
            />
          </div>
        </div>
      </section>

      <section class="panel-card">
        <h2>Live map</h2>
        <p class="muted">
          Active browser sessions mapped deterministically across 11 global hubs routing into
          Dublin. Drag to rotate, scroll to zoom, or use arrow keys.
        </p>
        <div class="analytics-globe-split">
          <div class="analytics-globe-stage" data-ignore-morph>
            <canvas
              id="analytics-globe"
              class="analytics-globe-canvas"
              width="512"
              height="512"
              tabindex="0"
              role="img"
              aria-label="Interactive globe. Drag to rotate or scroll to zoom."
              data-class:is-dragging="$_globe.drag"
              // Globe input, as in the Remix island: drag rotates, wheel zooms, arrows/+/-/0 steer; any input
              // pauses the auto-spin for 2.8s. State lives in the client-only `_globe` signal.
              data-on:pointerdown="$_globe.drag = true; $_globe.x = evt.clientX; $_globe.y = evt.clientY; el.setPointerCapture(evt.pointerId)"
              data-on:pointermove={
                "$_globe.drag && ($_globe.phi += (evt.clientX - $_globe.x) * 0.008, " +
                "$_globe.theta = Math.max(-0.55, Math.min(0.55, $_globe.theta + (evt.clientY - $_globe.y) * 0.006)), " +
                "$_globe.x = evt.clientX, $_globe.y = evt.clientY, $_globe.until = Date.now() + 2800)"
              }
              data-on:pointerup="$_globe.drag = false; $_globe.until = Date.now() + 2800"
              data-on:wheel="evt.preventDefault(); $_globe.scale = Math.max(0.55, Math.min(2.2, $_globe.scale - evt.deltaY * 0.001)); $_globe.until = Date.now() + 2800"
              data-on:keydown={
                "const step = evt.shiftKey ? 0.25 : 0.1; const k = evt.key; " +
                "['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', '+', '=', '-', '_', '0'].includes(k) && evt.preventDefault(); " +
                "k === 'ArrowLeft' ? ($_globe.phi -= step) : k === 'ArrowRight' ? ($_globe.phi += step) : " +
                "k === 'ArrowUp' ? ($_globe.theta = Math.max(-0.55, $_globe.theta - step)) : " +
                "k === 'ArrowDown' ? ($_globe.theta = Math.min(0.55, $_globe.theta + step)) : " +
                "k === '+' || k === '=' ? ($_globe.scale = Math.min(2.2, $_globe.scale + 0.15)) : " +
                "k === '-' || k === '_' ? ($_globe.scale = Math.max(0.55, $_globe.scale - 0.15)) : " +
                "k === '0' ? ($_globe.phi = 0.45, $_globe.theta = 0.28, $_globe.scale = 1) : null; " +
                "$_globe.until = Date.now() + 2800"
              }
              // /analytics-globe.js (loaded in <head>) only draws; Datastar owns the state and the input.
              data-effect="analyticsGlobe.draw(el, $_globe.phi, $_globe.theta, $_globe.scale, $_analytics.hubs)"
              data-init="analyticsGlobe.spin(el, () => !$_globe.drag && Date.now() > $_globe.until && ($_globe.phi += 0.004))"
            />
            <button
              type="button"
              class="btn-outline analytics-globe-reset"
              data-on:click="$_globe.phi = 0.45; $_globe.theta = 0.28; $_globe.scale = 1"
            >
              Reset view
            </button>
          </div>

          <aside class="analytics-viewers-panel" aria-label="Active viewers">
            <h3 style="font-size: .9rem; margin-bottom: .2rem;">Viewers</h3>
            <p class="muted" style="font-size: .78rem;">
              Active HTML sessions in the last 45s.
            </p>
            <ul id="analytics-viewer-list" class="analytics-viewer-list">
              {data.viewers.length === 0 ? (
                <li class="muted" style="font-size: .82rem; padding: .5rem 0;">
                  No recent HTML pageviews in the last 45s.
                </li>
              ) : (
                data.viewers.map((v) => (
                  <li class="analytics-viewer-row">
                    <span safe>{v.label}</span>
                    <span class="analytics-viewer-tab" safe>
                      {`${v.tabId.slice(0, 8)}…`}
                    </span>
                  </li>
                ))
              )}
            </ul>
          </aside>
        </div>
      </section>

      <section class="panel-card">
        <h2>Latency percentiles</h2>
        <p class="muted">
          In-process latency distribution in milliseconds (mirrors <code>/healthz/perf</code>).
        </p>
        <div class="table-scroll">
          <table class="perf-table">
            <caption class="sr-only">In-process latency percentiles</caption>
            <thead>
              <tr>
                <th scope="col">Metric</th>
                <th scope="col">n</th>
                <th scope="col">p50 (ms)</th>
                <th scope="col">p90 (ms)</th>
                <th scope="col">p99 (ms)</th>
              </tr>
            </thead>
            <tbody id="analytics-perf-tbody">
              {data.percentiles.map((row) => (
                <tr>
                  <th scope="row">{row.label}</th>
                  <td>{fmt(row.n)}</td>
                  <td>{row.p50.toFixed(2)}</td>
                  <td>{row.p90.toFixed(2)}</td>
                  <td>{row.p99.toFixed(2)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </>
  );
}
