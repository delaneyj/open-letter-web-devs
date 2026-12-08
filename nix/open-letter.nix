# The open letter: static HTML, mentat's theme CSS and fonts (OFL), served by Caddy.
{ lib, stdenvNoCC }:
stdenvNoCC.mkDerivation {
  pname = "open-letter";
  version = "0-unstable";
  src = lib.cleanSource ../open-letter;
  dontConfigure = true;
  dontBuild = true;
  installPhase = "cp -r . $out";
}
