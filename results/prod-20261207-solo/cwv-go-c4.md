Comparing:
  - Datastar: https://datastar-go.open-letter-web-devs.stardustdb.com
  - Remix 3:  https://datastar-go.open-letter-web-devs.stardustdb.com
Warming up origins across 5 shared routes...

## Desktop Cold Cache (1440x900, median of 3 interleaved runs)

| Route | Datastar TTFB / LCP | Remix 3 TTFB / LCP | Datastar LCP−TTFB | Remix 3 LCP−TTFB | Datastar JS KB | Remix 3 JS KB | CLS (A/B) |
| :--- | ---: | ---: | ---: | ---: | ---: | ---: | :---: |
| Home | 192.3ms / 872ms | 188.4ms / 896ms | 679.7ms | 707.3ms | 12.6 | 12.6 | 0 / 0 |
| Collection | 196.6ms / 712ms | 198.7ms / 684ms | 515.4ms | 485.3ms | 12.6 | 12.6 | 0 / 0 |
| Category | 197.5ms / 924ms | 191.6ms / 860ms | 740ms | 671.3ms | 12.6 | 12.7 | 0 / 0 |
| Subcategory | 191.3ms / 844ms | 191.7ms / 824ms | 652.7ms | 631.2ms | 12.6 | 12.6 | 0 / 0 |
| Product | 196.4ms / 848ms | 188.7ms / 832ms | 651.6ms | 643.3ms | 12.7 | 12.7 | 0 / 0 |

## Desktop Warm Cache (repeat visit, median of 3 runs)

| Route | Datastar LCP | Remix 3 LCP | Delta |
| :--- | ---: | ---: | ---: |
| Home | 272ms | 304ms | +32ms |
| Collection | 232ms | 232ms | +0ms |
| Category | 248ms | 236ms | -12ms |
| Subcategory | 228ms | 232ms | +4ms |
| Product | 244ms | 248ms | +4ms |

## Mobile Throttled (390x844, 4x CPU, Fast 4G 10Mbps/40ms RTT, median of 3 runs)

| Route | Datastar LCP (LCP−TTFB) | Remix 3 LCP (LCP−TTFB) | TBT (A/B) | CLS (A/B) |
| :--- | ---: | ---: | :---: | :---: |
| Home | 940ms (744.3ms) | 904ms (709.1ms) | 0ms / 0ms | 0 / 0 |
| Category | 928ms (719.2ms) | 920ms (718.6ms) | 0ms / 0ms | 0 / 0 |
| Product | 896ms (700.6ms) | 892ms (705.1ms) | 0ms / 0ms | 0 / 0 |

## Interactive INP (Search + Theme Toggle + Add to Cart)

| Device | Datastar max / median | Remix 3 max / median |
| :--- | ---: | ---: |
| Desktop | 24ms / 16ms | 24ms / 16ms |
| Mobile (4x CPU) | 40ms / 16ms | 32ms / 16ms |
