// Functional smoke test for tuned (Remix demo markup, Datastar wiring): search over /live, theme
// command, immediate intent on add-to-cart / wishlist, mobile menu, no console errors.
import { createRequire } from "node:module";
import path from "node:path";
const root = path.resolve(import.meta.dirname, "..");
const { chromium } = createRequire(path.join(root, "remix/demos/starmaster/package.json"))("playwright");
const base = process.argv[2] ?? `http://127.0.0.1:${process.env.DT_PORT ?? 3346}`;
const browser = await chromium.launch();
const ctx = await browser.newContext({ colorScheme: "light" });
const page = await ctx.newPage();
const errors = [];
page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
page.on("pageerror", (e) => errors.push(String(e)));
const check = (name, ok, detail = "") => console.log(`${ok ? "PASS" : "FAIL"}  ${name}${detail ? `  (${detail})` : ""}`);
const scheme = () => page.evaluate(() => [document.documentElement.style.colorScheme, getComputedStyle(document.body).backgroundColor]);

await page.goto(base + "/", { waitUntil: "load" });
await page.locator("#site-search").click();
await page.locator("#site-search").pressSequentially("canvas", { delay: 40 });
await page.waitForFunction(() => document.querySelectorAll("#search-dropdown-results a").length > 0, null, { timeout: 5000 }).catch(() => {});
const hits = await page.locator("#search-dropdown-results a").count();
const expanded = await page.locator("#site-search").getAttribute("aria-expanded");
check("search results patched by the GET response, aria-expanded", hits > 0 && expanded === "true", `${hits} results, aria-expanded=${expanded}`);
await page.keyboard.press("Escape");
check("Escape closes results", (await page.locator("#search-dropdown-results a").count()) === 0 && (await page.locator("#site-search").getAttribute("aria-expanded")) === "false");

const [, before] = await scheme();
await page.locator("#theme-toggle").click();
await page.waitForFunction(() => document.documentElement.style.colorScheme === "dark", null, { timeout: 3000 }).catch(() => {});
const after = await scheme();
check("theme toggle: confirmed dark applied", after[0] === "dark" && after[1] !== before, `color-scheme=${after[0]} bg ${before} -> ${after[1]}`);
const cookie = (await ctx.cookies()).find((c) => c.name === "theme")?.value;
check("theme command stored cookie", cookie === "dark", `theme=${cookie}`);
const rawHtml = await page.evaluate(async () => (await fetch("/", { credentials: "same-origin" })).text());
check("reload HTML is server-rendered dark", /<html[^>]*color-scheme: dark/.test(rawHtml) && /<meta name="color-scheme" content="dark"/.test(rawHtml));
await page.reload({ waitUntil: "load" });
const persisted = await scheme();
check("theme persists across reload", persisted[0] === "dark" && persisted[1] === after[1], `color-scheme=${persisted[0]}`);
const scripts = await page.evaluate(() => [...document.scripts].map((s) => (s.src ? new URL(s.src).pathname : `INLINE ${s.type || "js"}`)));
check("only /datastar-rocket.js", scripts.length === 1 && scripts[0] === "/datastar-rocket.js", scripts.join(", "));
await page.locator("#theme-toggle").click();
await page.waitForFunction(() => document.documentElement.style.colorScheme === "", null, { timeout: 3000 }).catch(() => {});
const back = await scheme();
check("toggle back to system (light OS)", back[0] === "" && back[1] === before, `color-scheme='${back[0]}'`);

// Immediate intent: delay the add-to-cart response so the in-flight state is observable.
await page.goto(base + "/products/drawing-accessories/Zipper-Cases/canvas-zipper-tool-bag", { waitUntil: "load" });
await page.waitForTimeout(300);
await page.route("**/api/cart/add**", async (route) => {
  await new Promise((r) => setTimeout(r, 600));
  await route.continue();
});
await page.locator(".add-to-cart-btn").click();
await page.waitForTimeout(150);
const inflight = await page.evaluate(() => [document.querySelector(".add-to-cart-btn").getAttribute("aria-busy"), document.getElementById("add-to-cart-msg").textContent]);
check("add to cart: in flight shows intent only", inflight[0] === "true" && inflight[1] === "", `aria-busy=${inflight[0]} msg='${inflight[1]}'`);
await page.waitForFunction(() => document.getElementById("add-to-cart-msg").textContent === "Item added to cart", null, { timeout: 5000 }).catch(() => {});
await page.waitForFunction(() => { const b = document.getElementById("cart-badge"); return b && !b.hidden && b.textContent.trim().startsWith("1"); }, null, { timeout: 5000 }).catch(() => {});
const done = await page.evaluate(() => {
  const b = document.getElementById("cart-badge");
  return [document.querySelector(".add-to-cart-btn").getAttribute("aria-busy"), document.getElementById("add-to-cart-msg").textContent, b.hidden ? "hidden" : b.textContent.trim()];
});
check("add to cart: confirmed message + badge", done[0] === "false" && done[1] === "Item added to cart" && done[2] === "1 items in cart", done.join(" | "));
await page.reload({ waitUntil: "load" });
const reloaded = await page.evaluate(() => [document.getElementById("cart-badge").textContent.trim(), !!document.getElementById("live")]);
check("guest cart count server-rendered after reload, no /live stream", reloaded[0] === "1 items in cart" && reloaded[1] === false, `badge='${reloaded[0]}' live=${reloaded[1]}`);
await page.unroute("**/api/cart/add**");

