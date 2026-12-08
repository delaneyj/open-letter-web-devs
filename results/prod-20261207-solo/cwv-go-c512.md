Comparing:
  - Datastar: https://datastar-go.open-letter-web-devs.stardustdb.com
  - Remix 3:  https://datastar-go.open-letter-web-devs.stardustdb.com
Warming up origins across 5 shared routes...

## Desktop Cold Cache (1440x900, median of 3 interleaved runs)

| Route | Datastar TTFB / LCP | Remix 3 TTFB / LCP | Datastar LCP−TTFB | Remix 3 LCP−TTFB | Datastar JS KB | Remix 3 JS KB | CLS (A/B) |
| :--- | ---: | ---: | ---: | ---: | ---: | ---: | :---: |
| Home | 314.4ms / 916ms | 332.9ms / 948ms | 622ms | 631.9ms | 12.6 | 12.7 | 0 / 0 |
| Collection | 322ms / 940ms | 323.7ms / 860ms | 562ms | 542.5ms | 12.6 | 12.7 | 0 / 0 |
| Category | 297ms / 944ms | 326.7ms / 928ms | 647ms | 581.3ms | 12.6 | 12.6 | 0 / 0 |
| Subcategory | 287ms / 944ms | 293.8ms / 904ms | 689ms | 610.2ms | 12.6 | 12.6 | 0 / 0 |
| Product | 272.9ms / 996ms | 281.1ms / 952ms | 707.1ms | 708.3ms | 12.7 | 12.7 | 0 / 0 |

## Desktop Warm Cache (repeat visit, median of 3 runs)

| Route | Datastar LCP | Remix 3 LCP | Delta |
| :--- | ---: | ---: | ---: |
| Home | 488ms | 496ms | +8ms |
| Collection | 356ms | 464ms | +108ms |
| Category | 428ms | 468ms | +40ms |
| Subcategory | 404ms | 440ms | +36ms |
| Product | 488ms | 504ms | +16ms |

## Mobile Throttled (390x844, 4x CPU, Fast 4G 10Mbps/40ms RTT, median of 3 runs)

| Route | Datastar LCP (LCP−TTFB) | Remix 3 LCP (LCP−TTFB) | TBT (A/B) | CLS (A/B) |
| :--- | ---: | ---: | :---: | :---: |
| Home | 1088ms (773.6ms) | 1088ms (790.4ms) | 123ms / 0ms | 0 / 0 |
| Category | 1040ms (754.3ms) | 1052ms (754.8ms) | 0ms / 0ms | 0 / 0 |
| Product | 1032ms (761.2ms) | 1036ms (736.6ms) | 0ms / 0ms | 0 / 0 |

## Interactive INP (Search + Theme Toggle + Add to Cart)

| Device | Datastar max / median | Remix 3 max / median |
| :--- | ---: | ---: |
| Desktop | 24ms / 16ms | 24ms / 16ms |
| Mobile (4x CPU) | 32ms / 16ms | 24ms / 16ms |
