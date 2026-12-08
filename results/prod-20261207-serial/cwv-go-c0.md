Comparing:
  - Datastar: https://datastar-go.open-letter-web-devs.stardustdb.com
  - Remix 3:  https://datastar-go.open-letter-web-devs.stardustdb.com
Warming up origins across 5 shared routes...

## Desktop Cold Cache (1440x900, median of 3 interleaved runs)

| Route | Datastar TTFB / LCP | Remix 3 TTFB / LCP | Datastar LCP−TTFB | Remix 3 LCP−TTFB | Datastar JS KB | Remix 3 JS KB | CLS (A/B) |
| :--- | ---: | ---: | ---: | ---: | ---: | ---: | :---: |
| Home | 192.9ms / 844ms | 196.6ms / 848ms | 651.1ms | 650.7ms | 12.6 | 12.6 | 0 / 0 |
| Collection | 190.8ms / 632ms | 189.6ms / 640ms | 441.2ms | 451.5ms | 12.7 | 12.7 | 0 / 0 |
| Category | 190.5ms / 824ms | 188.6ms / 832ms | 638.1ms | 639.4ms | 12.7 | 12.6 | 0 / 0 |
| Subcategory | 191.3ms / 820ms | 190.1ms / 816ms | 627.9ms | 629.7ms | 12.6 | 12.6 | 0 / 0 |
| Product | 193.1ms / 828ms | 188.2ms / 812ms | 634.9ms | 624.3ms | 12.7 | 12.7 | 0 / 0 |

## Desktop Warm Cache (repeat visit, median of 3 runs)

| Route | Datastar LCP | Remix 3 LCP | Delta |
| :--- | ---: | ---: | ---: |
| Home | 260ms | 256ms | -4ms |
| Collection | 228ms | 232ms | +4ms |
| Category | 236ms | 240ms | +4ms |
| Subcategory | 228ms | 228ms | +0ms |
| Product | 228ms | 232ms | +4ms |

## Mobile Throttled (390x844, 4x CPU, Fast 4G 10Mbps/40ms RTT, median of 3 runs)

| Route | Datastar LCP (LCP−TTFB) | Remix 3 LCP (LCP−TTFB) | TBT (A/B) | CLS (A/B) |
| :--- | ---: | ---: | :---: | :---: |
| Home | 848ms (652.8ms) | 840ms (648.7ms) | 0ms / 0ms | 0 / 0 |
| Category | 868ms (669ms) | 844ms (651ms) | 0ms / 0ms | 0 / 0 |
| Product | 848ms (654.9ms) | 868ms (670ms) | 0ms / 0ms | 0 / 0 |

## Interactive INP (Search + Theme Toggle + Add to Cart)

| Device | Datastar max / median | Remix 3 max / median |
| :--- | ---: | ---: |
| Desktop | 16ms / 16ms | 16ms / 16ms |
| Mobile (4x CPU) | 24ms / 16ms | 24ms / 16ms |
