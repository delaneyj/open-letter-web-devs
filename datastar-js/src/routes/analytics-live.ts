import { Hono } from "hono";
import { openAnalyticsStream } from "@/lib/analytics/stream-hub";
import type { AppVariables } from "../lib/auth";

export const analyticsLive = new Hono<{ Variables: AppVariables }>();

analyticsLive.get("/analytics/stream", (c) => openAnalyticsStream(c));
