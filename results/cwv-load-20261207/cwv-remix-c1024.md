Comparing:
  - Datastar: http://127.0.0.1:18080
  - Remix 3:  http://127.0.0.1:18080
Warming up origins across 5 shared routes...
Skipping host requirements validation logic because `PLAYWRIGHT_SKIP_VALIDATE_HOST_REQUIREMENTS` env variable is set.
node:internal/modules/run_main:107
    triggerUncaughtException(
    ^

page.goto: Timeout 30000ms exceeded.
Call log:
[2m  - navigating to "http://127.0.0.1:18080/", waiting until "load"[22m

    at measureLoad (/home/delaney/repos/remix-revolt/remix/demos/starmaster/scripts/bench.ts:321:14)
    at async main (/home/delaney/repos/remix-revolt/remix/demos/starmaster/scripts/bench.ts:572:13)
    at async <anonymous> (/home/delaney/repos/remix-revolt/remix/demos/starmaster/scripts/bench.ts:649:1) {
  log: [
    '  - navigating to "http://127.0.0.1:18080/", waiting until "load"'
  ],
  name: 'TimeoutError'
}

Node.js v24.22.3
