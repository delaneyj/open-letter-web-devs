Comparing:
  - Datastar: http://127.0.0.1:18080
  - Remix 3:  http://127.0.0.1:18080
Warming up origins across 5 shared routes...
Skipping host requirements validation logic because `PLAYWRIGHT_SKIP_VALIDATE_HOST_REQUIREMENTS` env variable is set.

## Desktop Cold Cache (1440x900, median of 5 interleaved runs)

| Route | Datastar TTFB / LCP | Remix 3 TTFB / LCP | Datastar LCP−TTFB | Remix 3 LCP−TTFB | Datastar JS KB | Remix 3 JS KB | CLS (A/B) |
| :--- | ---: | ---: | ---: | ---: | ---: | ---: | :---: |
| Home | 617.1ms / 688ms | 970.9ms / 1044ms | 70.9ms | 69.2ms | 52.3 | 52.3 | 0 / 0 |
| Collection | 386.3ms / 440ms | 361.6ms / 416ms | 55.5ms | 54.4ms | 52.3 | 52.3 | 0 / 0 |
| Category | 413.2ms / 476ms | 425.9ms / 492ms | 65.9ms | 65.6ms | 52.3 | 52.3 | 0 / 0 |
| Subcategory | 486.5ms / 544ms | 446.1ms / 500ms | 55ms | 57.6ms | 52.3 | 52.3 | 0 / 0 |
| Product | 473.7ms / 1040ms | 435.6ms / 940ms | 563.5ms | 496.3ms | 53.7 | 53.7 | 0 / 0 |

## Desktop Warm Cache (repeat visit, median of 5 runs)

| Route | Datastar LCP | Remix 3 LCP | Delta |
| :--- | ---: | ---: | ---: |
| Home | 788ms | 680ms | -108ms |
| Collection | 408ms | 384ms | -24ms |
| Category | 464ms | 536ms | +72ms |
| Subcategory | 448ms | 448ms | +0ms |
| Product | 520ms | 496ms | -24ms |

## Mobile Throttled (390x844, 4x CPU, Fast 4G 10Mbps/40ms RTT, median of 5 runs)

| Route | Datastar LCP (LCP−TTFB) | Remix 3 LCP (LCP−TTFB) | TBT (A/B) | CLS (A/B) |
| :--- | ---: | ---: | :---: | :---: |
| Home | 804ms (109.4ms) | 828ms (112.4ms) | 0ms / 0ms | 0 / 0 |
| Category | 612ms (96.6ms) | 600ms (97.3ms) | 0ms / 0ms | 0 / 0 |
| Product | 1140ms (616.7ms) | 1128ms (694.2ms) | 0ms / 0ms | 0 / 0 |

## Interactive INP (Search + Theme Toggle + Add to Cart)

| Device | Datastar max / median | Remix 3 max / median |
| :--- | ---: | ---: |
| Desktop | 24ms / 16ms | 24ms / 16ms |
| Mobile (4x CPU) | 16ms / 16ms | 16ms / 16ms |
