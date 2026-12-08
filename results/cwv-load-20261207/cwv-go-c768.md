Comparing:
  - Datastar: http://127.0.0.1:18080
  - Remix 3:  http://127.0.0.1:18080
Warming up origins across 5 shared routes...
Skipping host requirements validation logic because `PLAYWRIGHT_SKIP_VALIDATE_HOST_REQUIREMENTS` env variable is set.

## Desktop Cold Cache (1440x900, median of 5 interleaved runs)

| Route | Datastar TTFB / LCP | Remix 3 TTFB / LCP | Datastar LCP−TTFB | Remix 3 LCP−TTFB | Datastar JS KB | Remix 3 JS KB | CLS (A/B) |
| :--- | ---: | ---: | ---: | ---: | ---: | ---: | :---: |
| Home | 92.4ms / 156ms | 101.9ms / 160ms | 60.2ms | 61.1ms | 23.1 | 23.1 | 0 / 0 |
| Collection | 88.8ms / 132ms | 94.4ms / 136ms | 42.3ms | 42ms | 23.1 | 23.1 | 0 / 0 |
| Category | 85.9ms / 140ms | 95.5ms / 152ms | 54.3ms | 54.6ms | 23.1 | 23.1 | 0 / 0 |
| Subcategory | 89.2ms / 132ms | 86.9ms / 132ms | 45.1ms | 44.5ms | 23.1 | 23.1 | 0 / 0 |
| Product | 122.2ms / 168ms | 121.2ms / 168ms | 45.4ms | 44.9ms | 23.1 | 23.1 | 0 / 0 |

## Desktop Warm Cache (repeat visit, median of 5 runs)

| Route | Datastar LCP | Remix 3 LCP | Delta |
| :--- | ---: | ---: | ---: |
| Home | 144ms | 140ms | -4ms |
| Collection | 100ms | 92ms | -8ms |
| Category | 112ms | 108ms | -4ms |
| Subcategory | 96ms | 96ms | +0ms |
| Product | 100ms | 100ms | +0ms |

## Mobile Throttled (390x844, 4x CPU, Fast 4G 10Mbps/40ms RTT, median of 5 runs)

| Route | Datastar LCP (LCP−TTFB) | Remix 3 LCP (LCP−TTFB) | TBT (A/B) | CLS (A/B) |
| :--- | ---: | ---: | :---: | :---: |
| Home | 180ms (72.6ms) | 176ms (78.8ms) | 0ms / 0ms | 0 / 0 |
| Category | 172ms (86.3ms) | 176ms (81.8ms) | 0ms / 0ms | 0 / 0 |
| Product | 200ms (76.3ms) | 192ms (72.9ms) | 0ms / 0ms | 0 / 0 |

## Interactive INP (Search + Theme Toggle + Add to Cart)

| Device | Datastar max / median | Remix 3 max / median |
| :--- | ---: | ---: |
| Desktop | 16ms / 16ms | 16ms / 16ms |
| Mobile (4x CPU) | 24ms / 16ms | 24ms / 16ms |
