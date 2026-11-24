- [x] **TASK-INV-01: Remediate invariant and UI violations**
- [x] **TASK-INV-01: Remediate invariant and UI violations**
# Kandidat Project Backlog

Autonomous task queue. The agent picks the first uncompleted task `[ ]`, implements it, verifies that tests pass (`bunx vitest run` and `bun run check`), and marks it completed `[x]`.

---

## Active Queue

- [x] **TASK-01: Connect "Fill" button in Popup to Content Script**
  - **Goal:** Clicking the "Fill" button in `src/lib/home.svelte` sends message (`AUTO_FILL`) to the active browser tab.
  - **Files:** `src/lib/home.svelte`, `src/entrypoints/content.ts`.
  - **Criteria:** Active tab is queried via `browser.tabs.query`, message sent via `browser.tabs.sendMessage(tab.id, 'AUTO_FILL')`. Handled cleanly in `content.ts`.

- [x] **TASK-02: Pre-populate Popup Profile Form on Open**
  - **Goal:** When opening popup, if profile data exists in storage (`getProfile()`), populate form inputs so user sees saved data.
  - **Files:** `src/lib/ProfileForm.svelte` (or `src/lib/profile.svelte`).
  - **Criteria:** Runs on mount. Clean fallback if storage is empty.

- [x] **TASK-03: Extend Autofill Core to Textarea and Select Elements**
  - **Goal:** Support multiline inputs and dropdowns (`HTMLTextAreaElement`, `HTMLSelectElement`) using appropriate prototype setters.
  - **Files:** `src/core/autofill/autofill.ts`, `src/core/autofill/autofill.test.ts`.
  - **Criteria:** Unit tests in vitest pass for textarea and select elements.

- [x] **TASK-04: LinkedIn Clean Job Feed Filter Integration**
  - **Goal:** Content script on LinkedIn job search that hides spam/outsourcing listings.
  - **Files:** `src/entrypoints/linkedin.content.ts`.
  - **Criteria:** Basic DOM filtering with clean error boundaries.

- [x] **TASK-05: Options Page with Customizable Keyword Filters & Profile Settings**
  - **Goal:** Provide a dedicated Options page in Svelte 5 for Kandidat where users can view and customize blacklist keywords for job filtering and manage advanced settings.
  - **Files:** `src/entrypoints/options/index.html`, `src/entrypoints/options/main.ts`, `src/entrypoints/options/Options.svelte`, `src/core/storage/settings.ts`.
  - **Criteria:** `wxt build` compiles options page cleanly; default blacklist keywords are loaded with fallback; vitest tests pass.

- [x] **TASK-06: AI Question Answerer Core Module (LiteLLM Integration)**
  - **Goal:** Create core module for querying LiteLLM local proxy (`http://localhost:4000/v1`) with job application prompt and candidate experience context.
  - **Files:** `src/core/ai/answerer.ts`, `src/core/ai/answerer.test.ts`.
  - **Criteria:** Unit tests with mocked fetch pass with exit code 0.

- [x] **TASK-07: Heuristic Field Detector for Candidate Profile Keys**
  - **Goal:** Scan the active page for `<input>`, `<textarea>` and `<select>` elements matching candidate profile fields (`fullName`, `email`, `phone`, `linkedin`) in a single pass.
  - **Files:** `src/core/autofill/fieldDetector.ts`, `src/core/autofill/fieldDetector.test.ts`.
  - **Criteria:** Unit tests pass with synthetic DOM fixtures; returns typed element map.

- [x] **TASK-08: Floating "Fill Profile" Action Button for ATS Portals**
  - **Goal:** Inject a clean, isolated floating button into supported ATS portals (Lever, Greenhouse, Workday) triggering autofill.
  - **Files:** `src/entrypoints/floating.content.ts`.
  - **Criteria:** Mutation-safe injection that does not conflict with host styles.

---

## Scout Discovery — ATS & Candidate Workflows (2026-11-04)

- [x] **TASK-09: ATS Platform Detection and Adapter Contract**
  - **Goal:** From page URL + DOM, detect whether the active page is Lever, Greenhouse, or Workday and return a typed adapter; unknown pages return `null` so the extension no-ops.
  - **Files:** `src/core/ats/types.ts`, `src/core/ats/platform.ts`, `src/core/ats/platform.test.ts`.
  - **Criteria:** Vitest covers `jobs.lever.co/<org>/<uuid>/apply`, `job-boards.greenhouse.io/<org>/jobs/<id>`, and `<tenant>.myworkdayjobs.com/...`; returns `null` for unrelated sites; no new manifest permissions.

- [x] **TASK-SEC-01: Sentinel Remediation — Guard Existing User Input & Scope Manifest Matches**
  - **Goal:** Resolve Sentinel audit findings: skip non-empty form inputs in `autofill.ts` so user-typed data is never overwritten; restrict content script `matches` in `wxt.config.ts` from `<all_urls>` to supported ATS job platforms.
  - **Files:** `src/core/autofill/autofill.ts`, `src/core/autofill/autofill.test.ts`, `wxt.config.ts`, `AUDIT.md`.
  - **Criteria:** Tests verify existing values are preserved; Sentinel marks issue resolved in `AUDIT.md`.

- [x] **TASK-10: Greenhouse Identity Adapter (Split Name + LinkedIn Question)**
  - **Goal:** Fill Greenhouse's `#first_name`, `#last_name`, `#email`, `#phone`, and LinkedIn question field from the saved profile, deriving first/last from `Profile.name`.
  - **Files:** `src/core/ats/greenhouse.ts`, `src/core/ats/greenhouse.test.ts`, `tests/fixtures/greenhouse-form.html`.
  - **Criteria:** Fixture-based tests fill the identity fields via native setters with bubbling `input`/`change` events; unrecognized custom `question_*` fields are left untouched; full suite passes.

- [x] **TASK-11: Lever Identity Adapter**
  - **Goal:** Fill Lever's `#application-form` fields `name`, `email`, `phone`, `org`, and `urls[LinkedIn]` from the saved profile.
  - **Files:** `src/core/ats/lever.ts`, `src/core/ats/lever.test.ts`, `tests/fixtures/lever-form.html`.
  - **Criteria:** Fixture tests fill the five named fields; custom `.application-question` fields are left untouched; native setter path verified; full suite passes.

- [x] **TASK-12: Workday "My Information" Step Adapter**
  - **Goal:** Fill only the visible Workday My Information step (legal name, email, phone) using `data-automation-id` selectors; never click Next, Save, or Submit.
  - **Files:** `src/core/ats/workday.ts`, `src/core/ats/workday.test.ts`, `tests/fixtures/workday-my-information.html`.
  - **Criteria:** Fixture tests map `legalNameSection_firstName`, `legalNameSection_lastName`, `email`, and `phone-number`; adapter no-ops when the step is absent; no navigation or submit calls.

- [x] **TASK-REFACTOR-01: Shared DOM Setter & Name Utilities (PONYTAIL Rung 2)**
  - **Goal:** Extract duplicated `setInputValue`, `getNativeSetter`, and `splitName` from `src/core/ats/{lever,greenhouse,workday}.ts` and `src/core/autofill/autofill.ts` into a single shared utility module (`src/core/dom/setter.ts`).
  - **Files:** `src/core/dom/setter.ts`, `src/core/dom/setter.test.ts`, `src/core/ats/lever.ts`, `src/core/ats/greenhouse.ts`, `src/core/ats/workday.ts`, `src/core/autofill/autofill.ts`.
  - **Criteria:** All existing 112 Vitest tests pass with exit code 0. Zero code duplication in value setters or name splitting across modules.

