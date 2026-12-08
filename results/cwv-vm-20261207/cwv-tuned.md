warning: Git tree '/home/delaney/repos/remix-revolt' is dirty
Comparing:
  - Datastar: http://127.0.0.1:18081
  - Remix 3:  http://127.0.0.1:18082
Warming up origins across 5 shared routes...
Skipping host requirements validation logic because `PLAYWRIGHT_SKIP_VALIDATE_HOST_REQUIREMENTS` env variable is set.

## Desktop Cold Cache (1440x900, median of 5 interleaved runs)

| Route | Datastar TTFB / LCP | Remix 3 TTFB / LCP | Datastar LCP−TTFB | Remix 3 LCP−TTFB | Datastar JS KB | Remix 3 JS KB | CLS (A/B) |
| :--- | ---: | ---: | ---: | ---: | ---: | ---: | :---: |
| Home | 67.9ms / 136ms | 75.1ms / 148ms | 68.1ms | 72.9ms | 23.1 | 52.3 | 0 / 0 |
| Collection | 68.2ms / 120ms | 69.6ms / 124ms | 51.8ms | 54.4ms | 23.1 | 52.3 | 0 / 0 |
| Category | 67.1ms / 128ms | 70ms / 132ms | 62ms | 62.9ms | 23.1 | 52.3 | 0 / 0 |
| Subcategory | 68.1ms / 124ms | 71.2ms / 128ms | 54.4ms | 56.8ms | 23.1 | 52.3 | 0 / 0 |
| Product | 64.2ms / 176ms | 74.7ms / 172ms | 111.4ms | 95.7ms | 23.1 | 53.7 | 0 / 0 |

## Desktop Warm Cache (repeat visit, median of 5 runs)

| Route | Datastar LCP | Remix 3 LCP | Delta |
| :--- | ---: | ---: | ---: |
| Home | 100ms | 112ms | +12ms |
| Collection | 84ms | 88ms | +4ms |
| Category | 96ms | 108ms | +12ms |
| Subcategory | 84ms | 104ms | +20ms |
| Product | 84ms | 100ms | +16ms |

## Mobile Throttled (390x844, 4x CPU, Fast 4G 10Mbps/40ms RTT, median of 5 runs)

| Route | Datastar LCP (LCP−TTFB) | Remix 3 LCP (LCP−TTFB) | TBT (A/B) | CLS (A/B) |
| :--- | ---: | ---: | :---: | :---: |
| Home | 180ms (118.4ms) | 196ms (122.5ms) | 0ms / 0ms | 0 / 0 |
| Category | 156ms (88.8ms) | 176ms (103.3ms) | 0ms / 0ms | 0 / 0 |
| Product | 196ms (131.2ms) | 192ms (123ms) | 0ms / 0ms | 0 / 0 |

## Interactive INP (Search + Theme Toggle + Add to Cart)

| Device | Datastar max / median | Remix 3 max / median |
| :--- | ---: | ---: |
| Desktop | 24ms / 16ms | 32ms / 16ms |
| Mobile (4x CPU) | 16ms / 16ms | 24ms / 16ms |
