"""Inline SVG charts of the Core Web Vitals and server metrics as load increases, from a load run
from one or more result folders (server-*.json from bench/vm-ramp.sh, cwv-*-c*.md from the CWV runs
under load). Writes one <svg> per chart to <outdir>/<name>.svg; the letter inlines them.

    python3 bench/charts.py results/vm-20261207 results/cwv-load-20261208 open-letter/charts
"""
import json
import math
import re
import statistics
import sys
from pathlib import Path

RUNS = [Path(p) for p in sys.argv[1:-1]]
OUT = Path(sys.argv[-1])


class _Runs:
    """RUN / name: the file in the first result folder that has it."""

    def __truediv__(self, name):
        return next((d / name for d in RUNS if (d / name).exists()), RUNS[0] / name)

    def glob(self, pattern):
        return [f for d in RUNS for f in d.glob(pattern)]


RUN = _Runs()
OUT.mkdir(parents=True, exist_ok=True)
LOADS = sorted({int(f.stem.split("-c")[-1]) for f in [*RUN.glob("cwv-*-c*.md"), *RUN.glob("server-*-c*.json")]})
# Store colours: Remix in its own brand red (the red of the --brand-cycle on remix.run); the Datastar stores
# in the two theme colours that separate best from it and from each other (edge and prompt), chosen with the
# dataviz validator on the dark panel: all pairs >= 23.4 dE under colour-vision deficiency, >= 38.7 normal.
APPS = [("go", "Datastar (Go)", "rgb(var(--ch-edge))"), ("tuned", "Datastar (Bun)", "rgb(var(--ch-prompt))"), ("remix", "Remix (Node)", "#ff3c32")]


def ms(cell):
    return float(re.search(r"([\d.]+)ms", cell).group(1))


def tables(path):
    """{section heading: [row cells]} from a bench.ts Markdown report."""
    out, section = {}, None
    for line in path.read_text().splitlines():
        if line.startswith("## "):
            section = line[3:]
            out[section] = []
        elif section and line.startswith("| ") and not line.startswith("| :") and not line.startswith("| Route") and not line.startswith("| Device"):
            out[section].append([c.strip() for c in line.strip("|").split("|")])
    return out


def section(t, prefix):
    return next(rows for name, rows in t.items() if name.startswith(prefix))


