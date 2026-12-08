Comparing:
  - Datastar: http://127.0.0.1:3395
  - Remix 3:  http://127.0.0.1:44101
Warming up origins across 5 shared routes...

## Desktop Cold Cache (1440x900, median of 5 interleaved runs)

| Route | Datastar TTFB / LCP | Remix 3 TTFB / LCP | Datastar LCP−TTFB | Remix 3 LCP−TTFB | Datastar JS KB | Remix 3 JS KB | CLS (A/B) |
| :--- | ---: | ---: | ---: | ---: | ---: | ---: | :---: |
| Home | 3.1ms / 68ms | 991.5ms / 1060ms | 64.9ms | 68.4ms | 13.8 | 52.3 | 0 / 0 |
| Collection | 3.6ms / 52ms | 702.7ms / 760ms | 46.6ms | 57.2ms | 13.8 | 52.3 | 0 / 0 |
| Category | 3.9ms / 56ms | 630.2ms / 696ms | 54.7ms | 65.8ms | 13.8 | 52.3 | 0 / 0 |
| Subcategory | 3.2ms / 48ms | 738ms / 796ms | 45.9ms | 56.5ms | 13.8 | 52.3 | 0 / 0 |
| Product | 2.7ms / 48ms | 646.1ms / 1392ms | 45.3ms | 820.6ms | 13.8 | 53.7 | 0 / 0 |

## Desktop Warm Cache (repeat visit, median of 5 runs)

| Route | Datastar LCP | Remix 3 LCP | Delta |
| :--- | ---: | ---: | ---: |
| Home | 64ms | 1148ms | +1084ms |
| Collection | 48ms | 632ms | +584ms |
| Category | 60ms | 748ms | +688ms |
| Subcategory | 48ms | 684ms | +636ms |
| Product | 48ms | 620ms | +572ms |

## Mobile Throttled (390x844, 4x CPU, Fast 4G 10Mbps/40ms RTT, median of 5 runs)

| Route | Datastar LCP (LCP−TTFB) | Remix 3 LCP (LCP−TTFB) | TBT (A/B) | CLS (A/B) |
| :--- | ---: | ---: | :---: | :---: |
| Home | 172ms (168ms) | 1224ms (125.5ms) | 14ms / 7ms | 0 / 0 |
| Category | 148ms (142.2ms) | 796ms (116.8ms) | 10ms / 11ms | 0 / 0 |
| Product | 132ms (130ms) | 1520ms (776.9ms) | 0ms / 1ms | 0 / 0 |

## Interactive INP (Search + Theme Toggle + Add to Cart)

| Device | Datastar max / median | Remix 3 max / median |
| :--- | ---: | ---: |
| Desktop | 24ms / 16ms | 24ms / 16ms |
| Mobile (4x CPU) | 16ms / 16ms | 24ms / 16ms |
