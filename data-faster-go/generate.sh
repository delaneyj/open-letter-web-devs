#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"
mkdir -p bin
go build -o bin/sqlc-gen-zombiezen github.com/delaneyj/toolbelt/sqlc-gen-zombiezen
export PATH="$PWD/bin:$PATH"
(cd sql && sqlc generate)
go tool templ generate
