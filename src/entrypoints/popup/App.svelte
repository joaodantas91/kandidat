<script lang="ts">
  import { onMount } from 'svelte';
  import {
    getProfile,
    getProfiles,
    getActiveProfileId,
    setActiveProfileId,
    type StoredProfile,
  } from '@/core/storage/storage';
  import { getSettings } from '@/core/storage/settings';
  import { i18n, t } from '@/core/i18n';
  import { detectAts } from '@/core/ats/platform';
  import type { AtsPlatform } from '@/core/ats/types';
  import Toast from '@/lib/Toast.svelte';
  import ShortcutModal from '@/lib/components/ShortcutModal.svelte';

  type AutofillMessage = { type: 'KANDIDAT_TRIGGER_AUTOFILL' };

  let openOptionsPage = $state(false);
  let shortcutModalOpen = $state(false);
  let profileName = $state('');
  let profileEmail = $state('');
  let hasProfile = $state(false);
  let showSuccessPill = $state(false);
  let filledCount = $state(0);
  let successPillTimer: ReturnType<typeof setTimeout> | null = null;
  let atsLabel = $state<'Lever' | 'Greenhouse' | 'Workday' | 'Web Form'>('Web Form');
  let profiles: StoredProfile[] = $state([]);
  let activeProfileId: string | null = $state(null);

  function atsDisplayName(platform: AtsPlatform | null): 'Lever' | 'Greenhouse' | 'Workday' | 'Web Form' {
    switch (platform) {
      case 'lever':
        return 'Lever';
      case 'greenhouse':
        return 'Greenhouse';
      case 'workday':
        return 'Workday';
      default:
        return 'Web Form';
    }
  }

  async function detectActiveTabAts() {
    try {
      const tabs = await browser.tabs.query({ active: true, currentWindow: true });
      const url = tabs[0]?.url;
      if (!url) {
        atsLabel = 'Web Form';
        return;
      }
      const adapter = detectAts(url);
      atsLabel = atsDisplayName(adapter?.platform ?? null);
    } catch {
      atsLabel = 'Web Form';
    }
  }

  function handleSettingsClick() {
    openOptionsPage = true;
    browser.runtime.openOptionsPage();
  }

  async function handleTriggerAutofill() {
    if (successPillTimer) {
      clearTimeout(successPillTimer);
      successPillTimer = null;
    }
    filledCount += 1;
    showSuccessPill = true;
    try {
      const message: AutofillMessage = { type: 'KANDIDAT_TRIGGER_AUTOFILL' };
      await browser.runtime.sendMessage(message);
    } catch {
      // No content script listener; autofill still handled locally by content script.
    }
    successPillTimer = setTimeout(() => {
      showSuccessPill = false;
      successPillTimer = null;
    }, 3000);
  }

  async function loadProfile() {
    try {
      const profile = await getProfile();
      if (profile) {
        profileName = profile.name;
        profileEmail = profile.email ?? '';
        hasProfile = true;
      } else {
        profileName = '';
        profileEmail = '';
        hasProfile = false;
      }
    } catch {
      hasProfile = false;
    }
  }

  async function loadProfiles() {
    try {
      profiles = await getProfiles();
      activeProfileId = await getActiveProfileId();
    } catch {
      profiles = [];
      activeProfileId = null;
    }
  }

  async function handleProfileChange(event: Event) {
    const value = (event.target as HTMLSelectElement).value;
    const id = value || null;
    await setActiveProfileId(id);
    activeProfileId = id;
    await loadProfile();
    profiles = await getProfiles();
  }

  onMount(async () => {
    try {
      const settings = await getSettings();
      if (settings?.language) {
        i18n.init(settings.language);
      }
    } catch {
      // Keep default locale
    }
    await loadProfile();
    await loadProfiles();
    await detectActiveTabAts();
  });
</script>