- [x] **TASK-13: Route AUTO_FILL Through Detected ATS Adapter with Heuristic Fallback**
  - **Goal:** On `AUTO_FILL`, run the detected ATS adapter; fall back to the existing core autofill on unsupported pages. Reuse the same path for the TASK-08 floating button.
  - **Files:** `src/core/ats/index.ts`, `src/entrypoints/content.ts`, `src/entrypoints/content.test.ts`, `src/entrypoints/floating.content.ts`.
  - **Criteria:** Unit test proves the correct adapter is selected per platform, fallback runs otherwise, and adapter errors stay isolated; existing autofill tests still pass.

- [x] **TASK-SEC-02: Fix Content Script Match Isolation & Workday Detector Sync**
  - **Goal:** Resolve Sentinel audit findings: extract `ATS_MATCHES` to `src/core/ats/matches.ts`; scope manifest matches per script so `linkedin.js` only runs on LinkedIn and `floating.js` only on ATS; add `workday.com` to `WORKDAY_HOST_PATTERN` in `src/core/ats/platform.ts`.
  - **Files:** `src/core/ats/matches.ts`, `src/core/ats/platform.ts`, `src/core/ats/platform.test.ts`, `src/entrypoints/content.ts`, `src/entrypoints/floating.content.ts`, `wxt.config.ts`, `AUDIT.md`.
  - **Criteria:** Tests verify script-specific match scoping, `*.workday.com` detection; built manifest verified; Sentinel signs off in `AUDIT.md`.

- [x] **TASK-14: Job Context Extractor (Company, Title, Description)**
  - **Goal:** Extract normalized company, role title, and job description text from supported ATS pages so AI answers are grounded in the actual posting.
  - **Files:** `src/core/ats/jobContext.ts`, `src/core/ats/jobContext.test.ts`, `tests/fixtures/{greenhouse,lever,workday}-job.html`.
  - **Criteria:** Fixture tests return title/company/description for each platform; whitespace is trimmed and description capped; unsupported pages return `null`.

- [x] **TASK-15: Application Tracker on Submit Confirmation**
  - **Goal:** Detect ATS confirmation screens and persist `{company, role, url, ats, appliedAt}` to local storage so the candidate sees a list of submitted applications in the popup.
  - **Files:** `src/core/ats/confirmation.ts`, `src/core/ats/confirmation.test.ts`, `src/core/storage/applications.ts`, `src/core/storage/applications.test.ts`, `src/lib/applications.svelte`, `src/entrypoints/popup/App.svelte`.
  - **Criteria:** Confirmation fixtures for Lever (`/thanks`, `[data-qa="msg-submit-success"]`), Greenhouse (`#application_confirmation` or "Thank you for applying"), and Workday (`[data-automation-id="applyFlowCongratsPage"]`); entries deduped by URL; popup renders the stored list; tests pass.

- [x] **TASK-20: Lightweight Popup Dashboard & Standalone Options Tab**
  - **Goal:** Modernize popup into an Application Tracker & Quick Status monitor; replace redundant fill button with status indicator; add header "Settings" button triggering `chrome.runtime.openOptionsPage()`; configure `manifest.options_ui.open_in_tab = true` in `wxt.config.ts` so Options opens in a full tab instead of `chrome://extensions/?id=...`. Fix Svelte 5 event/component warnings.
  - **Files:** `wxt.config.ts`, `src/entrypoints/popup/App.svelte`, `src/entrypoints/popup/App.test.ts`, `src/lib/components/tabs.svelte`.
  - **Criteria:** `wxt build` outputs manifest with `options_ui.open_in_tab: true`; clicking Settings opens standalone options page; popup defaults to application list with status indicator; Svelte 5 warnings resolved (`onclick` instead of `on:click`); unit tests pass (`bunx vitest run && bun run check`).

- [x] **TASK-21: Success/Error Toast Notification System**
  - **Goal:** Implement a lightweight toast notification component and service across the popup, floating action button, and options page to confirm autofill, copy, and save operations.
  - **Files:** `src/lib/Toast.svelte`, `src/lib/toastStore.ts`, `src/entrypoints/popup/App.svelte`, `src/entrypoints/floating.content.ts`, `src/entrypoints/options/Options.svelte`.
  - **Criteria:** Toast notifications appear on successful profile save, copy, or autofill trigger and auto-dismiss; unit tests verify toast store and display; all vitest tests pass.

- [x] **TASK-16: Open-Ended Question Draft Assistant**
  - **Goal:** Detect a focused open-ended question textarea (Greenhouse/Lever), draft an answer from extracted job context plus saved experience via `answerQuestion`, and show it for user approval without auto-submitting.
  - **Files:** `src/core/ats/questions.ts`, `src/core/ats/questions.test.ts`, `src/entrypoints/questionAssist.content.ts`, `tests/fixtures/{greenhouse,lever}-questions.html`.
  - **Criteria:** Fixture tests extract question label + textarea; `answerQuestion` is mocked in tests; draft is only inserted after explicit user action; no form submission or auto-fill of unknown fields.

## Candidate Profile Schema & ATS Form Research (2026-11-04)

Findings from Lever, Greenhouse, and Workday application forms. The shared field
groups below become the canonical profile model for TASK-17 through TASK-19.

| Group | Common fields | Lever | Greenhouse | Workday |
| --- | --- | --- | --- | --- |
| Identity | Full/legal name, first, middle, last, preferred name, pronouns | Single `name` field; optional pronouns | `first_name`, `last_name`; preferred name is often custom | `legalNameSection_firstName`, `legalNameSection_middleName`, `legalNameSection_lastName`, suffix, preferred name |
| Contact | Email, alternate email, phone, alternate phone | `email`, `phone` | `email`, `phone` | `email`, `phone-number`, phone device type |
| Location | Address line 1/2, city, state/province, postal code, country | `location` + hidden `selectedLocation` | `job_application[location]` or `location`, Google Places autocomplete | `addressSection_addressLine1`, `addressSection_addressLine2`, `addressSection_city`, `addressSection_postalCode`, country/region select widgets |
| Links | LinkedIn, GitHub, portfolio, website, Twitter/X, Stack Overflow, Dribbble, other | `urls[LinkedIn]`, `urls[GitHub]`, `urls[Portfolio]`, `urls[Other]`, configurable labels | Link questions, commonly `question_<id>` with LinkedIn/website/GitHub labels | Websites and social URLs in My Experience |
| Work authorization | Authorized to work, sponsorship now/future, permit type, citizenship, relocation, travel | Custom question cards, often grouped under Work Eligibility | Custom `question_<id>` questions | Application Questions; Workday also ships mapped eligibility fields such as `Legal_Eligibility` and `Require_sponsorship` |
| Compensation | Desired/minimum/current salary, currency, period | Custom questions | Custom questions | Application Questions; mapped `Required_Annual_Salary` and `Current_Annual_Salary` |
| Experience | Current company, current title, years, notice period, start date, education | `org`; custom questions | Custom questions; education/employment blocks | My Experience and Application Questions |

Important form behaviors:

- Lever uses one full-name input, so first/last must be derived only when the ATS
  requires them. Lever link fields use the `urls[<Label>]` convention and labels
  are employer-configurable.
- Greenhouse uses separate first/last fields. Location may be a Google Places
  autocomplete; typing text alone can leave it uncommitted. Never set hidden
  latitude/longitude values. Work authorization and sponsorship are custom
  `question_<id>` fields whose labels vary by employer.
- Workday is a multi-step React wizard. Address country/state are custom select
  widgets rather than plain inputs, and automation IDs vary by tenant/version.
  Adapters must use verified fixtures plus label fallback, fill only the visible
  step, and never click Next, Save, or Submit.
- Work authorization questions are legal/screening answers. A value is filled
  only when the profile explicitly stores it; missing or ambiguous values are
  left untouched. Never infer sponsorship or authorization.
- Compensation/experience questions are often custom and should be filled only
  when the label/name is an exact known match; unknown custom questions remain
  untouched.

