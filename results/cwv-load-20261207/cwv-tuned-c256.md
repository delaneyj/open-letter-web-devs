Comparing:
  - Datastar: http://127.0.0.1:18080
  - Remix 3:  http://127.0.0.1:18080
Warming up origins across 5 shared routes...
Skipping host requirements validation logic because `PLAYWRIGHT_SKIP_VALIDATE_HOST_REQUIREMENTS` env variable is set.

## Desktop Cold Cache (1440x900, median of 5 interleaved runs)

| Route | Datastar TTFB / LCP | Remix 3 TTFB / LCP | Datastar LCP−TTFB | Remix 3 LCP−TTFB | Datastar JS KB | Remix 3 JS KB | CLS (A/B) |
| :--- | ---: | ---: | ---: | ---: | ---: | ---: | :---: |
| Home | 86.6ms / 156ms | 85.3ms / 156ms | 71.2ms | 70.1ms | 23.1 | 23.1 | 0 / 0 |
| Collection | 90ms / 144ms | 87ms / 140ms | 50.4ms | 53.1ms | 23.1 | 23.1 | 0 / 0 |
| Category | 93.5ms / 156ms | 93.5ms / 156ms | 62.5ms | 62.6ms | 23.1 | 23.1 | 0 / 0 |
| Subcategory | 92.4ms / 148ms | 84.5ms / 140ms | 55.1ms | 54.4ms | 23.1 | 23.1 | 0 / 0 |
| Product | 88.7ms / 220ms | 101.5ms / 232ms | 127.3ms | 126.4ms | 23.1 | 23.1 | 0 / 0 |

## Desktop Warm Cache (repeat visit, median of 5 runs)

| Route | Datastar LCP | Remix 3 LCP | Delta |
| :--- | ---: | ---: | ---: |
| Home | 160ms | 180ms | +20ms |
| Collection | 100ms | 108ms | +8ms |
| Category | 120ms | 116ms | -4ms |
| Subcategory | 108ms | 112ms | +4ms |
| Product | 108ms | 108ms | +0ms |

## Mobile Throttled (390x844, 4x CPU, Fast 4G 10Mbps/40ms RTT, median of 5 runs)

| Route | Datastar LCP (LCP−TTFB) | Remix 3 LCP (LCP−TTFB) | TBT (A/B) | CLS (A/B) |
| :--- | ---: | ---: | :---: | :---: |
| Home | 204ms (113.7ms) | 216ms (116.4ms) | 0ms / 0ms | 0 / 0 |
| Category | 188ms (98.3ms) | 180ms (91.7ms) | 0ms / 0ms | 0 / 0 |
| Product | 296ms (162ms) | 296ms (193.3ms) | 0ms / 0ms | 0 / 0 |

## Interactive INP (Search + Theme Toggle + Add to Cart)

| Device | Datastar max / median | Remix 3 max / median |
| :--- | ---: | ---: |
| Desktop | 24ms / 16ms | 24ms / 16ms |
| Mobile (4x CPU) | 16ms / 16ms | 16ms / 16ms |
