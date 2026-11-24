#!/usr/bin/env bash
set -euo pipefail

REPO_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$REPO_DIR"

# Deterministic Test Gate for Kandidat
if [[ ! -d "$REPO_DIR/.wxt" && -f "$REPO_DIR/wxt.config.ts" ]]; then
  if [[ -d "$REPO_DIR/../../.wxt" ]]; then
    cp -r "$REPO_DIR/../../.wxt" "$REPO_DIR/.wxt"
  else
    bunx wxt prepare
  fi
fi

echo "[+] Running Vitest unit & component test suite in $REPO_DIR..."
bunx vitest run

echo "[+] Running Svelte-check strict TypeScript validation in $REPO_DIR..."
bun run check

echo "[+] Test gate passed cleanly (exit code 0)."
