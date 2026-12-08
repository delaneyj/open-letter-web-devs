Comparing:
  - Datastar: http://127.0.0.1:3395
  - Remix 3:  http://127.0.0.1:3395
Warming up origins across 5 shared routes...

## Desktop Cold Cache (1440x900, median of 5 interleaved runs)

| Route | Datastar TTFB / LCP | Remix 3 TTFB / LCP | Datastar LCP−TTFB | Remix 3 LCP−TTFB | Datastar JS KB | Remix 3 JS KB | CLS (A/B) |
| :--- | ---: | ---: | ---: | ---: | ---: | ---: | :---: |
| Home | 1ms / 60ms | 0.7ms / 56ms | 59.4ms | 55.4ms | 13.8 | 13.8 | 0 / 0 |
| Collection | 0.9ms / 40ms | 0.9ms / 40ms | 39.2ms | 39.4ms | 13.8 | 13.8 | 0 / 0 |
| Category | 0.7ms / 52ms | 1ms / 52ms | 51.4ms | 50.7ms | 13.8 | 13.8 | 0 / 0 |
| Subcategory | 0.7ms / 44ms | 0.7ms / 40ms | 42.4ms | 39.8ms | 13.8 | 13.8 | 0 / 0 |
| Product | 1.3ms / 44ms | 1.3ms / 44ms | 42.7ms | 42.4ms | 13.8 | 13.8 | 0 / 0 |

## Desktop Warm Cache (repeat visit, median of 5 runs)

| Route | Datastar LCP | Remix 3 LCP | Delta |
| :--- | ---: | ---: | ---: |
| Home | 56ms | 56ms | +0ms |
| Collection | 40ms | 40ms | +0ms |
| Category | 52ms | 52ms | +0ms |
| Subcategory | 40ms | 40ms | +0ms |
| Product | 44ms | 40ms | -4ms |

## Mobile Throttled (390x844, 4x CPU, Fast 4G 10Mbps/40ms RTT, median of 5 runs)

| Route | Datastar LCP (LCP−TTFB) | Remix 3 LCP (LCP−TTFB) | TBT (A/B) | CLS (A/B) |
| :--- | ---: | ---: | :---: | :---: |
| Home | 144ms (143.5ms) | 152ms (151.5ms) | 4ms / 3ms | 0 / 0 |
| Category | 116ms (114.9ms) | 116ms (114.9ms) | 0ms / 2ms | 0 / 0 |
| Product | 112ms (111.7ms) | 116ms (115.9ms) | 0ms / 0ms | 0 / 0 |

## Interactive INP (Search + Theme Toggle + Add to Cart)

| Device | Datastar max / median | Remix 3 max / median |
| :--- | ---: | ---: |
| Desktop | 16ms / 16ms | 16ms / 16ms |
| Mobile (4x CPU) | 24ms / 16ms | 24ms / 16ms |
