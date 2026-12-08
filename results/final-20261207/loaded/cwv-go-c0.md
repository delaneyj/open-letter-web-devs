Comparing:
  - Datastar: http://127.0.0.1:3395
  - Remix 3:  http://127.0.0.1:44101
Warming up origins across 5 shared routes...

## Desktop Cold Cache (1440x900, median of 5 interleaved runs)

| Route | Datastar TTFB / LCP | Remix 3 TTFB / LCP | Datastar LCP−TTFB | Remix 3 LCP−TTFB | Datastar JS KB | Remix 3 JS KB | CLS (A/B) |
| :--- | ---: | ---: | ---: | ---: | ---: | ---: | :---: |
| Home | 0.3ms / 64ms | 3.7ms / 80ms | 63.8ms | 76.3ms | 13.8 | 52.3 | 0 / 0 |
| Collection | 0.2ms / 44ms | 2.4ms / 60ms | 43.8ms | 57.6ms | 13.8 | 52.3 | 0 / 0 |
| Category | 0.3ms / 56ms | 2.8ms / 72ms | 55.7ms | 69ms | 13.8 | 52.3 | 0 / 0 |
| Subcategory | 0.2ms / 44ms | 2.7ms / 60ms | 43.8ms | 57.4ms | 13.8 | 52.3 | 0 / 0 |
| Product | 0.3ms / 44ms | 2.7ms / 60ms | 43.8ms | 57ms | 13.8 | 53.7 | 0 / 0 |

## Desktop Warm Cache (repeat visit, median of 5 runs)

| Route | Datastar LCP | Remix 3 LCP | Delta |
| :--- | ---: | ---: | ---: |
| Home | 60ms | 76ms | +16ms |
| Collection | 44ms | 56ms | +12ms |
| Category | 56ms | 68ms | +12ms |
| Subcategory | 44ms | 56ms | +12ms |
| Product | 44ms | 56ms | +12ms |

## Mobile Throttled (390x844, 4x CPU, Fast 4G 10Mbps/40ms RTT, median of 5 runs)

| Route | Datastar LCP (LCP−TTFB) | Remix 3 LCP (LCP−TTFB) | TBT (A/B) | CLS (A/B) |
| :--- | ---: | ---: | :---: | :---: |
| Home | 144ms (143.7ms) | 160ms (154.9ms) | 0ms / 3ms | 0 / 0 |
| Category | 112ms (111.9ms) | 132ms (129.3ms) | 0ms / 0ms | 0 / 0 |
| Product | 112ms (111.9ms) | 140ms (137.8ms) | 0ms / 0ms | 0 / 0 |

## Interactive INP (Search + Theme Toggle + Add to Cart)

| Device | Datastar max / median | Remix 3 max / median |
| :--- | ---: | ---: |
| Desktop | 16ms / 16ms | 24ms / 16ms |
| Mobile (4x CPU) | 16ms / 16ms | 16ms / 16ms |
