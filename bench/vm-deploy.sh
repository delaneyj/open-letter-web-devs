#!/usr/bin/env bash
# Push one storefront to its own Linux VM with systemd (the live demos use exe.dev's stock image):
# copy only that store's Nix closure
# into the VM's /nix/store over ssh, install it as the systemd unit app.service on :8000, start it,
# and wait until it answers. Builds from the committed tree.
#
#   bench/vm-deploy.sh go <ssh host>        (store: go, tuned or remix)
set -euo pipefail
cd "$(dirname "$0")/.."
store="$1"
vm="$2"
ref=$(git rev-parse --abbrev-ref HEAD)
out=$(nix build "git+file://$PWD?ref=$ref#vm-$store" --no-link --print-out-paths)
bin="$out/bin/starmaster-$store"
echo "pushing $(nix path-info -S "$out" | awk '{printf "%.0f MB", $2/1e6}') closure of $store to $vm"
# Only the paths the VM does not have yet.
have=$(ssh -n -o BatchMode=yes "$vm" 'ls /nix/store 2>/dev/null' || true)
need=$(nix-store -qR "$out" | while read -r p; do grep -qxF "${p#/nix/store/}" <<<"$have" || echo "$p"; done)
if [ -n "$need" ]; then
  tar -cf - $need | ssh -o BatchMode=yes "$vm" 'sudo tar -xf - -C /'
fi
ssh -o BatchMode=yes "$vm" "sudo tee /etc/systemd/system/app.service >/dev/null" <<EOF
[Unit]
Description=StarMaster storefront ($store)
After=network-online.target
Wants=network-online.target

[Service]
ExecStart=$bin
Restart=always
RestartSec=2
StateDirectory=starmaster
WorkingDirectory=/var/lib/starmaster

[Install]
WantedBy=multi-user.target
EOF
ssh -n -o BatchMode=yes "$vm" 'sudo systemctl daemon-reload && sudo systemctl enable app.service >/dev/null 2>&1 && sudo systemctl restart app.service
  for i in $(seq 1 300); do [ "$(curl -s -o /dev/null -w "%{http_code}" --max-time 5 http://127.0.0.1:8000/)" = 200 ] && { echo "up after ~$((i*2))s"; exit 0; }; sleep 2; done
  echo "not answering"; sudo journalctl -u app.service -n 20 --no-pager; exit 1'