# Older concurrent runs (their summary says "conns/app") measured Remix only as column 2 of the pairs.
PAIRED = (RUN / "load-summary.md").exists() and "conns/app" in (RUN / "load-summary.md").read_text()
# metric -> app -> load -> value. Each report measured one store (as both bench.ts origins); column 1.
data = {m: {a: {} for a, _, _ in APPS} for m in ("lcp", "mlcp", "ttfb", "minp", "dinp", "minp_med", "dinp_med", "mttfb", "mtbt", "cls", "rps", "p99", "srv_p95", "cpu", "mem", "cpu_ms", "err")}
for load in LOADS:
    for app, _, _ in APPS:
        try:
            f = RUN / f"cwv-{app}-c{load}.md"
            if "Interactive INP" not in f.read_text():
                continue  # still running, or bench.ts stopped before the end
            t = tables(f)
            cold, mobile = section(t, "Desktop Cold"), section(t, "Mobile")
        except (OSError, StopIteration):
            continue  # this load level produced no report (e.g. navigation timeouts)
        data["lcp"][app][load] = statistics.median(ms(r[1].split("/")[1]) for r in cold)
        data["ttfb"][app][load] = statistics.median(ms(r[1].split("/")[0]) for r in cold)
        data["mlcp"][app][load] = statistics.median(ms(r[1].split("(")[0]) for r in mobile)
        data["mttfb"][app][load] = statistics.median(ms(r[1].split("(")[0]) - ms(r[1].split("(")[1]) for r in mobile)
        data["mtbt"][app][load] = max(ms(r[3].split("/")[0]) for r in mobile)
        data["cls"][app][load] = max(float(c.split("/")[0]) for c in [r[-1] for r in cold + mobile])
        try:
            inp = {r[0]: r[1] for r in section(t, "Interactive INP")}
            data["minp"][app][load] = ms(inp["Mobile (4x CPU)"].split("/")[0])
            data["dinp"][app][load] = ms(inp["Desktop"].split("/")[0])
            data["minp_med"][app][load] = ms(inp["Mobile (4x CPU)"].split("/")[1])
            data["dinp_med"][app][load] = ms(inp["Desktop"].split("/")[1])
        except (StopIteration, KeyError, AttributeError):
            pass
    # Older paired runs (bench/loaded.sh before it went serial) have no Remix report: Remix is column 2
    # of the tuned and Go reports, averaged.
    if PAIRED and load not in data["lcp"]["remix"]:
        cols = []
        for pair in ("tuned", "go"):
            try:
                t = tables(RUN / f"cwv-{pair}-c{load}.md")
                cols.append((section(t, "Desktop Cold"), section(t, "Mobile")))
            except (OSError, StopIteration):
                pass
        if cols:
            data["lcp"]["remix"][load] = statistics.mean(statistics.median(ms(r[2].split("/")[1]) for r in c) for c, _ in cols)
            data["ttfb"]["remix"][load] = statistics.mean(statistics.median(ms(r[2].split("/")[0]) for r in c) for c, _ in cols)
            data["mlcp"]["remix"][load] = statistics.mean(statistics.median(ms(r[2].split("(")[0]) for r in m) for _, m in cols)
    for app, _, _ in APPS:  # production runs: server-side numbers from Caddy and systemd on the host
        f = RUN / f"server-{app}-c{load}.json"
        if f.exists():
            sv = json.loads(f.read_text())
            if load and sv.get("rps") is not None:
                data["rps"][app][load] = sv["rps"]
            if sv.get("p95_ms") is not None:
                data["srv_p95"][app][load] = max(sv["p95_ms"], 0.1)
            if sv.get("cpu_cores") is not None:
                data["cpu"][app][load] = max(sv["cpu_cores"] * 100, 0.1)
            if sv.get("cpu_cores") is not None and sv.get("rps"):
                data["cpu_ms"][app][load] = max(sv["cpu_cores"] * 1000 / sv["rps"], 0.001)  # CPU ms per request
            if load and sv.get("error_pct") is not None:
                data["err"][app][load] = sv["error_pct"]
            if sv.get("rss_peak_mb"):
                data["mem"][app][load] = sv["rss_peak_mb"]
    if load and not (RUN / f"server-go-c{load}.json").exists():
        for app, _, _ in APPS:
            try:
                o = json.loads((RUN / f"oha-{app}-c{load}.json").read_text())
            except (OSError, ValueError):
                continue
            codes = o.get("statusCodeDistribution") or {}
            ok = sum(v for k, v in codes.items() if k.startswith("2"))
            data["rps"][app][load] = ok / o["summary"]["total"]
            data["p99"][app][load] = o["latencyPercentiles"]["p99"] * 1000

W, H, L, R, T, B = 640, 300, 64, 150, 36, 44
NW = 400  # width of the narrow variant (phones): legend below the plot instead of beside it


def _title(text, narrow):
    """The chart title, wrapped onto two lines in the narrow variant."""
    if not narrow or len(text) <= 40:
        return f'<text x="{L}" y="18" class="chart-title">{text}</text>'
    cut = text.rfind(" (") if " (" in text else text.rfind(" ", 0, 40)
    return f'<text x="{L}" y="18" class="chart-title">{text[:cut]}<tspan x="{L}" dy="18">{text[cut + 1:]}</tspan></text>'


def _cls(log, narrow):
    return f'chart {"scale-log" if log else "scale-linear"} {"chart-narrow" if narrow else "chart-wide"}'


def line_chart(name, title, metric, loads, log=None, unit="ms"):
    """Writes <name>.svg holding a log and a linear version; the page shows one (see .scale-log)."""
    parts = [_line_svg(name, title, metric, loads, lg, unit, nw) for nw in (False, True) for lg in (True, False)]
    (OUT / f"{name}.svg").write_text("\n".join(parts))


