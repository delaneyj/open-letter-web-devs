Comparing:
  - Datastar: https://datastar-go.open-letter-web-devs.stardustdb.com
  - Remix 3:  https://datastar-go.open-letter-web-devs.stardustdb.com
Warming up origins across 5 shared routes...

## Desktop Cold Cache (1440x900, median of 3 interleaved runs)

| Route | Datastar TTFB / LCP | Remix 3 TTFB / LCP | Datastar LCP−TTFB | Remix 3 LCP−TTFB | Datastar JS KB | Remix 3 JS KB | CLS (A/B) |
| :--- | ---: | ---: | ---: | ---: | ---: | ---: | :---: |
| Home | 187.3ms / 824ms | 191.8ms / 832ms | 637.7ms | 640.2ms | 12.6 | 12.7 | 0 / 0 |
| Collection | 190.2ms / 816ms | 189.3ms / 632ms | 625.8ms | 441ms | 12.7 | 12.7 | 0 / 0 |
| Category | 197.4ms / 876ms | 198.1ms / 852ms | 681.1ms | 653.9ms | 12.6 | 12.6 | 0 / 0 |
| Subcategory | 190.3ms / 816ms | 191ms / 820ms | 625.7ms | 630.6ms | 12.7 | 12.7 | 0 / 0 |
| Product | 192.4ms / 844ms | 195.4ms / 848ms | 658.9ms | 652.6ms | 12.7 | 12.7 | 0 / 0 |

## Desktop Warm Cache (repeat visit, median of 3 runs)

| Route | Datastar LCP | Remix 3 LCP | Delta |
| :--- | ---: | ---: | ---: |
| Home | 244ms | 244ms | +0ms |
| Collection | 232ms | 228ms | -4ms |
| Category | 304ms | 288ms | -16ms |
| Subcategory | 224ms | 228ms | +4ms |
| Product | 256ms | 244ms | -12ms |

## Mobile Throttled (390x844, 4x CPU, Fast 4G 10Mbps/40ms RTT, median of 3 runs)

| Route | Datastar LCP (LCP−TTFB) | Remix 3 LCP (LCP−TTFB) | TBT (A/B) | CLS (A/B) |
| :--- | ---: | ---: | :---: | :---: |
| Home | 932ms (740.6ms) | 928ms (737.5ms) | 0ms / 0ms | 0 / 0 |
| Category | 868ms (670.1ms) | 860ms (668.5ms) | 0ms / 0ms | 0 / 0 |
| Product | 852ms (660.2ms) | 876ms (671.3ms) | 0ms / 0ms | 0 / 0 |

## Interactive INP (Search + Theme Toggle + Add to Cart)

| Device | Datastar max / median | Remix 3 max / median |
| :--- | ---: | ---: |
| Desktop | 16ms / 16ms | 16ms / 16ms |
| Mobile (4x CPU) | 24ms / 16ms | 24ms / 16ms |
