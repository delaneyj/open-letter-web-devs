Comparing:
  - Datastar: http://127.0.0.1:3346
  - Remix 3:  http://127.0.0.1:44101
Warming up origins across 5 shared routes...

## Desktop Cold Cache (1440x900, median of 5 interleaved runs)

| Route | Datastar TTFB / LCP | Remix 3 TTFB / LCP | Datastar LCP−TTFB | Remix 3 LCP−TTFB | Datastar JS KB | Remix 3 JS KB | CLS (A/B) |
| :--- | ---: | ---: | ---: | ---: | ---: | ---: | :---: |
| Home | 16.9ms / 96ms | 942.8ms / 1012ms | 76.9ms | 69.2ms | 12.9 | 52.3 | 0 / 0 |
| Collection | 26.1ms / 84ms | 563.8ms / 620ms | 57.6ms | 54.3ms | 12.9 | 52.3 | 0 / 0 |
| Category | 15ms / 80ms | 564.4ms / 632ms | 65ms | 65.3ms | 12.9 | 52.3 | 0 / 0 |
| Subcategory | 15ms / 72ms | 596ms / 652ms | 54.1ms | 56ms | 12.9 | 52.3 | 0 / 0 |
| Product | 20.8ms / 80ms | 624.8ms / 1292ms | 57.5ms | 716.3ms | 12.9 | 53.7 | 0 / 0 |

## Desktop Warm Cache (repeat visit, median of 5 runs)

| Route | Datastar LCP | Remix 3 LCP | Delta |
| :--- | ---: | ---: | ---: |
| Home | 88ms | 940ms | +852ms |
| Collection | 100ms | 500ms | +400ms |
| Category | 84ms | 668ms | +584ms |
| Subcategory | 72ms | 536ms | +464ms |
| Product | 76ms | 528ms | +452ms |

## Mobile Throttled (390x844, 4x CPU, Fast 4G 10Mbps/40ms RTT, median of 5 runs)

| Route | Datastar LCP (LCP−TTFB) | Remix 3 LCP (LCP−TTFB) | TBT (A/B) | CLS (A/B) |
| :--- | ---: | ---: | :---: | :---: |
| Home | 188ms (149.5ms) | 1040ms (125ms) | 12ms / 4ms | 0 / 0 |
| Category | 160ms (147.4ms) | 748ms (119.8ms) | 10ms / 9ms | 0 / 0 |
| Product | 188ms (145.5ms) | 1392ms (767ms) | 0ms / 0ms | 0 / 0 |

## Interactive INP (Search + Theme Toggle + Add to Cart)

| Device | Datastar max / median | Remix 3 max / median |
| :--- | ---: | ---: |
| Desktop | 24ms / 16ms | 24ms / 16ms |
| Mobile (4x CPU) | 24ms / 16ms | 32ms / 16ms |
