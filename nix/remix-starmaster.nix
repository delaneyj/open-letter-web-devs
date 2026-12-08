# The Remix 3 StarMaster demo (remix-run/remix PR #12513, demos/starmaster). Node runs the
# TypeScript through remix/node-tsx, so the build is an offline pnpm install of the demo's
# workspace closure. The demo keeps images under demos/starmaster/tmp; the package links that to
# /var/lib/open-letter/remix/tmp, which the service owns.
{
  lib,
  stdenv,
  nodejs_24,
  pnpm_10,
  fetchPnpmDeps,
  pnpmConfigHook,
  autoPatchelfHook,
  makeWrapper,
  unzip,
  src,
  stateDir ? "/var/lib/open-letter/remix",
}:
stdenv.mkDerivation (finalAttrs: {
  pname = "remix-starmaster";
  version = "0-unstable";
  inherit src;
  pnpmWorkspaces = [ "starmaster-demo..." ];
  pnpmDeps = fetchPnpmDeps {
    inherit (finalAttrs) pname version src pnpmWorkspaces;
    pnpm = pnpm_10;
    fetcherVersion = 5;
    hash = "sha256-SbXLR2ZdWh4L97PAJAm6wr5+0pC93eNJTIxadPJobqo=";
  };
  nativeBuildInputs = [
    nodejs_24
    pnpm_10
    pnpmConfigHook
    autoPatchelfHook
    makeWrapper
  ];
  # sharp's prebuilt libvips links against libstdc++.
  buildInputs = [ stdenv.cc.cc.lib ];
  dontBuild = true;
  installPhase = ''
    app=$out/share/remix
    mkdir -p $out/share $out/bin
    cp -r . $app
    rm -rf $app/demos/starmaster/tmp $app/demos/starmaster/db/*.sqlite*
    ln -s ${stateDir}/tmp $app/demos/starmaster/tmp
    makeWrapper ${lib.getExe nodejs_24} $out/bin/remix-starmaster --chdir $app/demos/starmaster \
      --add-flags "--import remix/node-tsx server.ts"
    makeWrapper ${lib.getExe nodejs_24} $out/bin/remix-starmaster-seed --chdir $app/demos/starmaster \
      --add-flags "--import remix/node-tsx scripts/seed.ts" --prefix PATH : ${lib.makeBinPath [ unzip ]}
  '';
  meta.mainProgram = "remix-starmaster";
})
