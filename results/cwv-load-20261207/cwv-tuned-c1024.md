Comparing:
  - Datastar: http://127.0.0.1:18080
  - Remix 3:  http://127.0.0.1:18080
Warming up origins across 5 shared routes...
Skipping host requirements validation logic because `PLAYWRIGHT_SKIP_VALIDATE_HOST_REQUIREMENTS` env variable is set.

## Desktop Cold Cache (1440x900, median of 5 interleaved runs)

| Route | Datastar TTFB / LCP | Remix 3 TTFB / LCP | Datastar LCP−TTFB | Remix 3 LCP−TTFB | Datastar JS KB | Remix 3 JS KB | CLS (A/B) |
| :--- | ---: | ---: | ---: | ---: | ---: | ---: | :---: |
| Home | 221ms / 292ms | 184.6ms / 256ms | 71.4ms | 71.4ms | 23.1 | 23.1 | 0 / 0 |
| Collection | 175.9ms / 228ms | 171.5ms / 224ms | 52.4ms | 52.5ms | 23.1 | 23.1 | 0 / 0 |
| Category | 156.7ms / 220ms | 135.7ms / 200ms | 65.1ms | 64.3ms | 23.1 | 23.1 | 0 / 0 |
| Subcategory | 157.4ms / 212ms | 152.1ms / 208ms | 54.6ms | 54.7ms | 23.1 | 23.1 | 0 / 0 |
| Product | 158.2ms / 340ms | 137.1ms / 376ms | 183.3ms | 242.5ms | 23.1 | 23.1 | 0 / 0 |

## Desktop Warm Cache (repeat visit, median of 5 runs)

| Route | Datastar LCP | Remix 3 LCP | Delta |
| :--- | ---: | ---: | ---: |
| Home | 240ms | 220ms | -20ms |
| Collection | 168ms | 180ms | +12ms |
| Category | 248ms | 252ms | +4ms |
| Subcategory | 204ms | 224ms | +20ms |
| Product | 168ms | 204ms | +36ms |

## Mobile Throttled (390x844, 4x CPU, Fast 4G 10Mbps/40ms RTT, median of 5 runs)

| Route | Datastar LCP (LCP−TTFB) | Remix 3 LCP (LCP−TTFB) | TBT (A/B) | CLS (A/B) |
| :--- | ---: | ---: | :---: | :---: |
| Home | 296ms (109ms) | 280ms (112.7ms) | 0ms / 0ms | 0 / 0 |
| Category | 272ms (99.4ms) | 244ms (84.5ms) | 0ms / 0ms | 0 / 0 |
| Product | 392ms (226.2ms) | 408ms (236.1ms) | 0ms / 0ms | 0 / 0 |

## Interactive INP (Search + Theme Toggle + Add to Cart)

| Device | Datastar max / median | Remix 3 max / median |
| :--- | ---: | ---: |
| Desktop | 24ms / 16ms | 24ms / 16ms |
| Mobile (4x CPU) | 16ms / 16ms | 16ms / 16ms |
