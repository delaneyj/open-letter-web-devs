{
  description = "Open letter to web developers: StarMaster on Remix 3 (Node) vs Datastar (Bun) vs Datastar (Go)";

  inputs = {
    nixpkgs.url = "github:NixOS/nixpkgs/nixpkgs-unstable";
    # Playwright's browser builds must match the npm package exactly. The Remix monorepo pins
    # playwright 1.63.0; this is the last nixpkgs commit with playwright-driver 1.63.0
    # (the next one, ed3ab557, bumps it to 1.64.1). Bump together with remix's lockfile.
    nixpkgs-playwright.url = "github:NixOS/nixpkgs/1e7da2489c0ba3a06bceec1b444fbc02c5223ab1";
    # The deployed Remix 3 demo: the PR #12513 commit that was benchmarked.
    remix-src = {
      url = "github:remix-run/remix/642b1b0abb0c2c22c21ede4a5bb6bdc846be8cb8";
      flake = false;
    };
  };

  outputs = { self, nixpkgs, nixpkgs-playwright, remix-src }:
    let
      systems = [ "x86_64-linux" "aarch64-linux" "x86_64-darwin" "aarch64-darwin" ];
      forAll = f: nixpkgs.lib.genAttrs systems (system: f nixpkgs.legacyPackages.${system});

      runtime = pkgs: with pkgs; [
        bun          # >= 1.4.3 (StarMaster runtime + Remix engine floor)
        nodejs_24    # >= 24.3 (Remix demo uses node:sqlite)
        pnpm_10      # Remix monorepo package manager
        git unzip curl sqlite jq coreutils gnused procps util-linux iproute2
        oha k6       # HTTP load generators
      ];

      # Chromium + chromium_headless_shell (what headless launch() uses since 1.49); no
      # Firefox/WebKit. Patched for NixOS by nixpkgs.
      playwrightBrowsers = pkgs:
        nixpkgs-playwright.legacyPackages.${pkgs.stdenv.hostPlatform.system}.playwright-driver.browsers.override {
          withFirefox = false;
          withWebkit = false;
          withChromiumHeadlessShell = true;
        };
      playwrightEnv = pkgs: {
        PLAYWRIGHT_BROWSERS_PATH = "${playwrightBrowsers pkgs}";
        PLAYWRIGHT_SKIP_BROWSER_DOWNLOAD = "1";
        PLAYWRIGHT_SKIP_VALIDATE_HOST_REQUIREMENTS = "true";
      };

      mkScripts = pkgs:
        let
          path = pkgs.lib.makeBinPath (runtime pkgs);
          pwExports = pkgs.lib.concatStringsSep "\n"
            (pkgs.lib.mapAttrsToList (k: v: "export ${k}=${v}") (playwrightEnv pkgs));
          common = ''
            set -euo pipefail
            export PATH=${path}:$PATH
            ROOT="''${REVOLT_ROOT:-$PWD}"
            [ -f "$ROOT/flake.nix" ] || { echo "run from the flake root (or set REVOLT_ROOT)"; exit 1; }
            DM="$ROOT/starmaster"                   # Datastar fork
            DT="$ROOT/datastar-js"                  # Datastar on Bun: the tuned StarMaster
            DG="$ROOT/data-faster-go"               # Datastar on Go
            GO_PORT="''${GO_PORT:-3347}"
            DT_PORT="''${DT_PORT:-3346}"
            RX="$ROOT/remix"                        # remix-run/remix @ PR #12513
            RXD="$RX/demos/starmaster"
            ZIP="$ROOT/data/data.zip"               # shared NextFaster dump (~70 MB)
            DM_PORT="''${DM_PORT:-3344}"
            RX_PORT="''${RX_PORT:-44101}"
          '';
          w = name: body: pkgs.writeShellScriptBin name (common + body);
        in rec {
          fetch = w "revolt-fetch" ''
            [ -d "$DM/.git" ] || git clone --depth 1 https://github.com/aerojeyenth/StarMaster "$DM"
            # The Remix demo at the commit the letter measures (remix-run/remix#12513).
            [ -d "$RX/.git" ] || { git clone --filter=blob:none https://github.com/remix-run/remix "$RX" &&
              git -C "$RX" checkout -q 642b1b0abb0c2c22c21ede4a5bb6bdc846be8cb8; }
            mkdir -p "$ROOT/data"
            if [ ! -s "$ZIP" ]; then
              curl -fL --retry 3 -o "$ZIP.part" \
                https://media.githubusercontent.com/media/ethanniser/NextFaster/main/data/data.zip
              mv "$ZIP.part" "$ZIP"
            fi
          '';

          install = w "revolt-install" ''
            (cd "$DM" && bun install --frozen-lockfile)
            ${pwExports}
            (cd "$RX" && pnpm install --frozen-lockfile --filter starmaster-demo...)
          '';

          seed = w "revolt-seed" ''
            # Same 1,008,768-SKU dump for both. SEED_PRODUCT_LIMIT=5000 for a quick run.
            (cd "$DM" && SEED_ZIP_PATH="$ZIP" SEED_SQL_PATH=/nonexistent \
               SEED_MIRROR_IMAGES="''${SEED_MIRROR_IMAGES:-true}" WARM_IMAGE_CACHE="''${WARM_IMAGE_CACHE:-true}" \
               bun scripts/seed.ts) &
            (cd "$RXD" && SEED_ZIP_PATH="$ZIP" node --import remix/node-tsx scripts/seed.ts) &
            wait
          '';

          setup = w "revolt-setup" ''
            ${fetch}/bin/revolt-fetch
            ${install}/bin/revolt-install
            ${seed}/bin/revolt-seed
          '';

          datastar = w "revolt-datastar" ''
            cd "$DM"
            export PORT="$DM_PORT" NODE_ENV=production AUTO_SEED=false \
                   WARM_IMAGE_CACHE_ON_BOOT=false STATIC_CDN_BASE_URL= IMAGE_CDN_BASE_URL=
            exec bun src/index.ts
          '';

          tuned = w "revolt-tuned" ''
            [ -e "$DT/node_modules" ] || (cd "$DT" && bun install --frozen-lockfile)
            [ -s "$DT/data/starmaster.db" ] || { mkdir -p "$DT/data"; sqlite3 "$DM/data/starmaster.db" ".backup $DT/data/starmaster.db"; }
            cd "$DT"
            export PORT="$DT_PORT" NODE_ENV=production AUTO_SEED=false \
                   WARM_IMAGE_CACHE_ON_BOOT=false STATIC_CDN_BASE_URL= IMAGE_CDN_BASE_URL=
            exec bun src/index.ts
          '';

          go = w "revolt-go" ''
            cd "$DG"
            [ -x bin/data-faster-go ] || nix develop path:. -c sh -c './generate.sh && go build -o bin/data-faster-go .'
            exec ./bin/data-faster-go -listen "127.0.0.1:$GO_PORT"
          '';

          remix = w "revolt-remix" ''
            cd "$RXD"
            export PORT="$RX_PORT" NODE_ENV=production
            exec node --import remix/node-tsx server.ts
          '';

          up = w "revolt-up" ''
            trap 'kill 0' EXIT INT TERM
            ${datastar}/bin/revolt-datastar 2>&1 | sed 's/^/[datastar] /' &
            ${tuned}/bin/revolt-tuned 2>&1 | sed 's/^/[tuned]    /' &
            ${remix}/bin/revolt-remix 2>&1 | sed 's/^/[remix]    /' &
            ${go}/bin/revolt-go 2>&1 | sed 's/^/[go]       /' &
            wait
          '';

          cwv = w "revolt-cwv" ''
            # Remix PR's Playwright + CDP Core Web Vitals suite, "datastar" side = tuned build.
            #   nix run .#cwv -- --runs=5     (flags pass through: --skip-mobile, --skip-inp, --json)
            ${pwExports}
            cd "$RXD"
            exec node --import remix/node-tsx scripts/bench.ts \
              --datastar="http://127.0.0.1:$DT_PORT" --remix="http://127.0.0.1:$RX_PORT" "$@"
          '';
        };
    in {
      packages = forAll (pkgs: mkScripts pkgs // {
        open-letter = pkgs.callPackage ./nix/open-letter.nix { };
        data-faster-go = pkgs.callPackage ./nix/data-faster-go.nix { };
        starmaster-tuned = pkgs.callPackage ./nix/starmaster-tuned.nix { src = pkgs.lib.cleanSource ./datastar-js; };
        remix-starmaster = pkgs.callPackage ./nix/remix-starmaster.nix { src = remix-src; };
      } // (let self' = self.packages.${pkgs.stdenv.hostPlatform.system}; in
        # Container image with all three storefronts; STORE picks one (nix/image.nix).
        import ./nix/image.nix { inherit pkgs remix-src; lib = pkgs.lib; packages = self'; }
        # exe.dev VMs: one start script per store, pushed by bench/vm-deploy.sh (nix/vm.nix).
        // import ./nix/vm.nix { inherit pkgs remix-src; lib = pkgs.lib; packages = self'; }));

      # The letter and the three storefronts on one host (see nix/module.nix).
      nixosModules.default = import ./nix/module.nix { inherit self; };

      apps = forAll (pkgs:
        let s = mkScripts pkgs;
            app = n: { type = "app"; program = "${s.${n}}/bin/revolt-${n}"; };
        in {
          default = app "up";
          fetch = app "fetch"; install = app "install"; seed = app "seed"; setup = app "setup";
          datastar = app "datastar"; tuned = app "tuned"; go = app "go"; remix = app "remix"; up = app "up"; cwv = app "cwv";
        });

      devShells = forAll (pkgs: {
        default = pkgs.mkShell {
          packages = runtime pkgs ++ builtins.attrValues (mkScripts pkgs);
          env = playwrightEnv pkgs;
          shellHook = ''export REVOLT_ROOT="$PWD"'';
        };
      });
    };
}
