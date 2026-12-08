#!/usr/bin/env bash
# Server-side ramp on one Linux VM with 2 vCPUs and Docker (the letter used exe.dev): the store runs
# in Docker pinned to vCPU 0, oha runs
# pinned to vCPU 1 against it on localhost, so every number is measured inside the VM:
#   - requests per second, latency percentiles and errors: oha, over loopback (no network, no proxy)
#   - CPU: vCPU 0 busy time from /proc/stat (the store plus the kernel's network work for its
#     sockets), and the store's own cgroup CPU time
#   - memory: the store's anonymous memory (cgroup memory.stat "anon": heap and stacks, no file
#     cache), sampled every 0.5 s, peak per level
#
# Run here; it drives the VM over ssh and writes server-<app>-c<conns>.json locally:
#   VM=<ssh host> STORE=go bench/vm-ramp.sh        OUT=results/vm-<date> SECONDS_PER=15
#   (the VM runs the image from `nix build .#image` as the container "store", with STORE set)
set -euo pipefail
cd "$(dirname "$0")/.."
VM="${VM:?set VM to the ssh host of the test VM}"
STORE="${STORE:?set STORE to go, tuned or remix}"
LOADS="${LOADS:-1 4 8 16 32 64 128 256 512 1024 2048}"
SECONDS_PER="${SECONDS_PER:-15}"
OUT="${OUT:-results/vm-$(date +%Y%m%d)}"
mkdir -p "$OUT"
ROUTES=(/ /art-books-and-educational-materials /products/anatomy-and-figure-drawing
  /products/anatomy-and-figure-drawing/3d-anatomy-models
  /products/drawing-accessories/Zipper-Cases/canvas-zipper-tool-bag)

printf "http://127.0.0.1:8080%s\n" "${ROUTES[@]}" | ssh -o BatchMode=yes "$VM" "cat > /tmp/urls.txt"
ssh -n -o BatchMode=yes "$VM" "command -v jq >/dev/null || sudo apt-get install -y -qq jq >/dev/null"
for c in $LOADS; do
  ssh -o BatchMode=yes "$VM" "C=$c S=$SECONDS_PER bash -s" > "$OUT/server-$STORE-c$c.json" <<'REMOTE'
set -eu
cg=/sys/fs/cgroup/system.slice/docker-$(sudo docker inspect -f '{{.Id}}' store).scope
cpu0() { awk '/^cpu0 /{print $2+$3+$4+$7+$8, $5+$6}' /proc/stat; }
read b1 i1 < <(cpu0); u1=$(awk '/usage_usec/{print $2}' $cg/cpu.stat); t1=$(date +%s%N)
peak=0
( while :; do awk '/^anon /{print $2}' $cg/memory.stat; sleep 0.5; done ) > /tmp/mem.txt & sampler=$!
sudo docker run --rm --network host --cpuset-cpus=1 -v /tmp/urls.txt:/urls.txt:ro ghcr.io/hatoo/oha:latest \
  --no-tui --output-format json -z ${S}s -c $C -H 'Accept-Encoding: br, gzip' --urls-from-file /urls.txt > /tmp/oha.json
kill $sampler
read b2 i2 < <(cpu0); u2=$(awk '/usage_usec/{print $2}' $cg/cpu.stat); t2=$(date +%s%N)
peak=$(sort -n /tmp/mem.txt | tail -1)
jq -c --argjson c $C --argjson busy $((b2-b1)) --argjson idle $((i2-i1)) --argjson us $((u2-u1)) \
  --argjson ns $((t2-t1)) --argjson peak ${peak:-0} '
  (.statusCodeDistribution // {}) as $s
  | ([$s | to_entries[] | select(.key | startswith("2")) | .value] | add // 0) as $ok
  | (([(.errorDistribution // {}) | to_entries[] | select(.key | test("deadline") | not) | .value] | add // 0)
     + ([$s | to_entries[] | select(.key | startswith("2") | not) | .value] | add // 0)) as $bad
  | {conns: $c, seconds: (.summary.total * 100 | round / 100), rps: ($ok / .summary.total | floor),
     error_pct: (if ($ok + $bad) > 0 then (10000 * $bad / ($ok + $bad) | round / 100) else 100 end),
     p50_ms: (.latencyPercentiles.p50 * 100000 | round / 100), p95_ms: (.latencyPercentiles.p95 * 100000 | round / 100),
     p99_ms: (.latencyPercentiles.p99 * 100000 | round / 100),
     cpu_cores: ($busy / ($busy + $idle) * 1000 | round / 1000),
     store_cgroup_cores: ($us * 1000 / $ns * 1000 | round / 1000),
     rss_peak_mb: ($peak / 1048576 | round)}' /tmp/oha.json
REMOTE
  echo "$STORE c=$c $(cat "$OUT/server-$STORE-c$c.json")"
  sleep 3
done
