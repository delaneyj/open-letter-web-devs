#!/usr/bin/env bash
# Publish the letter (built from the committed tree) to a VM with Docker, served by Caddy on :8000.
# The live copy runs behind the exe.dev HTTPS proxy: https://open-letter.exe.xyz/
#
#   open-letter/deploy-vm.sh          VM=open-letter.exe.xyz
set -euo pipefail
cd "$(dirname "$0")/.."
VM="${VM:-open-letter.exe.xyz}"
out=$(nix build "git+file://$PWD?ref=$(git rev-parse --abbrev-ref HEAD)#open-letter" --no-link --print-out-paths)
tar -C "$out" -chf - . | ssh -o BatchMode=yes "$VM" '
  set -e
  sudo rm -rf /srv/letter.new && sudo mkdir -p /srv/letter.new /srv/caddy
  sudo tar -C /srv/letter.new -xf - && sudo chmod -R a+rX /srv/letter.new
  sudo rm -rf /srv/letter.old; [ -d /srv/letter ] && sudo mv /srv/letter /srv/letter.old; sudo mv /srv/letter.new /srv/letter
  printf ":8000 {\n\tencode zstd gzip\n\troot * /srv/letter\n\tfile_server\n}\n" | sudo tee /srv/caddy/Caddyfile >/dev/null
  sudo docker rm -f letter >/dev/null 2>&1 || true
  sudo docker run -d --name letter --restart unless-stopped -p 8000:8000 \
    -v /srv/letter:/srv/letter:ro -v /srv/caddy/Caddyfile:/etc/caddy/Caddyfile:ro caddy:2-alpine >/dev/null'
curl -sf -o /dev/null -w "https://${VM}/ %{http_code}\n" "https://${VM}/"