// Failure keeps the last confirmed state and says so.
await page.route("**/api/cart/add**", (route) => route.fulfill({ status: 500, body: "boom" }));
await page.locator(".add-to-cart-btn").click();
await page.waitForFunction(() => /Couldn’t add/.test(document.getElementById("add-to-cart-msg").textContent), null, { timeout: 5000 }).catch(() => {});
const failed = await page.evaluate(() => [document.getElementById("add-to-cart-msg").textContent, document.getElementById("cart-badge").textContent.trim()]);
check("add to cart: failure explained, badge unchanged", /Couldn’t add/.test(failed[0]) && failed[1] === "1 items in cart", failed.join(" | "));
await page.unroute("**/api/cart/add**");
const cartErrors = errors.splice(0).filter((e) => !/500|Failed to load resource/.test(e));
errors.push(...cartErrors);

// Wishlist (signed in): target state sent, saved state only from the server.
const u = `smk${Date.now() % 1e7}`;
await page.request.post(base + "/auth/signup", { form: { username: u, password: "benchpass123", returnTo: "/" }, headers: { Origin: base } });
await page.reload({ waitUntil: "load" });
await page.waitForTimeout(300);
let wishUrl = "";
await page.route("**/wishlist/toggle**", async (route) => {
  wishUrl = route.request().url();
  await new Promise((r) => setTimeout(r, 600));
  await route.continue();
});
await page.locator("#add-to-wishlist-btn").click();
await page.waitForTimeout(150);
const wishInflight = await page.evaluate(() => { const b = document.getElementById("add-to-wishlist-btn"); return [b.getAttribute("aria-busy"), b.getAttribute("aria-pressed")]; });
check("wishlist: in flight is busy, not yet saved", wishInflight[0] === "true" && wishInflight[1] === "false", `aria-busy=${wishInflight[0]} aria-pressed=${wishInflight[1]}`);
await page.waitForFunction(() => document.getElementById("add-to-wishlist-btn").getAttribute("aria-pressed") === "true", null, { timeout: 5000 }).catch(() => {});
const wishDone = await page.evaluate(() => [document.getElementById("add-to-wishlist-btn").getAttribute("aria-pressed"), document.getElementById("add-to-wishlist-msg").textContent]);
check("wishlist: confirmed saved + message, target state in URL", wishDone[0] === "true" && wishDone[1] === "Added to wishlist" && /saved=true/.test(wishUrl), `${wishDone.join(" | ")} ${wishUrl.replace(base, "")}`);
await page.unroute("**/wishlist/toggle**");

await page.setViewportSize({ width: 390, height: 844 });
await page.goto(base + "/", { waitUntil: "load" });
const closed = await page.evaluate(() => getComputedStyle(document.querySelector(".sidebar")).visibility);
await page.locator('button[aria-controls="categories-nav"]').click();
await page.waitForTimeout(400);
const opened = await page.evaluate(() => [getComputedStyle(document.querySelector(".sidebar")).visibility, document.body.style.overflow]);
await page.keyboard.press("Escape");
await page.waitForTimeout(400);
const reclosed = await page.evaluate(() => getComputedStyle(document.querySelector(".sidebar")).visibility);
check("mobile menu opens, locks scroll, Escape closes", closed === "hidden" && opened[0] === "visible" && opened[1] === "hidden" && reclosed === "hidden", `${closed} -> ${opened.join("/")} -> ${reclosed}`);
check("no console errors", errors.length === 0, errors.slice(0, 3).join(" | "));
await browser.close();
