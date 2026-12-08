Comparing:
  - Datastar: https://datastar-go.open-letter-web-devs.stardustdb.com
  - Remix 3:  https://datastar-go.open-letter-web-devs.stardustdb.com
Warming up origins across 5 shared routes...

## Desktop Cold Cache (1440x900, median of 3 interleaved runs)

| Route | Datastar TTFB / LCP | Remix 3 TTFB / LCP | Datastar LCP−TTFB | Remix 3 LCP−TTFB | Datastar JS KB | Remix 3 JS KB | CLS (A/B) |
| :--- | ---: | ---: | ---: | ---: | ---: | ---: | :---: |
| Home | 189.9ms / 828ms | 195.3ms / 852ms | 638.1ms | 656.7ms | 12.6 | 12.6 | 0 / 0 |
| Collection | 191.5ms / 644ms | 190.3ms / 644ms | 452.5ms | 447.4ms | 12.6 | 12.6 | 0 / 0 |
| Category | 190.3ms / 836ms | 190ms / 824ms | 642.6ms | 634.5ms | 12.6 | 12.6 | 0 / 0 |
| Subcategory | 193.9ms / 820ms | 188.4ms / 832ms | 630.3ms | 643.6ms | 12.6 | 12.6 | 0 / 0 |
| Product | 190.3ms / 824ms | 189.9ms / 840ms | 633.7ms | 650.8ms | 12.7 | 12.7 | 0 / 0 |

## Desktop Warm Cache (repeat visit, median of 3 runs)

| Route | Datastar LCP | Remix 3 LCP | Delta |
| :--- | ---: | ---: | ---: |
| Home | 248ms | 248ms | +0ms |
| Collection | 232ms | 228ms | -4ms |
| Category | 240ms | 240ms | +0ms |
| Subcategory | 228ms | 232ms | +4ms |
| Product | 228ms | 232ms | +4ms |

## Mobile Throttled (390x844, 4x CPU, Fast 4G 10Mbps/40ms RTT, median of 3 runs)

| Route | Datastar LCP (LCP−TTFB) | Remix 3 LCP (LCP−TTFB) | TBT (A/B) | CLS (A/B) |
| :--- | ---: | ---: | :---: | :---: |
| Home | 856ms (659.8ms) | 832ms (641ms) | 0ms / 0ms | 0 / 0 |
| Category | 840ms (641ms) | 868ms (668.4ms) | 0ms / 0ms | 0 / 0 |
| Product | 848ms (658.3ms) | 876ms (684.9ms) | 0ms / 0ms | 0 / 0 |

## Interactive INP (Search + Theme Toggle + Add to Cart)

| Device | Datastar max / median | Remix 3 max / median |
| :--- | ---: | ---: |
| Desktop | 16ms / 16ms | 16ms / 16ms |
| Mobile (4x CPU) | 24ms / 16ms | 16ms / 16ms |
