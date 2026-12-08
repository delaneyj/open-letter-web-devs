Comparing:
  - Datastar: http://127.0.0.1:18080
  - Remix 3:  http://127.0.0.1:18080
Warming up origins across 5 shared routes...
Skipping host requirements validation logic because `PLAYWRIGHT_SKIP_VALIDATE_HOST_REQUIREMENTS` env variable is set.

## Desktop Cold Cache (1440x900, median of 5 interleaved runs)

| Route | Datastar TTFB / LCP | Remix 3 TTFB / LCP | Datastar LCP−TTFB | Remix 3 LCP−TTFB | Datastar JS KB | Remix 3 JS KB | CLS (A/B) |
| :--- | ---: | ---: | ---: | ---: | ---: | ---: | :---: |
| Home | 4785.4ms / 4852ms | 5237ms / 5308ms | 68.4ms | 70ms | 52.3 | 52.3 | 0 / 0 |
| Collection | 2103.8ms / 2160ms | 1963.9ms / 2020ms | 55.6ms | 53.8ms | 52.3 | 52.3 | 0 / 0 |
| Category | 4341.4ms / 4408ms | 4104.8ms / 4168ms | 64.1ms | 65ms | 52.3 | 52.3 | 0 / 0 |
| Subcategory | 2400.6ms / 2456ms | 1939.8ms / 1996ms | 56.7ms | 56.2ms | 52.3 | 52.3 | 0 / 0 |
| Product | 2092.1ms / 4604ms | 2166.8ms / 4404ms | 2581.9ms | 2252ms | 53.7 | 53.7 | 0 / 0 |

## Desktop Warm Cache (repeat visit, median of 5 runs)

| Route | Datastar LCP | Remix 3 LCP | Delta |
| :--- | ---: | ---: | ---: |
| Home | 2628ms | 3276ms | +648ms |
| Collection | 1628ms | 1676ms | +48ms |
| Category | 2320ms | 2164ms | -156ms |
| Subcategory | 1828ms | 1884ms | +56ms |
| Product | 1972ms | 2272ms | +300ms |

## Mobile Throttled (390x844, 4x CPU, Fast 4G 10Mbps/40ms RTT, median of 5 runs)

| Route | Datastar LCP (LCP−TTFB) | Remix 3 LCP (LCP−TTFB) | TBT (A/B) | CLS (A/B) |
| :--- | ---: | ---: | :---: | :---: |
| Home | 3348ms (105.9ms) | 3552ms (110.4ms) | 0ms / 0ms | 0 / 0 |
| Category | 2244ms (101.4ms) | 2356ms (102.2ms) | 0ms / 0ms | 0 / 0 |
| Product | 4928ms (2306.7ms) | 4836ms (2568.3ms) | 0ms / 0ms | 0 / 0 |

## Interactive INP (Search + Theme Toggle + Add to Cart)

| Device | Datastar max / median | Remix 3 max / median |
| :--- | ---: | ---: |
| Desktop | 24ms / 16ms | 24ms / 16ms |
| Mobile (4x CPU) | 24ms / 16ms | 16ms / 16ms |
