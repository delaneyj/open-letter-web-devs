Comparing:
  - Datastar: https://datastar-go.open-letter-web-devs.stardustdb.com
  - Remix 3:  https://datastar-go.open-letter-web-devs.stardustdb.com
Warming up origins across 5 shared routes...

## Desktop Cold Cache (1440x900, median of 3 interleaved runs)

| Route | Datastar TTFB / LCP | Remix 3 TTFB / LCP | Datastar LCP−TTFB | Remix 3 LCP−TTFB | Datastar JS KB | Remix 3 JS KB | CLS (A/B) |
| :--- | ---: | ---: | ---: | ---: | ---: | ---: | :---: |
| Home | 198.7ms / 856ms | 193.7ms / 836ms | 650.3ms | 646.4ms | 12.7 | 12.7 | 0 / 0 |
| Collection | 205.4ms / 860ms | 210.4ms / 676ms | 658.3ms | 465.6ms | 12.6 | 12.7 | 0 / 0 |
| Category | 228.7ms / 1076ms | 235.2ms / 1108ms | 853.6ms | 872.8ms | 12.6 | 12.6 | 0 / 0 |
| Subcategory | 229.4ms / 1060ms | 227.3ms / 1100ms | 830.6ms | 865.5ms | 12.6 | 12.6 | 0 / 0 |
| Product | 227.5ms / 1072ms | 236.3ms / 1076ms | 844.5ms | 839.7ms | 12.7 | 12.7 | 0 / 0 |

## Desktop Warm Cache (repeat visit, median of 3 runs)

| Route | Datastar LCP | Remix 3 LCP | Delta |
| :--- | ---: | ---: | ---: |
| Home | 248ms | 256ms | +8ms |
| Collection | 248ms | 232ms | -16ms |
| Category | 276ms | 284ms | +8ms |
| Subcategory | 268ms | 276ms | +8ms |
| Product | 268ms | 268ms | +0ms |

## Mobile Throttled (390x844, 4x CPU, Fast 4G 10Mbps/40ms RTT, median of 3 runs)

| Route | Datastar LCP (LCP−TTFB) | Remix 3 LCP (LCP−TTFB) | TBT (A/B) | CLS (A/B) |
| :--- | ---: | ---: | :---: | :---: |
| Home | 892ms (686.7ms) | 840ms (648ms) | 0ms / 0ms | 0 / 0 |
| Category | 876ms (676.9ms) | 868ms (663.2ms) | 0ms / 0ms | 0 / 0 |
| Product | 852ms (659.9ms) | 868ms (668.7ms) | 0ms / 0ms | 0 / 0 |

## Interactive INP (Search + Theme Toggle + Add to Cart)

| Device | Datastar max / median | Remix 3 max / median |
| :--- | ---: | ---: |
| Desktop | 16ms / 16ms | 16ms / 16ms |
| Mobile (4x CPU) | 16ms / 16ms | 24ms / 16ms |
