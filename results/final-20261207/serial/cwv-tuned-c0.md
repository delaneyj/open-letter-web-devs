Comparing:
  - Datastar: http://127.0.0.1:3346
  - Remix 3:  http://127.0.0.1:3346
Warming up origins across 5 shared routes...

## Desktop Cold Cache (1440x900, median of 5 interleaved runs)

| Route | Datastar TTFB / LCP | Remix 3 TTFB / LCP | Datastar LCP−TTFB | Remix 3 LCP−TTFB | Datastar JS KB | Remix 3 JS KB | CLS (A/B) |
| :--- | ---: | ---: | ---: | ---: | ---: | ---: | :---: |
| Home | 0.6ms / 72ms | 0.6ms / 72ms | 71.4ms | 71.4ms | 12.9 | 12.9 | 0 / 0 |
| Collection | 0.5ms / 56ms | 0.5ms / 56ms | 55.5ms | 55.3ms | 12.9 | 12.9 | 0 / 0 |
| Category | 0.5ms / 64ms | 0.5ms / 68ms | 63.6ms | 67.5ms | 12.9 | 12.9 | 0 / 0 |
| Subcategory | 0.5ms / 56ms | 0.5ms / 56ms | 55.5ms | 55.4ms | 12.9 | 12.9 | 0 / 0 |
| Product | 0.5ms / 56ms | 0.4ms / 56ms | 55.5ms | 55.6ms | 12.9 | 12.9 | 0 / 0 |

## Desktop Warm Cache (repeat visit, median of 5 runs)

| Route | Datastar LCP | Remix 3 LCP | Delta |
| :--- | ---: | ---: | ---: |
| Home | 68ms | 72ms | +4ms |
| Collection | 52ms | 52ms | +0ms |
| Category | 64ms | 64ms | +0ms |
| Subcategory | 56ms | 56ms | +0ms |
| Product | 56ms | 52ms | -4ms |

## Mobile Throttled (390x844, 4x CPU, Fast 4G 10Mbps/40ms RTT, median of 5 runs)

| Route | Datastar LCP (LCP−TTFB) | Remix 3 LCP (LCP−TTFB) | TBT (A/B) | CLS (A/B) |
| :--- | ---: | ---: | :---: | :---: |
| Home | 152ms (151.5ms) | 148ms (147.6ms) | 0ms / 0ms | 0 / 0 |
| Category | 132ms (131.6ms) | 124ms (123.6ms) | 0ms / 0ms | 0 / 0 |
| Product | 156ms (155.8ms) | 160ms (159.6ms) | 0ms / 0ms | 0 / 0 |

## Interactive INP (Search + Theme Toggle + Add to Cart)

| Device | Datastar max / median | Remix 3 max / median |
| :--- | ---: | ---: |
| Desktop | 24ms / 16ms | 24ms / 16ms |
| Mobile (4x CPU) | 16ms / 16ms | 16ms / 16ms |
