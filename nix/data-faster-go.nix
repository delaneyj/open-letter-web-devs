# The Go + templ + Datastar storefront (../data-faster-go). Its generated code is gitignored, so the
# build runs the same generators as generate.sh: sqlc with the toolbelt plugin and templ.
# static/datastar-rocket.js is the official Datastar v1.0.5 + Rocket bundle. cwebp (libwebp) encodes product images
# at runtime.
{
  lib,
  buildGoModule,
  sqlc,
  makeWrapper,
  libwebp,
}:
buildGoModule {
  pname = "data-faster-go";
  version = "0-unstable";
  src = lib.cleanSource ../data-faster-go;
  vendorHash = "sha256-GNTdxStUfY8L8uR8rF4eZBFmwtjuTL0uupbxaEdjnMM=";
  subPackages = [ "." ];
  env.CGO_ENABLED = "0";
  nativeBuildInputs = [
    makeWrapper
    sqlc
  ];
  preBuild = ''
    go build -o $TMPDIR/bin/sqlc-gen-zombiezen github.com/delaneyj/toolbelt/sqlc-gen-zombiezen
    (cd sql && PATH=$TMPDIR/bin:$PATH sqlc generate)
    go tool templ generate
  '';
  # The tests need a seeded catalog database.
  doCheck = false;
  postInstall = ''
    wrapProgram $out/bin/data-faster-go --prefix PATH : ${lib.makeBinPath [ libwebp ]}
  '';
  meta.mainProgram = "data-faster-go";
}