- [x] **TASK-17: Expanded Profile Schema & Storage**
  - **Goal:** Replace the four-field flat profile with a versioned, backwards-compatible candidate profile covering identity, contact, location, links, work authorization, compensation, and experience. Keep existing `name`/`email`/`phone`/`org`/`linkedin` callers working.
  - **Files:** `src/core/storage/storage.ts`, `src/core/storage/storage.test.ts`.
  - **Schema:**
    ```ts
    export type ProfileLocation = {
      addressLine1?: string;
      addressLine2?: string;
      city?: string;
      state?: string;
      postalCode?: string;
      country?: string; // display name, e.g. "United States"
      countryCode?: string; // ISO 3166-1 alpha-2, e.g. "US"
    };

    export type ProfileLinks = {
      linkedin?: string;
      github?: string;
      portfolio?: string;
      website?: string;
      twitter?: string;
      stackoverflow?: string;
      dribbble?: string;
      other?: string;
    };

    export type WorkAuthorization = {
      authorizedToWork?: boolean;
      sponsorshipRequired?: 'none' | 'now' | 'future' | 'now_or_future';
      workPermitType?: string;
      citizenship?: string;
      willingToRelocate?: boolean;
      willingToTravel?: boolean;
    };

    export type Compensation = {
      currency?: string; // ISO 4217, default "USD"
      desiredSalary?: number;
      minimumSalary?: number;
      currentSalary?: number;
      salaryPeriod?: 'annual' | 'monthly' | 'hourly';
    };

    export type Experience = {
      currentCompany?: string;
      currentTitle?: string;
      yearsOfExperience?: number;
      highestDegree?: string;
      university?: string;
      fieldOfStudy?: string;
      graduationYear?: number;
      noticePeriod?: string;
      availableStartDate?: string; // ISO date, YYYY-MM-DD
      summary?: string;
    };

    export type Profile = {
      name: string; // canonical full/display name
      firstName?: string;
      middleName?: string;
      lastName?: string;
      preferredName?: string;
      pronouns?: string;
      email?: string;
      alternateEmail?: string;
      phone?: string;
      alternatePhone?: string;
      location?: ProfileLocation;
      links?: ProfileLinks;
      workAuthorization?: WorkAuthorization;
      compensation?: Compensation;
      experience?: Experience;
      org?: string; // legacy alias for experience.currentCompany
      linkedin?: string; // legacy alias for links.linkedin
    };
    ```
  - **Behavior:**
    - Add `PROFILE_SCHEMA_VERSION = 2` and persist a `schemaVersion` marker without breaking reads of old records.
    - Add `splitName(name)` and `deriveFullName(profile)` utilities. Explicit `firstName`/`lastName` win; otherwise split `name`; `preferredName` is used for display only.
    - Add `normalizeProfile(value)` that trims strings, drops empty values, maps legacy `org` -> `experience.currentCompany` and `linkedin` -> `links.linkedin`, and keeps the legacy aliases in sync on write.
    - `getProfile()` returns a normalized `Profile | null`; `setProfile()` normalizes before writing and throws a typed `ProfileValidationError` when no non-empty `name` can be derived.
    - Add `updateProfile(patch)` for partial writes so the UI can avoid rebuilding the entire object. Preserve unknown top-level keys already in storage.
  - **Criteria:** Tests cover legacy four-field records, fully nested records, legacy alias precedence, trimming/empty removal, name derivation from first/last, rejection of empty identity, and watcher updates. Existing consumers (`autofill.ts`, ATS adapters, `ProfileForm.svelte`) still compile; `bunx vitest run` and `bun run check` pass.

- [x] **TASK-18: Comprehensive Profile Manager UI (Svelte 5)**
  - **Goal:** Replace the minimal profile form in the Options page with a complete candidate profile manager for every TASK-17 field. Use Svelte 5 runes (`$state`, `$derived`, `$effect` only where needed) and the existing dark Options-page styling.
  - **Files:** `src/entrypoints/options/ProfileManager.svelte` (new), `src/entrypoints/options/ProfileManager.test.ts` (new), `src/entrypoints/options/Options.svelte`, `src/entrypoints/options/Options.test.ts`. Keep `src/lib/ProfileForm.svelte` working for the popup unless the popup is migrated in the same task.
  - **UI sections (fieldsets with legends):**
    - **Identity:** full name, first name, middle name, last name, preferred name, pronouns. Auto-suggest first/last from full name without overwriting explicit edits.
    - **Contact:** email, alternate email, phone, alternate phone.
    - **Location:** address line 1, address line 2, city, state/province, postal code, country, ISO country code.
    - **Links:** LinkedIn, GitHub, portfolio, personal website, Twitter/X, Stack Overflow, Dribbble, other.
    - **Work Authorization:** authorized-to-work yes/no/unspecified, sponsorship required none/now/future/now-or-future, permit type, citizenship, willing to relocate, willing to travel. Use explicit three-state controls so unanswered is distinct from "No".
    - **Compensation:** currency, desired salary, minimum salary, current salary, salary period.
    - **Experience:** current company, current title, years of experience, notice period, available start date, highest degree, university, field of study, graduation year, professional summary.
  - **Behavior:**
    - Load once on mount via `getProfile()`; edit a local draft, not storage on every keystroke.
    - Save through `setProfile()` on explicit submit; preserve unknown keys and legacy aliases via the TASK-17 normalizer.
    - Show a dirty indicator, Save disabled while unchanged, and a reset/reload action with confirmation when dirty.
    - Validate required identity, email/URL formats, postal/country code shape, and non-negative numeric compensation/experience values. Surface field-level errors and a summary status.
    - Keep all labels programmatically associated; group related fields; keyboard-accessible; no new dependencies.
  - **Criteria:** Tests mount the manager with `fakeBrowser`, verify all sections/fields render, legacy profiles populate correctly, nested values round-trip through save, invalid email/URL/salary input is rejected, empty work-authorization remains unset, and unknown profile keys survive a save. Options tab test still passes; `wxt build`, `bunx vitest run`, and `bun run check` pass.

- [x] **TASK-TS-01: Zero 'as any' Elimination & Strict TypeScript Audit**
  - **Goal:** Clean up all existing code smells and eradicate every instance of `as any` across the repository (`src/core/storage/storage.test.ts`, `src/entrypoints/content.test.ts`, etc.).
  - **Files:** `src/core/storage/storage.test.ts`, `src/entrypoints/content.test.ts`, `src/core/storage/storage.ts`.
  - **Criteria:** Zero occurrences of `as any` in `src/` (`! grep -rn "as any" src/`); proper mock typing used for `ContentScriptContext`; index signature `Record<string, unknown>` used for unknown storage keys; `bunx vitest run` passes and `bun run check` exits with 0 errors.

