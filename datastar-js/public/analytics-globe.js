// Canvas renderer for the /analytics live map: a port of drawGlobe() from the Remix demo's
// AnalyticsLive island (zero dependencies). It holds no state: Datastar owns the view signals
// (`_globe`) and the per-hub viewer counts (`_analytics.hubs`, patched by /analytics/stream) and
// calls draw() from data-effect; spin() is the requestAnimationFrame clock behind the auto-rotate.

const HUBS = [
  ["Dublin", 53.3498, -6.2603],
  ["London", 51.5074, -0.1278],
  ["Paris", 48.8566, 2.3522],
  ["New York", 40.7128, -74.006],
  ["Tokyo", 35.6762, 139.6503],
  ["Singapore", 1.3521, 103.8198],
  ["Sydney", -33.8688, 151.2093],
  ["Mumbai", 19.076, 72.8777],
  ["São Paulo", -23.5505, -46.6333],
  ["Berlin", 52.52, 13.405],
  ["Dubai", 25.2048, 55.2708],
];

// Fibonacci sphere lattice (~420 points) for the dotted globe surface.
const SPHERE_DOTS = (() => {
  const pts = [];
  const n = 420;
  const golden = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < n; i++) {
    const y = 1 - (i / (n - 1)) * 2;
    const r = Math.sqrt(Math.max(0, 1 - y * y));
    const theta = golden * i;
    pts.push([Math.cos(theta) * r, y, Math.sin(theta) * r]);
  }
  return pts;
})();

function latLngToVec(lat, lng) {
  const phi = (90 - lat) * (Math.PI / 180);
  const theta = (lng + 180) * (Math.PI / 180);
  return [-Math.sin(phi) * Math.cos(theta), Math.cos(phi), Math.sin(phi) * Math.sin(theta)];
}

function project([x, y, z], rotY, rotX) {
  const x1 = x * Math.cos(rotY) - z * Math.sin(rotY);
  const z1 = x * Math.sin(rotY) + z * Math.cos(rotY);
  const y2 = y * Math.cos(rotX) - z1 * Math.sin(rotX);
  const z2 = y * Math.sin(rotX) + z1 * Math.cos(rotX);
  return { x: x1, y: -y2, z: z2 };
}

const HUB_VECS = HUBS.map(([, lat, lng]) => latLngToVec(lat, lng));

function draw(canvas, phi, theta, scale, counts) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const hubCounts = Array.from({ length: HUBS.length }, (_, i) => Number(counts?.[i]) || 0);

  // The theme colors are light-dark() values, which a canvas cannot parse: let the browser resolve
  // each one to a plain color through the canvas's own computed style.
  const color = (name, fallback) => {
    canvas.style.color = `var(${name}, ${fallback})`;
    return getComputedStyle(canvas).color;
  };
  const accent = color("--accent1", "#1a5552");
  const fg = color("--fg", "#141312");
  const muted = color("--muted", "#6b6660");
  const surface = color("--surface", "#f3f1ec");
  canvas.style.color = "";

  const dpr = Math.min(2, window.devicePixelRatio || 1);
  const cssSize = canvas.clientWidth || 340;
  const px = Math.round(cssSize * dpr);
  if (canvas.width !== px || canvas.height !== px) {
    canvas.width = px;
    canvas.height = px;
  }

  ctx.save();
  ctx.scale(dpr, dpr);
  ctx.clearRect(0, 0, cssSize, cssSize);

  const cx = cssSize / 2;
  const cy = cssSize / 2;
  const radius = cssSize * 0.42 * scale;

  // Sphere base and rim.
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.fillStyle = surface;
  ctx.globalAlpha = 0.85;
  ctx.fill();
  ctx.globalAlpha = 0.35;
  ctx.strokeStyle = accent;
  ctx.lineWidth = 1.25;
  ctx.stroke();

  // Dotted surface.
  ctx.fillStyle = muted;
  for (const dot of SPHERE_DOTS) {
    const p = project(dot, phi, theta);
    if (p.z < -0.1) continue;
    ctx.globalAlpha = Math.max(0.08, p.z * 0.45);
    ctx.beginPath();
    ctx.arc(cx + p.x * radius, cy + p.y * radius, 1.35, 0, Math.PI * 2);
    ctx.fill();
  }

  // Arcs into the Dublin hub.
  const dublin = project(HUB_VECS[0], phi, theta);
  for (let i = 1; i < HUBS.length; i++) {
    const p = project(HUB_VECS[i], phi, theta);
    if (p.z <= -0.15 || dublin.z <= -0.15) continue;
    const mx = (p.x + dublin.x) * 0.5;
    const my = (p.y + dublin.y) * 0.5 - 0.24;
    ctx.beginPath();
    ctx.moveTo(cx + p.x * radius, cy + p.y * radius);
    ctx.quadraticCurveTo(cx + mx * radius, cy + my * radius, cx + dublin.x * radius, cy + dublin.y * radius);
    ctx.strokeStyle = accent;
    ctx.globalAlpha = hubCounts[i] > 0 ? 0.65 : 0.24;
    ctx.lineWidth = hubCounts[i] > 0 ? 1.5 : 0.9;
    ctx.stroke();
  }

  // Hub markers and city labels.
  ctx.font = "600 9px ui-monospace, Menlo, monospace";
  for (let i = 0; i < HUBS.length; i++) {
    const p = project(HUB_VECS[i], phi, theta);
    if (p.z <= 0.05) continue;
    const x = cx + p.x * radius;
    const y = cy + p.y * radius;
    const count = hubCounts[i];

    ctx.globalAlpha = Math.min(1, p.z + 0.25);
    ctx.fillStyle = accent;
    ctx.beginPath();
    ctx.arc(x, y, count > 0 ? 4.5 : 2.6, 0, Math.PI * 2);
    ctx.fill();

    if (count > 0 || p.z > 0.45) {
      const label = HUBS[i][0].toUpperCase();
      const text = count >= 2 ? `${label} ×${count}` : label;
      const tw = ctx.measureText(text).width + 8;
      ctx.fillStyle = count > 0 ? accent : surface;
      ctx.fillRect(x + 6, y - 9, tw, 14);
      ctx.strokeStyle = accent;
      ctx.lineWidth = 0.75;
      ctx.strokeRect(x + 6, y - 9, tw, 14);
      ctx.fillStyle = count > 0 ? "#ffffff" : fg;
      ctx.fillText(text, x + 10, y + 1);
    }
  }

  ctx.restore();
}

/** Calls step() once per animation frame while the canvas is on screen and attached. */
function spin(canvas, step) {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  let visible = true;
  const observer = "IntersectionObserver" in window ? new IntersectionObserver((entries) => (visible = entries[0]?.isIntersecting ?? true)) : null;
  observer?.observe(canvas);
  const tick = () => {
    if (!canvas.isConnected) return observer?.disconnect();
    if (visible) step();
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}

globalThis.analyticsGlobe = Object.freeze({ draw, spin });
