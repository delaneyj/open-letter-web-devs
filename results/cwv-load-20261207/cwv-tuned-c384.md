Comparing:
  - Datastar: http://127.0.0.1:18080
  - Remix 3:  http://127.0.0.1:18080
Warming up origins across 5 shared routes...
Skipping host requirements validation logic because `PLAYWRIGHT_SKIP_VALIDATE_HOST_REQUIREMENTS` env variable is set.

## Desktop Cold Cache (1440x900, median of 5 interleaved runs)

| Route | Datastar TTFB / LCP | Remix 3 TTFB / LCP | Datastar LCP−TTFB | Remix 3 LCP−TTFB | Datastar JS KB | Remix 3 JS KB | CLS (A/B) |
| :--- | ---: | ---: | ---: | ---: | ---: | ---: | :---: |
| Home | 184.1ms / 256ms | 157ms / 224ms | 72.5ms | 69.7ms | 23.1 | 23.1 | 0 / 0 |
| Collection | 132.6ms / 184ms | 100.3ms / 160ms | 51.4ms | 52.9ms | 23.1 | 23.1 | 0 / 0 |
| Category | 124.4ms / 184ms | 107.9ms / 172ms | 63.3ms | 62.6ms | 23.1 | 23.1 | 0 / 0 |
| Subcategory | 111.8ms / 164ms | 92.5ms / 148ms | 53ms | 54.6ms | 23.1 | 23.1 | 0 / 0 |
| Product | 100.9ms / 256ms | 104.5ms / 248ms | 138.8ms | 143.5ms | 23.1 | 23.1 | 0 / 0 |

## Desktop Warm Cache (repeat visit, median of 5 runs)

| Route | Datastar LCP | Remix 3 LCP | Delta |
| :--- | ---: | ---: | ---: |
| Home | 188ms | 176ms | -12ms |
| Collection | 124ms | 144ms | +20ms |
| Category | 128ms | 144ms | +16ms |
| Subcategory | 120ms | 140ms | +20ms |
| Product | 116ms | 108ms | -8ms |

## Mobile Throttled (390x844, 4x CPU, Fast 4G 10Mbps/40ms RTT, median of 5 runs)

| Route | Datastar LCP (LCP−TTFB) | Remix 3 LCP (LCP−TTFB) | TBT (A/B) | CLS (A/B) |
| :--- | ---: | ---: | :---: | :---: |
| Home | 220ms (117.3ms) | 236ms (111.4ms) | 0ms / 0ms | 0 / 0 |
| Category | 204ms (97.3ms) | 192ms (98.9ms) | 0ms / 0ms | 0 / 0 |
| Product | 336ms (212.7ms) | 264ms (162.4ms) | 0ms / 0ms | 0 / 0 |

## Interactive INP (Search + Theme Toggle + Add to Cart)

| Device | Datastar max / median | Remix 3 max / median |
| :--- | ---: | ---: |
| Desktop | 24ms / 16ms | 24ms / 16ms |
| Mobile (4x CPU) | 16ms / 16ms | 16ms / 16ms |