def _line_svg(name, title, metric, loads, log, unit, narrow=False):
    W, R = (NW, 16) if narrow else (globals()["W"], globals()["R"])
    T = globals()["T"] + (18 if narrow else 0)
    loads = [l for l in loads if any(l in data[metric][a] for a, _, _ in APPS)]
    if not loads:
        return ""  # no data yet; the page keeps an empty slot
    nz = [l for l in loads if l]
    pos = {l: float(l) for l in loads}  # connections stay linear; the log toggle changes only y
    p0, p1 = min(pos.values()), max(pos.values())
    xs = {l: L + (W - L - R) * (pos[l] - p0) / ((p1 - p0) or 1) for l in loads}
    vals = [data[metric][a][l] for a, _, _ in APPS for l in loads if l in data[metric][a]]
    top = max(vals)
    if log:
        pos = [v for v in vals if v > 0] or [1]  # zeros sit on the bottom of a log axis
        lo, hi = 10 ** math.floor(math.log10(min(pos))), 10 ** math.ceil(math.log10(max(max(pos), top)))
        if hi <= lo:
            hi = lo * 10
        y = lambda v: T + (H - T - B) * (1 - (math.log10(max(v, lo)) - math.log10(lo)) / (math.log10(hi) - math.log10(lo)))
        ticks = [10 ** e for e in range(int(math.log10(lo)), int(math.log10(hi)) + 1)]
    else:
        step = next(s * m for m in (0.01, 0.1, 1, 10, 100, 1000, 10000) for s in (10, 20, 25, 50, 100) if top / (s * m) <= 6)
        hi = step * math.ceil(top / step) or step
        y = lambda v: T + (H - T - B) * (1 - v / hi)
        ticks = [i * step for i in range(int(round(hi / step)) + 1)]
    fmt = lambda v: f"{v:,.0f}" if v >= 10 or v == int(v) else (f"{v:.1f}" if v >= 1 else f"{v:.2g}")
    title = f"{title} ({unit}{', log scale' if log else ''})"
    sid = f"{name}-{'log' if log else 'lin'}{'-n' if narrow else ''}-t"
    rows = sum(1 for a, _, _ in APPS if any(l in data[metric][a] for l in loads)) if narrow else 0
    g = [f'<svg class="{_cls(log, narrow)}" viewBox="0 0 {W} {H + (10 + 20 * rows if narrow else 0)}" role="img" aria-labelledby="{sid}">',
         f'<title id="{sid}">{title}</title>',
         _title(title, narrow)]
    for t in ticks:
        g.append(f'<line x1="{L}" x2="{W - R}" y1="{y(t):.1f}" y2="{y(t):.1f}" class="chart-grid"/>')
        g.append(f'<text x="{L - 8}" y="{y(t) + 4:.1f}" class="chart-axis" text-anchor="end">{fmt(t)}</text>')
    if len(loads) <= 3:
        xticks = [(xs[l], "idle" if l == 0 else f"{l:,}") for l in loads]
    else:  # linear: round ticks, since the low loads crowd together
        step = next(st for st in (1, 2, 5, 10, 25, 50, 100, 250, 256, 500, 512, 1000, 1024) if max(loads) / st <= 5)
        xticks = [(L + (W - L - R) * (t - p0) / ((p1 - p0) or 1), f"{t:,}") for t in range(0, int(p1) + 1, step) if t >= p0]
    for x, text in xticks:
        g.append(f'<text x="{x:.1f}" y="{H - B + 20}" class="chart-axis" text-anchor="middle">{text}</text>')
    g.append(f'<text x="{(L + W - R) / 2:.1f}" y="{H - 6}" class="chart-axis" text-anchor="middle">connections per app</text>')
    ends = []
    for app, label, color in APPS:
        have = [l for l in loads if l in data[metric][app]]
        if not have:
            continue
        pts = [(xs[l], y(data[metric][app][l])) for l in have]
        g.append(f'<polyline points="{" ".join(f"{px:.1f},{py:.1f}" for px, py in pts)}" fill="none" stroke="{color}" stroke-width="2.5"/>')
        for (px, py), l in zip(pts, have):
            g.append(f'<circle cx="{px:.1f}" cy="{py:.1f}" r="4" fill="{color}"><title>{label}, {"idle" if l == 0 else f"{l} connections"}: {fmt(data[metric][app][l])} {unit}</title></circle>')
        last = have[-1]
        ends.append([pts[-1][1], label if last == loads[-1] else f"{label}, at {last:,}:", color, data[metric][app][last]])
    if narrow:  # legend rows below the plot
        ends = [[H + 14 + 20 * i, *e[1:]] for i, e in enumerate(ends)]
        lx = L - 30
    else:
        lx = W - R + 6
        ends.sort()
        for i in range(1, len(ends)):  # keep end labels apart
            ends[i][0] = max(ends[i][0], ends[i - 1][0] + 16)
    for ly, label, color, v in ends:
        g.append(f'<line x1="{lx}" x2="{lx + 12}" y1="{ly:.1f}" y2="{ly:.1f}" stroke="{color}" stroke-width="3"/>')
        g.append(f'<text x="{lx + 16}" y="{ly + 4:.1f}" class="chart-label" fill="var(--color-text-strong)">{label} {fmt(v)}</text>')
    g.append("</svg>")
    return "\n".join(g) + "\n"


