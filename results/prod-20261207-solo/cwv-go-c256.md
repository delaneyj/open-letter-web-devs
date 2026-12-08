Comparing:
  - Datastar: https://datastar-go.open-letter-web-devs.stardustdb.com
  - Remix 3:  https://datastar-go.open-letter-web-devs.stardustdb.com
Warming up origins across 5 shared routes...

## Desktop Cold Cache (1440x900, median of 3 interleaved runs)

| Route | Datastar TTFB / LCP | Remix 3 TTFB / LCP | Datastar LCP−TTFB | Remix 3 LCP−TTFB | Datastar JS KB | Remix 3 JS KB | CLS (A/B) |
| :--- | ---: | ---: | ---: | ---: | ---: | ---: | :---: |
| Home | 194ms / 952ms | 206ms / 904ms | 746ms | 694ms | 12.6 | 12.7 | 0 / 0 |
| Collection | 198.5ms / 752ms | 210.4ms / 740ms | 544.4ms | 522.2ms | 12.6 | 12.7 | 0 / 0 |
| Category | 200.6ms / 872ms | 200.4ms / 852ms | 671.4ms | 653.7ms | 12.7 | 12.6 | 0 / 0 |
| Subcategory | 225.7ms / 840ms | 194.1ms / 840ms | 648.8ms | 645.9ms | 12.6 | 12.6 | 0 / 0 |
| Product | 200.9ms / 900ms | 225.8ms / 896ms | 689.8ms | 669ms | 12.7 | 12.7 | 0 / 0 |

## Desktop Warm Cache (repeat visit, median of 3 runs)

| Route | Datastar LCP | Remix 3 LCP | Delta |
| :--- | ---: | ---: | ---: |
| Home | 360ms | 332ms | -28ms |
| Collection | 288ms | 340ms | +52ms |
| Category | 256ms | 248ms | -8ms |
| Subcategory | 284ms | 288ms | +4ms |
| Product | 308ms | 300ms | -8ms |

## Mobile Throttled (390x844, 4x CPU, Fast 4G 10Mbps/40ms RTT, median of 3 runs)

| Route | Datastar LCP (LCP−TTFB) | Remix 3 LCP (LCP−TTFB) | TBT (A/B) | CLS (A/B) |
| :--- | ---: | ---: | :---: | :---: |
| Home | 920ms (705.1ms) | 860ms (668.5ms) | 0ms / 0ms | 0 / 0 |
| Category | 900ms (687ms) | 892ms (690.3ms) | 0ms / 0ms | 0 / 0 |
| Product | 896ms (681.7ms) | 952ms (759.1ms) | 0ms / 0ms | 0 / 0 |

## Interactive INP (Search + Theme Toggle + Add to Cart)

| Device | Datastar max / median | Remix 3 max / median |
| :--- | ---: | ---: |
| Desktop | 24ms / 16ms | 16ms / 16ms |
| Mobile (4x CPU) | 24ms / 16ms | 40ms / 24ms |
