Comparing:
  - Datastar: http://127.0.0.1:3346
  - Remix 3:  http://127.0.0.1:3346
Warming up origins across 5 shared routes...

## Desktop Cold Cache (1440x900, median of 5 interleaved runs)

| Route | Datastar TTFB / LCP | Remix 3 TTFB / LCP | Datastar LCP−TTFB | Remix 3 LCP−TTFB | Datastar JS KB | Remix 3 JS KB | CLS (A/B) |
| :--- | ---: | ---: | ---: | ---: | ---: | ---: | :---: |
| Home | 3.6ms / 68ms | 2.5ms / 68ms | 65.1ms | 65.7ms | 12.9 | 12.9 | 0 / 0 |
| Collection | 3.2ms / 52ms | 3.7ms / 52ms | 49.7ms | 48.4ms | 12.9 | 12.9 | 0 / 0 |
| Category | 4.3ms / 60ms | 6.5ms / 64ms | 56.6ms | 57.3ms | 12.9 | 12.9 | 0 / 0 |
| Subcategory | 4.3ms / 52ms | 3ms / 52ms | 47.7ms | 48.1ms | 12.9 | 12.9 | 0 / 0 |
| Product | 3.8ms / 52ms | 4.3ms / 64ms | 48.2ms | 59.7ms | 12.9 | 12.9 | 0 / 0 |

## Desktop Warm Cache (repeat visit, median of 5 runs)

| Route | Datastar LCP | Remix 3 LCP | Delta |
| :--- | ---: | ---: | ---: |
| Home | 68ms | 68ms | +0ms |
| Collection | 52ms | 52ms | +0ms |
| Category | 60ms | 60ms | +0ms |
| Subcategory | 52ms | 52ms | +0ms |
| Product | 52ms | 56ms | +4ms |

## Mobile Throttled (390x844, 4x CPU, Fast 4G 10Mbps/40ms RTT, median of 5 runs)

| Route | Datastar LCP (LCP−TTFB) | Remix 3 LCP (LCP−TTFB) | TBT (A/B) | CLS (A/B) |
| :--- | ---: | ---: | :---: | :---: |
| Home | 160ms (155ms) | 160ms (157.6ms) | 0ms / 0ms | 0 / 0 |
| Category | 128ms (125.3ms) | 132ms (125.1ms) | 0ms / 0ms | 0 / 0 |
| Product | 164ms (161.1ms) | 164ms (157.9ms) | 0ms / 0ms | 0 / 0 |

## Interactive INP (Search + Theme Toggle + Add to Cart)

| Device | Datastar max / median | Remix 3 max / median |
| :--- | ---: | ---: |
| Desktop | 24ms / 16ms | 24ms / 16ms |
| Mobile (4x CPU) | 16ms / 16ms | 24ms / 16ms |
