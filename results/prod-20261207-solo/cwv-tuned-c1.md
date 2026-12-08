Comparing:
  - Datastar: https://datastar-js.open-letter-web-devs.stardustdb.com
  - Remix 3:  https://datastar-js.open-letter-web-devs.stardustdb.com
Warming up origins across 5 shared routes...

## Desktop Cold Cache (1440x900, median of 3 interleaved runs)

| Route | Datastar TTFB / LCP | Remix 3 TTFB / LCP | Datastar LCP−TTFB | Remix 3 LCP−TTFB | Datastar JS KB | Remix 3 JS KB | CLS (A/B) |
| :--- | ---: | ---: | ---: | ---: | ---: | ---: | :---: |
| Home | 189.5ms / 840ms | 191.4ms / 844ms | 650.5ms | 652.6ms | 12.6 | 12.6 | 0 / 0 |
| Collection | 196.6ms / 676ms | 190.9ms / 652ms | 472.5ms | 461.1ms | 12.6 | 12.6 | 0 / 0 |
| Category | 202ms / 860ms | 200.3ms / 864ms | 657.6ms | 663.4ms | 12.6 | 12.6 | 0 / 0 |
| Subcategory | 193.3ms / 816ms | 198.9ms / 852ms | 622.7ms | 652.4ms | 12.6 | 12.6 | 0 / 0 |
| Product | 189.6ms / 1168ms | 189.8ms / 1152ms | 977.2ms | 957.4ms | 12.6 | 12.6 | 0 / 0 |

## Desktop Warm Cache (repeat visit, median of 3 runs)

| Route | Datastar LCP | Remix 3 LCP | Delta |
| :--- | ---: | ---: | ---: |
| Home | 260ms | 260ms | +0ms |
| Collection | 248ms | 244ms | -4ms |
| Category | 260ms | 260ms | +0ms |
| Subcategory | 240ms | 244ms | +4ms |
| Product | 244ms | 240ms | -4ms |

## Mobile Throttled (390x844, 4x CPU, Fast 4G 10Mbps/40ms RTT, median of 3 runs)

| Route | Datastar LCP (LCP−TTFB) | Remix 3 LCP (LCP−TTFB) | TBT (A/B) | CLS (A/B) |
| :--- | ---: | ---: | :---: | :---: |
| Home | 872ms (674ms) | 840ms (649.6ms) | 0ms / 0ms | 0 / 0 |
| Category | 848ms (655.2ms) | 832ms (641.9ms) | 0ms / 0ms | 0 / 0 |
| Product | 1164ms (969.1ms) | 1024ms (826ms) | 0ms / 0ms | 0 / 0 |

## Interactive INP (Search + Theme Toggle + Add to Cart)

| Device | Datastar max / median | Remix 3 max / median |
| :--- | ---: | ---: |
| Desktop | 24ms / 16ms | 24ms / 16ms |
| Mobile (4x CPU) | 16ms / 16ms | 16ms / 16ms |
