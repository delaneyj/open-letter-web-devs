warning: Git tree '/home/delaney/repos/remix-revolt' is dirty
Comparing:
  - Datastar: http://127.0.0.1:18080
  - Remix 3:  http://127.0.0.1:18080
Warming up origins across 5 shared routes...
Skipping host requirements validation logic because `PLAYWRIGHT_SKIP_VALIDATE_HOST_REQUIREMENTS` env variable is set.

## Desktop Cold Cache (1440x900, median of 5 interleaved runs)

| Route | Datastar TTFB / LCP | Remix 3 TTFB / LCP | Datastar LCP−TTFB | Remix 3 LCP−TTFB | Datastar JS KB | Remix 3 JS KB | CLS (A/B) |
| :--- | ---: | ---: | ---: | ---: | ---: | ---: | :---: |
| Home | 71.4ms / 140ms | 72.9ms / 136ms | 63.8ms | 61.7ms | 23.1 | 23.1 | 0 / 0 |
| Collection | 71.4ms / 112ms | 67.6ms / 112ms | 40.6ms | 43.8ms | 23.1 | 23.1 | 0 / 0 |
| Category | 69.5ms / 124ms | 68.8ms / 128ms | 54.5ms | 53.2ms | 23.1 | 23.1 | 0 / 0 |
| Subcategory | 66.7ms / 112ms | 72.8ms / 116ms | 45.3ms | 43.7ms | 23.1 | 23.1 | 0 / 0 |
| Product | 96.6ms / 140ms | 92.3ms / 140ms | 44.4ms | 47ms | 23.1 | 23.1 | 0 / 0 |

## Desktop Warm Cache (repeat visit, median of 5 runs)

| Route | Datastar LCP | Remix 3 LCP | Delta |
| :--- | ---: | ---: | ---: |
| Home | 96ms | 96ms | +0ms |
| Collection | 76ms | 76ms | +0ms |
| Category | 84ms | 84ms | +0ms |
| Subcategory | 76ms | 76ms | +0ms |
| Product | 76ms | 76ms | +0ms |

## Mobile Throttled (390x844, 4x CPU, Fast 4G 10Mbps/40ms RTT, median of 5 runs)

| Route | Datastar LCP (LCP−TTFB) | Remix 3 LCP (LCP−TTFB) | TBT (A/B) | CLS (A/B) |
| :--- | ---: | ---: | :---: | :---: |
| Home | 180ms (99.7ms) | 172ms (96.8ms) | 0ms / 0ms | 0 / 0 |
| Category | 152ms (85.2ms) | 152ms (81.4ms) | 0ms / 0ms | 0 / 0 |
| Product | 172ms (75.1ms) | 176ms (74.9ms) | 0ms / 0ms | 0 / 0 |

## Interactive INP (Search + Theme Toggle + Add to Cart)

| Device | Datastar max / median | Remix 3 max / median |
| :--- | ---: | ---: |
| Desktop | 16ms / 16ms | 16ms / 16ms |
| Mobile (4x CPU) | 24ms / 16ms | 24ms / 16ms |
