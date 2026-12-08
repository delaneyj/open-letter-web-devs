Comparing:
  - Datastar: http://127.0.0.1:44101
  - Remix 3:  http://127.0.0.1:44101
Warming up origins across 5 shared routes...

## Desktop Cold Cache (1440x900, median of 5 interleaved runs)

| Route | Datastar TTFB / LCP | Remix 3 TTFB / LCP | Datastar LCP−TTFB | Remix 3 LCP−TTFB | Datastar JS KB | Remix 3 JS KB | CLS (A/B) |
| :--- | ---: | ---: | ---: | ---: | ---: | ---: | :---: |
| Home | 531.5ms / 608ms | 501.3ms / 568ms | 60.8ms | 60.2ms | 52.3 | 52.3 | 0 / 0 |
| Collection | 341.7ms / 392ms | 283.7ms / 332ms | 49.8ms | 48.3ms | 52.3 | 52.3 | 0 / 0 |
| Category | 379.8ms / 436ms | 402.3ms / 460ms | 57.5ms | 59.3ms | 52.3 | 52.3 | 0 / 0 |
| Subcategory | 309.7ms / 360ms | 381ms / 428ms | 50.3ms | 48.1ms | 52.3 | 52.3 | 0 / 0 |
| Product | 350.9ms / 640ms | 327.4ms / 732ms | 329.4ms | 400.6ms | 53.7 | 53.7 | 0 / 0 |

## Desktop Warm Cache (repeat visit, median of 5 runs)

| Route | Datastar LCP | Remix 3 LCP | Delta |
| :--- | ---: | ---: | ---: |
| Home | 540ms | 488ms | -52ms |
| Collection | 320ms | 284ms | -36ms |
| Category | 416ms | 436ms | +20ms |
| Subcategory | 332ms | 376ms | +44ms |
| Product | 276ms | 360ms | +84ms |

## Mobile Throttled (390x844, 4x CPU, Fast 4G 10Mbps/40ms RTT, median of 5 runs)

| Route | Datastar LCP (LCP−TTFB) | Remix 3 LCP (LCP−TTFB) | TBT (A/B) | CLS (A/B) |
| :--- | ---: | ---: | :---: | :---: |
| Home | 732ms (113.3ms) | 636ms (119.1ms) | 0ms / 0ms | 0 / 0 |
| Category | 508ms (102.6ms) | 460ms (105ms) | 0ms / 1ms | 0 / 0 |
| Product | 768ms (427.1ms) | 728ms (412.7ms) | 0ms / 0ms | 0 / 0 |

## Interactive INP (Search + Theme Toggle + Add to Cart)

| Device | Datastar max / median | Remix 3 max / median |
| :--- | ---: | ---: |
| Desktop | 24ms / 16ms | 24ms / 16ms |
| Mobile (4x CPU) | 24ms / 16ms | 24ms / 16ms |
