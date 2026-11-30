#!/bin/sh
set -eu
cd "$(dirname "$0")/.."
sh mac/build.sh
mkdir -p dist
ditto -c -k --sequesterRsrc --keepParent build/DadaPet.app dist/DadaPet-macOS.zip
shasum -a 256 dist/DadaPet-macOS.zip > dist/DadaPet-macOS.zip.sha256
