Comparing:
  - Datastar: https://datastar-go.open-letter-web-devs.stardustdb.com
  - Remix 3:  https://datastar-go.open-letter-web-devs.stardustdb.com
Warming up origins across 5 shared routes...

## Desktop Cold Cache (1440x900, median of 3 interleaved runs)

| Route | Datastar TTFB / LCP | Remix 3 TTFB / LCP | Datastar LCP−TTFB | Remix 3 LCP−TTFB | Datastar JS KB | Remix 3 JS KB | CLS (A/B) |
| :--- | ---: | ---: | ---: | ---: | ---: | ---: | :---: |
| Home | 195.3ms / 876ms | 190.4ms / 876ms | 679.5ms | 685.6ms | 12.6 | 12.6 | 0 / 0 |
| Collection | 190ms / 652ms | 192.7ms / 636ms | 462ms | 439.3ms | 12.6 | 12.6 | 0 / 0 |
| Category | 191.7ms / 828ms | 193.7ms / 872ms | 637.7ms | 678.3ms | 12.6 | 12.6 | 0 / 0 |
| Subcategory | 189.4ms / 836ms | 197.4ms / 872ms | 646.1ms | 660.7ms | 12.6 | 12.6 | 0 / 0 |
| Product | 192.5ms / 880ms | 196ms / 876ms | 685.9ms | 678.5ms | 12.7 | 12.7 | 0 / 0 |

## Desktop Warm Cache (repeat visit, median of 3 runs)

| Route | Datastar LCP | Remix 3 LCP | Delta |
| :--- | ---: | ---: | ---: |
| Home | 252ms | 244ms | -8ms |
| Collection | 228ms | 240ms | +12ms |
| Category | 276ms | 244ms | -32ms |
| Subcategory | 244ms | 248ms | +4ms |
| Product | 292ms | 264ms | -28ms |

## Mobile Throttled (390x844, 4x CPU, Fast 4G 10Mbps/40ms RTT, median of 3 runs)

| Route | Datastar LCP (LCP−TTFB) | Remix 3 LCP (LCP−TTFB) | TBT (A/B) | CLS (A/B) |
| :--- | ---: | ---: | :---: | :---: |
| Home | 912ms (714.9ms) | 900ms (705.2ms) | 0ms / 0ms | 0 / 0 |
| Category | 960ms (772.2ms) | 956ms (758.4ms) | 0ms / 0ms | 0 / 0 |
| Product | 880ms (681.3ms) | 932ms (742.1ms) | 0ms / 0ms | 0 / 0 |

## Interactive INP (Search + Theme Toggle + Add to Cart)

| Device | Datastar max / median | Remix 3 max / median |
| :--- | ---: | ---: |
| Desktop | 16ms / 16ms | 24ms / 16ms |
| Mobile (4x CPU) | 32ms / 16ms | 24ms / 16ms |
