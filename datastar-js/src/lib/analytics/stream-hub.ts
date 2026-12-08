// One shared ticker for every open /analytics dashboard (Remix: AnalyticsStreamHub). Each tick
// renders the dashboard body once and writes the same patch to every client.
import type { Context } from "hono";
import { type SSEStreamingApi, streamSSE } from "hono/streaming";
import { analyticsSnapshot, hubViewerCounts } from "@/data/analytics";
import { compressSseResponse, writeEvents } from "@/lib/datastar";
import { AnalyticsDashboardBody } from "@/pages/analytics/dashboard";

const TICK_MS = Number(process.env.ANALYTICS_STREAM_INTERVAL_MS ?? 2000);

type Frame = { html: string; signals: Record<string, unknown> };

class AnalyticsStreamHub {
  private readonly clients = new Set<SSEStreamingApi>();
  private ticker: ReturnType<typeof setInterval> | null = null;

  get clientCount(): number {
    return this.clients.size;
  }

  private frame(recordSample: boolean): Frame {
    const snapshot = analyticsSnapshot(
      { analyticsStreamClients: this.clients.size },
      { recordSample },
    );
    return {
      html: AnalyticsDashboardBody({ data: snapshot, status: "live" }) as string,
      signals: { _analytics: { status: "live", hubs: hubViewerCounts(snapshot) } },
    };
  }

  private async send(stream: SSEStreamingApi, frame: Frame) {
    await writeEvents(
      stream,
      [{ html: frame.html, selector: "#analytics-dashboard", mode: "inner" }],
      frame.signals,
    );
  }

  private stopIfEmpty() {
    if (this.clients.size > 0 || !this.ticker) return;
    clearInterval(this.ticker);
    this.ticker = null;
  }

  async open(stream: SSEStreamingApi): Promise<() => void> {
    this.clients.add(stream);
    if (!this.ticker) {
      // Tick: render one frame and send it to every client; drop clients whose write fails.
      this.ticker = setInterval(async () => {
        if (this.clients.size === 0) return;
        const frame = this.frame(true);
        for (const stream of [...this.clients]) {
          try {
            await this.send(stream, frame);
          } catch {
            this.clients.delete(stream);
          }
        }
        this.stopIfEmpty();
      }, TICK_MS);
      this.ticker.unref();
    }
    await this.send(stream, this.frame(false));
    return () => {
      this.clients.delete(stream);
      this.stopIfEmpty();
    };
  }
}

export const analyticsStreamHub = new AnalyticsStreamHub();

/** GET /analytics/stream: long-lived Datastar SSE started by the dashboard's data-init. */
export function openAnalyticsStream(c: Context) {
  (
    c.env as { server?: { timeout?: (req: Request, seconds: number) => void } } | undefined
  )?.server?.timeout?.(c.req.raw, 0);
  return compressSseResponse(
    c,
    streamSSE(c, async (stream) => {
      const closed = new Promise<void>((resolve) => stream.onAbort(resolve));
      const detach = await analyticsStreamHub.open(stream);
      await closed;
      detach();
    }),
  );
}