def multi_chart(name, title, series, unit="ms"):
    """One chart with several metrics: colour is the store, dash is the metric. series: [(metric, label, dash)]."""
    parts = [_multi_svg(name, title, series, lg, unit) for lg in (True, False)]
    (OUT / f"{name}.svg").write_text("\n".join(parts))


def _multi_svg(name, title, series, log, unit):
    loads = sorted({l for m, _, _ in series for a, _, _ in APPS for l in data[m][a]})
    if not loads:
        return ""
    w = W + 40
    p0, p1 = min(loads), max(loads)
    x = lambda l: L + (w - L - R) * (l - p0) / ((p1 - p0) or 1) if p1 > p0 else (L + w - R) / 2
    vals = [v for m, _, _ in series for a, _, _ in APPS for v in data[m][a].values()]
    top = max(vals) or 1
    if log:
        pos = [v for v in vals if v > 0] or [1]
        lo, hi = 10 ** math.floor(math.log10(min(pos))), 10 ** math.ceil(math.log10(top))
        hi = hi if hi > lo else lo * 10
        y = lambda v: T + (H - T - B) * (1 - (math.log10(max(v, lo)) - math.log10(lo)) / (math.log10(hi) - math.log10(lo)))
        ticks = [10 ** e for e in range(int(math.log10(lo)), int(math.log10(hi)) + 1)]
    else:
        step = next(st * m for m in (1, 10, 100, 1000) for st in (1, 2, 5, 10, 20, 25, 50) if top / (st * m) <= 6)
        hi = step * math.ceil(top / step)
        y = lambda v: T + (H - T - B) * (1 - v / hi)
        ticks = [i * step for i in range(int(round(hi / step)) + 1)]
    fmt = lambda v: f"{v:,.0f}" if v >= 1 or v == 0 else f"{v:.2g}"
    title = f"{title} ({unit}{', log scale' if log else ''})"
    sid = f"{name}-{'log' if log else 'lin'}-t"
    g = [f'<svg class="chart {"scale-log" if log else "scale-linear"}" viewBox="0 0 {w} {H}" role="img" aria-labelledby="{sid}">',
         f'<title id="{sid}">{title}</title>', f'<text x="{L}" y="18" class="chart-title">{title}</text>']
    for t in ticks:
        g.append(f'<line x1="{L}" x2="{w - R}" y1="{y(t):.1f}" y2="{y(t):.1f}" class="chart-grid"/>')
        g.append(f'<text x="{L - 8}" y="{y(t) + 4:.1f}" class="chart-axis" text-anchor="end">{fmt(t)}</text>')
    for l in loads:
        g.append(f'<text x="{x(l):.1f}" y="{H - B + 20}" class="chart-axis" text-anchor="middle">{l:,}</text>')
    g.append(f'<text x="{(L + w - R) / 2:.1f}" y="{H - 6}" class="chart-axis" text-anchor="middle">connections per app</text>')
    for m, mlabel, dash in series:
        for app, label, color in APPS:
            have = sorted(data[m][app])
            if not have:
                continue
            pts = [(x(l), y(data[m][app][l])) for l in have]
            g.append(f'<polyline points="{" ".join(f"{px:.1f},{py:.1f}" for px, py in pts)}" fill="none" stroke="{color}" stroke-width="2.5" stroke-dasharray="{dash}"/>')
            for (px, py), l in zip(pts, have):
                g.append(f'<circle cx="{px:.1f}" cy="{py:.1f}" r="3.5" fill="{color}"><title>{label}, {mlabel}, {l:,} connections: {fmt(data[m][app][l])} {unit}</title></circle>')
    ly = T + 4
    for app, label, color in APPS:  # legend: stores by colour, then metrics by dash
        if any(data[m][app] for m, _, _ in series):
            g.append(f'<line x1="{w - R + 12}" x2="{w - R + 36}" y1="{ly:.1f}" y2="{ly:.1f}" stroke="{color}" stroke-width="3"/>')
            g.append(f'<text x="{w - R + 42}" y="{ly + 4:.1f}" class="chart-label" fill="{color}">{label}</text>')
            ly += 18
    ly += 8
    for m, mlabel, dash in series:
        g.append(f'<line x1="{w - R + 12}" x2="{w - R + 36}" y1="{ly:.1f}" y2="{ly:.1f}" stroke="var(--color-text-dim)" stroke-width="2" stroke-dasharray="{dash}"/>')
        g.append(f'<text x="{w - R + 42}" y="{ly + 4:.1f}" class="chart-axis">{mlabel}</text>')
        ly += 18
    g.append("</svg>")
    return "\n".join(g) + "\n"


