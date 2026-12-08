warning: Git tree '/home/delaney/repos/remix-revolt' is dirty
Comparing:
  - Datastar: http://127.0.0.1:18080
  - Remix 3:  http://127.0.0.1:18080
Warming up origins across 5 shared routes...
Skipping host requirements validation logic because `PLAYWRIGHT_SKIP_VALIDATE_HOST_REQUIREMENTS` env variable is set.

## Desktop Cold Cache (1440x900, median of 5 interleaved runs)

| Route | Datastar TTFB / LCP | Remix 3 TTFB / LCP | Datastar LCP−TTFB | Remix 3 LCP−TTFB | Datastar JS KB | Remix 3 JS KB | CLS (A/B) |
| :--- | ---: | ---: | ---: | ---: | ---: | ---: | :---: |
| Home | 82ms / 144ms | 89.9ms / 148ms | 60.9ms | 61.8ms | 23.1 | 23.1 | 0 / 0 |
| Collection | 84.5ms / 128ms | 80ms / 124ms | 43.5ms | 40.8ms | 23.1 | 23.1 | 0 / 0 |
| Category | 77.9ms / 132ms | 79.8ms / 132ms | 52.9ms | 52.2ms | 23.1 | 23.1 | 0 / 0 |
| Subcategory | 80.4ms / 124ms | 81.3ms / 124ms | 43.2ms | 42.8ms | 23.1 | 23.1 | 0 / 0 |
| Product | 104.9ms / 148ms | 108.9ms / 152ms | 43.9ms | 44.4ms | 23.1 | 23.1 | 0 / 0 |

## Desktop Warm Cache (repeat visit, median of 5 runs)

| Route | Datastar LCP | Remix 3 LCP | Delta |
| :--- | ---: | ---: | ---: |
| Home | 104ms | 100ms | -4ms |
| Collection | 80ms | 88ms | +8ms |
| Category | 96ms | 96ms | +0ms |
| Subcategory | 84ms | 80ms | -4ms |
| Product | 88ms | 88ms | +0ms |

## Mobile Throttled (390x844, 4x CPU, Fast 4G 10Mbps/40ms RTT, median of 5 runs)

| Route | Datastar LCP (LCP−TTFB) | Remix 3 LCP (LCP−TTFB) | TBT (A/B) | CLS (A/B) |
| :--- | ---: | ---: | :---: | :---: |
| Home | 180ms (85.9ms) | 184ms (94.7ms) | 0ms / 0ms | 0 / 0 |
| Category | 164ms (82.2ms) | 168ms (81.2ms) | 0ms / 0ms | 0 / 0 |
| Product | 192ms (85.1ms) | 188ms (72.8ms) | 0ms / 0ms | 0 / 0 |

## Interactive INP (Search + Theme Toggle + Add to Cart)

| Device | Datastar max / median | Remix 3 max / median |
| :--- | ---: | ---: |
| Desktop | 16ms / 16ms | 16ms / 16ms |
| Mobile (4x CPU) | 24ms / 16ms | 24ms / 16ms |
