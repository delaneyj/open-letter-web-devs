// Tuned vs Remix 3 parity: normalized DOM diff (data-* and framework wiring ignored) and
// pixel diffs of full-viewport screenshots, per route, viewport and theme.
//   node bench/parity.mjs capture <label> <base>   -> results/parity/<label>/...
//   node bench/parity.mjs diff <labelA> <labelB>   -> per-route DOM line diffs + pixel diff counts
import { createRequire } from "node:module";
import { execFileSync } from "node:child_process";
import { mkdirSync, readFileSync, writeFileSync, existsSync } from "node:fs";
import path from "node:path";
const root = path.resolve(import.meta.dirname, "..");
const { chromium } = createRequire(path.join(root, "remix/demos/starmaster/package.json"))("playwright");

export const ROUTES = {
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

// Normalize a DOM for comparison: drop scripts/templates/comments, data-* and framework attrs,
// nonces, and normalize image URLs to their key. Collapse whitespace in text.
function normalizeInPage() {
  const DROP_TAGS = new Set(["SCRIPT", "TEMPLATE", "NOSCRIPT", "LINK", "META", "STYLE"]);
  const out = [];
  const walk = (n, d) => {
    if (n.nodeType === 3) {
      const t = n.nodeValue.replace(/\s+/g, " ").trim();
      if (t) out.push(`${"  ".repeat(d)}"${t}"`);
      return;
    }
    if (n.nodeType !== 1 || DROP_TAGS.has(n.tagName)) return;
    if (n.id === "live") return; // Datastar's stream anchor
    const attrs = [...n.attributes]
      .filter((a) => !a.name.startsWith("data-") && !["nonce", "mix", "style"].includes(a.name) && !(n.tagName === "HTML"))
      .map((a) => {
        let v = a.value.replace(/\s+/g, " ").trim();
        if ((a.name === "src" || a.name === "srcset") && v.includes("/img/")) v = v.replace(/.*\/img\/(?:\d+\/)?([^?/]+).*/, "IMG:$1");
        if (a.name === "class") v = v.split(" ").sort().join(" ");
        return `${a.name}="${v}"`;
      })
      .sort()
      .join(" ");
    out.push(`${"  ".repeat(d)}<${n.tagName.toLowerCase()}${attrs ? " " + attrs : ""}>`);
    for (const c of n.childNodes) walk(c, d + 1);
  };
  walk(document.body, 0);
  return out.join("\n");
}

const VIEWS = {
  desktop: { viewport: { width: 1440, height: 900 } },
  mobile: { viewport: { width: 390, height: 844 }, isMobile: true, deviceScaleFactor: 2 },
};

async function capture(label, base) {
  const dir = path.join(root, "results/parity", label);
  mkdirSync(dir, { recursive: true });
  const browser = await chromium.launch();
  for (const login of [false, true]) {
    for (const [vname, vopts] of Object.entries(VIEWS)) {
      for (const scheme of ["light", "dark"]) {
        if (scheme === "dark" && (login || vname === "mobile")) continue; // dark: desktop anon only
        const ctx = await browser.newContext({ ...vopts, colorScheme: scheme, reducedMotion: "reduce", bypassCSP: true });
        const page = await ctx.newPage();
        if (login) {
          await page.goto(base + "/");
          const u = `par${Date.now() % 1e7}`;
          // both apps accept form posts to /auth/signup with username/password
          await page.request.post(base + "/auth/signup", { form: { username: u, password: "benchpass123", returnTo: "/" }, headers: { Origin: base } });
        }
        for (const [name, p] of Object.entries(ROUTES)) {
          if (login && !["home", "product", "order", "order-history", "wishlist"].includes(name)) continue;
          const tag = `${name}-${vname}-${scheme}${login ? "-user" : ""}`;
          await page.goto(base + p, { waitUntil: "load" });
          await page.waitForTimeout(900); // live patches / deferred css / hydration
          await page.addStyleTag({ content: "*,*::before,*::after{transition:none!important;animation:none!important;caret-color:transparent!important}" });
          await page.waitForTimeout(100);
          await page.screenshot({ path: path.join(dir, `${tag}.png`) });
          if (vname === "desktop" && scheme === "light") writeFileSync(path.join(dir, `${tag}.dom.txt`), await page.evaluate(normalizeInPage));
        }
        await ctx.close();
      }
    }
  }
  await browser.close();
  console.log("captured", dir);
}

function diff(a, b) {
  const da = path.join(root, "results/parity", a), db = path.join(root, "results/parity", b);
  const tags = readFileSync(path.join(da, "index.txt"), "utf8").trim().split("\n");
  for (const tag of tags) {
    let dom = "";
    const fa = path.join(da, `${tag}.dom.txt`), fb = path.join(db, `${tag}.dom.txt`);
    if (existsSync(fa) && existsSync(fb)) {
      const out = (() => { try { execFileSync("diff", [fa, fb]); return ""; } catch (e) { return String(e.stdout); } })();
      const n = out.split("\n").filter((l) => /^[<>]/.test(l)).length;
      dom = n === 0 ? "DOM identical" : `DOM ${n} lines differ`;
    }
    let px = "";
    try {
      px = execFileSync("compare", ["-metric", "AE", path.join(da, `${tag}.png`), path.join(db, `${tag}.png`), "/dev/null"], { stdio: ["ignore", "pipe", "pipe"] }).toString();
    } catch (e) { px = String(e.stderr || e.stdout).trim(); }
    console.log(`${tag.padEnd(40)} ${dom.padEnd(24)} pixels differ: ${px.split(" ")[0]}`);
  }
}

const [cmd, x, y] = process.argv.slice(2);
if (cmd === "capture") {
  await capture(x, y);
  const dir = path.join(root, "results/parity", x);
  writeFileSync(path.join(dir, "index.txt"), execFileSync("ls", [dir]).toString().split("\n").filter((f) => f.endsWith(".png")).map((f) => f.slice(0, -4)).join("\n") + "\n");
} else if (cmd === "diff") diff(x, y);
else console.log("usage: parity.mjs capture <label> <base> | diff <a> <b>");
