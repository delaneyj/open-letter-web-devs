#!/usr/bin/env bash
# Lines of code of each store, every feature, the same rules for all three (tokei code lines, so
# comments and blank lines are out). Counted from the committed tree of this repository and of the
# pinned Remix checkout.
#
#   Counted:   server code, pages and templates, styles, own client scripts, SQL schema/queries, seed
#   Excluded:  tests, generated code (*_templ.go, sql/zz), vendored libraries (datastar.js, cobe.js),
#              deployment, benchmark and documentation files
#
#   bench/loc.sh
set -euo pipefail
cd "$(dirname "$0")/.."
tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT
git archive HEAD data-faster-go datastar-js | tar -x -C "$tmp"
(cd remix && git archive HEAD demos/starmaster) | tar -x -C "$tmp"
cd "$tmp"

go_files=$(find data-faster-go -type f \( -name '*.go' -o -name '*.templ' -o -name '*.sql' -o -name '*.css' \
  -o -name 'analytics-globe.js' \) ! -name '*_templ.go' ! -name '*_test.go' ! -path 'data-faster-go/sql/zz/*' \
  ! -path 'data-faster-go/bin/*')
bun_files="$(find datastar-js/src -type f) datastar-js/public/analytics-globe.js datastar-js/scripts/seed.ts"
remix_files="$(find demos/starmaster/app -type f) demos/starmaster/server.ts \
  $(find demos/starmaster/db/migrations -type f) demos/starmaster/scripts/seed.ts"

for store in go bun remix; do
  files_var="${store}_files"
  # shellcheck disable=SC2086
  code=$(tokei ${!files_var} -o json | jq '.Total.code')
  printf '%-6s %6s\n' "$store" "$code"
done
