<script lang="ts">
  import { onMount } from 'svelte';
  import {
    getSettings,
    setSettings,
    addBlacklistKeyword,
    removeBlacklistKeyword,
    resetSettings,
    DEFAULT_BLACKLIST_KEYWORDS,
    type Settings,
  } from '@/core/storage/settings';
  import { playChime } from '@/core/audio/chime';
  import { showToast, dismissToast, toasts } from '@/lib/toastStore';
  import { i18n } from '@/core/i18n';
  import { clearAllData } from '@/core/storage/storage';
  import {
    getProfiles,
    getActiveProfileId,
    setActiveProfileId,
    type StoredProfile,
  } from '@/core/storage/storage';
  import ProfileManager from '@/entrypoints/options/ProfileManager.svelte';
  import Toast from '@/lib/Toast.svelte';
  import ShortcutModal from '@/lib/components/ShortcutModal.svelte';

  import en from '@/locales/en/messages.json';
  import es from '@/locales/es/messages.json';
  import pt from '@/locales/pt/messages.json';

  const locales = { en, es, pt };

  let activeTab: 'keywords' | 'profile' = $state('keywords');
  let keywords: string[] = $state([]);
  let autoFilterEnabled: boolean = $state(true);
  let newKeywordInput: string = $state('');
  let statusMessage: string = $state('');
  let statusTimeout: ReturnType<typeof setTimeout> | undefined;
  let toastId: string | undefined;
  let language: 'auto' | 'en' | 'es' | 'pt' = $state('auto');
  let soundEnabled: boolean = $state(false);
  let soundVolume: number = $state(0.2);
  let shortcutModalOpen = $state(false);
  let clearAllModalOpen = $state(false);
  let tabsNav: HTMLElement | undefined;
  let optionProfiles: StoredProfile[] = $state([]);
  let optionActiveProfileId: string | null = $state(null);
  let indicator: HTMLDivElement | undefined;
  let indicatorLeft = $state(0);
  let indicatorWidth = $state(0);

  function updateIndicator() {
    if (!tabsNav) return;
    const active = tabsNav.querySelector<HTMLElement>('.tab-btn.active');
    if (!active) {
      indicatorWidth = 0;
      return;
    }
    indicatorLeft = active.offsetLeft;
    indicatorWidth = active.offsetWidth;
  }

  const t = $derived({
    header: locales[language === 'auto' ? 'en' : language].header,
    subtitle: locales[language === 'auto' ? 'en' : language].subtitle,
    section_keyword: locales[language === 'auto' ? 'en' : language].section_keywords,
    description: locales[language === 'auto' ? 'en' : language].description,
    toggle_label: locales[language === 'auto' ? 'en' : language].toggle_label,
    placeholder: locales[language === 'auto' ? 'en' : language].placeholder,
    add_filter: locales[language === 'auto' ? 'en' : language].add_filter,
    reset_defaults: locales[language === 'auto' ? 'en' : language].reset_defaults,
    empty_state: locales[language === 'auto' ? 'en' : language].empty_state,
    keywords_aria_label: locales[language === 'auto' ? 'en' : language].keywords_aria_label,
    remove_keyword: locales[language === 'auto' ? 'en' : language].remove_keyword,
    status_already_exists: locales[language === 'auto' ? 'en' : language].status_already_exists,
    status_added: locales[language === 'auto' ? 'en' : language].status_added,
    status_removed: locales[language === 'auto' ? 'en' : language].status_removed,
    status_auto_filter_enabled: locales[language === 'auto' ? 'en' : language].status_auto_filter_enabled,
    status_auto_filter_disabled: locales[language === 'auto' ? 'en' : language].status_auto_filter_disabled,
    status_settings_saved: locales[language === 'auto' ? 'en' : language].status_settings_saved,
    status_reset_defaults: locales[language === 'auto' ? 'en' : language].status_reset_defaults,
    sound_toggle: locales[language === 'auto' ? 'en' : language].sound_toggle,
    sound_volume: locales[language === 'auto' ? 'en' : language].sound_volume,
    sound_test: locales[language === 'auto' ? 'en' : language].sound_test,
    status_sound_enabled: locales[language === 'auto' ? 'en' : language].status_sound_enabled,
    status_sound_disabled: locales[language === 'auto' ? 'en' : language].status_sound_disabled,
  });

  async function setLanguage(lang: 'auto' | 'en' | 'es' | 'pt') {
    language = lang;
    const current = await getSettings();
    await setSettings({ ...current, language: lang });
    i18n.setPreference(lang);
  }

  function showStatus(msg: string) {
    statusMessage = msg;
    if (statusTimeout) clearTimeout(statusTimeout);
    statusTimeout = setTimeout(() => {
      statusMessage = '';
    }, 2500);
  }

  function showToastMessage(msg: string, type: 'info' | 'success' | 'error' = 'info') {
    toastId = showToast(msg, type);
  }

  function interpolate(msg: string, keyword: string): string {
    return msg.replace('${keyword}', keyword);
  }

  async function handleAddKeyword(event: SubmitEvent) {
    event.preventDefault();
    const trimmed = newKeywordInput.trim().toLowerCase();
    if (!trimmed) return;

    if (keywords.includes(trimmed)) {
      showStatus(interpolate(t.status_already_exists, trimmed));
      return;
    }

    keywords = await addBlacklistKeyword(trimmed);
    newKeywordInput = '';
    showStatus(interpolate(t.status_added, trimmed));
  }

  async function handleRemoveKeyword(kw: string) {
    keywords = await removeBlacklistKeyword(kw);
    showStatus(interpolate(t.status_removed, kw));
  }

  async function handleToggleAutoFilter() {
    autoFilterEnabled = !autoFilterEnabled;
    await setSettings({
      blacklistKeywords: $state.snapshot(keywords),
      autoFilterEnabled,
    });
    showStatus(
      autoFilterEnabled ? t.status_auto_filter_enabled : t.status_auto_filter_disabled,
    );
  }

  async function handleToggleSound() {
    soundEnabled = !soundEnabled;
    const current = await getSettings();
    await setSettings({
      ...current,
      soundEnabled,
      soundVolume,
    });
    showStatus(
      soundEnabled ? t.status_sound_enabled : t.status_sound_disabled,
    );
  }

  async function handleTestSound() {
    playChime({ volume: soundVolume });
    showStatus('Sound test played');
  }

  async function handleSoundVolumeChange(event: Event) {
    const value = Number((event.target as HTMLInputElement).value);
    soundVolume = value;
    const current = await getSettings();
    await setSettings({
      ...current,
      soundVolume,
    });
  }

  async function handleResetDefaults() {
    const res = await resetSettings();
    keywords = [...res.blacklistKeywords];
    autoFilterEnabled = res.autoFilterEnabled ?? true;
    showToastMessage(t.status_settings_saved, 'success');
    showStatus(t.status_reset_defaults);
  }

  async function handleClearAllData() {
    await clearAllData();
    keywords = [...DEFAULT_BLACKLIST_KEYWORDS];
    autoFilterEnabled = true;
    language = 'auto';
    i18n.setPreference('auto');
    showToastMessage('All data cleared and restored to defaults', 'success');
    showStatus('All data cleared');
    clearAllModalOpen = false;
  }

  async function loadOptionProfiles() {
    try {
      optionProfiles = await getProfiles();
      optionActiveProfileId = await getActiveProfileId();
    } catch {
      optionProfiles = [];
      optionActiveProfileId = null;
    }
  }

  async function handleOptionProfileChange(event: Event) {
    const value = (event.target as HTMLSelectElement).value;
    const id = value || null;
    await setActiveProfileId(id);
    optionActiveProfileId = id;
    await loadOptionProfiles();
  }

  onMount(async () => {
    const settings = await getSettings();
    keywords = settings.blacklistKeywords ?? [...DEFAULT_BLACKLIST_KEYWORDS];
    autoFilterEnabled = settings.autoFilterEnabled ?? true;
    soundEnabled = settings.soundEnabled ?? false;
    soundVolume = settings.soundVolume ?? 0.2;
    updateIndicator();
    await loadOptionProfiles();
  });
