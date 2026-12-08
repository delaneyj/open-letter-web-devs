# The tuned Datastar build (Bun + Hono + Kita JSX), from the `tuned` branch of the StarMaster fork.
# Bun runs the TypeScript directly; node_modules is a fixed-output derivation pinned by hash.
{
  lib,
  stdenvNoCC,
  bun,
  makeWrapper,
  unzip,
  src,
}:
let
  nodeModules = stdenvNoCC.mkDerivation {
    pname = "starmaster-tuned-node-modules";
    version = "0-unstable";
    inherit src;
    nativeBuildInputs = [ bun ];
    dontConfigure = true;
    buildPhase = ''
      export HOME=$TMPDIR
      bun install --frozen-lockfile --production --no-progress --ignore-scripts
    '';
    # Keep the directory name: a package's own dependencies resolve through a parent named
    # node_modules.
    installPhase = "mkdir $out && mv node_modules $out/node_modules";
    dontFixup = true;
    outputHashMode = "recursive";
    outputHashAlgo = "sha256";
    outputHash = "sha256-i37FU2yD6uyFtsesjvzjdfjZ3BuB8osDRvGkIvamRjY=";
  };
in
stdenvNoCC.mkDerivation {
  pname = "starmaster-tuned";
  version = "0-unstable";
  inherit src;
  nativeBuildInputs = [ makeWrapper ];
  dontConfigure = true;
  dontBuild = true;
  installPhase = ''
    app=$out/share/starmaster-tuned
    mkdir -p $app $out/bin
    cp -r src public scripts package.json tsconfig.json $app/
    ln -s ${nodeModules}/node_modules $app/node_modules
    makeWrapper ${lib.getExe bun} $out/bin/starmaster-tuned --chdir $app --add-flags src/index.ts
    # Seed: imports data.zip (SEED_ZIP_PATH) into DATABASE_PATH.
    makeWrapper ${lib.getExe bun} $out/bin/starmaster-tuned-seed --chdir $app --add-flags scripts/seed.ts \
      --prefix PATH : ${lib.makeBinPath [ unzip ]}
  '';
  passthru = { inherit nodeModules; };
  meta.mainProgram = "starmaster-tuned";
}
