// All the JavaScript a browser downloads for each page of a store, measured in Chrome: every script
// response (entry scripts, module preloads, imports, islands, lazy chunks, components), as compressed
// transfer bytes, plus the inline <script> bytes in the HTML. Each page loads in a fresh context
// (cold cache) and gets 3 s after `load` for late scripts (pages with live streams never go idle).
//
//   node bench/js-all.mjs <base-url> <label> > results/.../js-<label>.json
import { createRequire } from "node:module";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const { chromium } = createRequire(path.join(root, "remix/demos/starmaster/package.json"))("playwright");
const [base, label] = process.argv.slice(2);

// The pages of bench/parity.mjs.
const ROUTES = {
  home: "/",
  collection: "/art-books-and-educational-materials",
  category: "/products/anatomy-and-figure-drawing",
  subcategory: "/products/anatomy-and-figure-drawing/3d-anatomy-models",
  product: "/products/drawing-accessories/Zipper-Cases/canvas-zipper-tool-bag",
  order: "/order",
  "order-history": "/order-history",
  wishlist: "/wishlist",
  analytics: "/analytics",
  architecture: "/architecture",
  "not-found": "/no-such-collection-xyz",
};

const browser = await chromium.launch();
const pages = {};
const all = new Map(); // url -> compressed bytes, for the total of a visit to every page
for (const [name, route] of Object.entries(ROUTES)) {
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await context.newPage();
  const scripts = [];
  page.on("requestfinished", async (request) => {
    if (request.resourceType() !== "script") return;
    const sizes = await request.sizes().catch(() => null);
    if (sizes) scripts.push({ url: request.url(), bytes: sizes.responseBodySize });
  });
  await page.goto(base + route, { waitUntil: "load" });
  await page.waitForTimeout(3000);
  const inline = await page.evaluate(() =>
    [...document.querySelectorAll("script:not([src])")]
      .filter((s) => !["importmap", "speculationrules", "application/json", "application/ld+json"].includes(s.type))
      .reduce((n, s) => n + new TextEncoder().encode(s.textContent).length, 0),
  );
  const files = scripts.map(({ url, bytes }) => ({ path: new URL(url).pathname, bytes }));
  for (const { url, bytes } of scripts) all.set(new URL(url).pathname, bytes);
  pages[name] = { files: files.length, bytes: files.reduce((n, f) => n + f.bytes, 0), inlineBytes: inline, scripts: files };
  await context.close();
}
await browser.close();
const total = [...all.values()].reduce((n, b) => n + b, 0);
console.log(JSON.stringify({ label, base, pages, allPages: { files: all.size, bytes: total } }, null, 1));
