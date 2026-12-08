# open-letter-web-devs: the static open letter plus the three StarMaster storefronts it compares,
# each live on its own subdomain behind Caddy:
#
#   <domain>               the letter (static files)
#   remix.<domain>         Remix 3 demo (Node)
#   datastar-js.<domain>   Datastar, tuned (Bun)
#   datastar-go.<domain>   Datastar, Go
#
# Each storefront seeds its own SQLite database once from the NextFaster data.zip and fetches
# product images on demand. State lives under /var/lib/open-letter.
{ self }:
{
  config,
  lib,
  pkgs,
  ...
}:
let
  cfg = config.services.open-letter;
  packages = self.packages.${pkgs.stdenv.hostPlatform.system};
  state = "/var/lib/open-letter";
  zip = "${state}/data.zip";

  # One storefront. Its main process seeds the database when it is missing, then becomes the
  # server, so activation never waits for a seed. Seeds take a shared lock: the first seed of each
  # storefront imports ~1M products, and only one runs at a time.
  storefront =
    {
      name,
      port,
      db,
      seed,
      start,
      prepare ? "",
      environment ? { },
      memory,
    }:
    {
      description = "open-letter StarMaster storefront: ${name}";
      wantedBy = [ "multi-user.target" ];
      requires = [ "open-letter-data.service" ];
      after = [
        "open-letter-data.service"
        "network-online.target"
      ];
      wants = [ "network-online.target" ];
      environment = {
        PORT = toString port;
        NODE_ENV = "production";
        SEED_ZIP_PATH = zip;
      }
      // environment;
      serviceConfig = {
        DynamicUser = true;
        StateDirectory = "open-letter/${name}";
        WorkingDirectory = "${state}/${name}";
        # data.zip is written by open-letter-data and only read here.
        ReadOnlyPaths = [ zip ];
        ExecStart = pkgs.writeShellScript "open-letter-${name}" ''
          set -eu
          ${prepare}
          # The marker is written only after a seed succeeds; an interrupted seed starts again
          # from empty files.
          if [ ! -e ${db}.seeded ]; then
            ${lib.getExe' pkgs.util-linux "flock"} ${state}/locks/seed ${pkgs.writeShellScript "open-letter-${name}-seed" ''
              set -eu
              rm -f ${db} ${db}-wal ${db}-shm
              ${seed}
              touch ${db}.seeded
            ''}
          fi
          exec ${start}
        '';
        Restart = "on-failure";
        # The host also serves www and beta: the storefronts yield CPU and I/O to them, are killed
        # first under memory pressure, and are throttled, then capped, at their memory limits.
        CPUWeight = 20;
        IOWeight = 20;
        OOMScoreAdjust = 800;
        MemoryHigh = memory.high;
        MemoryMax = memory.max;
        NoNewPrivileges = true;
        PrivateTmp = true;
        ProtectSystem = "strict";
        ProtectHome = true;
      };
    };
