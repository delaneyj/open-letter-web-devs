import type { PageModule } from "@/app/page-module";
import { type AnalyticsSnapshot, analyticsSnapshot } from "@/data/analytics";
import { analyticsStreamHub } from "@/lib/analytics/stream-hub";
import { AnalyticsHead, AnalyticsPage } from "./page";

export type AnalyticsPageData = { snapshot: AnalyticsSnapshot };

export const analyticsModule: PageModule<AnalyticsPageData> = {
  loader: () => ({
    snapshot: analyticsSnapshot({ analyticsStreamClients: analyticsStreamHub.clientCount }),
  }),
  meta: () => ({
    title: "Analytics | StarMaster",
    withSidebar: false,
    includeDeferredStyles: true,
    head: AnalyticsHead(),
  }),
  Page: (data) => AnalyticsPage(data),
};
