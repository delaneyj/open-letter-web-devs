Comparing:
  - Datastar: http://127.0.0.1:3395
  - Remix 3:  http://127.0.0.1:3395
Warming up origins across 5 shared routes...

## Desktop Cold Cache (1440x900, median of 5 interleaved runs)

| Route | Datastar TTFB / LCP | Remix 3 TTFB / LCP | Datastar LCP−TTFB | Remix 3 LCP−TTFB | Datastar JS KB | Remix 3 JS KB | CLS (A/B) |
| :--- | ---: | ---: | ---: | ---: | ---: | ---: | :---: |
| Home | 0.3ms / 56ms | 0.2ms / 60ms | 55.7ms | 59.8ms | 13.8 | 13.8 | 0 / 0 |
| Collection | 0.2ms / 40ms | 0.2ms / 40ms | 39.8ms | 39.9ms | 13.8 | 13.8 | 0 / 0 |
| Category | 0.2ms / 52ms | 0.3ms / 52ms | 51.8ms | 51.7ms | 13.8 | 13.8 | 0 / 0 |
| Subcategory | 0.2ms / 44ms | 0.1ms / 40ms | 43.7ms | 39.9ms | 13.8 | 13.8 | 0 / 0 |
| Product | 0.1ms / 40ms | 0.3ms / 40ms | 39.9ms | 39.7ms | 13.8 | 13.8 | 0 / 0 |

## Desktop Warm Cache (repeat visit, median of 5 runs)

| Route | Datastar LCP | Remix 3 LCP | Delta |
| :--- | ---: | ---: | ---: |
| Home | 56ms | 56ms | +0ms |
| Collection | 40ms | 40ms | +0ms |
| Category | 52ms | 48ms | -4ms |
| Subcategory | 40ms | 40ms | +0ms |
| Product | 40ms | 40ms | +0ms |

## Mobile Throttled (390x844, 4x CPU, Fast 4G 10Mbps/40ms RTT, median of 5 runs)

| Route | Datastar LCP (LCP−TTFB) | Remix 3 LCP (LCP−TTFB) | TBT (A/B) | CLS (A/B) |
| :--- | ---: | ---: | :---: | :---: |
| Home | 144ms (143.7ms) | 136ms (135.8ms) | 0ms / 1ms | 0 / 0 |
| Category | 116ms (115.9ms) | 116ms (115.5ms) | 0ms / 0ms | 0 / 0 |
| Product | 112ms (111.9ms) | 116ms (115.7ms) | 0ms / 0ms | 0 / 0 |

## Interactive INP (Search + Theme Toggle + Add to Cart)

| Device | Datastar max / median | Remix 3 max / median |
| :--- | ---: | ---: |
| Desktop | 16ms / 16ms | 16ms / 16ms |
| Mobile (4x CPU) | 24ms / 16ms | 16ms / 16ms |
