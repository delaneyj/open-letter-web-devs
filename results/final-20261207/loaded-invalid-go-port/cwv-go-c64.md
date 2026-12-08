Comparing:
  - Datastar: http://127.0.0.1:3348
  - Remix 3:  http://127.0.0.1:44101
Warming up origins across 5 shared routes...

## Desktop Cold Cache (1440x900, median of 5 interleaved runs)

| Route | Datastar TTFB / LCP | Remix 3 TTFB / LCP | Datastar LCP−TTFB | Remix 3 LCP−TTFB | Datastar JS KB | Remix 3 JS KB | CLS (A/B) |
| :--- | ---: | ---: | ---: | ---: | ---: | ---: | :---: |
| Home | 0.1ms / 108ms | 388.8ms / 512ms | 107.2ms | 123.2ms | 13.8 | 52.3 | 0 / 0 |
| Collection | 0.2ms / 72ms | 200ms / 292ms | 71.8ms | 84.1ms | 13.8 | 52.3 | 0 / 0 |
| Category | 0.2ms / 92ms | 291.8ms / 408ms | 91.9ms | 116.4ms | 13.8 | 52.3 | 0 / 0 |
| Subcategory | 0.1ms / 72ms | 380.7ms / 476ms | 71.9ms | 86.9ms | 13.8 | 52.3 | 0 / 0 |
| Product | 0.2ms / 76ms | 304.1ms / 644ms | 75.8ms | 332.2ms | 13.8 | 53.7 | 0 / 0 |

## Desktop Warm Cache (repeat visit, median of 5 runs)

| Route | Datastar LCP | Remix 3 LCP | Delta |
| :--- | ---: | ---: | ---: |
| Home | 104ms | 612ms | +508ms |
| Collection | 76ms | 300ms | +224ms |
| Category | 100ms | 432ms | +332ms |
| Subcategory | 76ms | 392ms | +316ms |
| Product | 76ms | 288ms | +212ms |

## Mobile Throttled (390x844, 4x CPU, Fast 4G 10Mbps/40ms RTT, median of 5 runs)

| Route | Datastar LCP (LCP−TTFB) | Remix 3 LCP (LCP−TTFB) | TBT (A/B) | CLS (A/B) |
| :--- | ---: | ---: | :---: | :---: |
| Home | 244ms (243.9ms) | 644ms (182.9ms) | 58ms / 43ms | 0 / 0 |
| Category | 224ms (223.7ms) | 428ms (181ms) | 45ms / 49ms | 0 / 0 |
| Product | 228ms (227.8ms) | 584ms (285.8ms) | 37ms / 39ms | 0 / 0 |

## Interactive INP (Search + Theme Toggle + Add to Cart)

| Device | Datastar max / median | Remix 3 max / median |
| :--- | ---: | ---: |
| Desktop | 24ms / 16ms | 40ms / 16ms |
| Mobile (4x CPU) | 24ms / 16ms | 40ms / 16ms |
