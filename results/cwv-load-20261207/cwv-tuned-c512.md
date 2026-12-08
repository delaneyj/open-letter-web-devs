error (ignored): SQLite database '/home/delaney/.cache/nix/eval-cache-v6/5fb0e13671c08d0362bd71ace7bc84ffd4e5904271fb67e92e86f36536d7c26e.sqlite' is busy
Comparing:
  - Datastar: http://127.0.0.1:18080
  - Remix 3:  http://127.0.0.1:18080
Warming up origins across 5 shared routes...
Skipping host requirements validation logic because `PLAYWRIGHT_SKIP_VALIDATE_HOST_REQUIREMENTS` env variable is set.

## Desktop Cold Cache (1440x900, median of 5 interleaved runs)

| Route | Datastar TTFB / LCP | Remix 3 TTFB / LCP | Datastar LCP−TTFB | Remix 3 LCP−TTFB | Datastar JS KB | Remix 3 JS KB | CLS (A/B) |
| :--- | ---: | ---: | ---: | ---: | ---: | ---: | :---: |
| Home | 115.7ms / 176ms | 175.6ms / 240ms | 63.5ms | 63.1ms | 23.1 | 23.1 | 0 / 0 |
| Collection | 115.2ms / 160ms | 183.3ms / 232ms | 50.5ms | 48.4ms | 23.1 | 23.1 | 0 / 0 |
| Category | 123.5ms / 176ms | 115.1ms / 172ms | 55.8ms | 57.4ms | 23.1 | 23.1 | 0 / 0 |
| Subcategory | 131.7ms / 180ms | 110.8ms / 156ms | 47.3ms | 45.2ms | 23.1 | 23.1 | 0 / 0 |
| Product | 128.3ms / 296ms | 144.5ms / 316ms | 152ms | 162ms | 23.1 | 23.1 | 0 / 0 |

## Desktop Warm Cache (repeat visit, median of 5 runs)

| Route | Datastar LCP | Remix 3 LCP | Delta |
| :--- | ---: | ---: | ---: |
| Home | 164ms | 192ms | +28ms |
| Collection | 132ms | 124ms | -8ms |
| Category | 240ms | 196ms | -44ms |
| Subcategory | 196ms | 132ms | -64ms |
| Product | 140ms | 128ms | -12ms |

## Mobile Throttled (390x844, 4x CPU, Fast 4G 10Mbps/40ms RTT, median of 5 runs)

| Route | Datastar LCP (LCP−TTFB) | Remix 3 LCP (LCP−TTFB) | TBT (A/B) | CLS (A/B) |
| :--- | ---: | ---: | :---: | :---: |
| Home | 244ms (119.6ms) | 232ms (119.3ms) | 5ms / 1ms | 0 / 0 |
| Category | 228ms (105.4ms) | 204ms (99.7ms) | 1ms / 1ms | 0 / 0 |
| Product | 288ms (176.5ms) | 264ms (163.8ms) | 0ms / 0ms | 0 / 0 |

## Interactive INP (Search + Theme Toggle + Add to Cart)

| Device | Datastar max / median | Remix 3 max / median |
| :--- | ---: | ---: |
| Desktop | 24ms / 16ms | 24ms / 16ms |
| Mobile (4x CPU) | 24ms / 16ms | 16ms / 16ms |
