Comparing:
  - Datastar: http://127.0.0.1:18080
  - Remix 3:  http://127.0.0.1:18080
Warming up origins across 5 shared routes...
Skipping host requirements validation logic because `PLAYWRIGHT_SKIP_VALIDATE_HOST_REQUIREMENTS` env variable is set.

## Desktop Cold Cache (1440x900, median of 5 interleaved runs)

| Route | Datastar TTFB / LCP | Remix 3 TTFB / LCP | Datastar LCP−TTFB | Remix 3 LCP−TTFB | Datastar JS KB | Remix 3 JS KB | CLS (A/B) |
| :--- | ---: | ---: | ---: | ---: | ---: | ---: | :---: |
| Home | 77.2ms / 148ms | 81.8ms / 152ms | 69.9ms | 70.2ms | 23.1 | 23.1 | 0 / 0 |
| Collection | 77.4ms / 132ms | 89.3ms / 140ms | 51.2ms | 52.2ms | 23.1 | 23.1 | 0 / 0 |
| Category | 80.2ms / 140ms | 76ms / 140ms | 61.4ms | 64.8ms | 23.1 | 23.1 | 0 / 0 |
| Subcategory | 76.1ms / 132ms | 78.6ms / 132ms | 55.9ms | 54.8ms | 23.1 | 23.1 | 0 / 0 |
| Product | 77.8ms / 232ms | 76.7ms / 200ms | 123.3ms | 128.1ms | 23.1 | 23.1 | 0 / 0 |

## Desktop Warm Cache (repeat visit, median of 5 runs)

| Route | Datastar LCP | Remix 3 LCP | Delta |
| :--- | ---: | ---: | ---: |
| Home | 168ms | 144ms | -24ms |
| Collection | 100ms | 92ms | -8ms |
| Category | 104ms | 104ms | +0ms |
| Subcategory | 96ms | 96ms | +0ms |
| Product | 100ms | 92ms | -8ms |

## Mobile Throttled (390x844, 4x CPU, Fast 4G 10Mbps/40ms RTT, median of 5 runs)

| Route | Datastar LCP (LCP−TTFB) | Remix 3 LCP (LCP−TTFB) | TBT (A/B) | CLS (A/B) |
| :--- | ---: | ---: | :---: | :---: |
| Home | 212ms (114.8ms) | 184ms (110.2ms) | 0ms / 0ms | 0 / 0 |
| Category | 168ms (90ms) | 176ms (85.9ms) | 0ms / 0ms | 0 / 0 |
| Product | 228ms (157.3ms) | 228ms (153.6ms) | 0ms / 0ms | 0 / 0 |

## Interactive INP (Search + Theme Toggle + Add to Cart)

| Device | Datastar max / median | Remix 3 max / median |
| :--- | ---: | ---: |
| Desktop | 24ms / 16ms | 24ms / 16ms |
| Mobile (4x CPU) | 16ms / 16ms | 16ms / 16ms |
