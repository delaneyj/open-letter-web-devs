Comparing:
  - Datastar: http://127.0.0.1:3346
  - Remix 3:  http://127.0.0.1:44101
Warming up origins across 5 shared routes...

## Desktop Cold Cache (1440x900, median of 5 interleaved runs)

| Route | Datastar TTFB / LCP | Remix 3 TTFB / LCP | Datastar LCP−TTFB | Remix 3 LCP−TTFB | Datastar JS KB | Remix 3 JS KB | CLS (A/B) |
| :--- | ---: | ---: | ---: | ---: | ---: | ---: | :---: |
| Home | 1ms / 72ms | 3.4ms / 76ms | 71.4ms | 72.6ms | 12.2 | 52.3 | 0 / 0 |
| Collection | 0.7ms / 56ms | 2.4ms / 60ms | 55.3ms | 57.6ms | 12.2 | 52.3 | 0 / 0 |
| Category | 0.7ms / 68ms | 2.4ms / 68ms | 67.3ms | 65.6ms | 12.2 | 52.3 | 0 / 0 |
| Subcategory | 0.6ms / 56ms | 2.3ms / 60ms | 55.4ms | 57.6ms | 12.2 | 52.3 | 0 / 0 |
| Product | 0.5ms / 56ms | 2.3ms / 60ms | 55.2ms | 57.4ms | 12.2 | 53.7 | 0 / 0 |

## Desktop Warm Cache (repeat visit, median of 5 runs)

| Route | Datastar LCP | Remix 3 LCP | Delta |
| :--- | ---: | ---: | ---: |
| Home | 72ms | 76ms | +4ms |
| Collection | 52ms | 56ms | +4ms |
| Category | 64ms | 68ms | +4ms |
| Subcategory | 52ms | 60ms | +8ms |
| Product | 52ms | 56ms | +4ms |

## Mobile Throttled (390x844, 4x CPU, Fast 4G 10Mbps/40ms RTT, median of 5 runs)

| Route | Datastar LCP (LCP−TTFB) | Remix 3 LCP (LCP−TTFB) | TBT (A/B) | CLS (A/B) |
| :--- | ---: | ---: | :---: | :---: |
| Home | 148ms (147.3ms) | 160ms (155.9ms) | 0ms / 0ms | 0 / 0 |
| Category | 132ms (131.7ms) | 136ms (133.4ms) | 0ms / 0ms | 0 / 0 |
| Product | 152ms (151.6ms) | 144ms (141.9ms) | 0ms / 0ms | 0 / 0 |

## Interactive INP (Search + Theme Toggle + Add to Cart)

| Device | Datastar max / median | Remix 3 max / median |
| :--- | ---: | ---: |
| Desktop | 24ms / 16ms | 24ms / 16ms |
| Mobile (4x CPU) | 16ms / 16ms | 16ms / 16ms |