SHORT = {"go": "Datastar/Go", "tuned": "Datastar/Bun", "remix": "Remix/Node"}
# A store keeps its colour on every chart; the device is the line style: desktop solid, mobile dashed
# with hollow markers.
DEVICES = [("desktop", "", lambda c, a=None: c), ("mobile", "6 4", lambda c, a=None: c)]
SURFACE = "rgb(var(--ch-surface))"


def device_chart(name, title, metrics, log, unit="ms", narrow=False):
    """One line per store and device: desktop solid in the store colour, mobile dashed in a lighter shade."""
    series = [(m, dev, dash, shade) for m, (dev, dash, shade) in zip(metrics, DEVICES) if m]
    loads = sorted({l for m, *_ in series for a, _, _ in APPS for l in data[m][a]})
    vals = [v for m, *_ in series for a, _, _ in APPS for v in data[m][a].values()]
    if not vals:
        return ""
    w, R2 = (NW, -14) if narrow else (W + 110, R + 80)  # room for the legend beside the plot, or none
    T = globals()["T"] + (18 if narrow else 0)
    p0, p1 = min(loads), max(loads)
    x = lambda l: L + (w - L - R2 - 30) * (l - p0) / ((p1 - p0) or 1)
    top = max(vals) or 1
    if log:
        pos = [v for v in vals if v > 0] or [1]
        lo, hi = 10 ** math.floor(math.log10(min(pos))), 10 ** math.ceil(math.log10(top))
        hi = hi if hi > lo else lo * 10
        y = lambda v: T + (H - T - B) * (1 - (math.log10(max(v, lo)) - math.log10(lo)) / (math.log10(hi) - math.log10(lo)))
        ticks = [10 ** e for e in range(int(math.log10(lo)), int(math.log10(hi)) + 1)]
    else:
        step = next(st * k for k in (1, 10, 100, 1000) for st in (1, 2, 5, 10, 20, 25, 50) if top / (st * k) <= 6)
        hi = step * math.ceil(top / step)
        y = lambda v: T + (H - T - B) * (1 - v / hi)
        ticks = [i * step for i in range(int(round(hi / step)) + 1)]
    title = f"{title} ({unit}{', log scale' if log else ''})"
    sid = f"{name}-{'log' if log else 'lin'}-t"
    rows = sum(1 for a, _, _ in APPS for m, *_ in series if data[m][a]) if narrow else 0
    sid += "-n" if narrow else ""
    g = [f'<svg class="{_cls(log, narrow)}" viewBox="0 0 {w} {H + (10 + 20 * rows if narrow else 0)}" role="img" aria-labelledby="{sid}">',
         f'<title id="{sid}">{title}</title>', _title(title, narrow)]
    for t in ticks:
        g.append(f'<line x1="{L}" x2="{w - R2 - 30}" y1="{y(t):.1f}" y2="{y(t):.1f}" class="chart-grid"/>')
        g.append(f'<text x="{L - 8}" y="{y(t) + 4:.1f}" class="chart-axis" text-anchor="end">{t:,.0f}</text>')
    for l in loads:
        g.append(f'<text x="{x(l):.1f}" y="{H - B + 20}" class="chart-axis" text-anchor="middle">{l:,}</text>')
    g.append(f'<text x="{(L + w - R2 - 30) / 2:.1f}" y="{H - 6}" class="chart-axis" text-anchor="middle">connections per app</text>')
    legend = []
    for app, label, color in APPS:
        for m, dev, dash, shade in series:
            have = sorted(data[m][app])
            if not have:
                continue
            c = shade(color, app)
            pts = [(x(l), y(data[m][app][l])) for l in have]
            g.append(f'<polyline points="{" ".join(f"{px:.1f},{py:.1f}" for px, py in pts)}" fill="none" stroke="{c}" stroke-width="2.5" stroke-dasharray="{dash}"/>')
            fill = c if not dash else SURFACE
            for (px, py), l in zip(pts, have):
                g.append(f'<circle cx="{px:.1f}" cy="{py:.1f}" r="4" fill="{fill}" stroke="{c}" stroke-width="2"><title>{label}, {dev}, {l:,} connections: {data[m][app][l]:,.0f} {unit}</title></circle>')
            stop = "" if have[-1] == loads[-1] else f" (to {have[-1]:,})"
            legend.append((f"{SHORT[app]}/{dev.capitalize()}{stop}", c, dash))
    ly, lx = (H + 14, L - 30) if narrow else (T + 2, w - R2 - 18)
    for text, c, dash in legend:
        g.append(f'<line x1="{lx}" x2="{lx + 24}" y1="{ly:.1f}" y2="{ly:.1f}" stroke="{c}" stroke-width="3" stroke-dasharray="{dash}"/>')
        g.append(f'<text x="{lx + 30}" y="{ly + 4:.1f}" class="chart-axis">{text}</text>')
        ly += 20 if narrow else 18
    g.append("</svg>")
    return "\n".join(g) + "\n"


