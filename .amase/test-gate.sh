#!/usr/bin/env bash
set -euo pipefail

REPO_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$REPO_DIR"

# Deterministic Test Gate for Kandidat
echo "[+] Running Vitest unit & component test suite in $REPO_DIR..."
bunx vitest run

echo "[+] Running Svelte-check strict TypeScript validation in $REPO_DIR..."
bun run check

echo "[+] Test gate passed cleanly (exit code 0)."
