Comparing:
  - Datastar: http://127.0.0.1:44101
  - Remix 3:  http://127.0.0.1:44101
Warming up origins across 5 shared routes...

## Desktop Cold Cache (1440x900, median of 5 interleaved runs)

| Route | Datastar TTFB / LCP | Remix 3 TTFB / LCP | Datastar LCP−TTFB | Remix 3 LCP−TTFB | Datastar JS KB | Remix 3 JS KB | CLS (A/B) |
| :--- | ---: | ---: | ---: | ---: | ---: | ---: | :---: |
| Home | 299.6ms / 360ms | 340.3ms / 404ms | 65.9ms | 62.8ms | 52.3 | 52.3 | 0 / 0 |
| Collection | 152.3ms / 200ms | 171.8ms / 220ms | 47.7ms | 48.6ms | 52.3 | 52.3 | 0 / 0 |
| Category | 182ms / 240ms | 178ms / 236ms | 58.4ms | 58ms | 52.3 | 52.3 | 0 / 0 |
| Subcategory | 138.5ms / 188ms | 131ms / 180ms | 49.2ms | 48.8ms | 52.3 | 52.3 | 0 / 0 |
| Product | 180.4ms / 352ms | 119.1ms / 328ms | 167.6ms | 182.1ms | 53.7 | 53.7 | 0 / 0 |

## Desktop Warm Cache (repeat visit, median of 5 runs)

| Route | Datastar LCP | Remix 3 LCP | Delta |
| :--- | ---: | ---: | ---: |
| Home | 336ms | 340ms | +4ms |
| Collection | 156ms | 216ms | +60ms |
| Category | 172ms | 180ms | +8ms |
| Subcategory | 212ms | 196ms | -16ms |
| Product | 200ms | 172ms | -28ms |

## Mobile Throttled (390x844, 4x CPU, Fast 4G 10Mbps/40ms RTT, median of 5 runs)

| Route | Datastar LCP (LCP−TTFB) | Remix 3 LCP (LCP−TTFB) | TBT (A/B) | CLS (A/B) |
| :--- | ---: | ---: | :---: | :---: |
| Home | 376ms (108.2ms) | 340ms (116.7ms) | 3ms / 4ms | 0 / 0 |
| Category | 308ms (108.6ms) | 260ms (106.1ms) | 0ms / 0ms | 0 / 0 |
| Product | 364ms (203.8ms) | 336ms (158.7ms) | 0ms / 0ms | 0 / 0 |

## Interactive INP (Search + Theme Toggle + Add to Cart)

| Device | Datastar max / median | Remix 3 max / median |
| :--- | ---: | ---: |
| Desktop | 24ms / 16ms | 24ms / 16ms |
| Mobile (4x CPU) | 24ms / 16ms | 24ms / 16ms |
