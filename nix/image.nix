# One container image with all three storefronts; STORE picks which one runs:
#
#   STORE=go      Datastar, Go
#   STORE=tuned   Datastar, Bun
#   STORE=remix   Remix 3, Node
#
# State lives on a volume at /data. The entrypoint does what the NixOS module's service does:
# download the NextFaster data.zip once, seed the store's SQLite database once, then become the
# server on :8080.
#
#   nix build .#image      (docker-archive tarball; docker load < result)
{
  pkgs,
  lib,
  packages,
  remix-src,
}:
let
  state = "/data";
  zip = "${state}/data.zip";
  port = "8080";

  # The Remix demo keeps sessions and images in demos/starmaster/tmp; this build links it to /data.
  remix = pkgs.callPackage ./remix-starmaster.nix {
    src = remix-src;
    stateDir = state;
  };
  go = lib.getExe packages.data-faster-go;

  entry = pkgs.writeShellScript "storefront" ''
    set -eu
    export PATH=${lib.makeBinPath [ pkgs.coreutils pkgs.curl pkgs.bash ]}
    case "''${STORE:-}" in
      go)
        db=${state}/data-faster.db
        seed() { ${go} -db "$db" -seed ${zip}; }
        start() { exec ${go} -db "$db" -listen 0.0.0.0:${port}; }
        ;;
      tuned)
        db=${state}/starmaster.db
        export DATA_DIR=${state} DATABASE_PATH="$db" ORIGINALS_DIR=${state}/originals \
          IMAGE_CACHE_DIR=${state}/img-cache WARM_IMAGE_CACHE_ON_BOOT=false WARM_IMAGE_CACHE=false
        seed() { ${lib.getExe' packages.starmaster-tuned "starmaster-tuned-seed"}; }
        start() { exec ${lib.getExe packages.starmaster-tuned}; }
        ;;
      remix)
        db=${state}/starmaster.sqlite
        export DATABASE_PATH="$db"
        mkdir -p ${state}/tmp
        seed() { ${lib.getExe' remix "remix-starmaster-seed"}; }
        start() { exec ${lib.getExe remix}; }
        ;;
      *)
        echo "set STORE to go, tuned or remix" >&2
        exit 64
        ;;
    esac

    mkdir -p ${state}
    if [ ! -s ${zip} ]; then
      curl -fL --retry 3 -o ${zip}.part \
        https://media.githubusercontent.com/media/ethanniser/NextFaster/main/data/data.zip
      mv ${zip}.part ${zip}
    fi
    # The marker is written only after a seed succeeds; an interrupted seed starts again.
    if [ ! -e "$db.seeded" ]; then
      rm -f "$db" "$db-wal" "$db-shm"
      seed
      touch "$db.seeded"
    fi
    start
  '';
in
{
  image = pkgs.dockerTools.buildLayeredImage {
    name = "starmaster";
    tag = "latest";
    contents = [
      pkgs.bash
      pkgs.coreutils
      pkgs.curl
      pkgs.cacert
      pkgs.dockerTools.fakeNss
    ];
    extraCommands = "mkdir -p tmp && chmod 1777 tmp";
    config = {
      Entrypoint = [ "${entry}" ];
      ExposedPorts."${port}/tcp" = { };
      Env = [
        "PORT=${port}"
        "NODE_ENV=production"
        "SEED_ZIP_PATH=${zip}"
        "SSL_CERT_FILE=${pkgs.cacert}/etc/ssl/certs/ca-bundle.crt"
      ];
    };
  };
}