def device_charts(name, title, metrics, unit="ms"):
    (OUT / f"{name}.svg").write_text("\n".join(device_chart(name, title, metrics, lg, unit, nw) for nw in (False, True) for lg in (True, False)))


def range_chart(name, title, pairs, unit="ms"):
    """Median to worst per store and device at each level, side by side: a dot is the worst, a ring the median.
    pairs: [(worst metric, median metric)] for desktop, then mobile."""
    W2, R2 = W + 110, R + 80  # room for the legend
    worst = pairs[0][0]
    loads = sorted({l for w_, _ in pairs for a, _, _ in APPS for l in data[w_][a]})
    if not loads:
        return
    stores = [(a, f"{SHORT[a]}/{dev.capitalize()}", shade(c, a), w_, m_) for a, lb, c in APPS for (w_, m_), (dev, _, shade) in zip(pairs, DEVICES) if data[w_][a]]
    top = max(v for a, _, _, w_, _ in stores for v in data[w_][a].values()) or 1
    step = next(st for st in (1, 2, 5, 10, 20, 25, 50, 100) if top / st <= 6)
    hi = step * math.ceil(top / step)
    y = lambda v: T + (H - T - B) * (1 - v / hi)
    slot = (W2 - L - R2) / len(loads)
    x = lambda i, j: L + slot * (i + 0.5) + (j - (len(stores) - 1) / 2) * 17
    sid = f"{name}-t"
    g = [f'<svg class="chart" viewBox="0 0 {W2} {H}" role="img" aria-labelledby="{sid}">',
         f'<title id="{sid}">{title} ({unit})</title>', f'<text x="{L}" y="18" class="chart-title">{title} ({unit})</text>']
    for i in range(int(round(hi / step)) + 1):
        t = i * step
        g.append(f'<line x1="{L}" x2="{W2 - R2}" y1="{y(t):.1f}" y2="{y(t):.1f}" class="chart-grid"/>')
        g.append(f'<text x="{L - 8}" y="{y(t) + 4:.1f}" class="chart-axis" text-anchor="end">{t:,}</text>')
    for i, l in enumerate(loads):
        g.append(f'<text x="{L + slot * (i + 0.5):.1f}" y="{H - B + 20}" class="chart-axis" text-anchor="middle">{l:,}</text>')
        for j, (a, lb, c, worst, median) in enumerate(stores):
            if l not in data[worst][a]:
                if not (RUN / f"cwv-{a}-c{l}.md").exists():
                    continue  # not run: a lower level already timed out
                g.append(f'<text x="{x(i, j):.1f}" y="{y(0) - 6:.1f}" class="chart-axis" text-anchor="middle" fill="{c}" transform="rotate(-90 {x(i, j):.1f} {y(0) - 6:.1f})" style="text-anchor: start">did not load</text>')
                continue
            w, m = data[worst][a][l], data[median][a][l]
            dashed = ' stroke-dasharray="4 3"' if lb.endswith("Mobile") else ""
            g.append(f'<line x1="{x(i, j):.1f}" x2="{x(i, j):.1f}" y1="{y(m):.1f}" y2="{y(w):.1f}" stroke="{c}" stroke-width="3"{dashed}/>')
            g.append(f'<circle cx="{x(i, j):.1f}" cy="{y(m):.1f}" r="7" fill="none" stroke="{c}" stroke-width="2"><title>{lb}, {l:,} connections: median {m:,.0f} {unit}</title></circle>')
            g.append(f'<circle cx="{x(i, j):.1f}" cy="{y(w):.1f}" r="4" fill="{c}"><title>{lb}, {l:,} connections: worst {w:,.0f} {unit}</title></circle>')
    g.append(f'<text x="{(L + W2 - R2) / 2:.1f}" y="{H - 6}" class="chart-axis" text-anchor="middle">connections per app</text>')
    ly = T + 4
    for a, lb, c, _, _ in stores:
        dashed = ' stroke-dasharray="4 3"' if lb.endswith("Mobile") else ""
        g.append(f'<line x1="{W2 - R2 + 18}" x2="{W2 - R2 + 18}" y1="{ly - 7:.1f}" y2="{ly + 7:.1f}" stroke="{c}" stroke-width="3"{dashed}/><text x="{W2 - R2 + 30}" y="{ly + 4:.1f}" class="chart-axis">{lb}</text>')
        ly += 18
    ly += 8
    g.append(f'<circle cx="{W2 - R2 + 18}" cy="{ly:.1f}" r="4" fill="var(--color-text-dim)"/><text x="{W2 - R2 + 30}" y="{ly + 4:.1f}" class="chart-axis">worst</text>')
    g.append(f'<circle cx="{W2 - R2 + 18}" cy="{ly + 18:.1f}" r="7" fill="none" stroke="var(--color-text-dim)" stroke-width="2"/><text x="{W2 - R2 + 30}" y="{ly + 22:.1f}" class="chart-axis">median</text>')
    g.append("</svg>")
    (OUT / f"{name}.svg").write_text("\n".join(g) + "\n")


