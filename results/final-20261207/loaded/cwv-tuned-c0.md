Comparing:
  - Datastar: http://127.0.0.1:3346
  - Remix 3:  http://127.0.0.1:44101
Warming up origins across 5 shared routes...

## Desktop Cold Cache (1440x900, median of 5 interleaved runs)

| Route | Datastar TTFB / LCP | Remix 3 TTFB / LCP | Datastar LCP−TTFB | Remix 3 LCP−TTFB | Datastar JS KB | Remix 3 JS KB | CLS (A/B) |
| :--- | ---: | ---: | ---: | ---: | ---: | ---: | :---: |
| Home | 0.6ms / 76ms | 4.8ms / 80ms | 75.3ms | 75.8ms | 12.9 | 52.3 | 0 / 0 |
| Collection | 0.8ms / 56ms | 3.2ms / 60ms | 55.1ms | 55.9ms | 12.9 | 52.3 | 0 / 0 |
| Category | 0.7ms / 60ms | 3.2ms / 64ms | 59.2ms | 60.3ms | 12.9 | 52.3 | 0 / 0 |
| Subcategory | 0.6ms / 56ms | 2.7ms / 60ms | 55.2ms | 57.3ms | 12.9 | 52.3 | 0 / 0 |
| Product | 0.6ms / 56ms | 2.8ms / 60ms | 55.4ms | 57.2ms | 12.9 | 53.7 | 0 / 0 |

## Desktop Warm Cache (repeat visit, median of 5 runs)

| Route | Datastar LCP | Remix 3 LCP | Delta |
| :--- | ---: | ---: | ---: |
| Home | 72ms | 80ms | +8ms |
| Collection | 52ms | 52ms | +0ms |
| Category | 56ms | 60ms | +4ms |
| Subcategory | 56ms | 60ms | +4ms |
| Product | 56ms | 60ms | +4ms |

## Mobile Throttled (390x844, 4x CPU, Fast 4G 10Mbps/40ms RTT, median of 5 runs)

| Route | Datastar LCP (LCP−TTFB) | Remix 3 LCP (LCP−TTFB) | TBT (A/B) | CLS (A/B) |
| :--- | ---: | ---: | :---: | :---: |
| Home | 148ms (147.3ms) | 156ms (150.5ms) | 0ms / 0ms | 0 / 0 |
| Category | 128ms (127.4ms) | 136ms (131ms) | 0ms / 0ms | 0 / 0 |
| Product | 156ms (155.5ms) | 140ms (137.4ms) | 0ms / 0ms | 0 / 0 |

## Interactive INP (Search + Theme Toggle + Add to Cart)

| Device | Datastar max / median | Remix 3 max / median |
| :--- | ---: | ---: |
| Desktop | 24ms / 16ms | 24ms / 16ms |
| Mobile (4x CPU) | 16ms / 16ms | 16ms / 16ms |
