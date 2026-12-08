Comparing:
  - Datastar: http://127.0.0.1:18080
  - Remix 3:  http://127.0.0.1:18080
Warming up origins across 5 shared routes...
Skipping host requirements validation logic because `PLAYWRIGHT_SKIP_VALIDATE_HOST_REQUIREMENTS` env variable is set.

## Desktop Cold Cache (1440x900, median of 5 interleaved runs)

| Route | Datastar TTFB / LCP | Remix 3 TTFB / LCP | Datastar LCP−TTFB | Remix 3 LCP−TTFB | Datastar JS KB | Remix 3 JS KB | CLS (A/B) |
| :--- | ---: | ---: | ---: | ---: | ---: | ---: | :---: |
| Home | 73.8ms / 152ms | 69.7ms / 140ms | 70.2ms | 71.6ms | 23.1 | 23.1 | 0 / 0 |
| Collection | 87ms / 140ms | 72.5ms / 124ms | 53ms | 52.5ms | 23.1 | 23.1 | 0 / 0 |
| Category | 67.1ms / 128ms | 70.9ms / 132ms | 61.1ms | 63.1ms | 23.1 | 23.1 | 0 / 0 |
| Subcategory | 71.5ms / 124ms | 74.8ms / 128ms | 54.2ms | 53.9ms | 23.1 | 23.1 | 0 / 0 |
| Product | 74.9ms / 188ms | 74ms / 212ms | 113.1ms | 130ms | 23.1 | 23.1 | 0 / 0 |

## Desktop Warm Cache (repeat visit, median of 5 runs)

| Route | Datastar LCP | Remix 3 LCP | Delta |
| :--- | ---: | ---: | ---: |
| Home | 128ms | 148ms | +20ms |
| Collection | 88ms | 88ms | +0ms |
| Category | 96ms | 100ms | +4ms |
| Subcategory | 84ms | 88ms | +4ms |
| Product | 88ms | 88ms | +0ms |

## Mobile Throttled (390x844, 4x CPU, Fast 4G 10Mbps/40ms RTT, median of 5 runs)

| Route | Datastar LCP (LCP−TTFB) | Remix 3 LCP (LCP−TTFB) | TBT (A/B) | CLS (A/B) |
| :--- | ---: | ---: | :---: | :---: |
| Home | 196ms (116.4ms) | 184ms (112.9ms) | 0ms / 0ms | 0 / 0 |
| Category | 160ms (84.9ms) | 160ms (90.6ms) | 0ms / 0ms | 0 / 0 |
| Product | 224ms (145.2ms) | 212ms (139.1ms) | 0ms / 0ms | 0 / 0 |

## Interactive INP (Search + Theme Toggle + Add to Cart)

| Device | Datastar max / median | Remix 3 max / median |
| :--- | ---: | ---: |
| Desktop | 24ms / 16ms | 24ms / 16ms |
| Mobile (4x CPU) | 16ms / 16ms | 16ms / 16ms |