LOADED = [l for l in LOADS if l]
device_charts("cwv-lcp", "LCP, median of the routes", ["lcp", "mlcp"])
device_charts("cwv-ttfb", "Time to first byte, median of the routes", ["ttfb", "mttfb"])
PROD = any(data["srv_p95"][a] for a, _, _ in APPS)
if PROD:
    line_chart("rps", "Requests per second, app on one vCPU", "rps", LOADED, unit="req/s")
    line_chart("server-p95", "Latency p95, measured on the server", "srv_p95", LOADS)
    line_chart("cpu", "Busy time of the app's vCPU", "cpu", LOADS, unit="% of one vCPU")
    line_chart("cpu-per-request", "CPU time per request", "cpu_ms", LOADED, unit="ms")
    line_chart("memory", "Peak memory of the app", "mem", LOADS, unit="MB")
    line_chart("errors", "Failed requests", "err", LOADED, unit="% of requests")
else:
    line_chart("rps", "Requests per second, one CPU core per app", "rps", LOADED, log=True, unit="req/s")
    line_chart("p99", "Server latency, 99th percentile", "p99", LOADED, log=True)
json.dump(data, open(OUT / "data.json", "w"), indent=1)
print(json.dumps({m: {a: {str(k): round(v, 1) for k, v in d.items()} for a, d in v.items()} for m, v in data.items()}, indent=0))


def saturation_chart(sat_dir, slo=500):
    parts = [_saturation_svg(sat_dir, slo, lg) for lg in (True, False)]
    if parts[0]:
        (OUT / "saturation.svg").write_text("\n".join(parts))


