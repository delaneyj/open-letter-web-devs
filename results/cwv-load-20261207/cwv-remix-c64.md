Comparing:
  - Datastar: http://127.0.0.1:18080
  - Remix 3:  http://127.0.0.1:18080
Warming up origins across 5 shared routes...
Skipping host requirements validation logic because `PLAYWRIGHT_SKIP_VALIDATE_HOST_REQUIREMENTS` env variable is set.

## Desktop Cold Cache (1440x900, median of 5 interleaved runs)

| Route | Datastar TTFB / LCP | Remix 3 TTFB / LCP | Datastar LCP−TTFB | Remix 3 LCP−TTFB | Datastar JS KB | Remix 3 JS KB | CLS (A/B) |
| :--- | ---: | ---: | ---: | ---: | ---: | ---: | :---: |
| Home | 340.6ms / 404ms | 432.8ms / 504ms | 72.2ms | 73.2ms | 52.3 | 52.3 | 0 / 0 |
| Collection | 189.2ms / 244ms | 234.4ms / 288ms | 55ms | 55.9ms | 52.3 | 52.3 | 0 / 0 |
| Category | 216.7ms / 284ms | 194ms / 264ms | 65.4ms | 65.7ms | 52.3 | 52.3 | 0 / 0 |
| Subcategory | 262.2ms / 316ms | 229.3ms / 284ms | 55.1ms | 54.8ms | 52.3 | 52.3 | 0 / 0 |
| Product | 232.5ms / 432ms | 217ms / 444ms | 199.5ms | 207.5ms | 53.7 | 53.7 | 0 / 0 |

## Desktop Warm Cache (repeat visit, median of 5 runs)

| Route | Datastar LCP | Remix 3 LCP | Delta |
| :--- | ---: | ---: | ---: |
| Home | 428ms | 368ms | -60ms |
| Collection | 196ms | 236ms | +40ms |
| Category | 232ms | 268ms | +36ms |
| Subcategory | 180ms | 252ms | +72ms |
| Product | 256ms | 228ms | -28ms |

## Mobile Throttled (390x844, 4x CPU, Fast 4G 10Mbps/40ms RTT, median of 5 runs)

| Route | Datastar LCP (LCP−TTFB) | Remix 3 LCP (LCP−TTFB) | TBT (A/B) | CLS (A/B) |
| :--- | ---: | ---: | :---: | :---: |
| Home | 484ms (113.2ms) | 488ms (119.1ms) | 0ms / 2ms | 0 / 0 |
| Category | 356ms (101ms) | 396ms (96.2ms) | 0ms / 0ms | 0 / 0 |
| Product | 656ms (258.8ms) | 584ms (290.2ms) | 0ms / 0ms | 0 / 0 |

## Interactive INP (Search + Theme Toggle + Add to Cart)

| Device | Datastar max / median | Remix 3 max / median |
| :--- | ---: | ---: |
| Desktop | 24ms / 16ms | 32ms / 16ms |
| Mobile (4x CPU) | 16ms / 16ms | 24ms / 16ms |
