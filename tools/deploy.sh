#!/usr/bin/env bash
# Unggah isi commit terakhir ke Hostinger. Login memakai alias SSH "spk-server" di ~/.ssh/config.
#   bash tools/deploy.sh
set -euo pipefail
cd "$(dirname "$0")/.."
node tools/version.mjs
[ -z "$(git status --porcelain)" ] || { echo "Ada perubahan yang belum di-commit."; exit 1; }
git archive HEAD -- . ':!README.md' ':!.gitignore' ':!.gitattributes' ':!tools' | ssh "${DEPLOY_HOST:-spk-server}" 'cd ~/domains/demo.ricksitestudio.com/public_html && tar xf -'
echo "Terunggah: https://demo.ricksitestudio.com"
