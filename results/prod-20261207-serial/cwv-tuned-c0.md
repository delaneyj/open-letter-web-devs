Comparing:
  - Datastar: https://datastar-js.open-letter-web-devs.stardustdb.com
  - Remix 3:  https://datastar-js.open-letter-web-devs.stardustdb.com
Warming up origins across 5 shared routes...

## Desktop Cold Cache (1440x900, median of 3 interleaved runs)

| Route | Datastar TTFB / LCP | Remix 3 TTFB / LCP | Datastar LCP−TTFB | Remix 3 LCP−TTFB | Datastar JS KB | Remix 3 JS KB | CLS (A/B) |
| :--- | ---: | ---: | ---: | ---: | ---: | ---: | :---: |
| Home | 193ms / 868ms | 191.5ms / 832ms | 668.3ms | 640.3ms | 12.6 | 12.6 | 0 / 0 |
| Collection | 189.3ms / 636ms | 190.4ms / 804ms | 449.3ms | 613.6ms | 12.6 | 12.6 | 0 / 0 |
| Category | 198.1ms / 852ms | 195ms / 836ms | 651ms | 642.5ms | 12.6 | 12.6 | 0 / 0 |
| Subcategory | 191.4ms / 824ms | 194.7ms / 828ms | 634.2ms | 633.3ms | 12.6 | 12.6 | 0 / 0 |
| Product | 191.2ms / 984ms | 193.4ms / 1168ms | 793.1ms | 974.6ms | 12.6 | 12.6 | 0 / 0 |

## Desktop Warm Cache (repeat visit, median of 3 runs)

| Route | Datastar LCP | Remix 3 LCP | Delta |
| :--- | ---: | ---: | ---: |
| Home | 264ms | 256ms | -8ms |
| Collection | 240ms | 244ms | +4ms |
| Category | 252ms | 252ms | +0ms |
| Subcategory | 244ms | 244ms | +0ms |
| Product | 240ms | 240ms | +0ms |

## Mobile Throttled (390x844, 4x CPU, Fast 4G 10Mbps/40ms RTT, median of 3 runs)

| Route | Datastar LCP (LCP−TTFB) | Remix 3 LCP (LCP−TTFB) | TBT (A/B) | CLS (A/B) |
| :--- | ---: | ---: | :---: | :---: |
| Home | 848ms (659.3ms) | 848ms (656.3ms) | 0ms / 0ms | 0 / 0 |
| Category | 864ms (668.5ms) | 848ms (653.7ms) | 0ms / 0ms | 0 / 0 |
| Product | 1012ms (814.5ms) | 1192ms (1000.4ms) | 0ms / 0ms | 0 / 0 |

## Interactive INP (Search + Theme Toggle + Add to Cart)

| Device | Datastar max / median | Remix 3 max / median |
| :--- | ---: | ---: |
| Desktop | 24ms / 16ms | 24ms / 16ms |
| Mobile (4x CPU) | 16ms / 16ms | 16ms / 16ms |
