import { hubViewerCounts } from "@/data/analytics";
import { staticSrc } from "@/lib/cdn";
import { AnalyticsDashboardBody } from "./dashboard";
import type { AnalyticsPageData } from "./index";

export function AnalyticsPage({ snapshot }: AnalyticsPageData) {
  return (
    <div
      id="analytics-dashboard"
      data-signals:_analytics={JSON.stringify({
        status: "connecting",
        hubs: hubViewerCounts(snapshot),
      })}
      data-signals:_globe="{phi: 0.45, theta: 0.28, scale: 1, drag: false, x: 0, y: 0, until: 0}"
      // One long-lived GET per dashboard: every tick morphs the dashboard body and patches `_analytics`.
      data-init="@get('/analytics/stream', {requestCancellation: 'cleanup', retryMaxCount: 1000000, retryMaxWait: 10000})"
      // Status follows this element's stream (Datastar dispatches fetch events on document).
      data-on:datastar-fetch__window={
        "evt.detail.el === el && (evt.detail.type === 'retrying' ? ($_analytics.status = navigator.onLine ? 'reconnecting' : 'offline') : " +
        "evt.detail.type === 'retries-failed' ? ($_analytics.status = 'offline') : null)"
      }
      data-on:offline__window="$_analytics.status = 'offline'"
      data-on:online__window="$_analytics.status = 'reconnecting'"
    >
      <AnalyticsDashboardBody data={snapshot} status="connecting" />
    </div>
  );
}

/** The globe renderer must be defined before Datastar runs the canvas's data-init/data-effect. */
export function AnalyticsHead() {
  return <script type="module" src={staticSrc("analytics-globe.js", "10")}></script>;
}
