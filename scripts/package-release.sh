#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT_DIR"

# manifest.json version is derived from package.json by wxt
VERSION=$(node -e "console.log(require('./package.json').version)")
if [ -z "$VERSION" ] || [ "$VERSION" = "0.0.0" ]; then
  echo "Error: manifest version not set (package.json version is '$VERSION')" >&2
  exit 1
fi
echo "Releasing version $VERSION"

rm -rf .output
mkdir -p .output

# Full distribution builds
bun run build
bun run build:firefox
bun run zip
bun run zip:firefox

# Generate SHA256 checksums
CHECKSUM_FILE=".output/checksums.txt"
: > "$CHECKSUM_FILE"

for f in .output/*.zip; do
  [ -e "$f" ] || continue
  sha256sum "$f" | awk '{print $1, $2}' >> "$CHECKSUM_FILE"
done

if [ ! -s "$CHECKSUM_FILE" ]; then
  echo "Error: no release artifacts found in .output" >&2
  exit 1
fi

# Verify file sizes (non-zero)
for f in .output/*.zip; do
  [ -e "$f" ] || continue
  size=$(stat -c%s "$f")
  if [ "$size" -eq 0 ]; then
    echo "Error: $f is empty" >&2
    exit 1
  fi
done

echo "Checksums written to $CHECKSUM_FILE"
cat "$CHECKSUM_FILE"
