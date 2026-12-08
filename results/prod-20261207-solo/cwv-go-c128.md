Comparing:
  - Datastar: https://datastar-go.open-letter-web-devs.stardustdb.com
  - Remix 3:  https://datastar-go.open-letter-web-devs.stardustdb.com
Warming up origins across 5 shared routes...

## Desktop Cold Cache (1440x900, median of 3 interleaved runs)

| Route | Datastar TTFB / LCP | Remix 3 TTFB / LCP | Datastar LCP−TTFB | Remix 3 LCP−TTFB | Datastar JS KB | Remix 3 JS KB | CLS (A/B) |
| :--- | ---: | ---: | ---: | ---: | ---: | ---: | :---: |
| Home | 196.3ms / 848ms | 197.3ms / 824ms | 651.7ms | 628.6ms | 12.6 | 12.6 | 0 / 0 |
| Collection | 190.9ms / 640ms | 190.4ms / 628ms | 448.2ms | 437.6ms | 12.7 | 12.7 | 0 / 0 |
| Category | 195.8ms / 832ms | 193.2ms / 832ms | 636.2ms | 637ms | 12.7 | 12.6 | 0 / 0 |
| Subcategory | 194.3ms / 832ms | 193.2ms / 836ms | 636ms | 645.3ms | 12.7 | 12.6 | 0 / 0 |
| Product | 192.9ms / 820ms | 196.7ms / 864ms | 627.6ms | 667.3ms | 12.7 | 12.7 | 0 / 0 |

## Desktop Warm Cache (repeat visit, median of 3 runs)

| Route | Datastar LCP | Remix 3 LCP | Delta |
| :--- | ---: | ---: | ---: |
| Home | 260ms | 256ms | -4ms |
| Collection | 228ms | 236ms | +8ms |
| Category | 244ms | 248ms | +4ms |
| Subcategory | 232ms | 240ms | +8ms |
| Product | 232ms | 236ms | +4ms |

## Mobile Throttled (390x844, 4x CPU, Fast 4G 10Mbps/40ms RTT, median of 3 runs)

| Route | Datastar LCP (LCP−TTFB) | Remix 3 LCP (LCP−TTFB) | TBT (A/B) | CLS (A/B) |
| :--- | ---: | ---: | :---: | :---: |
| Home | 856ms (665ms) | 872ms (680.3ms) | 0ms / 0ms | 0 / 0 |
| Category | 924ms (724.9ms) | 960ms (764ms) | 0ms / 0ms | 0 / 0 |
| Product | 940ms (746.7ms) | 900ms (708.4ms) | 0ms / 0ms | 0 / 0 |

## Interactive INP (Search + Theme Toggle + Add to Cart)

| Device | Datastar max / median | Remix 3 max / median |
| :--- | ---: | ---: |
| Desktop | 24ms / 16ms | 24ms / 16ms |
| Mobile (4x CPU) | 24ms / 16ms | 32ms / 16ms |
