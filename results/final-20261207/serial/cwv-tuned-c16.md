Comparing:
  - Datastar: http://127.0.0.1:3346
  - Remix 3:  http://127.0.0.1:3346
Warming up origins across 5 shared routes...

## Desktop Cold Cache (1440x900, median of 5 interleaved runs)

| Route | Datastar TTFB / LCP | Remix 3 TTFB / LCP | Datastar LCP−TTFB | Remix 3 LCP−TTFB | Datastar JS KB | Remix 3 JS KB | CLS (A/B) |
| :--- | ---: | ---: | ---: | ---: | ---: | ---: | :---: |
| Home | 0.8ms / 68ms | 0.9ms / 68ms | 67.2ms | 65.6ms | 12.9 | 12.9 | 0 / 0 |
| Collection | 1.1ms / 52ms | 0.9ms / 48ms | 50.7ms | 47.2ms | 12.9 | 12.9 | 0 / 0 |
| Category | 0.8ms / 60ms | 0.9ms / 60ms | 58.9ms | 59.3ms | 12.9 | 12.9 | 0 / 0 |
| Subcategory | 0.7ms / 52ms | 1.1ms / 52ms | 51.3ms | 50.9ms | 12.9 | 12.9 | 0 / 0 |
| Product | 1.3ms / 52ms | 0.8ms / 48ms | 50.4ms | 47.3ms | 12.9 | 12.9 | 0 / 0 |

## Desktop Warm Cache (repeat visit, median of 5 runs)

| Route | Datastar LCP | Remix 3 LCP | Delta |
| :--- | ---: | ---: | ---: |
| Home | 64ms | 68ms | +4ms |
| Collection | 52ms | 48ms | -4ms |
| Category | 60ms | 64ms | +4ms |
| Subcategory | 48ms | 52ms | +4ms |
| Product | 48ms | 48ms | +0ms |

## Mobile Throttled (390x844, 4x CPU, Fast 4G 10Mbps/40ms RTT, median of 5 runs)

| Route | Datastar LCP (LCP−TTFB) | Remix 3 LCP (LCP−TTFB) | TBT (A/B) | CLS (A/B) |
| :--- | ---: | ---: | :---: | :---: |
| Home | 156ms (155.4ms) | 156ms (155.2ms) | 0ms / 0ms | 0 / 0 |
| Category | 132ms (127.3ms) | 132ms (130.9ms) | 0ms / 0ms | 0 / 0 |
| Product | 164ms (163.2ms) | 168ms (163.1ms) | 0ms / 0ms | 0 / 0 |

## Interactive INP (Search + Theme Toggle + Add to Cart)

| Device | Datastar max / median | Remix 3 max / median |
| :--- | ---: | ---: |
| Desktop | 24ms / 16ms | 24ms / 16ms |
| Mobile (4x CPU) | 24ms / 16ms | 24ms / 16ms |
