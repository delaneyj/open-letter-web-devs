Comparing:
  - Datastar: http://127.0.0.1:18081
  - Remix 3:  http://127.0.0.1:18082
Warming up origins across 5 shared routes...
Skipping host requirements validation logic because `PLAYWRIGHT_SKIP_VALIDATE_HOST_REQUIREMENTS` env variable is set.

## Desktop Cold Cache (1440x900, median of 5 interleaved runs)

| Route | Datastar TTFB / LCP | Remix 3 TTFB / LCP | Datastar LCP−TTFB | Remix 3 LCP−TTFB | Datastar JS KB | Remix 3 JS KB | CLS (A/B) |
| :--- | ---: | ---: | ---: | ---: | ---: | ---: | :---: |
| Home | 70.3ms / 132ms | 76.3ms / 152ms | 61.7ms | 74.1ms | 23.1 | 52.3 | 0 / 0 |
| Collection | 68.2ms / 108ms | 69.7ms / 124ms | 41.9ms | 54.5ms | 23.1 | 52.3 | 0 / 0 |
| Category | 63.3ms / 116ms | 67.3ms / 132ms | 53.8ms | 67.2ms | 23.1 | 52.3 | 0 / 0 |
| Subcategory | 61.7ms / 104ms | 65.7ms / 120ms | 43.1ms | 55.3ms | 23.1 | 52.3 | 0 / 0 |
| Product | 88.5ms / 136ms | 66.1ms / 172ms | 47.5ms | 102.1ms | 23.1 | 53.7 | 0 / 0 |

## Desktop Warm Cache (repeat visit, median of 5 runs)

| Route | Datastar LCP | Remix 3 LCP | Delta |
| :--- | ---: | ---: | ---: |
| Home | 92ms | 112ms | +20ms |
| Collection | 72ms | 88ms | +16ms |
| Category | 84ms | 108ms | +24ms |
| Subcategory | 72ms | 100ms | +28ms |
| Product | 76ms | 104ms | +28ms |

## Mobile Throttled (390x844, 4x CPU, Fast 4G 10Mbps/40ms RTT, median of 5 runs)

| Route | Datastar LCP (LCP−TTFB) | Remix 3 LCP (LCP−TTFB) | TBT (A/B) | CLS (A/B) |
| :--- | ---: | ---: | :---: | :---: |
| Home | 152ms (76.4ms) | 188ms (116ms) | 0ms / 1ms | 0 / 0 |
| Category | 148ms (84.4ms) | 176ms (104.6ms) | 0ms / 0ms | 0 / 0 |
| Product | 164ms (85.6ms) | 184ms (118ms) | 0ms / 0ms | 0 / 0 |

## Interactive INP (Search + Theme Toggle + Add to Cart)

| Device | Datastar max / median | Remix 3 max / median |
| :--- | ---: | ---: |
| Desktop | 16ms / 16ms | 32ms / 16ms |
| Mobile (4x CPU) | 24ms / 16ms | 16ms / 16ms |
