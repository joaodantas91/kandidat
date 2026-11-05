import { describe, it, expect, beforeEach, vi } from 'vitest';
import { mount, unmount } from 'svelte';
import { fakeBrowser } from 'wxt/testing/fake-browser';
import Options from './Options.svelte';
import {
  DEFAULT_BLACKLIST_KEYWORDS,
  getSettings,
  setSettings,
} from '@/core/storage/settings';
import { getProfile, setProfile } from '@/core/storage/storage';
import { i18n } from '@/core/i18n';

const mocks = vi.hoisted(() => ({
  playChime: vi.fn(),
}));

vi.mock('@/core/audio/chime', () => ({ playChime: mocks.playChime }));

describe('Options.svelte', () => {
  let target: HTMLElement;

  beforeEach(() => {
    fakeBrowser.reset();
    document.body.innerHTML = '';
    target = document.createElement('div');
    document.body.appendChild(target);
  });

  it('renders header, navigation tabs, and default keywords', async () => {
    const comp = mount(Options, { target });
    await new Promise((resolve) => setTimeout(resolve, 50));

    expect(target.querySelector('h1')?.textContent).toContain(
      'Kandidat Options',
    );
    expect(target.querySelector('.keywords-list')).not.toBeNull();

    const tags = Array.from(target.querySelectorAll('.keyword-text')).map(
      (el) => el.textContent?.trim(),
    );
    expect(tags).toEqual(DEFAULT_BLACKLIST_KEYWORDS);

    unmount(comp);
  });

  it('adds a new keyword through form submission', async () => {
    const comp = mount(Options, { target });
    await new Promise((resolve) => setTimeout(resolve, 50));

    const input = target.querySelector<HTMLInputElement>(
      '.add-keyword-form input',
    )!;
    input.value = 'test-unwanted-job';
    input.dispatchEvent(new Event('input'));

    const form = target.querySelector<HTMLFormElement>('.add-keyword-form')!;
    form.dispatchEvent(new Event('submit', { cancelable: true }));

    await new Promise((resolve) => setTimeout(resolve, 50));

    const stored = await getSettings();
    expect(stored.blacklistKeywords).toContain('test-unwanted-job');

    const tags = Array.from(target.querySelectorAll('.keyword-text')).map(
      (el) => el.textContent?.trim(),
    );
    expect(tags).toContain('test-unwanted-job');

    unmount(comp);
  });

  it('removes a keyword when remove button is clicked', async () => {
    const comp = mount(Options, { target });
    await new Promise((resolve) => setTimeout(resolve, 50));

    const removeBtn = target.querySelector<HTMLButtonElement>(
      'button[data-keyword="bootcamp"]',
    )!;
    removeBtn.click();

    await new Promise((resolve) => setTimeout(resolve, 50));

    const stored = await getSettings();
    expect(stored.blacklistKeywords).not.toContain('bootcamp');

    unmount(comp);
  });

  it('switches between tabs', async () => {
    const comp = mount(Options, { target });
    await new Promise((resolve) => setTimeout(resolve, 50));

    const tabButtons = target.querySelectorAll<HTMLButtonElement>('.tab-btn');
    const profileTabBtn = tabButtons[1]!;
    profileTabBtn.click();

    await new Promise((resolve) => setTimeout(resolve, 50));

    expect(target.querySelector('#profile-heading')).not.toBeNull();
    expect(target.querySelector('input#name')).not.toBeNull();

    unmount(comp);
  });

  it('renders Save Profile button with standard design tokens', async () => {
    const comp = mount(Options, { target });
    await new Promise((resolve) => setTimeout(resolve, 50));

    const tabButtons = target.querySelectorAll<HTMLButtonElement>('.tab-btn');
    const profileTabBtn = tabButtons[1]!;
    profileTabBtn.click();

    await new Promise((resolve) => setTimeout(resolve, 50));

    const saveBtn = target.querySelector<HTMLButtonElement>(
      'button[type="submit"]',
    )!;
    expect(saveBtn.classList.contains('btn')).toBe(true);
    expect(saveBtn.classList.contains('btn-primary')).toBe(true);
    expect(saveBtn.classList.contains('save-btn')).toBe(false);
    expect(saveBtn.textContent).toContain('Save Profile');

    unmount(comp);
  });

  it('toggles auto-filter setting', async () => {
    const comp = mount(Options, { target });
    await new Promise((resolve) => setTimeout(resolve, 50));

    const toggle = target.querySelector<HTMLInputElement>(
      '#auto-filter-toggle',
    )!;
    expect(toggle.checked).toBe(true);

    toggle.click();
    await new Promise((resolve) => setTimeout(resolve, 50));

    const settings = await getSettings();
    expect(settings.autoFilterEnabled).toBe(false);

    unmount(comp);
  });

  it('resets keywords to defaults', async () => {
    const comp = mount(Options, { target });
    await new Promise((resolve) => setTimeout(resolve, 50));

    // Remove one keyword first
    const removeBtn = target.querySelector<HTMLButtonElement>(
      'button[data-keyword="bootcamp"]',
    )!;
    removeBtn.click();
    await new Promise((resolve) => setTimeout(resolve, 50));

    expect((await getSettings()).blacklistKeywords).not.toContain('bootcamp');

    // Click reset button
    const resetBtn = Array.from(
      target.querySelectorAll<HTMLButtonElement>('.btn.btn-secondary'),
    ).find((el) => el.textContent?.includes('Reset to Defaults'))!;
    resetBtn.click();
    await new Promise((resolve) => setTimeout(resolve, 50));

    const restored = await getSettings();
    expect(restored.blacklistKeywords).toContain('bootcamp');

    unmount(comp);
  });

  it('updates language setting and triggers reactive updates', async () => {
    const comp = mount(Options, { target });
    await new Promise((resolve) => setTimeout(resolve, 50));

    const select = target.querySelector<HTMLSelectElement>('#lang-select')!;
    expect(select).not.toBeNull();
    expect(select.value).toBe('auto');

    // Change to Spanish
    select.value = 'es';
    select.dispatchEvent(new Event('change', { bubbles: true }));
    await new Promise((resolve) => setTimeout(resolve, 50));

    const updatedSettings = await getSettings();
    expect(updatedSettings.language).toBe('es');
    expect(i18n.locale).toBe('es');

    const langLabel = target.querySelector('label[for="lang-select"]');
    expect(langLabel?.textContent).toContain('Idioma:');

    // Change to Portuguese
    select.value = 'pt';
    select.dispatchEvent(new Event('change', { bubbles: true }));
    await new Promise((resolve) => setTimeout(resolve, 50));

    const ptSettings = await getSettings();
    expect(ptSettings.language).toBe('pt');
    expect(i18n.locale).toBe('pt');

    unmount(comp);
  });

  it('renders a shortcuts trigger button in the header', async () => {
    const comp = mount(Options, { target });
    await new Promise((resolve) => setTimeout(resolve, 50));

    const shortcutBtn = target.querySelector('.shortcut-btn');
    expect(shortcutBtn).not.toBeNull();
    expect(shortcutBtn?.getAttribute('aria-label')).toContain('Keyboard shortcuts');
    expect(target.querySelector('.shortcut-modal-overlay')).toBeNull();

    unmount(comp);
  });

  it('clears all stored data when Clear All Data is confirmed', async () => {
    const comp = mount(Options, { target });
    await new Promise((resolve) => setTimeout(resolve, 50));

    const tabButtons = target.querySelectorAll<HTMLButtonElement>('.tab-btn');
    const profileTabBtn = tabButtons[1]!;
    profileTabBtn.click();
    await new Promise((resolve) => setTimeout(resolve, 50));

    await setProfile({ name: 'John Doe', email: 'john@test.com' });
    await setSettings({ blacklistKeywords: ['custom'], autoFilterEnabled: false, language: 'en' });

    const openBtn = target.querySelector<HTMLButtonElement>(
      'button.btn-destructive',
    )!;
    openBtn.click();
    await new Promise((resolve) => setTimeout(resolve, 50));

    expect(target.querySelector('.modal-overlay')).not.toBeNull();

    const clearBtn = target
      .querySelector('.modal-overlay')
      ?.querySelector<HTMLButtonElement>('button.btn-destructive')!;
    clearBtn.click();
    await new Promise((resolve) => setTimeout(resolve, 50));

    expect(target.querySelector('.modal-overlay')).toBeNull();
    expect((await getSettings()).blacklistKeywords).toEqual(DEFAULT_BLACKLIST_KEYWORDS);
    expect((await getProfile())).toBeNull();

    unmount(comp);
  });

  it('does not clear data when Cancel is clicked', async () => {
    const comp = mount(Options, { target });
    await new Promise((resolve) => setTimeout(resolve, 50));

    const tabButtons = target.querySelectorAll<HTMLButtonElement>('.tab-btn');
    const profileTabBtn = tabButtons[1]!;
    profileTabBtn.click();
    await new Promise((resolve) => setTimeout(resolve, 50));

    await setSettings({ blacklistKeywords: ['custom'], autoFilterEnabled: false });

    const openBtn = target.querySelector<HTMLButtonElement>(
      'button.btn-destructive',
    )!;
    openBtn.click();
    await new Promise((resolve) => setTimeout(resolve, 50));

    const cancelBtn = Array.from(
      target.querySelectorAll<HTMLButtonElement>('button.btn-secondary'),
    ).find((el) => el.textContent?.includes('Cancel'))!;
    cancelBtn.click();
    await new Promise((resolve) => setTimeout(resolve, 50));

    expect(target.querySelector('.modal-overlay')).toBeNull();
    expect((await getSettings()).blacklistKeywords).toEqual(['custom']);

    unmount(comp);
  });

  it('renders sound toggle, volume slider, and test button', async () => {
    const comp = mount(Options, { target });
    await new Promise((resolve) => setTimeout(resolve, 50));

    const toggle = target.querySelector<HTMLInputElement>('#sound-toggle')!;
    expect(toggle).not.toBeNull();
    expect(toggle.checked).toBe(false);

    const volume = target.querySelector<HTMLInputElement>('#sound-volume')!;
    expect(volume).not.toBeNull();
    expect(volume.disabled).toBe(true);

    const testBtn = target.querySelector<HTMLButtonElement>(
      'button.btn-secondary.btn-sm',
    )!;
    expect(testBtn.textContent).toContain('Test sound');
    expect(testBtn.disabled).toBe(true);

    unmount(comp);
  });

  it('toggles sound setting and enables controls', async () => {
    const comp = mount(Options, { target });
    await new Promise((resolve) => setTimeout(resolve, 50));

    const toggle = target.querySelector<HTMLInputElement>('#sound-toggle')!;
    toggle.click();
    await new Promise((resolve) => setTimeout(resolve, 50));

    const settings = await getSettings();
    expect(settings.soundEnabled).toBe(true);

    const volume = target.querySelector<HTMLInputElement>('#sound-volume')!;
    expect(volume.disabled).toBe(false);

    const testBtn = target.querySelector<HTMLButtonElement>(
      'button.btn-secondary.btn-sm',
    )!;
    expect(testBtn.disabled).toBe(false);

    unmount(comp);
  });

  it('test button plays chime with current volume', async () => {
    const comp = mount(Options, { target });
    await new Promise((resolve) => setTimeout(resolve, 50));

    const toggle = target.querySelector<HTMLInputElement>('#sound-toggle')!;
    toggle.click();
    await new Promise((resolve) => setTimeout(resolve, 50));

    const volume = target.querySelector<HTMLInputElement>('#sound-volume')!;
    volume.value = '0.8';
    volume.dispatchEvent(new Event('input'));
    await new Promise((resolve) => setTimeout(resolve, 50));

    const testBtn = target.querySelector<HTMLButtonElement>(
      'button.btn-secondary.btn-sm',
    )!;
    testBtn.click();
    await new Promise((resolve) => setTimeout(resolve, 50));

    expect(mocks.playChime).toHaveBeenCalledWith({ volume: 0.8 });

    unmount(comp);
  });
});
