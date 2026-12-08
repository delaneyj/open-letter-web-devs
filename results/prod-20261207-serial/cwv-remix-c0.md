Comparing:
  - Datastar: https://remix.open-letter-web-devs.stardustdb.com
  - Remix 3:  https://remix.open-letter-web-devs.stardustdb.com
Warming up origins across 5 shared routes...

## Desktop Cold Cache (1440x900, median of 3 interleaved runs)

| Route | Datastar TTFB / LCP | Remix 3 TTFB / LCP | Datastar LCP−TTFB | Remix 3 LCP−TTFB | Datastar JS KB | Remix 3 JS KB | CLS (A/B) |
| :--- | ---: | ---: | ---: | ---: | ---: | ---: | :---: |
| Home | 203.7ms / 832ms | 206.5ms / 828ms | 628.3ms | 625.7ms | 47.4 | 47.4 | 0 / 0 |
| Collection | 200.3ms / 816ms | 205.3ms / 852ms | 619.4ms | 645.5ms | 47.4 | 47.4 | 0 / 0 |
| Category | 199.7ms / 828ms | 201ms / 836ms | 628.5ms | 638.5ms | 47.4 | 47.4 | 0 / 0 |
| Subcategory | 202.8ms / 820ms | 198.4ms / 828ms | 618.8ms | 632.7ms | 47.4 | 47.4 | 0 / 0 |
| Product | 196.7ms / 1020ms | 198.9ms / 976ms | 812ms | 783.7ms | 48.6 | 48.6 | 0 / 0 |

## Desktop Warm Cache (repeat visit, median of 3 runs)

| Route | Datastar LCP | Remix 3 LCP | Delta |
| :--- | ---: | ---: | ---: |
| Home | 280ms | 276ms | -4ms |
| Collection | 252ms | 260ms | +8ms |
| Category | 260ms | 268ms | +8ms |
| Subcategory | 248ms | 248ms | +0ms |
| Product | 256ms | 248ms | -8ms |

## Mobile Throttled (390x844, 4x CPU, Fast 4G 10Mbps/40ms RTT, median of 3 runs)

| Route | Datastar LCP (LCP−TTFB) | Remix 3 LCP (LCP−TTFB) | TBT (A/B) | CLS (A/B) |
| :--- | ---: | ---: | :---: | :---: |
| Home | 848ms (637ms) | 864ms (651.2ms) | 0ms / 0ms | 0 / 0 |
| Category | 884ms (667.5ms) | 872ms (658.5ms) | 0ms / 0ms | 0 / 0 |
| Product | 1004ms (805.5ms) | 988ms (793.4ms) | 0ms / 0ms | 0 / 0 |

## Interactive INP (Search + Theme Toggle + Add to Cart)

| Device | Datastar max / median | Remix 3 max / median |
| :--- | ---: | ---: |
| Desktop | 24ms / 16ms | 24ms / 16ms |
| Mobile (4x CPU) | 16ms / 16ms | 16ms / 16ms |
