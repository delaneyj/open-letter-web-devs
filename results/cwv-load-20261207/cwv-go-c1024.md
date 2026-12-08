Comparing:
  - Datastar: http://127.0.0.1:18080
  - Remix 3:  http://127.0.0.1:18080
Warming up origins across 5 shared routes...
Skipping host requirements validation logic because `PLAYWRIGHT_SKIP_VALIDATE_HOST_REQUIREMENTS` env variable is set.

## Desktop Cold Cache (1440x900, median of 5 interleaved runs)

| Route | Datastar TTFB / LCP | Remix 3 TTFB / LCP | Datastar LCP−TTFB | Remix 3 LCP−TTFB | Datastar JS KB | Remix 3 JS KB | CLS (A/B) |
| :--- | ---: | ---: | ---: | ---: | ---: | ---: | :---: |
| Home | 89.3ms / 152ms | 96ms / 156ms | 61.2ms | 60.6ms | 23.1 | 23.1 | 0 / 0 |
| Collection | 99.8ms / 144ms | 92.7ms / 132ms | 42.3ms | 39.3ms | 23.1 | 23.1 | 0 / 0 |
| Category | 97.1ms / 148ms | 101.7ms / 156ms | 53.3ms | 53.4ms | 23.1 | 23.1 | 0 / 0 |
| Subcategory | 100.1ms / 144ms | 105.5ms / 148ms | 43.5ms | 42.8ms | 23.1 | 23.1 | 0 / 0 |
| Product | 122.9ms / 168ms | 126ms / 168ms | 45.3ms | 42ms | 23.1 | 23.1 | 0 / 0 |

## Desktop Warm Cache (repeat visit, median of 5 runs)

| Route | Datastar LCP | Remix 3 LCP | Delta |
| :--- | ---: | ---: | ---: |
| Home | 144ms | 156ms | +12ms |
| Collection | 104ms | 108ms | +4ms |
| Category | 124ms | 120ms | -4ms |
| Subcategory | 116ms | 112ms | -4ms |
| Product | 112ms | 108ms | -4ms |

## Mobile Throttled (390x844, 4x CPU, Fast 4G 10Mbps/40ms RTT, median of 5 runs)

| Route | Datastar LCP (LCP−TTFB) | Remix 3 LCP (LCP−TTFB) | TBT (A/B) | CLS (A/B) |
| :--- | ---: | ---: | :---: | :---: |
| Home | 204ms (93.3ms) | 180ms (90.4ms) | 0ms / 0ms | 0 / 0 |
| Category | 164ms (79.9ms) | 180ms (77.6ms) | 0ms / 0ms | 0 / 0 |
| Product | 196ms (71.5ms) | 192ms (73.4ms) | 0ms / 0ms | 0 / 0 |

## Interactive INP (Search + Theme Toggle + Add to Cart)

| Device | Datastar max / median | Remix 3 max / median |
| :--- | ---: | ---: |
| Desktop | 16ms / 16ms | 16ms / 16ms |
| Mobile (4x CPU) | 24ms / 16ms | 24ms / 16ms |
