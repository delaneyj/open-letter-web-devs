# One start script per storefront for a plain Linux VM with systemd (the live demos run on exe.dev). Each script's
# Nix closure holds only that store, so a VM gets only what it runs. The script does what the
# NixOS module's service does: download the NextFaster data.zip once, seed the store's SQLite
# database once, then become the server on :8000.
#
#   nix build .#vm-go .#vm-tuned .#vm-remix      bench/vm-deploy.sh pushes one to its VM
{
  pkgs,
  lib,
  packages,
  remix-src,
}:
let
  state = "/var/lib/starmaster";
  zip = "${state}/data.zip";
  port = "8000";

  # The Remix demo keeps sessions and images in demos/starmaster/tmp; this build links it to state.
  remix = pkgs.callPackage ./remix-starmaster.nix {
    src = remix-src;
    stateDir = state;
  };
  go = lib.getExe packages.data-faster-go;

  storefront =
    {
      name,
      db,
      seed,
      start,
      setup ? "",
    }:
    pkgs.writeShellScriptBin "starmaster-${name}" ''
      set -eu
      export PATH=${lib.makeBinPath [ pkgs.coreutils pkgs.curl pkgs.bash ]}
      export PORT=${port} NODE_ENV=production SEED_ZIP_PATH=${zip}
      export SSL_CERT_FILE=${pkgs.cacert}/etc/ssl/certs/ca-bundle.crt
      mkdir -p ${state}
      cd ${state}
      ${setup}
      if [ ! -s ${zip} ]; then
        curl -fL --retry 3 -o ${zip}.part \
          https://media.githubusercontent.com/media/ethanniser/NextFaster/main/data/data.zip
        mv ${zip}.part ${zip}
      fi
      # The marker is written only after a seed succeeds; an interrupted seed starts again.
      if [ ! -e ${db}.seeded ]; then
        rm -f ${db} ${db}-wal ${db}-shm
        ${seed}
        touch ${db}.seeded
      fi
      exec ${start}
    '';
in
{
  vm-go = storefront {
    name = "go";
    db = "${state}/data-faster.db";
    seed = "${go} -db ${state}/data-faster.db -seed ${zip}";
    start = "${go} -db ${state}/data-faster.db -listen 0.0.0.0:${port}";
  };

  vm-tuned = storefront {
    name = "tuned";
    db = "${state}/starmaster.db";
    setup = ''
      export DATA_DIR=${state} DATABASE_PATH=${state}/starmaster.db ORIGINALS_DIR=${state}/originals \
        IMAGE_CACHE_DIR=${state}/img-cache WARM_IMAGE_CACHE_ON_BOOT=false WARM_IMAGE_CACHE=false
    '';
    seed = lib.getExe' packages.starmaster-tuned "starmaster-tuned-seed";
    start = lib.getExe packages.starmaster-tuned;
  };

  vm-remix = storefront {
    name = "remix";
    db = "${state}/starmaster.sqlite";
    setup = ''
      export DATABASE_PATH=${state}/starmaster.sqlite
      mkdir -p ${state}/tmp
    '';
    seed = lib.getExe' remix "remix-starmaster-seed";
    start = lib.getExe remix;
  };
}
