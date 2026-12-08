Comparing:
  - Datastar: http://127.0.0.1:18080
  - Remix 3:  http://127.0.0.1:18080
Warming up origins across 5 shared routes...
Skipping host requirements validation logic because `PLAYWRIGHT_SKIP_VALIDATE_HOST_REQUIREMENTS` env variable is set.

## Desktop Cold Cache (1440x900, median of 5 interleaved runs)

| Route | Datastar TTFB / LCP | Remix 3 TTFB / LCP | Datastar LCP−TTFB | Remix 3 LCP−TTFB | Datastar JS KB | Remix 3 JS KB | CLS (A/B) |
| :--- | ---: | ---: | ---: | ---: | ---: | ---: | :---: |
| Home | 215.7ms / 288ms | 169.8ms / 228ms | 58.6ms | 58.2ms | 23.1 | 23.1 | 0 / 0 |
| Collection | 158.6ms / 204ms | 127.1ms / 172ms | 45.4ms | 44.1ms | 23.1 | 23.1 | 0 / 0 |
| Category | 122.1ms / 176ms | 152.8ms / 208ms | 53.9ms | 55.2ms | 23.1 | 23.1 | 0 / 0 |
| Subcategory | 129ms / 176ms | 135.2ms / 180ms | 46.5ms | 44.8ms | 23.1 | 23.1 | 0 / 0 |
| Product | 140.6ms / 324ms | 132.2ms / 324ms | 189ms | 158.9ms | 23.1 | 23.1 | 0 / 0 |

## Desktop Warm Cache (repeat visit, median of 5 runs)

| Route | Datastar LCP | Remix 3 LCP | Delta |
| :--- | ---: | ---: | ---: |
| Home | 236ms | 164ms | -72ms |
| Collection | 152ms | 152ms | +0ms |
| Category | 176ms | 144ms | -32ms |
| Subcategory | 136ms | 148ms | +12ms |
| Product | 132ms | 136ms | +4ms |

## Mobile Throttled (390x844, 4x CPU, Fast 4G 10Mbps/40ms RTT, median of 5 runs)

| Route | Datastar LCP (LCP−TTFB) | Remix 3 LCP (LCP−TTFB) | TBT (A/B) | CLS (A/B) |
| :--- | ---: | ---: | :---: | :---: |
| Home | 288ms (119.5ms) | 260ms (118.6ms) | 7ms / 4ms | 0 / 0 |
| Category | 216ms (103ms) | 216ms (97.2ms) | 0ms / 0ms | 0 / 0 |
| Product | 352ms (229.2ms) | 300ms (165.2ms) | 0ms / 0ms | 0 / 0 |

## Interactive INP (Search + Theme Toggle + Add to Cart)

| Device | Datastar max / median | Remix 3 max / median |
| :--- | ---: | ---: |
| Desktop | 24ms / 16ms | 24ms / 16ms |
| Mobile (4x CPU) | 16ms / 16ms | 16ms / 16ms |
