Comparing:
  - Datastar: http://127.0.0.1:3346
  - Remix 3:  http://127.0.0.1:3346
Warming up origins across 5 shared routes...

## Desktop Cold Cache (1440x900, median of 5 interleaved runs)

| Route | Datastar TTFB / LCP | Remix 3 TTFB / LCP | Datastar LCP−TTFB | Remix 3 LCP−TTFB | Datastar JS KB | Remix 3 JS KB | CLS (A/B) |
| :--- | ---: | ---: | ---: | ---: | ---: | ---: | :---: |
| Home | 6.4ms / 68ms | 6.1ms / 68ms | 62.3ms | 62.1ms | 12.9 | 12.9 | 0 / 0 |
| Collection | 5.8ms / 52ms | 6.3ms / 52ms | 47.3ms | 47.1ms | 12.9 | 12.9 | 0 / 0 |
| Category | 7.4ms / 64ms | 7.2ms / 64ms | 56.3ms | 56.8ms | 12.9 | 12.9 | 0 / 0 |
| Subcategory | 7.7ms / 56ms | 5.9ms / 52ms | 48.3ms | 47.4ms | 12.9 | 12.9 | 0 / 0 |
| Product | 6.6ms / 52ms | 7.6ms / 56ms | 46.1ms | 50.8ms | 12.9 | 12.9 | 0 / 0 |

## Desktop Warm Cache (repeat visit, median of 5 runs)

| Route | Datastar LCP | Remix 3 LCP | Delta |
| :--- | ---: | ---: | ---: |
| Home | 68ms | 72ms | +4ms |
| Collection | 56ms | 60ms | +4ms |
| Category | 64ms | 64ms | +0ms |
| Subcategory | 56ms | 56ms | +0ms |
| Product | 52ms | 56ms | +4ms |

## Mobile Throttled (390x844, 4x CPU, Fast 4G 10Mbps/40ms RTT, median of 5 runs)

| Route | Datastar LCP (LCP−TTFB) | Remix 3 LCP (LCP−TTFB) | TBT (A/B) | CLS (A/B) |
| :--- | ---: | ---: | :---: | :---: |
| Home | 160ms (153.8ms) | 156ms (149.4ms) | 0ms / 0ms | 0 / 0 |
| Category | 136ms (130.8ms) | 132ms (126.7ms) | 0ms / 0ms | 0 / 0 |
| Product | 164ms (155.8ms) | 164ms (155.7ms) | 0ms / 0ms | 0 / 0 |

## Interactive INP (Search + Theme Toggle + Add to Cart)

| Device | Datastar max / median | Remix 3 max / median |
| :--- | ---: | ---: |
| Desktop | 24ms / 16ms | 24ms / 16ms |
| Mobile (4x CPU) | 24ms / 16ms | 16ms / 16ms |
