Comparing:
  - Datastar: http://127.0.0.1:44101
  - Remix 3:  http://127.0.0.1:44101
Warming up origins across 5 shared routes...

## Desktop Cold Cache (1440x900, median of 5 interleaved runs)

| Route | Datastar TTFB / LCP | Remix 3 TTFB / LCP | Datastar LCP−TTFB | Remix 3 LCP−TTFB | Datastar JS KB | Remix 3 JS KB | CLS (A/B) |
| :--- | ---: | ---: | ---: | ---: | ---: | ---: | :---: |
| Home | 57.2ms / 124ms | 64.6ms / 132ms | 70.7ms | 67.4ms | 52.3 | 52.3 | 0 / 0 |
| Collection | 23.2ms / 72ms | 16.5ms / 64ms | 49.3ms | 47.9ms | 52.3 | 52.3 | 0 / 0 |
| Category | 21.5ms / 84ms | 29.4ms / 88ms | 60.3ms | 61.6ms | 52.3 | 52.3 | 0 / 0 |
| Subcategory | 14.3ms / 64ms | 21.7ms / 72ms | 50.8ms | 52ms | 52.3 | 52.3 | 0 / 0 |
| Product | 37.6ms / 100ms | 27.1ms / 84ms | 59.5ms | 61.1ms | 53.7 | 53.7 | 0 / 0 |

## Desktop Warm Cache (repeat visit, median of 5 runs)

| Route | Datastar LCP | Remix 3 LCP | Delta |
| :--- | ---: | ---: | ---: |
| Home | 120ms | 108ms | -12ms |
| Collection | 68ms | 68ms | +0ms |
| Category | 80ms | 80ms | +0ms |
| Subcategory | 80ms | 64ms | -16ms |
| Product | 76ms | 76ms | +0ms |

## Mobile Throttled (390x844, 4x CPU, Fast 4G 10Mbps/40ms RTT, median of 5 runs)

| Route | Datastar LCP (LCP−TTFB) | Remix 3 LCP (LCP−TTFB) | TBT (A/B) | CLS (A/B) |
| :--- | ---: | ---: | :---: | :---: |
| Home | 172ms (137.2ms) | 184ms (122.5ms) | 0ms / 6ms | 0 / 0 |
| Category | 148ms (124.2ms) | 148ms (121.8ms) | 1ms / 0ms | 0 / 0 |
| Product | 168ms (118.1ms) | 152ms (127.7ms) | 0ms / 0ms | 0 / 0 |

## Interactive INP (Search + Theme Toggle + Add to Cart)

| Device | Datastar max / median | Remix 3 max / median |
| :--- | ---: | ---: |
| Desktop | 24ms / 16ms | 24ms / 16ms |
| Mobile (4x CPU) | 24ms / 16ms | 24ms / 16ms |
