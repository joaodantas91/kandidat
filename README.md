# Kandidat

**Manifest V3 browser extension that fills job applications from a local candidate profile — on Greenhouse, Lever, Workday and Ashby.**

Built with WXT, Svelte 5 runes and strict TypeScript. Profile data stays in the browser; there is no backend.

## Why

Job applications repeat the same data across different ATSs: contact info, work authorization, compensation, links and experience. Each ATS also renders fields differently — including React/Vue controlled inputs that ignore plain DOM value assignments. Kandidat keeps one local profile and fills the form with the right ATS adapter and DOM strategy.

## Features

- **ATS adapters:** Greenhouse, Lever, Workday and Ashby (`src/core/ats/`), each with platform detection, field mapping and resume upload handling.
- **Profile autofill:** personal info, links, work authorization, compensation and experience; multiple profiles with JSON export/import; all stored in `browser.storage.local`.
- **SPA-safe DOM writes:** native value setter + bubbling `input`/`change` events so React-controlled fields accept values (`src/core/dom/setter.ts`).
- **Floating quick-fill bar:** Shadow DOM-isolated UI, draggable with persisted position, keyboard shortcuts (`Escape` to close, shortcut modal), optional completion chime.
- **Localized field detection:** English, Portuguese and Spanish dictionaries with diacritic-folding heuristics.
- **LinkedIn noise filter:** hides posts and job cards matching a configurable blacklist (`open to work`, `curso`, `mentoria`, bootcamps, outsourcing spam) on LinkedIn jobs and content-search pages, including infinite scroll via `MutationObserver`.
- **Design-system UI:** centralized tokens/components, accessible labels, focus states and dark theme.

## Demo

```bash
bun install
bun run dev
```

This opens Chrome with the extension loaded. Complete a profile in the extension options, open a Greenhouse/Lever/Workday/Ashby application page, and use **Fill Current Form** in the popup or the floating quick-fill bar.

> Add a 30–60s screen recording here before publishing a release.

## Verification

```bash
bun run test -- --run   # Vitest, happy-dom
bun run check           # svelte-check + TypeScript
bun run build           # production build to .output/chrome-mv3
```

Current results on this machine:

- `bunx vitest run`: **29 test files, 357 tests passing**
- `bun run check`: **0 errors, 0 warnings**
- `bun run build`: **381 kB total** production bundle

> Note: use `bun run test -- --run` (or `bunx vitest run`), not `bun test` — Bun's built-in runner does not load the Vitest happy-dom setup and will fail DOM tests.

## Architecture

```mermaid
flowchart LR
    Profile[Browser storage<br/>local profile + settings] --> Entry

    subgraph Extension[Kandidat extension]
        Entry[WXT entrypoints] --> Popup[Popup<br/>Fill Current Form]
        Entry --> Floating[Floating content script<br/>QuickFillBar + shortcuts]
        Entry --> Options[Options<br/>profiles, language, filters]
        Entry --> LinkedIn[LinkedIn content script<br/>blacklist filter]
        Popup --> ATS
        Floating --> ATS
        ATS[ATS adapters<br/>Greenhouse · Lever · Workday · Ashby] --> Detect[Field detector<br/>i18n + heuristics]
        Detect --> Setter[Native value setter + events]
    end

    Options --> Profile
    Floating --> Profile
    LinkedIn --> Settings[Settings<br/>blacklist + preferences]
```

### Project structure

```text
src/
  core/
    ats/          ATS adapters, registry, job context, questions, resume upload
    autofill/     field detector + i18n field dictionary
    dom/          native value setter for controlled inputs
    storage/      profiles, settings and reactive storage helpers
    i18n/         locale loading and helpers
    audio/        optional completion chime
  entrypoints/
    background.ts, content.ts, floating.content.ts, linkedin.content.ts
    popup/        quick-fill popup (Svelte 5)
    options/      profile + settings UI (Svelte 5)
  lib/            Svelte components and stores
  styles/         tokens.css and components.css
  locales/        en, es, pt messages
tests/fixtures/   HTML fixtures for ATS forms
```

Full UI/UX tokens and component rules live in `src/styles/tokens.css` and `src/styles/components.css`. Architecture decisions made during development are recorded in the project vault/notes.

## How it was built

Implementation was heavily agent-assisted using **AMASE**, my open-source multi-agent orchestration harness (isolated git worktrees, provider-agnostic model routing, deterministic test and typecheck gates, scope boundaries and automated settlement). Design decisions, scope, acceptance criteria and verification were owned by me; changes had to pass typecheck and tests before settlement.

The `.amase/` directory in this repo documents the governance files used during the build (scope, acceptance gates and task log).

## Known limitations

- ATS DOM changes over time; adapters and field heuristics need maintenance as Greenhouse, Lever, Workday and Ashby update their forms.
- Workday can render steps inside complex/iframe flows; coverage varies by tenant.
- The LinkedIn filter is heuristic (keyword matching), not semantic.
- An optional OpenAI-compatible answerer module exists in `src/core/ai/`, but it is not part of the default fill flow.
- No Chrome Web Store release yet; build locally with `bun run build`.

## License

MIT — see [LICENSE](LICENSE).
