Comparing:
  - Datastar: http://127.0.0.1:18080
  - Remix 3:  http://127.0.0.1:18080
Warming up origins across 5 shared routes...
Skipping host requirements validation logic because `PLAYWRIGHT_SKIP_VALIDATE_HOST_REQUIREMENTS` env variable is set.

## Desktop Cold Cache (1440x900, median of 5 interleaved runs)

| Route | Datastar TTFB / LCP | Remix 3 TTFB / LCP | Datastar LCP−TTFB | Remix 3 LCP−TTFB | Datastar JS KB | Remix 3 JS KB | CLS (A/B) |
| :--- | ---: | ---: | ---: | ---: | ---: | ---: | :---: |
| Home | 193.4ms / 264ms | 221.3ms / 296ms | 70.6ms | 73.1ms | 23.1 | 23.1 | 0 / 0 |
| Collection | 163.4ms / 216ms | 124.5ms / 180ms | 52.6ms | 51.1ms | 23.1 | 23.1 | 0 / 0 |
| Category | 117.9ms / 176ms | 121.5ms / 184ms | 62.2ms | 61.7ms | 23.1 | 23.1 | 0 / 0 |
| Subcategory | 125ms / 180ms | 170.5ms / 224ms | 55ms | 56.1ms | 23.1 | 23.1 | 0 / 0 |
| Product | 147.9ms / 340ms | 179.8ms / 332ms | 166.4ms | 178.5ms | 23.1 | 23.1 | 0 / 0 |

## Desktop Warm Cache (repeat visit, median of 5 runs)

| Route | Datastar LCP | Remix 3 LCP | Delta |
| :--- | ---: | ---: | ---: |
| Home | 192ms | 220ms | +28ms |
| Collection | 152ms | 196ms | +44ms |
| Category | 188ms | 224ms | +36ms |
| Subcategory | 152ms | 164ms | +12ms |
| Product | 140ms | 160ms | +20ms |

## Mobile Throttled (390x844, 4x CPU, Fast 4G 10Mbps/40ms RTT, median of 5 runs)

| Route | Datastar LCP (LCP−TTFB) | Remix 3 LCP (LCP−TTFB) | TBT (A/B) | CLS (A/B) |
| :--- | ---: | ---: | :---: | :---: |
| Home | 244ms (111.7ms) | 288ms (110.9ms) | 0ms / 0ms | 0 / 0 |
| Category | 284ms (100.9ms) | 228ms (95.2ms) | 0ms / 0ms | 0 / 0 |
| Product | 340ms (201.4ms) | 360ms (177.2ms) | 0ms / 0ms | 0 / 0 |

## Interactive INP (Search + Theme Toggle + Add to Cart)

| Device | Datastar max / median | Remix 3 max / median |
| :--- | ---: | ---: |
| Desktop | 24ms / 16ms | 24ms / 16ms |
| Mobile (4x CPU) | 16ms / 16ms | 16ms / 16ms |
