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
        # The pnpm store contents differ between Linux and Darwin, so the fixed-output hash is per OS
        pnpmDepsHash =
          if pkgs.stdenv.hostPlatform.isLinux
          then "sha256-o024bnOJjJhQ+er6UwqGHsZnHveqSrPD7UqwuYwIqkE="
          else "sha256-vkPyxPajQ2Oe+XyVSQ6PYI6qZSOC7mJbJgyKQjTsRww=";
        pnpmDeps = pkgs.fetchPnpmDeps {
          pname = "solarliner.dev";
          version = self.rev or "dirty";
          src = ./.;
          pnpm = pkgs.pnpm;
          fetcherVersion = 4;
          hash = pnpmDepsHash;
        };
        mkCheck = name: script: pkgs.stdenv.mkDerivation {
          pname = "check-${name}";
          version = self.rev or "dirty";
          src = ./.;
          inherit pnpmDeps;
          nativeBuildInputs = with pkgs; [ nodejs_24 pnpm pnpmConfigHook ];
          buildPhase = ''
            runHook preBuild
            pnpm run ${script}
            runHook postBuild
          '';
          installPhase = ''
            touch $out
          '';
        };
      in rec {
        checks = {
          lint = mkCheck "lint" "lint";
          format = mkCheck "format" "format:check";
          test = mkCheck "test" "test";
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
            inherit pnpmDeps;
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
