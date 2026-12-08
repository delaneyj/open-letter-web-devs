Comparing:
  - Datastar: http://127.0.0.1:3395
  - Remix 3:  http://127.0.0.1:44101
Warming up origins across 5 shared routes...

## Desktop Cold Cache (1440x900, median of 5 interleaved runs)

| Route | Datastar TTFB / LCP | Remix 3 TTFB / LCP | Datastar LCP−TTFB | Remix 3 LCP−TTFB | Datastar JS KB | Remix 3 JS KB | CLS (A/B) |
| :--- | ---: | ---: | ---: | ---: | ---: | ---: | :---: |
| Home | 1.5ms / 64ms | 173.8ms / 240ms | 62.5ms | 67.6ms | 13.8 | 52.3 | 0 / 0 |
| Collection | 0.6ms / 44ms | 100.2ms / 156ms | 43.5ms | 54.1ms | 13.8 | 52.3 | 0 / 0 |
| Category | 0.4ms / 52ms | 122.1ms / 188ms | 51.8ms | 63.2ms | 13.8 | 52.3 | 0 / 0 |
| Subcategory | 0.7ms / 44ms | 123.1ms / 176ms | 43.5ms | 54.3ms | 13.8 | 52.3 | 0 / 0 |
| Product | 0.7ms / 44ms | 132.7ms / 284ms | 43.3ms | 137.3ms | 13.8 | 53.7 | 0 / 0 |

## Desktop Warm Cache (repeat visit, median of 5 runs)

| Route | Datastar LCP | Remix 3 LCP | Delta |
| :--- | ---: | ---: | ---: |
| Home | 60ms | 268ms | +208ms |
| Collection | 44ms | 164ms | +120ms |
| Category | 52ms | 172ms | +120ms |
| Subcategory | 44ms | 152ms | +108ms |
| Product | 44ms | 148ms | +104ms |

## Mobile Throttled (390x844, 4x CPU, Fast 4G 10Mbps/40ms RTT, median of 5 runs)

| Route | Datastar LCP (LCP−TTFB) | Remix 3 LCP (LCP−TTFB) | TBT (A/B) | CLS (A/B) |
| :--- | ---: | ---: | :---: | :---: |
| Home | 160ms (158.6ms) | 360ms (134.9ms) | 8ms / 13ms | 0 / 0 |
| Category | 136ms (135ms) | 288ms (116.2ms) | 6ms / 7ms | 0 / 0 |
| Product | 132ms (131.4ms) | 312ms (166ms) | 0ms / 0ms | 0 / 0 |

## Interactive INP (Search + Theme Toggle + Add to Cart)

| Device | Datastar max / median | Remix 3 max / median |
| :--- | ---: | ---: |
| Desktop | 16ms / 16ms | 32ms / 16ms |
| Mobile (4x CPU) | 16ms / 16ms | 24ms / 16ms |
