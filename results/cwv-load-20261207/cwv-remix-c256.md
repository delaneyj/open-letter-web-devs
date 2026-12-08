Comparing:
  - Datastar: http://127.0.0.1:18080
  - Remix 3:  http://127.0.0.1:18080
Warming up origins across 5 shared routes...
Skipping host requirements validation logic because `PLAYWRIGHT_SKIP_VALIDATE_HOST_REQUIREMENTS` env variable is set.

## Desktop Cold Cache (1440x900, median of 5 interleaved runs)

| Route | Datastar TTFB / LCP | Remix 3 TTFB / LCP | Datastar LCP−TTFB | Remix 3 LCP−TTFB | Datastar JS KB | Remix 3 JS KB | CLS (A/B) |
| :--- | ---: | ---: | ---: | ---: | ---: | ---: | :---: |
| Home | 2959.8ms / 3028ms | 2715.8ms / 2784ms | 68.4ms | 66.5ms | 52.3 | 52.3 | 0 / 0 |
| Collection | 1272.1ms / 1328ms | 1199.8ms / 1256ms | 54.8ms | 53.7ms | 52.3 | 52.3 | 0 / 0 |
| Category | 1106.7ms / 1172ms | 1580.5ms / 1644ms | 66.6ms | 63.9ms | 52.3 | 52.3 | 0 / 0 |
| Subcategory | 1526.9ms / 1584ms | 1330.1ms / 1388ms | 56.5ms | 56.7ms | 52.3 | 52.3 | 0 / 0 |
| Product | 1294.9ms / 2668ms | 1383.7ms / 2892ms | 1373.1ms | 1461.5ms | 53.7 | 53.7 | 0 / 0 |

## Desktop Warm Cache (repeat visit, median of 5 runs)

| Route | Datastar LCP | Remix 3 LCP | Delta |
| :--- | ---: | ---: | ---: |
| Home | 1744ms | 1896ms | +152ms |
| Collection | 1048ms | 1008ms | -40ms |
| Category | 1396ms | 1164ms | -232ms |
| Subcategory | 1064ms | 1204ms | +140ms |
| Product | 1100ms | 1224ms | +124ms |

## Mobile Throttled (390x844, 4x CPU, Fast 4G 10Mbps/40ms RTT, median of 5 runs)

| Route | Datastar LCP (LCP−TTFB) | Remix 3 LCP (LCP−TTFB) | TBT (A/B) | CLS (A/B) |
| :--- | ---: | ---: | :---: | :---: |
| Home | 2192ms (103.4ms) | 2356ms (110.8ms) | 0ms / 0ms | 0 / 0 |
| Category | 1456ms (98ms) | 1272ms (101.2ms) | 0ms / 0ms | 0 / 0 |
| Product | 2796ms (1453.3ms) | 2852ms (1514.3ms) | 0ms / 0ms | 0 / 0 |

## Interactive INP (Search + Theme Toggle + Add to Cart)

| Device | Datastar max / median | Remix 3 max / median |
| :--- | ---: | ---: |
| Desktop | 24ms / 16ms | 24ms / 16ms |
| Mobile (4x CPU) | 16ms / 16ms | 16ms / 16ms |