def _saturation_svg(sat_dir, slo, log):
    """p95 latency against offered rate per store (bench/saturation.sh), log-log, with the SLO line."""
    import csv
    runs = {}
    for app, _, _ in APPS:
        f = Path(sat_dir) / f"{app}.csv"
        if f.exists():
            runs[app] = [r for r in csv.DictReader(f.open()) if r["p95_ms"]]
    if not runs:
        return ""
    rates = [float(r["offered"]) for rs in runs.values() for r in rs]
    p95s = [max(float(r["p95_ms"]), 0.1) for rs in runs.values() for r in rs]
    xlo, xhi = 10 ** math.floor(math.log10(min(rates))), 10 ** math.ceil(math.log10(max(rates)))
    ylo, yhi = 10 ** math.floor(math.log10(min(p95s))), 10 ** math.ceil(math.log10(max(max(p95s), slo * 2)))
    if not log:
        ylo, yhi = 0, slo * 4  # linear: 0 to 4x the limit; points above it are clipped to the top
    if log:
        x = lambda v: L + (W - L - R) * (math.log10(v) - math.log10(xlo)) / (math.log10(xhi) - math.log10(xlo))
        xticks = [10 ** e for e in range(int(math.log10(xlo)), int(math.log10(xhi)) + 1)]
    else:
        xhi = max(rates)
        x = lambda v: L + (W - L - R) * v / xhi
        step = next(st * m for m in (1, 10, 100, 1000, 10000, 100000) for st in (1, 2, 2.5, 5) if xhi / (st * m) <= 5)
        xticks = [i * step for i in range(int(xhi // step) + 1)]
    if log:
        y = lambda v: T + (H - T - B) * (1 - (math.log10(max(v, ylo)) - math.log10(ylo)) / (math.log10(yhi) - math.log10(ylo)))
        yticks = [10 ** e for e in range(int(math.log10(ylo)), int(math.log10(yhi)) + 1)]
    else:
        y = lambda v: T + (H - T - B) * (1 - min(v, yhi) / yhi)
        yticks = list(range(0, yhi + 1, slo // 2))
    fmt = lambda v: f"{v:,.0f}" if v >= 10 or v == int(v) else (f"{v:.1f}" if v >= 1 else f"{v:.2g}")
    title = f"Saturation: p95 latency as the request rate rises ({'ms, log scales' if log else 'ms, cut off at ' + format(yhi, ',')})"
    sid = f"saturation-{'log' if log else 'lin'}-t"
    g = [f'<svg class="chart {'scale-log' if log else 'scale-linear'}" viewBox="0 0 {W} {H}" role="img" aria-labelledby="{sid}">',
         f'<title id="{sid}">{title}</title>', f'<text x="{L}" y="18" class="chart-title">{title}</text>']
    for t in yticks:
        g.append(f'<line x1="{L}" x2="{W - R}" y1="{y(t):.1f}" y2="{y(t):.1f}" class="chart-grid"/>')
        g.append(f'<text x="{L - 8}" y="{y(t) + 4:.1f}" class="chart-axis" text-anchor="end">{fmt(t)}</text>')
    for t in xticks:
        g.append(f'<text x="{x(t) if t else L:.1f}" y="{H - B + 20}" class="chart-axis" text-anchor="middle">{fmt(t)}</text>')
    g.append(f'<text x="{(L + W - R) / 2:.1f}" y="{H - 6}" class="chart-axis" text-anchor="middle">offered requests per second, one CPU core per store</text>')
    g.append(f'<line x1="{L}" x2="{W - R}" y1="{y(slo):.1f}" y2="{y(slo):.1f}" stroke="var(--color-danger)" stroke-width="1.5" stroke-dasharray="6 4"/>')
    g.append(f'<text x="{L + 6}" y="{y(slo) - 6:.1f}" class="chart-axis" fill="var(--color-danger)">p95 limit {slo} ms</text>')
    ends = []
    for app, label, color in APPS:
        rs = runs.get(app)
        if not rs:
            continue
        pts = [(x(float(r["offered"])), y(float(r["p95_ms"]))) for r in rs]
        g.append(f'<polyline points="{" ".join(f"{px:.1f},{py:.1f}" for px, py in pts)}" fill="none" stroke="{color}" stroke-width="2.5"/>')
        for (px, py), r in zip(pts, rs):
            g.append(f'<circle cx="{px:.1f}" cy="{py:.1f}" r="3" fill="{color}"><title>{label}, {fmt(float(r["offered"]))} req/s offered: p95 {fmt(float(r["p95_ms"]))} ms, {r["error_pct"]}% errors</title></circle>')
        ok = [r for r in rs if float(r["p95_ms"]) <= slo and float(r["error_pct"]) <= 1 and float(r["achieved"]) >= 0.9 * float(r["offered"])]
        if ok:
            sat = ok[-1]
            sx, sy = x(float(sat["offered"])), y(float(sat["p95_ms"]))
            g.append(f'<circle cx="{sx:.1f}" cy="{sy:.1f}" r="7" fill="none" stroke="{color}" stroke-width="2"/>')
            short = {"go": "Go", "tuned": "Bun", "remix": "Remix"}[app]
            ends.append([sy, f'{short} {fmt(float(sat["offered"]))} req/s', color, sx])
    ends.sort()
    for i in range(1, len(ends)):
        ends[i][0] = max(ends[i][0], ends[i - 1][0] + 16)
    for ly, text, color, sx in ends:
        g.append(f'<text x="{W - R + 10}" y="{ly + 4:.1f}" class="chart-label" fill="{color}">{text}</text>')
    g.append("</svg>")
    return "\n".join(g) + "\n"


if len(sys.argv) > 3:
    saturation_chart(sys.argv[3])
