warning: Git tree '/home/delaney/repos/remix-revolt' is dirty
Comparing:
  - Datastar: http://127.0.0.1:3346
  - Remix 3:  http://127.0.0.1:44101
Warming up origins across 5 shared routes...

## Desktop Cold Cache (1440x900, median of 5 interleaved runs)

| Route | Datastar TTFB / LCP | Remix 3 TTFB / LCP | Datastar LCP−TTFB | Remix 3 LCP−TTFB | Datastar JS KB | Remix 3 JS KB | CLS (A/B) |
| :--- | ---: | ---: | ---: | ---: | ---: | ---: | :---: |
| Home | 0.5ms / 72ms | 3.6ms / 80ms | 71.6ms | 76.4ms | 12.2 | 52.3 | 0 / 0 |
| Collection | 0.5ms / 56ms | 1.8ms / 60ms | 55.5ms | 58ms | 12.2 | 52.3 | 0 / 0 |
| Category | 0.5ms / 68ms | 2.4ms / 72ms | 67.3ms | 69.4ms | 12.2 | 52.3 | 0 / 0 |
| Subcategory | 0.5ms / 56ms | 2.1ms / 60ms | 55.5ms | 57.7ms | 12.2 | 52.3 | 0 / 0 |
| Product | 0.5ms / 56ms | 2.3ms / 60ms | 55.5ms | 57.7ms | 12.2 | 53.7 | 0 / 0 |

## Desktop Warm Cache (repeat visit, median of 5 runs)

| Route | Datastar LCP | Remix 3 LCP | Delta |
| :--- | ---: | ---: | ---: |
| Home | 72ms | 76ms | +4ms |
| Collection | 56ms | 56ms | +0ms |
| Category | 64ms | 68ms | +4ms |
| Subcategory | 56ms | 60ms | +4ms |
| Product | 52ms | 56ms | +4ms |

## Mobile Throttled (390x844, 4x CPU, Fast 4G 10Mbps/40ms RTT, median of 5 runs)

| Route | Datastar LCP (LCP−TTFB) | Remix 3 LCP (LCP−TTFB) | TBT (A/B) | CLS (A/B) |
| :--- | ---: | ---: | :---: | :---: |
| Home | 160ms (159.5ms) | 156ms (153.2ms) | 0ms / 2ms | 0 / 0 |
| Category | 136ms (135.4ms) | 136ms (133.9ms) | 0ms / 0ms | 0 / 0 |
| Product | 164ms (163.6ms) | 140ms (138.3ms) | 0ms / 0ms | 0 / 0 |

## Interactive INP (Search + Theme Toggle + Add to Cart)

| Device | Datastar max / median | Remix 3 max / median |
| :--- | ---: | ---: |
| Desktop | 24ms / 16ms | 32ms / 16ms |
| Mobile (4x CPU) | 16ms / 16ms | 24ms / 16ms |