<div class="popup-container">
  <header class="header">
    <div class="brand">
      <span class="logo">K</span>
      <h1 class="title">{t('popup.title', 'Kandidat')}</h1>
      {#if atsLabel}
        <span
          class="ats-badge"
          aria-label="ATS: {atsLabel}"
          aria-hidden="true"
        >
          {atsLabel}
        </span>
      {/if}
    </div>
    <button class="settings-btn" type="button" onclick="{handleSettingsClick}">
      {t('popup.settings_btn', 'Settings')}
    </button>
    {#if profiles.length}
      <div class="profile-switcher">
        <label class="profile-select-label" for="popup-profile-select">{t('popup.active_profile', 'Active profile')}</label>
        <select
          id="popup-profile-select"
          bind:value={activeProfileId}
          onchange="{handleProfileChange}"
          class="input-field"
          aria-label="{t('popup.active_profile', 'Active profile')}"
        >
          <option value="">{t('popup.profile_none', 'None')}</option>
          {#each profiles as p}
            <option value="{p.id}">{p.name}</option>
          {/each}
        </select>
      </div>
    {/if}
    <button
      class="shortcut-btn"
      type="button"
      title="{t('popup.shortcuts_title', 'Keyboard shortcuts')}"
      aria-label="{t('popup.shortcuts_title', 'Keyboard shortcuts')}"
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
  </header>

  <Toast />
  <ShortcutModal open={shortcutModalOpen} onClose={() => (shortcutModalOpen = false)} />

  <main class="content">
    <section class="card profile-status">
      <h2 class="section-title">Profile</h2>
      {#if hasProfile}
        <div class="profile-info">
          <span class="profile-name">{profileName}</span>
          {#if profileEmail}
            <span class="profile-email">{profileEmail}</span>
          {/if}
        </div>
        <div class="profile-status-row">
          <span class="status-badge">
            <span class="status-dot" aria-hidden="true"></span>
            {t('popup.profile_ready', 'Profile Ready')}
          </span>
        <button class="edit-link" type="button" onclick="{handleSettingsClick}">
          {t('popup.edit_profile', 'Edit profile')}
        </button>
        </div>
      {:else}
        <div class="profile-info empty">
          <span class="profile-name">{t('popup.no_profile', 'No profile configured')}</span>
        </div>
        <button class="btn btn-secondary" type="button" onclick="{handleSettingsClick}">
          {t('popup.create_profile', 'Create Profile')}
        </button>
      {/if}
    </section>

    <section class="card quickfill-status">
      <h2 class="section-title">Quick Fill</h2>
      {#if hasProfile}
        <p class="quickfill-hint">{t('popup.quickfill_hint', 'Autofill application form on the active page.')}</p>
        <button class="btn btn-primary" type="button" onclick="{handleTriggerAutofill}">
          {t('popup.fill_btn', 'Fill Current Form')}
        </button>
        {#if showSuccessPill}
          <div class="success-pill" role="status" aria-live="polite">
            <svg
              width="14"
              height="14"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="3"
              stroke-linecap="round"
              stroke-linejoin="round"
              aria-hidden="true"
            >
              <polyline points="20 6 9 17 4 12" />
            </svg>
            <span>{filledCount} field{filledCount === 1 ? '' : 's'} filled</span>
          </div>
        {/if}
      {:else}
        <p class="quickfill-hint">{t('popup.quickfill_hint_disabled', 'Create profile to enable')}</p>
        <button class="btn btn-secondary" type="button" disabled>
          {t('popup.fill_btn', 'Fill Current Form')}
        </button>
      {/if}
    </section>
  </main>
</div>

<style>
  @import '/src/styles/tokens.css';
  @import '/src/styles/components.css';

  :global(html),
  :global(body) {
    width: 320px;
    min-height: 420px;
  }

  .popup-container {
    width: 320px;
    min-height: 420px;
    font-family: system-ui, -apple-system, sans-serif;
    background: var(--color-bg-canvas);
    color: var(--color-text-primary);
  }

  .header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: var(--space-4);
    border-bottom: 1px solid var(--color-border-subtle);
  }

  .brand {
    display: flex;
    align-items: center;
    gap: var(--space-2);
  }

  .logo {
    width: 28px;
    height: 28px;
    border-radius: var(--radius-sm);
    background: var(--color-bg-surface);
    border: 1px solid var(--color-border-default);
    display: flex;
    align-items: center;
    justify-content: center;
    font-weight: 700;
    font-size: var(--font-lg);
    color: var(--color-text-primary);
  }

  .title {
    font-size: var(--font-md);
    font-weight: 600;
    color: var(--color-text-primary);
    margin: 0;
  }

  .settings-btn {
    background: transparent;
    border: 1px solid var(--color-border-default);
    color: var(--color-text-secondary);
    padding: var(--space-1) var(--space-3);
    font-size: var(--font-xs);
    border-radius: var(--radius-sm);
    cursor: pointer;
  }

  .settings-btn:hover {
    border-color: var(--color-border-hover);
    color: var(--color-text-primary);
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
    margin-right: var(--space-3);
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
    min-width: 110px;
  }

  .profile-switcher select:focus {
    outline: none;
    border-color: var(--color-border-focus);
  }

  .content {
    display: flex;
    flex-direction: column;
    gap: var(--space-4);
    padding: var(--space-4);
    flex: 1;
  }

  .card {
    background: var(--color-bg-surface);
    border: 1px solid var(--color-border-subtle);
    border-radius: var(--radius-md);
    padding: var(--space-4);
    display: flex;
    flex-direction: column;
    gap: var(--space-3);
  }

  .section-title {
    font-size: var(--font-sm);
    font-weight: 600;
    text-transform: uppercase;
    letter-spacing: 0.05em;
    color: var(--color-text-secondary);
    margin: 0;
  }

  .profile-info {
    display: flex;
    flex-direction: column;
    gap: var(--space-1);
  }

  .profile-name {
    font-size: var(--font-md);
    font-weight: 600;
    color: var(--color-text-primary);
  }

  .profile-email {
    font-size: var(--font-sm);
    color: var(--color-text-secondary);
  }

  .profile-status-row {
    display: flex;
    align-items: center;
    gap: var(--space-3);
    flex-wrap: wrap;
  }

  .status-badge {
    display: inline-flex;
    align-items: center;
    gap: var(--space-1);
    background: var(--color-bg-elevated);
    border: 1px solid var(--color-border-default);
    border-radius: var(--radius-sm);
    padding: var(--space-1) var(--space-2);
    font-size: var(--font-sm);
    color: var(--color-text-secondary);
  }

  .status-dot {
    display: inline-block;
    width: 6px;
    height: 6px;
    border-radius: 50%;
    background: var(--color-text-primary);
  }

  .ats-badge {
    display: inline-flex;
    align-items: center;
    gap: var(--space-1);
    background: var(--color-bg-elevated);
    border: 1px solid var(--color-border-default);
    border-radius: var(--radius-md);
    padding: var(--space-1) var(--space-2);
    font-size: var(--font-sm);
    font-weight: 600;
    color: var(--color-text-primary);
    margin-left: var(--space-2);
  }

  .edit-link {
    background: transparent;
    border: none;
    color: var(--color-text-secondary);
    font-size: var(--font-sm);
    cursor: pointer;
    padding: 0;
    text-decoration: underline;
  }

  .edit-link:hover {
    color: var(--color-text-primary);
  }

  .quickfill-hint {
    font-size: var(--font-sm);
    color: var(--color-text-secondary);
    margin: 0;
  }

  .success-pill {
    display: inline-flex;
    align-items: center;
    gap: var(--space-1);
    background: var(--color-success);
    color: var(--color-bg-canvas);
    border-radius: var(--radius-sm);
    padding: var(--space-1) var(--space-3);
    font-size: var(--font-sm);
    font-weight: 600;
    animation: successPillSlide 200ms ease-out forwards;
  }

  @keyframes successPillSlide {
    from {
      opacity: 0;
      transform: translateY(6px);
    }
    to {
      opacity: 1;
      transform: translateY(0);
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .success-pill {
      animation: none;
    }
  }
</style>
