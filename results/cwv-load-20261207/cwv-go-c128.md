warning: Git tree '/home/delaney/repos/remix-revolt' is dirty
Comparing:
  - Datastar: http://127.0.0.1:18080
  - Remix 3:  http://127.0.0.1:18080
Warming up origins across 5 shared routes...
Skipping host requirements validation logic because `PLAYWRIGHT_SKIP_VALIDATE_HOST_REQUIREMENTS` env variable is set.

## Desktop Cold Cache (1440x900, median of 5 interleaved runs)

| Route | Datastar TTFB / LCP | Remix 3 TTFB / LCP | Datastar LCP−TTFB | Remix 3 LCP−TTFB | Datastar JS KB | Remix 3 JS KB | CLS (A/B) |
| :--- | ---: | ---: | ---: | ---: | ---: | ---: | :---: |
| Home | 74ms / 132ms | 73ms / 128ms | 60ms | 58.6ms | 23.1 | 23.1 | 0 / 0 |
| Collection | 71.6ms / 116ms | 70.3ms / 112ms | 42.9ms | 41.7ms | 23.1 | 23.1 | 0 / 0 |
| Category | 69.5ms / 124ms | 66.3ms / 120ms | 53.2ms | 53.7ms | 23.1 | 23.1 | 0 / 0 |
| Subcategory | 68ms / 112ms | 68.2ms / 112ms | 44ms | 43ms | 23.1 | 23.1 | 0 / 0 |
| Product | 99.4ms / 144ms | 98.7ms / 140ms | 45.3ms | 41.3ms | 23.1 | 23.1 | 0 / 0 |

## Desktop Warm Cache (repeat visit, median of 5 runs)

| Route | Datastar LCP | Remix 3 LCP | Delta |
| :--- | ---: | ---: | ---: |
| Home | 92ms | 88ms | -4ms |
| Collection | 80ms | 80ms | +0ms |
| Category | 88ms | 88ms | +0ms |
| Subcategory | 76ms | 76ms | +0ms |
| Product | 76ms | 76ms | +0ms |

## Mobile Throttled (390x844, 4x CPU, Fast 4G 10Mbps/40ms RTT, median of 5 runs)

| Route | Datastar LCP (LCP−TTFB) | Remix 3 LCP (LCP−TTFB) | TBT (A/B) | CLS (A/B) |
| :--- | ---: | ---: | :---: | :---: |
| Home | 172ms (91ms) | 168ms (86.8ms) | 0ms / 0ms | 0 / 0 |
| Category | 144ms (72.3ms) | 156ms (84.7ms) | 0ms / 0ms | 0 / 0 |
| Product | 172ms (75.4ms) | 172ms (76.6ms) | 0ms / 0ms | 0 / 0 |

## Interactive INP (Search + Theme Toggle + Add to Cart)

| Device | Datastar max / median | Remix 3 max / median |
| :--- | ---: | ---: |
| Desktop | 16ms / 16ms | 16ms / 16ms |
| Mobile (4x CPU) | 24ms / 16ms | 24ms / 16ms |
