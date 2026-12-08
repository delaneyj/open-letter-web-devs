warning: Git tree '/home/delaney/repos/remix-revolt' is dirty
Comparing:
  - Datastar: http://127.0.0.1:18080
  - Remix 3:  http://127.0.0.1:18080
Warming up origins across 5 shared routes...
Skipping host requirements validation logic because `PLAYWRIGHT_SKIP_VALIDATE_HOST_REQUIREMENTS` env variable is set.

## Desktop Cold Cache (1440x900, median of 5 interleaved runs)

| Route | Datastar TTFB / LCP | Remix 3 TTFB / LCP | Datastar LCP−TTFB | Remix 3 LCP−TTFB | Datastar JS KB | Remix 3 JS KB | CLS (A/B) |
| :--- | ---: | ---: | ---: | ---: | ---: | ---: | :---: |
| Home | 78.9ms / 148ms | 78.4ms / 140ms | 65.1ms | 59.6ms | 23.1 | 23.1 | 0 / 0 |
| Collection | 82.2ms / 124ms | 76.1ms / 120ms | 43.8ms | 42.2ms | 23.1 | 23.1 | 0 / 0 |
| Category | 76.2ms / 132ms | 80ms / 136ms | 55.1ms | 54ms | 23.1 | 23.1 | 0 / 0 |
| Subcategory | 74ms / 120ms | 80.1ms / 124ms | 44.3ms | 42.8ms | 23.1 | 23.1 | 0 / 0 |
| Product | 104.7ms / 148ms | 99.9ms / 144ms | 44.5ms | 46.1ms | 23.1 | 23.1 | 0 / 0 |

## Desktop Warm Cache (repeat visit, median of 5 runs)

| Route | Datastar LCP | Remix 3 LCP | Delta |
| :--- | ---: | ---: | ---: |
| Home | 104ms | 100ms | -4ms |
| Collection | 80ms | 80ms | +0ms |
| Category | 92ms | 92ms | +0ms |
| Subcategory | 84ms | 80ms | -4ms |
| Product | 84ms | 80ms | -4ms |

## Mobile Throttled (390x844, 4x CPU, Fast 4G 10Mbps/40ms RTT, median of 5 runs)

| Route | Datastar LCP (LCP−TTFB) | Remix 3 LCP (LCP−TTFB) | TBT (A/B) | CLS (A/B) |
| :--- | ---: | ---: | :---: | :---: |
| Home | 168ms (76.6ms) | 180ms (82.9ms) | 0ms / 0ms | 0 / 0 |
| Category | 160ms (85.5ms) | 164ms (87.8ms) | 0ms / 0ms | 0 / 0 |
| Product | 188ms (76.5ms) | 180ms (76.6ms) | 0ms / 0ms | 0 / 0 |

## Interactive INP (Search + Theme Toggle + Add to Cart)

| Device | Datastar max / median | Remix 3 max / median |
| :--- | ---: | ---: |
| Desktop | 16ms / 16ms | 16ms / 16ms |
| Mobile (4x CPU) | 24ms / 16ms | 24ms / 16ms |
