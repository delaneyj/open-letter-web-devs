/** Files under public/ served by src/app/static-assets.ts, plus the in-memory /styles.css. */
const STATIC_ASSET_PATHS = new Set([
  "/styles.css",
  "/datastar-rocket.js",
  "/analytics-globe.js",
  "/favicon.svg",
  "/favicon.ico",
  "/placeholder.svg",
  "/speculation-rules.json",
]);

export function isStaticAssetPath(path: string): boolean {
  return STATIC_ASSET_PATHS.has(path);
}

/** Resized product images (`GET /img/...`). */
export function isOptimizedImagePath(path: string): boolean {
  return path.startsWith("/img/");
}
