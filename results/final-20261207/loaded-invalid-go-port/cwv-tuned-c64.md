Comparing:
  - Datastar: http://127.0.0.1:3346
  - Remix 3:  http://127.0.0.1:44101
Warming up origins across 5 shared routes...

## Desktop Cold Cache (1440x900, median of 5 interleaved runs)

| Route | Datastar TTFB / LCP | Remix 3 TTFB / LCP | Datastar LCP−TTFB | Remix 3 LCP−TTFB | Datastar JS KB | Remix 3 JS KB | CLS (A/B) |
| :--- | ---: | ---: | ---: | ---: | ---: | ---: | :---: |
| Home | 6.9ms / 116ms | 435.1ms / 544ms | 109.1ms | 108.5ms | 12.2 | 52.3 | 0 / 0 |
| Collection | 5.6ms / 88ms | 252.7ms / 336ms | 80ms | 76.7ms | 12.2 | 52.3 | 0 / 0 |
| Category | 8.5ms / 104ms | 291.4ms / 396ms | 95.5ms | 107.4ms | 12.2 | 52.3 | 0 / 0 |
| Subcategory | 7.2ms / 100ms | 309.8ms / 396ms | 94.2ms | 86ms | 12.2 | 52.3 | 0 / 0 |
| Product | 8.8ms / 100ms | 339.6ms / 580ms | 91.2ms | 282.2ms | 12.2 | 53.7 | 0 / 0 |

## Desktop Warm Cache (repeat visit, median of 5 runs)

| Route | Datastar LCP | Remix 3 LCP | Delta |
| :--- | ---: | ---: | ---: |
| Home | 124ms | 620ms | +496ms |
| Collection | 92ms | 292ms | +200ms |
| Category | 124ms | 368ms | +244ms |
| Subcategory | 92ms | 372ms | +280ms |
| Product | 96ms | 292ms | +196ms |

## Mobile Throttled (390x844, 4x CPU, Fast 4G 10Mbps/40ms RTT, median of 5 runs)

| Route | Datastar LCP (LCP−TTFB) | Remix 3 LCP (LCP−TTFB) | TBT (A/B) | CLS (A/B) |
| :--- | ---: | ---: | :---: | :---: |
| Home | 236ms (227.6ms) | 636ms (185.8ms) | 49ms / 40ms | 0 / 0 |
| Category | 216ms (196.3ms) | 476ms (185.6ms) | 41ms / 56ms | 0 / 0 |
| Product | 204ms (196.5ms) | 620ms (310.7ms) | 28ms / 32ms | 0 / 0 |

## Interactive INP (Search + Theme Toggle + Add to Cart)

| Device | Datastar max / median | Remix 3 max / median |
| :--- | ---: | ---: |
| Desktop | 24ms / 16ms | 40ms / 16ms |
| Mobile (4x CPU) | 24ms / 16ms | 40ms / 16ms |
