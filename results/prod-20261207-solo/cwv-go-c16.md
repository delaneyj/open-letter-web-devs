Comparing:
  - Datastar: https://datastar-go.open-letter-web-devs.stardustdb.com
  - Remix 3:  https://datastar-go.open-letter-web-devs.stardustdb.com
Warming up origins across 5 shared routes...

## Desktop Cold Cache (1440x900, median of 3 interleaved runs)

| Route | Datastar TTFB / LCP | Remix 3 TTFB / LCP | Datastar LCP−TTFB | Remix 3 LCP−TTFB | Datastar JS KB | Remix 3 JS KB | CLS (A/B) |
| :--- | ---: | ---: | ---: | ---: | ---: | ---: | :---: |
| Home | 192.1ms / 844ms | 191.8ms / 844ms | 651.9ms | 652.2ms | 12.6 | 12.6 | 0 / 0 |
| Collection | 197ms / 660ms | 192.9ms / 636ms | 462ms | 443.1ms | 12.6 | 12.6 | 0 / 0 |
| Category | 196.7ms / 856ms | 189.2ms / 828ms | 658ms | 638.8ms | 12.7 | 12.6 | 0 / 0 |
| Subcategory | 199.4ms / 848ms | 198.3ms / 840ms | 647.5ms | 641.7ms | 12.6 | 12.6 | 0 / 0 |
| Product | 196.8ms / 852ms | 191.4ms / 820ms | 655.2ms | 623.2ms | 12.7 | 12.7 | 0 / 0 |

## Desktop Warm Cache (repeat visit, median of 3 runs)

| Route | Datastar LCP | Remix 3 LCP | Delta |
| :--- | ---: | ---: | ---: |
| Home | 248ms | 244ms | -4ms |
| Collection | 236ms | 232ms | -4ms |
| Category | 244ms | 236ms | -8ms |
| Subcategory | 240ms | 244ms | +4ms |
| Product | 240ms | 232ms | -8ms |

## Mobile Throttled (390x844, 4x CPU, Fast 4G 10Mbps/40ms RTT, median of 3 runs)

| Route | Datastar LCP (LCP−TTFB) | Remix 3 LCP (LCP−TTFB) | TBT (A/B) | CLS (A/B) |
| :--- | ---: | ---: | :---: | :---: |
| Home | 868ms (664ms) | 844ms (658ms) | 0ms / 0ms | 0 / 0 |
| Category | 844ms (652ms) | 840ms (646.6ms) | 0ms / 0ms | 0 / 0 |
| Product | 848ms (655.8ms) | 856ms (662.9ms) | 0ms / 0ms | 0 / 0 |

## Interactive INP (Search + Theme Toggle + Add to Cart)

| Device | Datastar max / median | Remix 3 max / median |
| :--- | ---: | ---: |
| Desktop | 16ms / 16ms | 16ms / 16ms |
| Mobile (4x CPU) | 16ms / 16ms | 16ms / 16ms |
