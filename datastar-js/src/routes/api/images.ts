import { Hono } from "hono";
import type { AppVariables } from "@/lib/auth";
import { serveOptimizedImage } from "@/lib/images";

export const imageRoutes = new Hono<{ Variables: AppVariables }>();

/** The Remix demo's image URL shape, /img/<size>/<key>, with its sizes and qualities. */
imageRoutes.get("/img/:size{[0-9]+}/:key", async (c) => {
  const quality = ({ "40": "65", "48": "65", "96": "75", "256": "80" } as Record<string, string>)[c.req.param("size")];
  if (!quality) return c.text("Invalid image size", 400);
  return serveOptimizedImage(decodeURIComponent(c.req.param("key")), c.req.param("size"), quality);
});

imageRoutes.get("/img/:key", async (c) => {
  return serveOptimizedImage(c.req.param("key"), c.req.query("w"), c.req.query("q"));
});
