# Kandidat Scope & Governance Boundaries

This document defines what AI agents (Builder, Scout, Sentinel) are allowed to do and what is strictly forbidden. Any code or task violating these rules must be rejected by the orchestrator.

## 1. Allowed Scope (Green Zone)
- **ATS Platform Adapters:** Implementation and updates to Lever, Greenhouse, Workday, Ashby adapters in `src/core/ats/`.
- **Autofill Form Detection:** Heuristics, regex, keyword matching, and DOM traversal in `src/core/autofill/`.
- **UI Components & Svelte 5 Runes:** Popup, Options page, and in-page QuickFill floating bar in `src/entrypoints/` and `src/lib/`.
- **Storage & State:** Multi-profile handling, settings, and keyword storage in `src/core/storage/`.
- **Testing:** Unit and component tests in vitest (`*.test.ts`).
- **Styles:** Styling that consumes centralized tokens from `src/styles/tokens.css` and `src/styles/components.css`.

## 2. Strictly Forbidden (Red Zone)
- **NO Dependency Creep:** NEVER add or modify dependencies in `package.json` or `bun.lock`. Standard library and existing dependencies only.
- **NO Manifest Permission Escalation:** NEVER add broad host permissions (e.g. `<all_urls>`, `*://*/*`) to `wxt.config.ts` without explicit user instruction.
- **NO Remote Telemetry / Tracking:** Zero external network calls outside `http://localhost:4000/v1` (LiteLLM proxy). Zero telemetry or analytics.
- **NO Raw Hex Colors:** All UI elements must use CSS variables (`var(--color-...)`).
- **NO Type Bypasses:** ZERO `as any` or `@ts-ignore`. Strict TypeScript types only.
- **NO Modifying Governance Files:** Workers must never edit `.amase/scope.md` or `.amase/test-gate.sh`.

## 3. File Access Matrix per Persona
| Persona | Allowed Paths | Forbidden Paths | Permitted Actions |
| :--- | :--- | :--- | :--- |
| **Builder** | `src/`, `tests/` | `package.json`, `wxt.config.ts`, `.amase/` | Edit code, run unit tests |
| **Scout** | Read-only across repo | No writes to `src/` | Append proposals to `.amase/discovery.md` |
| **Sentinel** | Read-only git diff | No writes to `src/` | Write security audits to `AUDIT.md` |