in
{
  options.services.open-letter = {
    enable = lib.mkEnableOption "the open letter and its three StarMaster storefronts";
    domain = lib.mkOption {
      type = lib.types.str;
      default = "open-letter-web-devs.stardustdb.com";
      description = "Host of the letter; the storefronts are remix., datastar-js. and datastar-go. under it.";
    };
    storefronts.enable = lib.mkOption {
      type = lib.types.bool;
      default = true;
      description = "Run the three storefronts (each downloads and seeds the catalog). Off: the letter only.";
    };
    ports = lib.mkOption {
      type = lib.types.attrsOf lib.types.port;
      default = {
        remix = 3101;
        tuned = 3102;
        go = 3103;
      };
      description = "Loopback ports of the storefronts.";
    };
  };

  config = lib.mkIf cfg.enable {
    # The seed lock: root-owned, so every storefront's dynamic user can open it read-only. (A file
    # owned by another user in a world-writable sticky directory fails open(O_CREAT) under
    # fs.protected_regular.)
    systemd.tmpfiles.rules = lib.mkIf cfg.storefronts.enable [
      "d ${state}/locks 0755 root root -"
      "f ${state}/locks/seed 0644 root root -"
      "z ${state}/locks/seed 0644 root root -"
    ];

    systemd.services = lib.mkIf cfg.storefronts.enable {
      # The NextFaster catalog dump (~70 MB), downloaded once and shared read-only.
      open-letter-data = {
        description = "open-letter: NextFaster data.zip";
        wants = [ "network-online.target" ];
        after = [ "network-online.target" ];
        serviceConfig = {
          Type = "oneshot";
          RemainAfterExit = true;
          StateDirectory = "open-letter";
          StateDirectoryMode = "0755";
        };
        script = ''
          if [ ! -s ${zip} ]; then
            ${lib.getExe pkgs.curl} -fL --retry 3 -o ${zip}.part \
              https://media.githubusercontent.com/media/ethanniser/NextFaster/main/data/data.zip
            mv ${zip}.part ${zip}
            chmod 0644 ${zip}
          fi
        '';
      };

      open-letter-remix = storefront {
        name = "remix";
        port = cfg.ports.remix;
        db = "${state}/remix/starmaster.sqlite";
        environment.DATABASE_PATH = "${state}/remix/starmaster.sqlite";
        # The demo keeps sessions and images in demos/starmaster/tmp, linked here.
        prepare = "mkdir -p ${state}/remix/tmp";
        memory = {
          high = "1200M";
          max = "1600M";
        };
        seed = lib.getExe' packages.remix-starmaster "remix-starmaster-seed";
        start = lib.getExe packages.remix-starmaster;
      };

      open-letter-tuned = storefront {
        name = "tuned";
        port = cfg.ports.tuned;
        db = "${state}/tuned/starmaster.db";
        environment = {
          DATA_DIR = "${state}/tuned";
          DATABASE_PATH = "${state}/tuned/starmaster.db";
          ORIGINALS_DIR = "${state}/tuned/originals";
          IMAGE_CACHE_DIR = "${state}/tuned/img-cache";
          # The seed mirrors the product images (~300 MB): the store serves only originals it has.
          WARM_IMAGE_CACHE_ON_BOOT = "false";
          # Variants are made on first request, as in the Remix and Go stores.
          WARM_IMAGE_CACHE = "false";
          APP_ORIGIN = "https://datastar-js.${cfg.domain}";
        };
        seed = lib.getExe' packages.starmaster-tuned "starmaster-tuned-seed";
        memory = {
          high = "1200M";
          max = "1600M";
        };
        start = lib.getExe packages.starmaster-tuned;
      };

      open-letter-go = storefront {
        name = "go";
        port = cfg.ports.go;
        db = "${state}/go/data-faster.db";
        seed = "${lib.getExe packages.data-faster-go} -db ${state}/go/data-faster.db -seed ${zip}";
        memory = {
          high = "1200M";
          max = "1600M";
        };
        start = "${lib.getExe packages.data-faster-go} -db ${state}/go/data-faster.db -listen 127.0.0.1:${toString cfg.ports.go}";
      };
    };

    # Request duration and count per host on Caddy's admin endpoint (localhost:2019/metrics). The
    # letter's server-side latency and throughput come from here, measured on this host.
    services.caddy.globalConfig = lib.mkIf cfg.storefronts.enable ''
      metrics {
        per_host
      }
    '';

    services.caddy.virtualHosts = {
      ${cfg.domain}.extraConfig = ''
        encode zstd gzip
        root * ${packages.open-letter}
        file_server
      '';
    }
    // lib.optionalAttrs cfg.storefronts.enable {
      "remix.${cfg.domain}".extraConfig = "reverse_proxy 127.0.0.1:${toString cfg.ports.remix}";
      "datastar-js.${cfg.domain}".extraConfig = "reverse_proxy 127.0.0.1:${toString cfg.ports.tuned}";
      "datastar-go.${cfg.domain}".extraConfig = "reverse_proxy 127.0.0.1:${toString cfg.ports.go}";
    };
  };
}
