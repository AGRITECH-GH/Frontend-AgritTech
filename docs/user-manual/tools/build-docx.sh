#!/usr/bin/env bash
# Builds FarmBridge-User-Manual.docx from the Markdown master copy.
# Usage: bash docs/user-manual/tools/build-docx.sh   (needs pandoc 2.x or later)
set -euo pipefail
cd "$(dirname "$0")/.."
pandoc FarmBridge-User-Manual.md \
  --from markdown \
  --to docx \
  --reference-doc tools/reference.docx \
  --lua-filter tools/docx-filter.lua \
  --toc --toc-depth 2 \
  --resource-path . \
  --output FarmBridge-User-Manual.docx
echo "Built $(pwd)/FarmBridge-User-Manual.docx"
