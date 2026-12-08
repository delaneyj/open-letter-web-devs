Comparing:
  - Datastar: http://127.0.0.1:3395
  - Remix 3:  http://127.0.0.1:3395
Warming up origins across 5 shared routes...

## Desktop Cold Cache (1440x900, median of 5 interleaved runs)

| Route | Datastar TTFB / LCP | Remix 3 TTFB / LCP | Datastar LCP−TTFB | Remix 3 LCP−TTFB | Datastar JS KB | Remix 3 JS KB | CLS (A/B) |
| :--- | ---: | ---: | ---: | ---: | ---: | ---: | :---: |
| Home | 2.7ms / 60ms | 3.3ms / 60ms | 58.6ms | 56.7ms | 13.8 | 13.8 | 0 / 0 |
| Collection | 2.8ms / 40ms | 1.4ms / 40ms | 37.2ms | 39.6ms | 13.8 | 13.8 | 0 / 0 |
| Category | 2ms / 52ms | 2.6ms / 52ms | 50ms | 49.4ms | 13.8 | 13.8 | 0 / 0 |
| Subcategory | 1.7ms / 40ms | 4.1ms / 44ms | 39ms | 39ms | 13.8 | 13.8 | 0 / 0 |
| Product | 3ms / 44ms | 2.6ms / 44ms | 40.8ms | 40.7ms | 13.8 | 13.8 | 0 / 0 |

## Desktop Warm Cache (repeat visit, median of 5 runs)

| Route | Datastar LCP | Remix 3 LCP | Delta |
| :--- | ---: | ---: | ---: |
| Home | 60ms | 56ms | -4ms |
| Collection | 40ms | 40ms | +0ms |
| Category | 52ms | 56ms | +4ms |
| Subcategory | 40ms | 44ms | +4ms |
| Product | 44ms | 44ms | +0ms |

## Mobile Throttled (390x844, 4x CPU, Fast 4G 10Mbps/40ms RTT, median of 5 runs)

| Route | Datastar LCP (LCP−TTFB) | Remix 3 LCP (LCP−TTFB) | TBT (A/B) | CLS (A/B) |
| :--- | ---: | ---: | :---: | :---: |
| Home | 136ms (134ms) | 144ms (139.9ms) | 0ms / 3ms | 0 / 0 |
| Category | 116ms (113.5ms) | 120ms (116.2ms) | 0ms / 0ms | 0 / 0 |
| Product | 116ms (112.4ms) | 120ms (118.2ms) | 0ms / 0ms | 0 / 0 |

## Interactive INP (Search + Theme Toggle + Add to Cart)

| Device | Datastar max / median | Remix 3 max / median |
| :--- | ---: | ---: |
| Desktop | 16ms / 16ms | 16ms / 16ms |
| Mobile (4x CPU) | 24ms / 16ms | 24ms / 16ms |
