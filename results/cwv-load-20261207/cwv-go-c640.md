Comparing:
  - Datastar: http://127.0.0.1:18080
  - Remix 3:  http://127.0.0.1:18080
Warming up origins across 5 shared routes...
Skipping host requirements validation logic because `PLAYWRIGHT_SKIP_VALIDATE_HOST_REQUIREMENTS` env variable is set.

## Desktop Cold Cache (1440x900, median of 5 interleaved runs)

| Route | Datastar TTFB / LCP | Remix 3 TTFB / LCP | Datastar LCP−TTFB | Remix 3 LCP−TTFB | Datastar JS KB | Remix 3 JS KB | CLS (A/B) |
| :--- | ---: | ---: | ---: | ---: | ---: | ---: | :---: |
| Home | 89.7ms / 148ms | 93ms / 148ms | 55.1ms | 54.9ms | 23.1 | 23.1 | 0 / 0 |
| Collection | 86.8ms / 124ms | 93.5ms / 132ms | 37.2ms | 37.3ms | 23.1 | 23.1 | 0 / 0 |
| Category | 87.4ms / 132ms | 87.9ms / 132ms | 45.4ms | 47.2ms | 23.1 | 23.1 | 0 / 0 |
| Subcategory | 86.2ms / 124ms | 86.5ms / 124ms | 38.8ms | 37.7ms | 23.1 | 23.1 | 0 / 0 |
| Product | 109.8ms / 152ms | 114.8ms / 156ms | 41.1ms | 40.4ms | 23.1 | 23.1 | 0 / 0 |

## Desktop Warm Cache (repeat visit, median of 5 runs)

| Route | Datastar LCP | Remix 3 LCP | Delta |
| :--- | ---: | ---: | ---: |
| Home | 136ms | 124ms | -12ms |
| Collection | 88ms | 84ms | -4ms |
| Category | 96ms | 96ms | +0ms |
| Subcategory | 92ms | 84ms | -8ms |
| Product | 88ms | 92ms | +4ms |

## Mobile Throttled (390x844, 4x CPU, Fast 4G 10Mbps/40ms RTT, median of 5 runs)

| Route | Datastar LCP (LCP−TTFB) | Remix 3 LCP (LCP−TTFB) | TBT (A/B) | CLS (A/B) |
| :--- | ---: | ---: | :---: | :---: |
| Home | 216ms (108.3ms) | 200ms (91.7ms) | 5ms / 0ms | 0 / 0 |
| Category | 180ms (94.6ms) | 180ms (92.8ms) | 3ms / 2ms | 0 / 0 |
| Product | 200ms (86.6ms) | 188ms (82.6ms) | 0ms / 0ms | 0 / 0 |

## Interactive INP (Search + Theme Toggle + Add to Cart)

| Device | Datastar max / median | Remix 3 max / median |
| :--- | ---: | ---: |
| Desktop | 16ms / 16ms | 16ms / 16ms |
| Mobile (4x CPU) | 24ms / 16ms | 24ms / 16ms |
