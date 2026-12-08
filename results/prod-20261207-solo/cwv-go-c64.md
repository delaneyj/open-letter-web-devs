Comparing:
  - Datastar: https://datastar-go.open-letter-web-devs.stardustdb.com
  - Remix 3:  https://datastar-go.open-letter-web-devs.stardustdb.com
Warming up origins across 5 shared routes...

## Desktop Cold Cache (1440x900, median of 3 interleaved runs)

| Route | Datastar TTFB / LCP | Remix 3 TTFB / LCP | Datastar LCP−TTFB | Remix 3 LCP−TTFB | Datastar JS KB | Remix 3 JS KB | CLS (A/B) |
| :--- | ---: | ---: | ---: | ---: | ---: | ---: | :---: |
| Home | 194.1ms / 844ms | 193.5ms / 836ms | 651.7ms | 642.5ms | 12.6 | 12.6 | 0 / 0 |
| Collection | 199.2ms / 644ms | 192.8ms / 636ms | 444.8ms | 445.4ms | 12.7 | 12.6 | 0 / 0 |
| Category | 195ms / 832ms | 193.6ms / 840ms | 633ms | 640.4ms | 12.6 | 12.7 | 0 / 0 |
| Subcategory | 194.3ms / 816ms | 195.1ms / 824ms | 623ms | 624.9ms | 12.6 | 12.6 | 0 / 0 |
| Product | 194.4ms / 820ms | 192.2ms / 816ms | 624.2ms | 626ms | 12.7 | 12.7 | 0 / 0 |

## Desktop Warm Cache (repeat visit, median of 3 runs)

| Route | Datastar LCP | Remix 3 LCP | Delta |
| :--- | ---: | ---: | ---: |
| Home | 252ms | 248ms | -4ms |
| Collection | 232ms | 236ms | +4ms |
| Category | 244ms | 244ms | +0ms |
| Subcategory | 236ms | 236ms | +0ms |
| Product | 232ms | 232ms | +0ms |

## Mobile Throttled (390x844, 4x CPU, Fast 4G 10Mbps/40ms RTT, median of 3 runs)

| Route | Datastar LCP (LCP−TTFB) | Remix 3 LCP (LCP−TTFB) | TBT (A/B) | CLS (A/B) |
| :--- | ---: | ---: | :---: | :---: |
| Home | 868ms (669.8ms) | 832ms (637.7ms) | 0ms / 0ms | 0 / 0 |
| Category | 844ms (650.6ms) | 844ms (653.1ms) | 0ms / 0ms | 0 / 0 |
| Product | 856ms (665.5ms) | 836ms (644ms) | 0ms / 0ms | 0 / 0 |

## Interactive INP (Search + Theme Toggle + Add to Cart)

| Device | Datastar max / median | Remix 3 max / median |
| :--- | ---: | ---: |
| Desktop | 16ms / 16ms | 16ms / 16ms |
| Mobile (4x CPU) | 24ms / 16ms | 24ms / 16ms |
