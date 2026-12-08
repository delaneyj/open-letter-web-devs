warning: Git tree '/home/delaney/repos/remix-revolt' is dirty
Comparing:
  - Datastar: http://127.0.0.1:3347
  - Remix 3:  http://127.0.0.1:44101
Warming up origins across 5 shared routes...

## Desktop Cold Cache (1440x900, median of 5 interleaved runs)

| Route | Datastar TTFB / LCP | Remix 3 TTFB / LCP | Datastar LCP−TTFB | Remix 3 LCP−TTFB | Datastar JS KB | Remix 3 JS KB | CLS (A/B) |
| :--- | ---: | ---: | ---: | ---: | ---: | ---: | :---: |
| Home | 0.2ms / 64ms | 3.4ms / 80ms | 63.8ms | 76.5ms | 12.9 | 52.3 | 0 / 0 |
| Collection | 0.2ms / 44ms | 1.7ms / 60ms | 43.8ms | 58.3ms | 12.9 | 52.3 | 0 / 0 |
| Category | 0.2ms / 52ms | 2.3ms / 68ms | 51.9ms | 65.7ms | 12.9 | 52.3 | 0 / 0 |
| Subcategory | 0.1ms / 44ms | 2.1ms / 60ms | 43.9ms | 58ms | 12.9 | 52.3 | 0 / 0 |
| Product | 0.2ms / 44ms | 2.3ms / 60ms | 43.9ms | 57.7ms | 12.9 | 53.7 | 0 / 0 |

## Desktop Warm Cache (repeat visit, median of 5 runs)

| Route | Datastar LCP | Remix 3 LCP | Delta |
| :--- | ---: | ---: | ---: |
| Home | 60ms | 80ms | +20ms |
| Collection | 44ms | 56ms | +12ms |
| Category | 56ms | 68ms | +12ms |
| Subcategory | 44ms | 60ms | +16ms |
| Product | 44ms | 60ms | +16ms |

## Mobile Throttled (390x844, 4x CPU, Fast 4G 10Mbps/40ms RTT, median of 5 runs)

| Route | Datastar LCP (LCP−TTFB) | Remix 3 LCP (LCP−TTFB) | TBT (A/B) | CLS (A/B) |
| :--- | ---: | ---: | :---: | :---: |
| Home | 144ms (143.9ms) | 164ms (160.8ms) | 3ms / 4ms | 0 / 0 |
| Category | 120ms (119.9ms) | 148ms (146.3ms) | 1ms / 0ms | 0 / 0 |
| Product | 116ms (115.9ms) | 144ms (141.9ms) | 0ms / 0ms | 0 / 0 |

## Interactive INP (Search + Theme Toggle + Add to Cart)

| Device | Datastar max / median | Remix 3 max / median |
| :--- | ---: | ---: |
| Desktop | 16ms / 16ms | 32ms / 16ms |
| Mobile (4x CPU) | 24ms / 16ms | 24ms / 16ms |
