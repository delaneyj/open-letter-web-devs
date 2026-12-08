import type { Hono } from "hono";
import { bodyLimit } from "hono/body-limit";
import { csrf } from "hono/csrf";
import { NONCE, secureHeaders } from "hono/secure-headers";
import { cspNonceOverrideMiddleware } from "@/app/page-cache";
import { requestTimingMiddleware } from "@/db/timing";
import { type AppVariables, authMiddleware } from "@/lib/auth";
import { cdnAllowedOrigins } from "@/lib/cdn";
import { bunCompress } from "@/lib/compress";
import { isOptimizedImagePath, isStaticAssetPath } from "@/lib/static-paths";

export function registerAppMiddleware(app: Hono<{ Variables: AppVariables }>): void {
  // NONCE only for Datastar's own expression scripts (<html data-nonce>); pages carry no inline JS.
  const cdnOrigins = cdnAllowedOrigins();
  const contentSecurityPolicy = {
    defaultSrc: ["'self'"],
    baseUri: ["'self'"],
    connectSrc: ["'self'", ...cdnOrigins],
    fontSrc: ["'self'", ...cdnOrigins],
    formAction: ["'self'"],
    frameAncestors: ["'self'"],
    imgSrc: ["'self'", "data:", "https://*.public.blob.vercel-storage.com", ...cdnOrigins],
    objectSrc: ["'none'"],
    scriptSrc: ["'self'", NONCE, ...cdnOrigins],
    styleSrc: ["'self'", "'unsafe-inline'", ...cdnOrigins],
    trustedTypes: ["datastar"],
    requireTrustedTypesFor: ["'script'"],
  };

  app.use("*", cspNonceOverrideMiddleware);

  app.use("*", async (c, next) => {
    // Static files and images carry no document, so no CSP.
    if (isStaticAssetPath(c.req.path) || isOptimizedImagePath(c.req.path)) {
      await next();
      return;
    }
    return secureHeaders({ contentSecurityPolicy })(c, next);
  });

  app.use("*", bunCompress({ threshold: 1024 }));

  app.use(
    "*",
    bodyLimit({
      maxSize: 64 * 1024,
      onError: (c) => c.text("Request body too large", 413),
    }),
  );

  // CSRF: APP_ORIGIN (comma-separated) when set, else Hono's same-origin check.
  const appOrigins = (process.env.APP_ORIGIN ?? "")
    .split(",")
    .map((part) => part.trim().replace(/\/+$/, ""))
    .filter(Boolean)
    .map((origin) => URL.parse(origin)?.origin ?? origin);
  app.use("*", appOrigins.length > 0 ? csrf({ origin: appOrigins }) : csrf());

  app.use("*", requestTimingMiddleware);
  app.use("*", authMiddleware);
}
