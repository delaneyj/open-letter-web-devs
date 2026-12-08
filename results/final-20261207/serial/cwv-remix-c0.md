Comparing:
  - Datastar: http://127.0.0.1:44101
  - Remix 3:  http://127.0.0.1:44101
Warming up origins across 5 shared routes...

## Desktop Cold Cache (1440x900, median of 5 interleaved runs)

| Route | Datastar TTFB / LCP | Remix 3 TTFB / LCP | Datastar LCP−TTFB | Remix 3 LCP−TTFB | Datastar JS KB | Remix 3 JS KB | CLS (A/B) |
| :--- | ---: | ---: | ---: | ---: | ---: | ---: | :---: |
| Home | 5.4ms / 80ms | 3.7ms / 80ms | 74.6ms | 73.3ms | 52.3 | 52.3 | 0 / 0 |
| Collection | 1.9ms / 56ms | 1.9ms / 56ms | 54.3ms | 54.2ms | 52.3 | 52.3 | 0 / 0 |
| Category | 2.4ms / 72ms | 2.5ms / 68ms | 67ms | 65.5ms | 52.3 | 52.3 | 0 / 0 |
| Subcategory | 2.3ms / 60ms | 2.3ms / 60ms | 57.7ms | 57.7ms | 52.3 | 52.3 | 0 / 0 |
| Product | 2.4ms / 56ms | 2.3ms / 60ms | 53.9ms | 57.7ms | 53.7 | 53.7 | 0 / 0 |

## Desktop Warm Cache (repeat visit, median of 5 runs)

| Route | Datastar LCP | Remix 3 LCP | Delta |
| :--- | ---: | ---: | ---: |
| Home | 76ms | 76ms | +0ms |
| Collection | 56ms | 56ms | +0ms |
| Category | 68ms | 68ms | +0ms |
| Subcategory | 56ms | 56ms | +0ms |
| Product | 56ms | 56ms | +0ms |

## Mobile Throttled (390x844, 4x CPU, Fast 4G 10Mbps/40ms RTT, median of 5 runs)

| Route | Datastar LCP (LCP−TTFB) | Remix 3 LCP (LCP−TTFB) | TBT (A/B) | CLS (A/B) |
| :--- | ---: | ---: | :---: | :---: |
| Home | 156ms (153.1ms) | 156ms (153.2ms) | 1ms / 0ms | 0 / 0 |
| Category | 140ms (137.7ms) | 136ms (134.1ms) | 0ms / 0ms | 0 / 0 |
| Product | 144ms (142ms) | 140ms (138.2ms) | 0ms / 0ms | 0 / 0 |

## Interactive INP (Search + Theme Toggle + Add to Cart)

| Device | Datastar max / median | Remix 3 max / median |
| :--- | ---: | ---: |
| Desktop | 24ms / 16ms | 24ms / 16ms |
| Mobile (4x CPU) | 16ms / 16ms | 16ms / 16ms |
