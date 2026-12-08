Comparing:
  - Datastar: http://127.0.0.1:3346
  - Remix 3:  http://127.0.0.1:44101
Warming up origins across 5 shared routes...

## Desktop Cold Cache (1440x900, median of 5 interleaved runs)

| Route | Datastar TTFB / LCP | Remix 3 TTFB / LCP | Datastar LCP−TTFB | Remix 3 LCP−TTFB | Datastar JS KB | Remix 3 JS KB | CLS (A/B) |
| :--- | ---: | ---: | ---: | ---: | ---: | ---: | :---: |
| Home | 3.3ms / 76ms | 154.3ms / 220ms | 72.9ms | 67.6ms | 12.9 | 52.3 | 0 / 0 |
| Collection | 4.7ms / 60ms | 90.9ms / 144ms | 54.6ms | 53.7ms | 12.9 | 52.3 | 0 / 0 |
| Category | 4.1ms / 68ms | 106.1ms / 168ms | 63.2ms | 64.4ms | 12.9 | 52.3 | 0 / 0 |
| Subcategory | 3.5ms / 60ms | 101.9ms / 156ms | 56.1ms | 54.6ms | 12.9 | 52.3 | 0 / 0 |
| Product | 4.2ms / 60ms | 114.4ms / 248ms | 55.8ms | 137.6ms | 12.9 | 53.7 | 0 / 0 |

## Desktop Warm Cache (repeat visit, median of 5 runs)

| Route | Datastar LCP | Remix 3 LCP | Delta |
| :--- | ---: | ---: | ---: |
| Home | 80ms | 264ms | +184ms |
| Collection | 64ms | 132ms | +68ms |
| Category | 68ms | 160ms | +92ms |
| Subcategory | 60ms | 140ms | +80ms |
| Product | 64ms | 164ms | +100ms |

## Mobile Throttled (390x844, 4x CPU, Fast 4G 10Mbps/40ms RTT, median of 5 runs)

| Route | Datastar LCP (LCP−TTFB) | Remix 3 LCP (LCP−TTFB) | TBT (A/B) | CLS (A/B) |
| :--- | ---: | ---: | :---: | :---: |
| Home | 176ms (172.5ms) | 312ms (142.5ms) | 9ms / 12ms | 0 / 0 |
| Category | 152ms (147.9ms) | 252ms (119.1ms) | 0ms / 8ms | 0 / 0 |
| Product | 156ms (149.2ms) | 316ms (181ms) | 0ms / 1ms | 0 / 0 |

## Interactive INP (Search + Theme Toggle + Add to Cart)

| Device | Datastar max / median | Remix 3 max / median |
| :--- | ---: | ---: |
| Desktop | 24ms / 16ms | 24ms / 16ms |
| Mobile (4x CPU) | 16ms / 16ms | 24ms / 16ms |