- [x] **TASK-19: ATS Adapter Field Mapping for Location, Links, and Work Authorization**
  - **Goal:** Extend the Lever, Greenhouse, and Workday adapters beyond identity fields to fill structured location, portfolio/GitHub/website links, and explicit work-authorization/sponsorship answers. Keep unknown custom questions untouched and never guess legal answers.
  - **Files:** `src/core/ats/types.ts`, `src/core/ats/fieldMapping.ts` (new), `src/core/ats/fieldMapping.test.ts` (new), `src/core/ats/lever.ts`, `src/core/ats/lever.test.ts`, `src/core/ats/greenhouse.ts`, `src/core/ats/greenhouse.test.ts`, `src/core/ats/workday.ts`, `src/core/ats/workday.test.ts`, `tests/fixtures/{lever,greenhouse,workday}-form.html`.
  - **Shared mapper (`fieldMapping.ts`):**
    - `resolveIdentity(profile)` -> full/first/middle/last/preferred values, honoring explicit split and falling back to `splitName(profile.name)`.
    - `resolveLocation(profile, 'short' | 'full')` -> short `City, State, Country`; full address lines; never include undefined segments.
    - `resolveLinks(profile)` -> ordered link map including legacy `linkedin`; dedupe values.
    - `resolveWorkAuthorization(profile, questionText)` -> `'yes' | 'no' | undefined` from explicit booleans/enums. Return `undefined` when the profile has no answer or the question is ambiguous.
    - Export one native-setter helper for text/select/radio and one visible-label matcher. Refactor existing duplicate setters to use it.
  - **Lever mapping:**
    - Location: `#location`, `input[name="location"]`, `input[autocomplete*="address" i]`. Fill visible text only; do not write hidden `selectedLocation`.
    - Links: `input[name="urls[LinkedIn]"]`, `urls[GitHub]`, `urls[Portfolio]`, `urls[Website]`, `urls[Twitter]`, `urls[Other]`, plus case-insensitive `id`/`name` matching for configurable labels.
    - Work authorization: only recognized custom cards (`cards[...]`) whose label matches authorization/sponsorship patterns. Fill text/select/radio when an explicit answer exists; skip all other custom cards.
  - **Greenhouse mapping:**
    - Location: `input[name="job_application[location]"]`, `#location`, `input[name="location"]`, `input[autocomplete*="address" i]`. Dispatch `input`/`change`; do not set hidden latitude/longitude or force a Google Places suggestion.
    - Links: recognized link questions by `question_<id>` label/name for LinkedIn, GitHub, portfolio, website/personal site. Do not fill unrelated `question_*` fields.
    - Work authorization: recognized `question_<id>` labels for legally authorized/right to work and now/future sponsorship. Map only explicit yes/no; skip decline/unknown options.
  - **Workday mapping:**
    - My Information address: `addressSection_addressLine1`, `addressSection_addressLine2`, `addressSection_city`, `addressSection_postalCode`; country/region via `addressSection_countryRegion`/verified select-widget selectors with visible option matching. Add fallbacks by label only when automation IDs differ.
    - Links: websites/social URLs in My Experience; use verified `data-automation-id` selectors plus label fallback for LinkedIn, GitHub, portfolio, website. Skip ambiguous "Social Network URLs" entries.
    - Work authorization: Application Questions radio/select fields whose labels match authorization/sponsorship patterns. Fill only explicit profile answers. Never click Next, Save, Submit, or navigation controls.
    - Recognized compensation/experience questions (minimum/current annual salary, notice period, available start date, years of experience) may be filled only when labels are exact known matches.
  - **Criteria:** New fixture cases cover location, each link type, authorized yes/no, sponsorship now/future, and an unknown custom question that must stay untouched. Adapter tests prove native setters and `input`/`change` events are used, hidden fields and lat/long are never written, missing work-authorization answers are never guessed, and Workday performs no navigation/submission. Existing adapter tests still pass; `bunx vitest run` and `bun run check` pass; no new manifest permissions.

- [x] **TASK-UI-01: Modernize Candidate Profile Form UI to Match Options Design Language**
  - **Goal:** Redesign `src/entrypoints/options/ProfileManager.svelte` to match the dark-theme aesthetic, visual hierarchy, and component styling of the Keyword Filters tab in `Options.svelte`.
  - **Files:** `src/entrypoints/options/ProfileManager.svelte`, `src/entrypoints/options/ProfileManager.test.ts`.
  - **UX/UI Specifications (Designer Persona):**
    - **Layout:** Responsive 2-column CSS Grid (`repeat(auto-fit, minmax(240px, 1fr))`) for compact fields (identity, phone, email, address, city, country, postal code, salary), full-width for textareas (summary) and link rows.
    - **Cards & Fieldsets:** Replace unstyled HTML fieldsets with sleek dark cards (`background: #111; border: 1px solid #282828; border-radius: 6px; padding: 20px; margin-bottom: 20px;`). Clean uppercase section headers (`color: #eaeaea; font-size: 0.9rem; font-weight: 600;`).
    - **Form Controls:** Form inputs, selects, and textareas styled to match `Options.svelte` (`background: #1a1a1a; border: 1px solid #333; color: #eaeaea; border-radius: 4px; padding: 8px 12px; font-size: 0.95rem;`). White glow focus state (`outline: none; border-color: #fff;`).
    - **Actions & Feedback:** Prominent primary Save button (`background: #2c7be5; color: #fff; border: none; padding: 8px 16px; border-radius: 4px; cursor: pointer;`) with disabled state when pristine, Reset button, and integration with the Toast notification system (`showToast('Profile saved successfully', 'success')`).
    - **Strict Invariants:** Zero `as any`, zero `@ts-ignore`, pure Svelte 5 runes (`$state`, `$derived`, `$props`), zero new npm dependencies.
  - **Criteria:** Tests verify form renders in dark theme, inputs remain fully accessible with proper `id` and `label` associations, validation still works, and `bunx vitest run` passes with exit code 0.