</script>

<div class="options-container">
  <Toast />
  <ShortcutModal open={shortcutModalOpen} onClose={() => (shortcutModalOpen = false)} />

  <header>
    <div class="header-top">
      <div class="header-brand">
        <h1>{t.header}</h1>
        <p class="subtitle">{t.subtitle}</p>
      </div>
      <div class="language-selector">
        <label class="language-label" for="lang-select">Idioma:
          <select
            id="lang-select"
            bind:value={language}
            onchange={(e) =>
              setLanguage((e.target as HTMLSelectElement).value as 'en' | 'es' | 'pt')
            }
          >
            <option value="auto">Auto-detect (Browser)</option>
            <option value="en">English</option>
            <option value="es">Español</option>
            <option value="pt">Português</option>
          </select>
        </label>
      </div>
      <button
        class="shortcut-btn"
        type="button"
        title="Keyboard shortcuts"
        aria-label="Keyboard shortcuts"
        onclick="{() => (shortcutModalOpen = true)}"
      >
        <svg
          width="16"
          height="16"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
          stroke-linecap="round"
          stroke-linejoin="round"
          aria-hidden="true"
        >
          <path d="M5 3h14v2H5zM4 7h16v10H4z" />
        </svg>
      </button>
    </div>
    <nav class="tabs" aria-label="Settings tabs" bind:this={tabsNav}>
      <button
        type="button"
        class="tab-btn"
        class:active={activeTab === 'keywords'}
        onclick={() => {
          activeTab = 'keywords';
          updateIndicator();
        }}
      >
        {t.section_keyword} ({keywords.length})
      </button>
      <button
        type="button"
        class="tab-btn"
        class:active={activeTab === 'profile'}
        onclick={() => {
          activeTab = 'profile';
          updateIndicator();
        }}
      >
        Profile Settings
      </button>
      <div
        class="tabs-indicator"
        bind:this={indicator}
        style="transform: translateX({indicatorLeft}px) scaleX({indicatorWidth > 0 ? 1 : 0});"
      ></div>
    </nav>
  </header>

  {#if statusMessage}
    <div class="status-banner" role="status">
      {statusMessage}
    </div>
  {/if}

  <main class="tab-content">
    {#if activeTab === 'keywords'}
      <section class="section" aria-labelledby="keywords-heading">
        <h2 id="keywords-heading">{t.section_keyword}</h2>
        <p class="description">
          {t.description}
        </p>

        <div class="toggle-row">
          <label class="toggle-label" for="auto-filter-toggle">
            <input
              id="auto-filter-toggle"
              type="checkbox"
              checked={autoFilterEnabled}
              onchange={handleToggleAutoFilter}
            />
            <span>{t.toggle_label}</span>
          </label>
        </div>

        <div class="toggle-row">
          <label class="toggle-label" for="sound-toggle">
            <input
              id="sound-toggle"
              type="checkbox"
              checked={soundEnabled}
              onchange={handleToggleSound}
            />
            <span>{t.sound_toggle}</span>
          </label>
          <div class="sound-controls">
            <label class="sound-volume-label" for="sound-volume">
              {t.sound_volume}
            </label>
            <input
              id="sound-volume"
              type="range"
              min="0"
              max="1"
              step="0.1"
              bind:value={soundVolume}
              oninput={handleSoundVolumeChange}
              class="input-field"
              aria-label={t.sound_volume}
              disabled={!soundEnabled}
            />
            <button
              type="button"
              class="btn btn-secondary btn-sm"
              onclick={handleTestSound}
              disabled={!soundEnabled}
            >
              {t.sound_test}
            </button>
          </div>
        </div>

        <form class="add-keyword-form" onsubmit={handleAddKeyword}>
          <input
            type="text"
            placeholder={t.placeholder}
            bind:value={newKeywordInput}
            aria-label="New keyword to blacklist"
            class="input-field"
          />
          <button type="submit" class="btn btn-primary btn-sm">{t.add_filter}</button>
        </form>

        <div class="keywords-header">
          <span class="count"
            >{keywords.length} active keyword{keywords.length === 1
              ? ''
              : 's'}</span
          >
          <button type="button" class="btn btn-secondary btn-sm" onclick={handleResetDefaults}>
            {t.reset_defaults}
          </button>
        </div>

        {#if keywords.length === 0}
          <p class="empty-state">
            {t.empty_state}
          </p>
        {:else}
          <ul class="keywords-list" aria-label={t.keywords_aria_label}>
            {#each keywords as kw}
              <li class="keyword-tag">
                <span class="keyword-text">{kw}</span>
                <button
                  type="button"
                  class="remove-btn"
                  data-keyword={kw}
                  title={`Remove "${kw}"`}
                  aria-label={`Remove "${kw}"`}
                  onclick={() => handleRemoveKeyword(kw)}
                >
                  ✕
                </button>
              </li>
            {/each}
          </ul>
        {/if}
      </section>
    {:else if activeTab === 'profile'}
      <section class="section" aria-labelledby="profile-heading">
        <h2 id="profile-heading">Candidate Profile</h2>
        <p class="description">
          Saved profile details used for autofilling job application forms.
        </p>
        {#if optionProfiles.length}
          <div class="profile-switcher">
            <label class="profile-select-label" for="option-profile-select">Active profile</label>
            <select
              id="option-profile-select"
              bind:value={optionActiveProfileId}
              onchange="{handleOptionProfileChange}"
              class="input-field"
              aria-label="Active profile"
            >
              <option value="">None</option>
              {#each optionProfiles as p}
                <option value="{p.id}">{p.name}</option>
              {/each}
            </select>
          </div>
        {/if}
        <ProfileManager />
        <div class="reset-section">
          <button
            type="button"
            class="btn btn-destructive btn-sm"
            onclick="{() => (clearAllModalOpen = true)}"
          >
            Clear All Data
          </button>
        </div>
      </section>
    {/if}
  </main>

  {#if clearAllModalOpen}
    <div
      class="modal-overlay"
      role="button"
      aria-label="Close dialog"
      tabindex="0"
      onclick="{ (e) => { if (e.target === e.currentTarget) clearAllModalOpen = false; } }"
      onkeydown="{(e) => { if (e.key === 'Escape') clearAllModalOpen = false; }}"
    >
      <div
        class="modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="clear-modal-title"
      >
        <h3 id="clear-modal-title" class="modal-title">Clear All Stored Data</h3>
        <p class="modal-body">
          This will purge your saved profile, keyword filters, and app settings,
          restoring everything to defaults. This action cannot be undone.
        </p>
        <div class="modal-actions">
          <button
            type="button"
            class="btn btn-secondary"
            onclick="{() => (clearAllModalOpen = false)}"
          >
            Cancel
          </button>
          <button
            type="button"
            class="btn btn-destructive"
            onclick={handleClearAllData}
          >
            Clear All Data
          </button>
        </div>
      </div>
    </div>
  {/if}
</div><style>
  @import '/src/styles/tokens.css';
  @import '/src/styles/components.css';

  :global(html) {
    scrollbar-gutter: stable;
    overflow-y: scroll;
    scrollbar-width: thin;
    scrollbar-color: var(--color-border-default) var(--color-bg-canvas);
  }

  .options-container {
    max-width: 640px;
    width: 100%;
    margin: var(--space-8) auto;
    padding: var(--space-4);
    background: var(--color-bg-canvas);
    color: var(--color-text-primary);
    border: 1px solid var(--color-border-default);
    border-radius: var(--radius-md);
    box-sizing: border-box;
  }

  header {
    display: flex;
    flex-direction: column;
    gap: var(--space-3);
    width: 100%;
    margin-bottom: var(--space-5);
    border-bottom: 1px solid var(--color-border-subtle);
    padding-bottom: var(--space-3);
  }

  .header-top {
    display: flex;
    justify-content: space-between;
    align-items: center;
    flex-wrap: wrap;
    gap: var(--space-3);
    width: 100%;
  }

  .header-brand {
    display: flex;
    flex-direction: column;
    gap: var(--space-1);
  }

  h1 {
    font-size: var(--font-xl);
    margin: 0;
  }

  .subtitle {
    font-size: var(--font-sm);
    color: var(--color-text-secondary);
    margin: 0;
  }

  .tabs {
    position: relative;
    display: flex;
    justify-content: center;
    gap: var(--space-2);
    width: 100%;
    border-bottom: 1px solid var(--color-border-subtle);
    padding-bottom: var(--space-2);
    margin-bottom: var(--space-5);
  }

  .tabs-indicator {
    position: absolute;
    bottom: -1px;
    left: 0;
    height: 2px;
    background: var(--color-text-primary);
    border-radius: var(--radius-sm);
    transform-origin: left center;
    transform: translateX(0) scaleX(0);
    transition: transform 0.2s cubic-bezier(0.16, 1, 0.3, 1);
    pointer-events: none;
  }

  @media (prefers-reduced-motion: reduce) {
    .tabs-indicator {
      transition: none;
    }
  }

  .tab-btn {
    box-sizing: border-box;
    background: transparent;
    border: 1px solid transparent;
    color: var(--color-text-secondary);
    padding: var(--space-2) var(--space-3);
    font-size: var(--font-sm);
    border-radius: var(--radius-sm);
    cursor: pointer;
    transition: all 0.15s ease;
  }

  .tab-btn:hover {
    color: var(--color-text-primary);
    border-color: var(--color-border-default);
  }

  .tab-btn.active {
    box-sizing: border-box;
    background: var(--color-bg-elevated);
    color: var(--color-text-primary);
    border: 1px solid var(--color-text-primary);
  }

  .language-selector {
    display: flex;
    align-items: center;
    gap: var(--space-2);
  }

  .language-label {
    font-size: var(--font-sm);
    color: var(--color-text-secondary);
  }

  .language-label select {
    padding: var(--space-2) var(--space-3);
    font-size: var(--font-sm);
    background: var(--color-bg-input);
    border: 1px solid var(--color-border-default);
    border-radius: var(--radius-sm);
    color: var(--color-text-primary);
    cursor: pointer;
  }

  .language-label select:focus {
    outline: none;
    border-color: var(--color-border-focus);
  }

  .shortcut-btn {
    background: transparent;
    border: 1px solid var(--color-border-default);
    color: var(--color-text-secondary);
    padding: var(--space-1) var(--space-3);
    font-size: var(--font-xs);
    border-radius: var(--radius-sm);
    cursor: pointer;
    display: inline-flex;
    align-items: center;
    gap: var(--space-1);
  }

  .shortcut-btn:hover {
    border-color: var(--color-border-hover);
    color: var(--color-text-primary);
  }

  .profile-switcher {
    display: flex;
    align-items: center;
    gap: var(--space-2);
    margin-top: var(--space-2);
  }

  .profile-select-label {
    font-size: var(--font-xs);
    color: var(--color-text-secondary);
    white-space: nowrap;
  }

  .profile-switcher select {
    padding: var(--space-1) var(--space-2);
    font-size: var(--font-xs);
    background: var(--color-bg-input);
    border: 1px solid var(--color-border-default);
    border-radius: var(--radius-sm);
    color: var(--color-text-primary);
    cursor: pointer;
    min-width: 140px;
  }

  .profile-switcher select:focus {
    outline: none;
    border-color: var(--color-border-focus);
  }

  .status-banner {
    background: var(--color-bg-elevated);
    border: 1px solid var(--color-border-focus);
    color: var(--color-text-primary);
    padding: var(--space-2) var(--space-3);
    border-radius: var(--radius-sm);
    font-size: var(--font-sm);
    margin-bottom: var(--space-6);
  }

  .section h2 {
    font-size: var(--font-lg);
    margin: 0 0 var(--space-3) 0;
  }

  .description {
    font-size: var(--font-sm);
    color: var(--color-text-muted);
    line-height: 1.5;
    margin: 0 0 var(--space-4) 0;
  }

  .toggle-row {
    margin-bottom: var(--space-4);
  }

  .toggle-label {
    display: flex;
    align-items: center;
    gap: var(--space-2);
    cursor: pointer;
    font-size: var(--font-sm);
  }

  .toggle-label input[type='checkbox'] {
    cursor: pointer;
    accent-color: var(--color-text-primary);
  }

  .sound-controls {
    display: flex;
    align-items: center;
    gap: var(--space-3);
    margin-left: var(--space-4);
  }

  .sound-volume-label {
    font-size: var(--font-sm);
    color: var(--color-text-secondary);
    white-space: nowrap;
  }

  .sound-controls input[type='range'] {
    width: 110px;
    padding: 0;
    background: transparent;
    border: none;
    cursor: pointer;
  }

  .sound-controls input[type='range']:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }

  .sound-controls button:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }

  .add-keyword-form {
    display: flex;
    gap: var(--space-2);
    margin-bottom: var(--space-4);
  }

  .add-keyword-form input {
    flex: 1;
    padding: var(--space-2) var(--space-3);
    font-size: var(--font-sm);
  }

  .keywords-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: var(--space-3);
  }

  .count {
    font-size: var(--font-xs);
    color: var(--color-text-secondary);
  }

  .keywords-list {
    list-style: none;
    padding: 0;
    margin: 0;
    display: flex;
    flex-wrap: wrap;
    gap: var(--space-2);
  }

  .keyword-tag {
    display: inline-flex;
    align-items: center;
    gap: var(--space-1);
    background: var(--color-bg-elevated);
    border: 1px solid var(--color-border-default);
    border-radius: var(--radius-sm);
    padding: var(--space-1) var(--space-2);
    font-size: var(--font-sm);
  }

  .keyword-text {
    word-break: break-word;
  }

  .remove-btn {
    background: transparent;
    border: none;
    color: var(--color-text-muted);
    cursor: pointer;
    padding: 0 var(--space-1);
    font-size: var(--font-xs);
    line-height: 1;
  }

  .remove-btn:hover {
    color: var(--color-destructive);
  }

  .empty-state {
    font-size: var(--font-sm);
    color: var(--color-text-muted);
    font-style: italic;
  }

  .reset-section {
    margin-top: var(--space-6);
    padding-top: var(--space-4);
    border-top: 1px solid var(--color-border-subtle);
    display: flex;
    justify-content: flex-end;
    gap: var(--space-2);
  }

  .modal-overlay {
    position: fixed;
    inset: 0;
    background: rgba(0, 0, 0, 0.6);
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 50;
    padding: var(--space-4);
  }

  .modal {
    background: var(--color-bg-surface);
    border: 1px solid var(--color-border-default);
    border-radius: var(--radius-md);
    padding: var(--space-6);
    width: 100%;
    max-width: 420px;
    box-sizing: border-box;
    color: var(--color-text-primary);
  }

  .modal-title {
    font-size: var(--font-lg);
    margin: 0 0 var(--space-3) 0;
    color: var(--color-text-primary);
  }

  .modal-body {
    font-size: var(--font-sm);
    color: var(--color-text-secondary);
    line-height: 1.5;
    margin: 0 0 var(--space-5) 0;
  }

  .modal-actions {
    display: flex;
    justify-content: flex-end;
    gap: var(--space-2);
  }
</style>