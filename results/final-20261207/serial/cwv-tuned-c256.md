Comparing:
  - Datastar: http://127.0.0.1:3346
  - Remix 3:  http://127.0.0.1:3346
Warming up origins across 5 shared routes...

## Desktop Cold Cache (1440x900, median of 5 interleaved runs)

| Route | Datastar TTFB / LCP | Remix 3 TTFB / LCP | Datastar LCP−TTFB | Remix 3 LCP−TTFB | Datastar JS KB | Remix 3 JS KB | CLS (A/B) |
| :--- | ---: | ---: | ---: | ---: | ---: | ---: | :---: |
| Home | 12.3ms / 80ms | 14.5ms / 80ms | 65.3ms | 64.8ms | 12.9 | 12.9 | 0 / 0 |
| Collection | 14.8ms / 64ms | 15.1ms / 64ms | 49.2ms | 46.6ms | 12.9 | 12.9 | 0 / 0 |
| Category | 22ms / 80ms | 11.3ms / 68ms | 55.4ms | 55.9ms | 12.9 | 12.9 | 0 / 0 |
| Subcategory | 14.5ms / 64ms | 16.9ms / 64ms | 48.3ms | 47ms | 12.9 | 12.9 | 0 / 0 |
| Product | 16.6ms / 80ms | 11.9ms / 64ms | 48.2ms | 48.7ms | 12.9 | 12.9 | 0 / 0 |

## Desktop Warm Cache (repeat visit, median of 5 runs)

| Route | Datastar LCP | Remix 3 LCP | Delta |
| :--- | ---: | ---: | ---: |
| Home | 80ms | 80ms | +0ms |
| Collection | 64ms | 60ms | -4ms |
| Category | 72ms | 76ms | +4ms |
| Subcategory | 64ms | 64ms | +0ms |
| Product | 60ms | 68ms | +8ms |

## Mobile Throttled (390x844, 4x CPU, Fast 4G 10Mbps/40ms RTT, median of 5 runs)

| Route | Datastar LCP (LCP−TTFB) | Remix 3 LCP (LCP−TTFB) | TBT (A/B) | CLS (A/B) |
| :--- | ---: | ---: | :---: | :---: |
| Home | 156ms (144.5ms) | 156ms (135.7ms) | 6ms / 0ms | 0 / 0 |
| Category | 148ms (127.3ms) | 140ms (126.3ms) | 0ms / 0ms | 0 / 0 |
| Product | 172ms (154.3ms) | 168ms (152.3ms) | 0ms / 0ms | 0 / 0 |

## Interactive INP (Search + Theme Toggle + Add to Cart)

| Device | Datastar max / median | Remix 3 max / median |
| :--- | ---: | ---: |
| Desktop | 24ms / 16ms | 24ms / 16ms |
| Mobile (4x CPU) | 24ms / 16ms | 24ms / 16ms |
