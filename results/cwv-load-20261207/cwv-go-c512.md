Comparing:
  - Datastar: http://127.0.0.1:18080
  - Remix 3:  http://127.0.0.1:18080
Warming up origins across 5 shared routes...
Skipping host requirements validation logic because `PLAYWRIGHT_SKIP_VALIDATE_HOST_REQUIREMENTS` env variable is set.

## Desktop Cold Cache (1440x900, median of 5 interleaved runs)

| Route | Datastar TTFB / LCP | Remix 3 TTFB / LCP | Datastar LCP−TTFB | Remix 3 LCP−TTFB | Datastar JS KB | Remix 3 JS KB | CLS (A/B) |
| :--- | ---: | ---: | ---: | ---: | ---: | ---: | :---: |
| Home | 91.3ms / 148ms | 85.3ms / 144ms | 58.4ms | 56.3ms | 23.1 | 23.1 | 0 / 0 |
| Collection | 83.3ms / 124ms | 85.4ms / 124ms | 48.2ms | 41ms | 23.1 | 23.1 | 0 / 0 |
| Category | 82.4ms / 132ms | 83.9ms / 132ms | 50.7ms | 48.3ms | 23.1 | 23.1 | 0 / 0 |
| Subcategory | 89.6ms / 128ms | 86.3ms / 124ms | 37.5ms | 38.5ms | 23.1 | 23.1 | 0 / 0 |
| Product | 108.8ms / 148ms | 108.1ms / 144ms | 39.2ms | 37.7ms | 23.1 | 23.1 | 0 / 0 |

## Desktop Warm Cache (repeat visit, median of 5 runs)

| Route | Datastar LCP | Remix 3 LCP | Delta |
| :--- | ---: | ---: | ---: |
| Home | 116ms | 116ms | +0ms |
| Collection | 92ms | 84ms | -8ms |
| Category | 96ms | 92ms | -4ms |
| Subcategory | 84ms | 84ms | +0ms |
| Product | 92ms | 84ms | -8ms |

## Mobile Throttled (390x844, 4x CPU, Fast 4G 10Mbps/40ms RTT, median of 5 runs)

| Route | Datastar LCP (LCP−TTFB) | Remix 3 LCP (LCP−TTFB) | TBT (A/B) | CLS (A/B) |
| :--- | ---: | ---: | :---: | :---: |
| Home | 196ms (101ms) | 204ms (100.9ms) | 0ms / 0ms | 0 / 0 |
| Category | 184ms (94ms) | 176ms (91ms) | 1ms / 0ms | 0 / 0 |
| Product | 192ms (82.3ms) | 196ms (82.7ms) | 0ms / 0ms | 0 / 0 |

## Interactive INP (Search + Theme Toggle + Add to Cart)

| Device | Datastar max / median | Remix 3 max / median |
| :--- | ---: | ---: |
| Desktop | 16ms / 16ms | 16ms / 16ms |
| Mobile (4x CPU) | 24ms / 16ms | 32ms / 16ms |