- [x] **TASK-DS-01: Global Design System, Design Tokens & Unified Component CSS (Keywords Filter Baseline)**
  - **Goal:** Eliminate jarring visual differences between "Keywords Filters" and "Profile Settings" by establishing the Keywords Filter design (`src/entrypoints/options/Options.svelte`) as the universal golden standard. Unify all inputs, buttons, cards, and spacing under global design tokens (`src/styles/tokens.css`) and reusable component CSS (`src/styles/components.css`).
  - **Context & Current Discrepancy:**
    - "Keywords Filters" (`Options.svelte`) has a crisp, compact, dark aesthetic: `#111` canvas, `#1c1c1c` tags/cards, `1px solid #333` borders, `6px 10px` input padding, `12px` font size, and white/subtle focus highlights (`#eaeaea`).
    - "Profile Settings" (`ProfileManager.svelte`) currently uses disparate styling: bloated inputs (`0.95rem`, `8px 12px` padding), mismatched background shades (`#1a1a1a`), blue accent checkboxes (`#2c7be5`), and disconnected button styles.
    - The entire application (Profile Manager, Keywords Filter, and Popup) must strictly adhere to the compact, clean visual language of the Keywords Filter.
  - **Files:** `src/styles/tokens.css` (new), `src/styles/components.css` (new), `src/entrypoints/popup/app.css`, `src/entrypoints/options/Options.svelte`, `src/entrypoints/options/ProfileManager.svelte`, `src/lib/applications.svelte`.
  - **Design Tokens (`src/styles/tokens.css`):**
    - Color tokens: `--color-bg-canvas` (#111111), `--color-bg-surface` (#181818), `--color-bg-elevated` (#1c1c1c), `--color-bg-input` (#161616), `--color-border-subtle` (#282828), `--color-border-default` (#333333), `--color-border-hover` (#444444), `--color-border-focus` (#eaeaea), `--color-text-primary` (#eaeaea), `--color-text-secondary` (#888888), `--color-text-muted` (#666666), `--color-accent` (#eaeaea), `--color-destructive` (#ff6b6b).
    - Spacing scale: `--space-1` (4px), `--space-2` (8px), `--space-3` (12px), `--space-4` (16px), `--space-5` (20px), `--space-6` (24px), `--space-8` (32px).
    - Typography scale: `--font-xs` (11px), `--font-sm` (12px), `--font-base` (13px), `--font-md` (14px), `--font-lg` (16px), `--font-xl` (20px).
    - Radii: `--radius-sm` (4px), `--radius-md` (6px), `--radius-lg` (8px).
  - **Unified Component Classes (`src/styles/components.css`):**
    - Standard Inputs (`.input-field` / global `input`, `select`, `textarea`): Compact `padding: 6px 10px`, `font-size: 12px`, `background: var(--color-bg-input)`, `border: 1px solid var(--color-border-default)`, `border-radius: var(--radius-sm)`, focus outline to `var(--color-border-focus)`.
    - Standard Buttons: `.btn`, `.btn-primary` (solid white text on dark or accent), `.btn-secondary` (`border: 1px solid #444`, hover `#888`), `.btn-destructive` (hover `#ff6b6b`), `.btn-sm` (`padding: 3px 8px`, `font-size: 11px`), `.reset-btn`.
    - Standard Tags & Cards: `.tag` (matching `.keyword-tag`: `background: #1c1c1c`, `border: 1px solid #333`, `padding: 4px 8px`, `font-size: 12px`), `.card` (matching `.options-container` & `.profile-wrapper`).
    - Standard Checkbox/Radio: `accent-color: var(--color-text-primary, #eaeaea)`.
  - **Criteria:** Design tokens and component styles imported into popup and options; all components in ProfileManager and Options refactored to consume tokens; inputs in Profile Settings look and behave identically to inputs in Keywords Filters; `bunx vitest run` passes with exit code 0 and zero `as any`.

- [x] **TASK-REFACTOR-02: Decompose Monolithic ProfileManager into Modular Svelte 5 Subcomponents**
  - **Goal:** Break down the monolithic 1,113-line `ProfileManager.svelte` into cohesive, reusable section components under `src/entrypoints/options/profile/`, reducing coordinator complexity and improving maintainability.
  - **Files:**
    - `src/entrypoints/options/profile/IdentitySection.svelte` (Name, preferred name, pronouns, email, phone)
    - `src/entrypoints/options/profile/LocationSection.svelte` (Address, city, state, postal code, country)
    - `src/entrypoints/options/profile/LinksSection.svelte` (LinkedIn, GitHub, portfolio, personal website, Twitter)
    - `src/entrypoints/options/profile/WorkAuthSection.svelte` (Work authorization, sponsorship, permit type, citizenship, relocation)
    - `src/entrypoints/options/profile/CompensationSection.svelte` (Currency, desired salary)
    - `src/entrypoints/options/profile/ExperienceSection.svelte` (Current company, title, years of experience, degree, university, field of study, graduation year, notice period, summary)
    - `src/entrypoints/options/ProfileManager.svelte` (Slim coordinator component, <150 lines, managing active profile state and persistence)
  - **Criteria:** All profile subcomponents use Svelte 5 runes (`$props()`, `$state()`); UI appearance remains 100% identical under `tokens.css`; `bunx vitest run` passes with 236/236 tests; zero `as any` or `@ts-ignore`.

- [x] **TASK-22: Profile-Powered Inline Quick Fill Action Bar**
  - **Goal:** Inject a lightweight floating action bar on supported ATS pages when form fields are detected, providing a one-click "Fill Form" button and a dropdown preview of the candidate's active profile data.
  - **Files:** `src/entrypoints/floating.content.ts`, `src/lib/components/QuickFillBar.svelte`, `src/core/autofill/fieldDetector.ts`.
  - **Criteria:** Floating action bar renders cleanly without injecting host CSS pollution, displays detected field counts, triggers platform adapter autofill on click, and uses existing toast notifications for success states.

- [x] **TASK-23: Application Tracker Dashboard & Status Filter UI**
  - **Goal:** Enhance the popup application tracker with search filtering, status badges (Applied, Interviewing, Rejected, Offered), and manual job entry support.
  - **Files:** `src/lib/applications.svelte`, `src/core/storage/applications.ts`, `src/entrypoints/popup/App.svelte`, `src/entrypoints/popup/App.test.ts`.
  - **Criteria:** Users can filter tracked applications by company name or ATS platform, update application status manually, and delete historical entries; unit tests verify storage and filtering logic with 100% pass rate.

- [x] **TASK-24: Candidate Profile JSON Export & Import with Schema Validation**
  - **Goal:** Provide seamless profile backup, export, and migration by allowing users to download their candidate profile as a formatted JSON file and import an existing profile with versioned schema validation.
  - **Files:** `src/entrypoints/options/profile/ProfileExportImport.svelte`, `src/core/storage/storage.ts`, `src/entrypoints/options/Options.svelte`.
  - **Criteria:** Validates imported JSON against `PROFILE_SCHEMA_VERSION`; rejects malformed payloads; downloads clean `.json` file; unit tests cover import validation and round-trip restore.

- [x] **TASK-31: Remove Overkill Application Tracker Dashboard & Purge Tracking Bloat (PRIORITY)**
  - **Goal:** Strip out the application tracker feature from the extension (popup dashboard, applications storage, status badges, and related tests) to eliminate extension bloat and refocus purely on high-performance autofill and profile management.
  - **Files:** `src/entrypoints/popup/App.svelte`, `src/lib/applications.svelte` (delete), `src/core/storage/applications.ts` (delete), `src/core/storage/applications.test.ts` (delete), `src/entrypoints/popup/App.test.ts`, `src/core/ats/confirmation.ts`.
  - **Criteria:** Application tracker UI and storage files completely removed; popup simplified to clean autofill trigger and profile status; unit tests pass with 100% exit code 0 and clean typecheck.

- [x] **TASK-33: Popup Ergonomic Redesign & Settings Button Deduplication**
  - **Goal:** Eliminate 3 duplicate settings buttons in the popup. Keep single `[⚙️ Settings]` button in header. In Profile card, show active candidate name/email with status pill (`● Ready`) and subtle text link `Edit profile`. In Quick Fill card, replace redundant setup button with actionable `[⚡ Fill Current Form]` trigger sending message to active tab.
  - **Files:** `src/entrypoints/popup/App.svelte`, `src/entrypoints/popup/App.test.ts`.
  - **Criteria:** Exactly 1 global settings button; active profile shows status badge and edit link without giant button; Quick Fill triggers tab autofill when profile exists; 100% vitest and typecheck pass.

- [x] **TASK-32: Standardize Options & Profile Settings Button Sizes & Form Actions Layout**
  - **Goal:** Unify all action buttons in `ProfileManager.svelte` and `Options.svelte` using consistent `.btn` design tokens, eliminate mismatched `.reset-btn`, remove monospace code fonts from Export/Import, and separate form actions (Save / Reset) from file migration actions (Export / Import) with clean visual grouping.
  - **Files:** `src/entrypoints/options/ProfileManager.svelte`, `src/entrypoints/options/Options.svelte`, `src/styles/components.css`, `src/entrypoints/options/Options.test.ts`.
  - **Criteria:** All buttons share identical height, padding, and typography tokens; no mismatched `.reset-btn`; clear visual separation between form actions and backup actions; passes vitest and typecheck.

- [x] **TASK-34: Floating Quick Fill Bar Shadow DOM Styles & Theme Injection**
  - **Goal:** Fix unstyled raw HTML / Times New Roman rendering of the floating quick fill bar by injecting encapsulated CSS design tokens and component styles into the Shadow DOM root.
  - **Files:** `src/entrypoints/floating.content.ts`, `src/lib/components/QuickFillBar.svelte`, `src/styles/tokens.css`.
  - **Criteria:** Floating bar renders with dark surface background, rounded corners, clean SVG icon, and token typography inside host ATS pages without host CSS interference; passes vitest and typecheck.

- [x] **TASK-35: Prevent Options Page Tab Switching Layout Shift via Stable Scrollbar Gutter**
  - **Goal:** Eliminate jarring horizontal layout shifts when toggling between Keywords Filter (short page) and Profile Settings (scrollable page) by reserving scrollbar space.
  - **Files:** `src/entrypoints/popup/app.css`, `src/entrypoints/options/Options.svelte`.
  - **Criteria:** Add `scrollbar-gutter: stable` (and fallback `overflow-y: scroll`) to root container/HTML so content width remains identical across tab transitions; passes vitest and typecheck.

- [x] **TASK-25: Keyboard Hotkeys & Accessible Focus Ring Navigation**
  - **Goal:** Add keyboard shortcuts (e.g. `Alt+Shift+F` for quick autofill trigger, `Escape` to close modal/floating bar) and high-contrast accessible focus outlines for keyboard-only navigation.
  - **Files:** `src/entrypoints/floating.content.ts`, `src/lib/components/QuickFillBar.svelte`, `src/styles/components.css`.
  - **Criteria:** Keyboard shortcuts registered cleanly via browser commands API / keydown listeners; accessible focus ring styling across all inputs; unit tests verify event handlers with 100% pass rate.


- [x] **TASK-26: Profile Settings Save Button Layout & Sizing Fix**
  - **Goal:** Standardize the "Save Profile" action button and form action bar in Profile Settings to adhere to unified design system tokens (`.btn`, `.btn-primary`, `.btn-secondary`) instead of legacy ad-hoc `.save-btn` styling.
  - **Files:** `src/entrypoints/options/ProfileManager.svelte`, `src/styles/components.css`.
  - **Criteria:** Save button matches standard `.btn .btn-primary` height, padding, font-size, and focus outline; form actions layout aligns with `.form-actions` flex container; existing unit tests pass with zero regressions.


- [x] **TASK-27: Lever ATS Platform Adapter & Field Mapping Rules**
  - **Goal:** Enable one-click autofill on Lever-hosted job application forms by mapping standard candidate profile fields to Lever DOM selectors and handling multi-step application flows.
  - **Files:** `src/core/autofill/adapters/lever.ts`, `src/core/autofill/fieldDetector.ts`, `src/entrypoints/floating.content.ts`.
  - **Criteria:** Detects Lever application pages, maps standard profile fields (name, email, phone, links, resume), triggers via Quick Fill Bar, passes unit tests with exit code 0.

- [x] **TASK-29: Multilingual ATS Form Field Detection Heuristics (EN, ES, PT)**
  - **Goal:** Expand `fieldDetector.ts` to detect and map job application input fields across English, Spanish, and Portuguese using diacritic-insensitive normalization and localized keyword dictionaries.
  - **Files:** `src/core/autofill/i18nFieldDictionary.ts`, `src/core/autofill/fieldDetector.ts`, `src/core/autofill/fieldDetector.test.ts`.
  - **Criteria:** Correctly identifies localized name, email, phone, CV, and link fields in EN, ES, and PT mock ATS DOMs with 100% test pass rate.

- [x] **TASK-30: Svelte 5 Reactive UI i18n Engine & Settings Language Selector**
  - **Goal:** Implement a zero-dependency Svelte 5 Rune-based localization engine supporting English, Spanish, and Portuguese with browser auto-detection and an instant language toggle in Profile Settings.
  - **Files:** `src/core/i18n/index.ts`, `src/core/i18n/locales/{en,es,pt}.json`, `src/entrypoints/options/Options.svelte`, `src/core/storage/settings.ts`.
  - **Criteria:** User can switch UI language in Settings dropdown; UI strings in Options and Popup update reactively without page reload; preference persists in storage.

- [x] **TASK-36: Greenhouse ATS Multi-Tier Question Heuristics & Radio Field Matching**
  - **Goal:** Expand Greenhouse adapter (`src/core/ats/greenhouse.ts`) to handle complex multi-tiered custom questions (EEO radio groups, custom demographic selects, and file attachment fallback triggers) ensuring native change events are fired.
  - **Files:** `src/core/ats/greenhouse.ts`, `src/core/ats/greenhouse.test.ts`, `tests/fixtures/greenhouse-form.html`.
  - **Criteria:** Correctly maps and selects matching radio and dropdown options without altering untracked custom questions; vitest tests pass with 100% exit code 0.

- [x] **TASK-37: Workday ATS Dynamic Step Navigation & Multi-Page Field Rescan**
  - **Goal:** Implement dynamic mutation and URL watchers on Workday application pages (`/apply/`, `/myworkdayjobs.com`) to re-trigger field detection and Quick Fill injection across wizard steps without requiring manual page reload.
  - **Files:** `src/core/ats/workday.ts`, `src/entrypoints/floating.content.ts`.
  - **Criteria:** Detects step changes via DOM mutations, updates field detection state, and re-renders Quick Fill bar with accurate fillable field count; passes vitest.

- [x] **TASK-FIX-01: Fix Popup Sizing Dimensions and Shadow DOM Dark Theme in QuickFill Bar**

- [x] **TASK-FIX-02: Fix Options Page Header Broken Layout and QuickFill Floating Bar Typography**
  - **Goal:** Fix squished header and tabs in Options page and deformed avatar in QuickFill bar.
  - **Files:** `src/entrypoints/options/Options.svelte`, `src/lib/components/QuickFillBar.svelte`.
  - **Criteria:** Options header cleanly separated with title/subtitle on left and language selector on right; navigation tabs on their own centered row; QuickFill avatar is a circular 28x28px pill; passes vitest and builds cleanly.
  - **Goal:** Resolve critical UI defects: (1) Add explicit dimensions (`width: 320px; min-height: 420px;`) to `src/entrypoints/popup/app.css` and `App.svelte` to prevent popup collapsing into a blank white box. (2) Encapsulate CSS variables under `:host` in `src/entrypoints/floating.content.ts` and ensure `.quickfill-bar` has solid dark background (`#181818`), token border, and dark text contrast so it does not render transparently over light page backgrounds.
  - **Files:** `src/entrypoints/popup/app.css`, `src/entrypoints/popup/App.svelte`, `src/entrypoints/floating.content.ts`, `src/lib/components/QuickFillBar.svelte`.
  - **Criteria:** Popup displays complete dark UI card with 320px width; Quick Fill floating bar renders on dark card with visible high-contrast typography; tests pass with exit code 0.

- [x] **TASK-38: End-to-End WXT Build Verification & Distribution Packaging**
  - **Goal:** Verify production packaging with `wxt build` for Chromium and Firefox targets, ensuring zero type errors, asset bundling integrity, and clean manifest output.
  - **Files:** `wxt.config.ts`, `package.json`.
  - **Criteria:** `wxt build` runs cleanly with exit code 0, emitting valid `.output/chrome-mv3` package.

- [x] **TASK-39: Workday & Greenhouse Job Title & Company Dynamic Context Extraction**
  - **Goal:** Extract real-time target company name and job title from the host DOM on Lever, Greenhouse, and Workday application pages to populate AI context and match field mapping hints.
  - **Files:** `src/core/ats/jobContext.ts`, `src/entrypoints/floating.content.ts`, `src/core/ats/jobContext.test.ts`.
  - **Criteria:** Dynamically reads page heading/metadata for company and job title, passes to Quick Fill bar preview; vitest tests pass 100%.

- [x] **TASK-40: Candidate Profile Resume Upload Helper & File Input Triggers**
  - **Goal:** Support one-click resume/CV attachment triggers on ATS file inputs (`input[type="file"]`), detecting resume upload dropzones and notifying candidate if manual drag-and-drop is required.
  - **Files:** `src/core/ats/lever.ts`, `src/core/ats/greenhouse.ts`, `src/core/ats/workday.ts`.
  - **Criteria:** Identifies resume input containers, provides visual indicator and helper toast; passes vitest.

- [x] **TASK-41: Keyboard Navigation Shortcut Help Modal in Popup & Options**
  - **Goal:** Add accessible keyboard shortcut guide modal (`?` key or hotkey pill click) showing all available shortcuts (`Alt+Shift+F`, `Escape`, `Tab` navigation).
  - **Files:** `src/entrypoints/popup/App.svelte`, `src/entrypoints/options/Options.svelte`.
  - **Criteria:** Accessible ARIA dialog displaying shortcuts, dismissible with Escape or backdrop click; passes vitest.

- [x] **TASK-42: Toast Notification Center Sound & Reduced Motion Accessibility**
  - **Goal:** Enhance `src/lib/Toast.svelte` and `src/lib/toastStore.ts` with `prefers-reduced-motion` compliance (fade instead of slide), high-contrast accessibility borders, and keyboard dismiss (`Escape`).
  - **Files:** `src/lib/Toast.svelte`, `src/lib/toastStore.ts`, `src/lib/Toast.test.ts`.
  - **Criteria:** Complies with WCAG 2.2 reduced-motion guidelines; unit tests verify accessibility attributes and dismiss handlers.

- [x] **TASK-43: Floating Quick Fill Bar Drag-to-Reposition & Boundary Clamping**
  - **Goal:** Allow candidates to drag the Quick Fill bar to any comfortable position on dense ATS pages, clamping to viewport boundaries and persisting position in local storage.
  - **Files:** `src/lib/components/QuickFillBar.svelte`, `src/entrypoints/floating.content.ts`.
  - **Criteria:** Smooth mouse/touch drag handlers with boundary clamping; persists coordinates; unit tests cover reposition calculations.

- [x] **TASK-44: Cross-Platform End-to-End Build Packaging & Zip Release Pipeline**
  - **Goal:** Automate distribution package generation (`bun run build` + `wxt zip` + `wxt zip -b firefox`), producing signed/ready `.zip` archives in `.output/` for Chrome Web Store and Firefox Add-ons.
  - **Files:** `package.json`, `wxt.config.ts`.
  - **Criteria:** Produces clean `.zip` bundles ready for distribution with zero build warnings.

- [x] **TASK-45: One-Click Reset All Stored Profile & Extension Data with Confirmation**
  - **Goal:** Provide a secure "Clear All Data" action button inside the Danger Zone of Profile Settings with confirmation dialog, clearing local profile, settings, and detected state cleanly.
  - **Files:** `src/entrypoints/options/Options.svelte`, `src/entrypoints/options/profile/ProfileExportImport.svelte`.
  - **Criteria:** Confirmation modal prevents accidental data loss; resets storage to defaults; passes vitest.

- [x] **TASK-46: Popup Quick Fill Feedback Pill & Success Counter Animation**
  - **Goal:** Add subtle reactive success feedback to the popup Fill button when invoked (pulsing success badge with filled field counter and auto-reset after 3s).
  - **Files:** `src/entrypoints/popup/App.svelte`, `src/styles/components.css`.
  - **Criteria:** High contrast tokens; smooth animation with reduced-motion support; passes vitest.

- [x] **TASK-47: Dynamic ATS Detection Badge & Current Portal Status Pill in Popup**
  - **Goal:** In the popup header, show an active detection pill indicating whether the active tab is an ATS portal (e.g. `Lever`, `Greenhouse`, `Workday`, or `General Form`), giving immediate user context.
  - **Files:** `src/entrypoints/popup/App.svelte`, `src/core/ats/platform.ts`.
  - **Criteria:** Correctly displays ATS badge based on active tab URL; unit tests verify portal detection pill rendering.

- [x] **TASK-48: Options Page Tab Indicator Sliding Transition & Active Underline**
  - **Goal:** Add sleek, animated active underline tab transition (`transition: transform 0.2s cubic-bezier(0.16, 1, 0.3, 1)`) matching modern dark web dashboards.
  - **Files:** `src/entrypoints/options/Options.svelte`.
  - **Criteria:** Smooth indicator sliding without layout shift; respects `prefers-reduced-motion`; passes vitest.

- [x] **TASK-49: Production Chrome & Firefox Package Integrity CI Verification**
  - **Goal:** Run full end-to-end distribution builds (`bun run build` + `bun run build:firefox` + `bun run check` + `bun run test`), verifying asset sizes, manifest permissions, and zero packaging errors.
  - **Files:** `wxt.config.ts`, `package.json`.
  - **Criteria:** Exits with code 0 across all verification steps; generates ready-to-publish packages in `.output/`.

- [x] **TASK-50: Autofill Form Success Sound Notification Toggle in Options**
  - **Goal:** Add an optional subtle audio chime upon successful form autofill, with volume slider and toggle in Options page settings.
  - **Files:** `src/entrypoints/options/Options.svelte`, `src/core/storage/settings.ts`, `src/entrypoints/floating.content.ts`.
  - **Criteria:** Audio synthesized cleanly via Web Audio API without asset dependencies; user can enable/disable and test sound in settings.

- [x] **TASK-51: Candidate Profile Multi-Profile Switcher (e.g. Technical vs Management CV)**
  - **Goal:** Allow candidates to save and toggle between multiple named profiles (e.g. "Software Engineer" vs "Tech Lead"), with an instant switcher dropdown in the popup.
  - **Files:** `src/core/storage/storage.ts`, `src/entrypoints/popup/App.svelte`, `src/entrypoints/options/Options.svelte`.
  - **Criteria:** Multi-profile schema with active profile pointer; instant reactive switch across popup and floating bar; unit tests pass 100%.

- [x] **TASK-52: Automated GitHub Release Packaging & Asset Checksum Verification**
  - **Goal:** Create automated release script (`scripts/package-release.sh`) that computes SHA256 checksums for Chrome and Firefox `.zip` packages and verifies manifest version alignment.
  - **Files:** `scripts/package-release.sh`, `package.json`.
  - **Criteria:** Script runs cleanly, generating `checksums.txt` and verified `.zip` distributions.

- [x] **TASK-53: Fix Options Page Sizing and Shadow DOM Styling in QuickFill Floating Bar**
  - **Goal:** Fix crushed 320px width on Options page and restore styling on floating QuickFill bar in Shadow DOM.
  - **Files:** `src/entrypoints/popup/app.css`, `src/entrypoints/options/Options.svelte`, `src/styles/tokens.css`, `src/entrypoints/floating.content.ts`, `src/lib/components/QuickFillBar.svelte`.
  - **Criteria:** Remove fixed 320px from global `html`/`body` in `app.css` (scope to popup only); inject `tokensCss` and `componentsCss` into Shadow DOM root in `floating.content.ts`; define `:root, :host` in `tokens.css`; ensure Options page occupies centered 800px container; `bunx vitest run` and `bun run check` pass with exit code 0.

- [x] **TASK-54: Ashby ATS Platform Adapter & Custom Field Detection**
  - **Goal:** Implement dedicated Ashby ATS adapter (`jobs.ashbyhq.com` and Ashby embedded application forms) with field detection and autofill for name, email, phone, location, links, and resume upload annotations.
  - **Files:** `src/core/ats/types.ts`, `src/core/ats/platform.ts`, `src/core/ats/matches.ts`, `src/core/ats/ashby.ts`, `src/core/ats/ashby.test.ts`, `src/core/ats/index.ts`, `src/entrypoints/popup/App.svelte`.
  - **Criteria:** Correctly matches Ashby URLs (`jobs.ashbyhq.com`, `ashbyhq.com`) and DOM application containers (`[data-testid*="ashby"]`, `form[action*="ashbyhq.com"]`); fills standard and custom fields; unit tests pass 100%.

- [x] **TASK-55: Inline Form Confidence Pill for Detected Fields**
  - **Goal:** Show candidate field match confidence badge in `src/lib/components/QuickFillBar.svelte` (indicating detected candidate fields on the active page).
  - **Files:** `src/lib/components/QuickFillBar.svelte`, `src/lib/components/QuickFillBar.test.ts`.
  - **Criteria:** Evaluates detected field count, displays sleek indicator pill following UI tokens; unit tests pass 100%.

- [x] **TASK-56: Multilingual Diacritic-Folding Heuristic Matcher for Portuguese and Spanish ATS Fields**
  - **Goal:** Enhance field detection in `src/core/autofill/fieldDetector.ts` and `src/core/ats/fieldMapping.ts` to normalize diacritics using standard `String.prototype.normalize("NFD")`.
  - **Files:** `src/core/autofill/fieldDetector.ts`, `src/core/ats/fieldMapping.ts`, `src/core/autofill/fieldDetector.test.ts`.
  - **Criteria:** Diacritic-folding matches Portuguese/Spanish input labels/placeholders seamlessly; unit tests cover Spanish and Portuguese variations.

- [x] **TASK-57: Lever ATS Adapter – Page Detection & Field Mapping**
  - **Goal:** Enable the extension to recognise Lever application pages, extract their form fields, and map them to the internal autofill schema.
  - **Files:** `src/core/ats/leverAdapter.ts`, `src/core/ats/fieldMapping.ts`, `src/core/ats/leverAdapter.test.ts`, `src/core/autofill/fieldDetector.test.ts`
  - **Criteria:** Unit tests simulate a Lever job application DOM (e.g., `form[action*="lever.co"]` with typical field `name="firstName"`), assert that `leverAdapter.isSupportedPage()` returns `true`, and that `leverAdapter.getFieldMap()` produces the correct internal field keys; all tests pass `100%`.
- [x] **TASK-58: Popup Profile Selector – Multi‑Profile Switching UI**
  - **Goal:** Add a dropdown in the extension popup that lists stored candidate profiles and updates the active profile on selection.
  - **Files:** `src/entrypoints/popup/Popup.svelte`, `src/core/storage/profileStore.ts`, `src/entrypoints/popup/Popup.test.ts`
  - **Criteria:** The popup renders a `<select>` populated from `profileStore.getAll()`, changing the selection calls `profileStore.setActive(id)`, and a Vitest component test verifies that the DOM reflects the new active profile and that the store state updates accordingly; all tests pass `100%`.
- [x] **TASK-59: Lever Adapter – Page Detection & Field Mapping Implementation**
  - **Goal:** Enable the Lever adapter to recognize Lever application pages and translate their form fields into the internal autofill schema.
  - **Files:** `src/core/ats/leverAdapter.ts`, `src/core/ats/fieldMapping.ts`, `src/core/ats/leverAdapter.test.ts`
  - **Criteria:** `leverAdapter.isSupportedPage(document)` returns `true` for a simulated Lever DOM (`form[action*="lever.co"]`), and `leverAdapter.getFieldMap(document)` produces a mapping object whose keys match the internal schema (e.g., `{ firstName: "John", lastName: "Doe", email: "john.doe@example.com" }`). All Vitest unit tests pass `100%`.
- [x] **TASK-60: QuickFill Floating Bar – In‑Page Autofill Trigger**
  - **Goal:** Display a floating QuickFill bar on supported ATS pages that, when clicked, autofills the active candidate profile into the detected form fields.
  - **Files:** `src/entrypoints/quickfill/QuickFillBar.svelte`, `src/entrypoints/quickfill/QuickFillBar.test.ts`, `src/core/autofill/quickFillController.ts`
  - **Criteria:** The bar renders only when `autofill.isSupportedPage(document)` is `true`; clicking the “Fill” button calls `quickFillController.applyActiveProfile()` which populates the form fields. Vitest component test verifies visibility toggling, button click invocation, and that the form fields receive the expected values; all tests pass `100%`.
- [x] **TASK-61: Greenhouse ATS Adapter – Page Detection & Field Mapping**
  - **Goal:** Detect Greenhouse job application pages and return a field‑mapping object that aligns Greenhouse form inputs with the extension’s internal candidate schema.
  - **Files:** `src/core/ats/greenhouseAdapter.ts`, `src/core/ats/greenhouseAdapter.test.ts`
  - **Criteria:** `greenhouseAdapter.isSupportedPage(document)` returns `true` for a simulated Greenhouse DOM containing a form with `action` matching `/greenhouse.io/`; `greenhouseAdapter.getFieldMap(document)` produces an object whose keys are the internal schema fields (`firstName`, `lastName`, `email`, etc.) and values are the corresponding input values from the DOM. All Vitest unit tests pass `100%`.
- [x] **TASK-62: QuickFill Controller – Apply Active Profile to Form Fields**
  - **Goal:** Implement the controller that reads the currently selected candidate profile from storage and populates the detected ATS form fields when invoked.
  - **Files:** `src/core/autofill/quickFillController.ts`, `src/core/autofill/quickFillController.test.ts`
  - **Criteria:** `quickFillController.applyActiveProfile(document)` retrieves the active profile from `src/core/storage/profileStore.ts`, uses the appropriate ATS adapter’s `getFieldMap` to locate form inputs, and sets each input’s `value` accordingly. Vitest test simulates a supported ATS page (e.g., Lever) with empty inputs, mocks an active profile, calls the method, and asserts that each input’s `value` matches the profile data. All tests pass `100%`.
- [x] **TASK-63: QuickFill Floating Bar UI – Trigger Autofill**
  - **Goal:** Add a minimal in‑page floating bar with a “Fill” button that invokes `quickFillController.applyActiveProfile(document)` when clicked.
  - **Files:** `src/lib/QuickFillBar.svelte`, `src/entrypoints/contentScript.ts`, `src/lib/QuickFillBar.test.ts`
  - **Criteria:** Vitest renders the `QuickFillBar` component, simulates a click on the button, mocks `quickFillController.applyActiveProfile` and asserts it was called exactly once; the content script injects the bar into a supported ATS page DOM and the test verifies the bar appears as a child of `document.body`.
- [ ] **TASK-64: ATS Adapter Registry & Detection Helper**
  - **Goal:** Provide a central registry that selects the correct ATS adapter for the current page and exposes `getSupportedAdapter(document)`.
  - **Files:** `src/core/ats/adapterRegistry.ts`, `src/core/ats/adapterRegistry.test.ts`
  - **Criteria:** Unit test supplies mock `document` objects representing Lever, Greenhouse, Workday, and Ashby pages; `getSupportedAdapter` returns the matching adapter instance (or `null` if none); test asserts correct adapter type for each mock and that unsupported pages yield `null`.
- [ ] **TASK-65: Content Script ATS Adapter Integration**
  - **Goal:** Wire the new `adapterRegistry.getSupportedAdapter(document)` into the content script so the correct ATS adapter is selected and its `applyProfile` method is invoked when the QuickFill bar button is pressed.
  - **Files:** `src/entrypoints/contentScript.ts`, `src/core/ats/adapterRegistry.test.ts` (add integration test), `src/lib/QuickFillBar.test.ts` (extend mock verification)
  - **Criteria:** Vitest runs an integration test that supplies mock `document` objects for Lever, Greenhouse, Workday, and Ashby; the content script calls `adapterRegistry.getSupportedAdapter` and then `adapter.applyProfile(mockProfile, document)`. The test asserts that the adapter’s `applyProfile` is called exactly once with the correct profile for each mock page, and that no adapter is called for an unsupported page.
- [ ] **TASK-66: Content Script – Notify User When No Supported ATS Is Detected**
  - **Goal:** Show a non‑intrusive toast message (“No supported ATS detected on this page”) when the QuickFill bar button is pressed on a page that `adapterRegistry.getSupportedAdapter` returns `null`.
  - **Files:** `src/entrypoints/contentScript.ts`, `src/lib/Toast.svelte`, `src/lib/QuickFillBar.test.ts`
  - **Criteria:** Vitest integration test supplies a mock `document` that matches none of the ATS adapters; it triggers the QuickFill button click and asserts that the toast component is rendered with the exact message and that no adapter’s `applyProfile` method is called.
- [ ] **TASK-67: ATS Adapter Unit Tests – Verify Field Mapping Logic**
  - **Goal:** Ensure each ATS adapter (Lever, Greenhouse, Workday, Ashby) correctly identifies and maps form fields from a simulated job application page.
  - **Files:** `src/core/ats/leverAdapter.test.ts`, `src/core/ats/greenhouseAdapter.test.ts`, `src/core/ats/workdayAdapter.test.ts`, `src/core/ats/ashbyAdapter.test.ts`
  - **Criteria:** For each adapter, a mock `document` containing a representative set of input elements is provided; the test calls the adapter’s `detectFields` (or equivalent) method and asserts that the returned field map contains the expected keys (e.g., `firstName`, `lastName`, `email`) with correct DOM element references. All four tests must pass in a single `npm test` run.
