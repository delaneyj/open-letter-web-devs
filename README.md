# An open letter to web framework authors

The letter, the three StarMaster stores it compares, and the scripts and raw results behind its
numbers. The letter is at https://open-letter-web-devs.stardustdb.com/ (source: `open-letter/index.html`).

| Directory | What it is |
| --- | --- |
| `data-faster-go/` | Datastar on Go: a port of StarMaster with templ and SQLite |
| `datastar-js/` | Datastar on Bun: aerojeyenth's StarMaster, changed to send the Remix demo's HTML and CSS |
| (fetched) | Remix 3: the demo of remix-run/remix#12513 at commit `642b1b0`, pinned in `flake.nix` |
| `nix/` | Nix packages: the stores, one container image with all three (`image.nix`), per-store start scripts (`vm.nix`) |
| `bench/` | The measurement scripts |
| `results/` | The raw results that the letter cites |
| `open-letter/` | The letter and its charts |

## Reproduce

Everything builds with [Nix](https://nixos.org) (flakes enabled).

**Run the stores locally.** `nix run .#setup` fetches the catalog and seeds the databases, then
`nix run .#up` runs the three stores (Bun on :3346, Remix on :44101, Go on :3347) and
aerojeyenth's original StarMaster (:3344).

**Core Web Vitals.** With the stores up, `nix run .#cwv` runs the Remix team's benchmark
(`demos/starmaster/scripts/bench.ts`, unchanged) for the Bun store against Remix, and
`nix run .#cwv -- --datastar=http://127.0.0.1:3347` for the Go store.

**Load on one vCPU.** `nix build .#image` builds a container image with all three stores; the
`STORE` variable (`go`, `tuned` or `remix`) selects the one that runs. On a Linux VM with 2 vCPUs
and Docker, run the image as a container named `store` pinned to vCPU 0
(`docker run -d --name store --cpuset-cpus=0 --memory=6g -e STORE=go -v /data:/data -p 8080:8080 starmaster:latest`),
then from your machine:

    VM=<ssh host> STORE=go bench/vm-ramp.sh

It runs oha on vCPU 1 against the store over localhost, from 1 to 2,048 connections, and records
requests per second, latency, errors, CPU and memory on the VM. `bench/charts.py` draws the charts.

**JavaScript per page.** `node bench/js-all.mjs <base-url> <label>` loads 11 pages in Chrome with a
cold cache and records every script and its compressed size.

**Lines of code.** `bench/loc.sh` counts every feature of each store with the same rules.

**Parity.** `bench/parity.mjs` compares the DOM and screenshots of each store's pages with Remix.

**Host it yourself.** The live stores are not hosted. `bench/vm-deploy.sh <store> <ssh host>` installs one store on a VM with systemd
(the Nix closure of that store only, as `app.service` on :8000).

## License

MIT (`LICENSE`). See `NOTICE` for the work of others in this repository.
