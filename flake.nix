{
  inputs = {
    nixpkgs.url = "github:NixOS/nixpkgs/nixpkgs-unstable";
    flake-utils.url = "github:numtide/flake-utils";
    systems.url = "github:nix-systems/default";
  };

  outputs = { self, nixpkgs, flake-utils, systems, ... }:
    flake-utils.lib.eachSystem (import systems) (system:
      let
        pkgs = import nixpkgs { inherit system; };
        mkCheck = args:
          with pkgs;
          stdenvNoCC.mkDerivation (args // {
            src = ./.;
            doCheck = true;
            phases = [ "unpackPhase" "checkPhase" ];
            postUnpackPhase = "pnpm install";
          });
        # The pnpm store contents differ between Linux and Darwin, so the fixed-output hash is per OS
        pnpmDepsHash =
          if pkgs.stdenv.hostPlatform.isLinux
          then "sha256-tFVQnbX1sfmsGDLn5Geng9xeUnBOV2qAf8r1j6hVVCE="
          else "sha256-YqiFAWK2ZB3Zvo7AQn2AvHVdTUEUELCiSUqRmGB1oFc=";
      in rec {
        checks = {
          lint = mkCheck {
            name = "check-lint";
            nativeBuildInputs = with pkgs; [ nodejs_24 pnpm eslint ];
            checkPhase = "pnpm run lint";
          };
          format = mkCheck {
            name = "check-format";
            nativeBuildInputs = with pkgs; [ nodejs_24 pnpm prettier ];
            checkPhase = "pnpm run format:check";
          };
        };
        formatter = pkgs.alejandra;
        devShells.default = pkgs.mkShell {
          buildInputs = with pkgs; [ nodejs_24 pnpm ];
          shellHook = ''
            pnpm install
          '';
        };
        packages = rec {
          default = website;
          website = pkgs.stdenv.mkDerivation (finalAttrs: {
            pname = "solarliner.dev";
            version = self.rev or "dirty";
            src = ./.;
            pnpmDeps = pkgs.fetchPnpmDeps {
              inherit (finalAttrs) pname version src;
              pnpm = pkgs.pnpm;
              fetcherVersion = 4;
              hash = pnpmDepsHash;
            };
            nativeBuildInputs = with pkgs; [ nodejs_24 pnpm pnpmConfigHook ];
            buildPhase = ''
              runHook preBuild
              pnpm build
              runHook postBuild
            '';
            installPhase = ''
              runHook preInstall
              cp -r dist $out
              runHook postInstall
            '';
          });
          server = pkgs.writeShellScript "server.sh" ''
            ${pkgs.http-server}/bin/http-server ${packages.website}
          '';
        };
        apps.default = {
          type = "app";
          program = "${packages.server}";
        };
      });
}
