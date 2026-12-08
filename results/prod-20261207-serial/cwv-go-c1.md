Comparing:
  - Datastar: https://datastar-go.open-letter-web-devs.stardustdb.com
  - Remix 3:  https://datastar-go.open-letter-web-devs.stardustdb.com
Warming up origins across 5 shared routes...

## Desktop Cold Cache (1440x900, median of 3 interleaved runs)

| Route | Datastar TTFB / LCP | Remix 3 TTFB / LCP | Datastar LCP−TTFB | Remix 3 LCP−TTFB | Datastar JS KB | Remix 3 JS KB | CLS (A/B) |
| :--- | ---: | ---: | ---: | ---: | ---: | ---: | :---: |
| Home | 196ms / 876ms | 197.9ms / 856ms | 676ms | 658.1ms | 12.6 | 12.6 | 0 / 0 |
| Collection | 191.1ms / 816ms | 195.6ms / 656ms | 625.4ms | 460.4ms | 12.6 | 12.6 | 0 / 0 |
| Category | 196.3ms / 848ms | 196.5ms / 856ms | 651.7ms | 658.7ms | 12.6 | 12.6 | 0 / 0 |
| Subcategory | 187.9ms / 812ms | 196.5ms / 836ms | 621ms | 639.5ms | 12.6 | 12.7 | 0 / 0 |
| Product | 198.5ms / 856ms | 187.6ms / 824ms | 657.5ms | 636.4ms | 12.7 | 12.7 | 0 / 0 |

## Desktop Warm Cache (repeat visit, median of 3 runs)

| Route | Datastar LCP | Remix 3 LCP | Delta |
| :--- | ---: | ---: | ---: |
| Home | 256ms | 252ms | -4ms |
| Collection | 228ms | 228ms | +0ms |
| Category | 244ms | 248ms | +4ms |
| Subcategory | 228ms | 240ms | +12ms |
| Product | 236ms | 228ms | -8ms |

## Mobile Throttled (390x844, 4x CPU, Fast 4G 10Mbps/40ms RTT, median of 3 runs)

| Route | Datastar LCP (LCP−TTFB) | Remix 3 LCP (LCP−TTFB) | TBT (A/B) | CLS (A/B) |
| :--- | ---: | ---: | :---: | :---: |
| Home | 848ms (657.5ms) | 876ms (678.5ms) | 0ms / 0ms | 0 / 0 |
| Category | 840ms (647.5ms) | 836ms (648.4ms) | 0ms / 0ms | 0 / 0 |
| Product | 852ms (661.9ms) | 848ms (657.2ms) | 0ms / 0ms | 0 / 0 |

## Interactive INP (Search + Theme Toggle + Add to Cart)

| Device | Datastar max / median | Remix 3 max / median |
| :--- | ---: | ---: |
| Desktop | 16ms / 16ms | 16ms / 16ms |
| Mobile (4x CPU) | 16ms / 16ms | 24ms / 16ms |
