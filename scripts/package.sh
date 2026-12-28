#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
rm -rf infra/build
mkdir -p infra/build
cp infra/lambda/index.mjs infra/build/
if [ -d app/dist ]; then cp -R app/dist infra/build/site; fi
