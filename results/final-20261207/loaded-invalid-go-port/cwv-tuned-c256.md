Comparing:
  - Datastar: http://127.0.0.1:3346
  - Remix 3:  http://127.0.0.1:44101
Warming up origins across 5 shared routes...

## Desktop Cold Cache (1440x900, median of 5 interleaved runs)

| Route | Datastar TTFB / LCP | Remix 3 TTFB / LCP | Datastar LCP−TTFB | Remix 3 LCP−TTFB | Datastar JS KB | Remix 3 JS KB | CLS (A/B) |
| :--- | ---: | ---: | ---: | ---: | ---: | ---: | :---: |
| Home | 31.1ms / 164ms | 2004.3ms / 2120ms | 123.1ms | 114ms | 12.2 | 52.3 | 0 / 0 |
| Collection | 26.1ms / 128ms | 1401.8ms / 1504ms | 96.1ms | 101.2ms | 12.2 | 52.3 | 0 / 0 |
| Category | 28.1ms / 144ms | 1607.3ms / 1716ms | 118ms | 111ms | 12.2 | 52.3 | 0 / 0 |
| Subcategory | 32ms / 136ms | 1123.6ms / 1216ms | 102.4ms | 89.5ms | 12.2 | 52.3 | 0 / 0 |
| Product | 31.3ms / 128ms | 1067ms / 2584ms | 96.7ms | 1404ms | 12.2 | 53.7 | 0 / 0 |

## Desktop Warm Cache (repeat visit, median of 5 runs)

| Route | Datastar LCP | Remix 3 LCP | Delta |
| :--- | ---: | ---: | ---: |
| Home | 148ms | 1952ms | +1804ms |
| Collection | 120ms | 1212ms | +1092ms |
| Category | 144ms | 1684ms | +1540ms |
| Subcategory | 120ms | 900ms | +780ms |
| Product | 120ms | 1212ms | +1092ms |

## Mobile Throttled (390x844, 4x CPU, Fast 4G 10Mbps/40ms RTT, median of 5 runs)

| Route | Datastar LCP (LCP−TTFB) | Remix 3 LCP (LCP−TTFB) | TBT (A/B) | CLS (A/B) |
| :--- | ---: | ---: | :---: | :---: |
| Home | 228ms (200.1ms) | 2104ms (188.1ms) | 39ms / 47ms | 0 / 0 |
| Category | 204ms (176.7ms) | 1444ms (175.4ms) | 40ms / 46ms | 0 / 0 |
| Product | 212ms (181.2ms) | 2788ms (1271.3ms) | 28ms / 37ms | 0 / 0 |

## Interactive INP (Search + Theme Toggle + Add to Cart)

| Device | Datastar max / median | Remix 3 max / median |
| :--- | ---: | ---: |
| Desktop | 24ms / 16ms | 32ms / 16ms |
| Mobile (4x CPU) | 32ms / 16ms | 40ms / 16ms |
