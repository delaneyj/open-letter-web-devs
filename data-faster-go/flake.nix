{
  description = "data-faster-go storefront development and local runner";
  inputs.nixpkgs.url = "github:NixOS/nixpkgs/nixpkgs-unstable";
  outputs = { nixpkgs, ... }:
    let
      systems = [ "x86_64-linux" "aarch64-linux" "x86_64-darwin" "aarch64-darwin" ];
      each = nixpkgs.lib.genAttrs systems;
    in {
      devShells = each (system: let pkgs = nixpkgs.legacyPackages.${system}; in {
        default = pkgs.mkShell { packages = with pkgs; [ go sqlc sqlite libwebp bun git ]; };
      });
      packages = each (system: let pkgs = nixpkgs.legacyPackages.${system}; in {
        default = pkgs.writeShellApplication {
          name = "data-faster-go";
          runtimeInputs = [ pkgs.go pkgs.libwebp ];
          text = ''
            if [[ ! -f go.mod && -f data-faster-go/go.mod ]]; then cd data-faster-go; fi
            exec go run . "$@"
          '';
        };
      });
    };
}
