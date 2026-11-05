import { describe, it, expect, beforeEach, vi } from 'vitest';
import { mount, unmount } from 'svelte';
import { fakeBrowser } from 'wxt/testing/fake-browser';
import { setProfile } from '@/core/storage/storage';
import App from './App.svelte';

const wait = () => new Promise((resolve) => setTimeout(resolve, 100));

describe('popup entrypoint', () => {
  beforeEach(async () => {
    fakeBrowser.reset();
    document.body.innerHTML = '';
    browser.runtime.openOptionsPage = vi.fn();
    browser.runtime.sendMessage = vi.fn();
    browser.tabs = {
      query: vi.fn().mockResolvedValue([{ url: 'https://example.com' }]),
    } as unknown as typeof browser.tabs;
  });

  it('renders header, title, and a single settings button', async () => {
    const target = document.createElement('div');
    document.body.appendChild(target);
    const comp = mount(App, { target });
    await wait();
    expect(target.querySelector('h1')?.textContent).toContain('Kandidat');
    expect(target.querySelectorAll('.settings-btn').length).toBe(1);
    expect(target.querySelector('.settings-btn')?.textContent).toContain('Settings');
    unmount(comp);
  });

  it('renders profile status card when no profile is set up', async () => {
    const target = document.createElement('div');
    document.body.appendChild(target);
    const comp = mount(App, { target });
    await wait();
    expect(target.querySelector('.profile-status')).not.toBeNull();
    expect(target.textContent).toContain('No profile configured');
    expect(target.querySelector('.open-options-btn')).toBeNull();
    const createBtn = target.querySelector('.btn-secondary');
    expect(createBtn).not.toBeNull();
    expect(createBtn?.textContent).toContain('Create Profile');
    unmount(comp);
  });

  it('renders active profile name, email, ready badge, and edit link when a profile exists', async () => {
    await setProfile({
      name: 'John Doe',
      email: 'john@example.com',
      schemaVersion: 2,
    });

    const target = document.createElement('div');
    document.body.appendChild(target);
    const comp = mount(App, { target });
    await wait();
    expect(target.textContent).toContain('John Doe');
    expect(target.textContent).toContain('john@example.com');
    expect(target.querySelector('.profile-name')?.textContent).toContain('John Doe');
    expect(target.textContent).toContain('Profile Ready');
    expect(target.querySelector('.status-dot')).not.toBeNull();
    expect(target.textContent).toContain('Edit profile');
    expect(target.querySelector('.open-options-btn')).toBeNull();
    unmount(comp);
  });

  it('renders actionable Fill Current Form button in Quick Fill when profile exists', async () => {
    await setProfile({
      name: 'John Doe',
      email: 'john@example.com',
      schemaVersion: 2,
    });

    const target = document.createElement('div');
    document.body.appendChild(target);
    const comp = mount(App, { target });
    await wait();
    expect(target.textContent).toContain('Autofill application form on the active page.');
    const fillBtn = target.querySelector('.quickfill-status .btn-primary');
    expect(fillBtn).not.toBeNull();
    expect(fillBtn?.textContent).toContain('Fill Current Form');
    expect(fillBtn?.getAttribute('disabled')).toBeNull();
    unmount(comp);
  });

  it('renders disabled Fill Current Form button in Quick Fill when no profile', async () => {
    const target = document.createElement('div');
    document.body.appendChild(target);
    const comp = mount(App, { target });
    await wait();
    expect(target.textContent).toContain('Create profile to enable');
    const fillBtn = target.querySelector('.quickfill-status .btn-secondary');
    expect(fillBtn).not.toBeNull();
    expect(fillBtn?.textContent).toContain('Fill Current Form');
    expect(fillBtn?.getAttribute('disabled')).not.toBeNull();
    unmount(comp);
  });

  it('shows success pill with filled field counter and auto-resets after 3s', async () => {
    await setProfile({
      name: 'John Doe',
      email: 'john@example.com',
      schemaVersion: 2,
    });

    const target = document.createElement('div');
    document.body.appendChild(target);
    const comp = mount(App, { target });
    await wait();

    const fillBtn = target.querySelector('.quickfill-status .btn-primary') as HTMLButtonElement;
    fillBtn.click();
    await wait();
    const pill = target.querySelector('.success-pill');
    expect(pill).not.toBeNull();
    expect(pill?.textContent).toContain('1 field filled');

    fillBtn.click();
    await wait();
    expect(target.querySelector('.success-pill')?.textContent).toContain('2 fields filled');

    await new Promise((resolve) => setTimeout(resolve, 3100));
    expect(target.querySelector('.success-pill')).toBeNull();
    unmount(comp);
  });

  it('clicking Settings calls browser.runtime.openOptionsPage', async () => {
    const target = document.createElement('div');
    document.body.appendChild(target);
    const comp = mount(App, { target });
    await wait();
    const settingsBtn = target.querySelector('.settings-btn') as HTMLButtonElement;
    settingsBtn.click();
    expect(browser.runtime.openOptionsPage).toHaveBeenCalled();
    unmount(comp);
  });

  it('renders a shortcuts trigger button in the header', async () => {
    const target = document.createElement('div');
    document.body.appendChild(target);
    const comp = mount(App, { target });
    await wait();

    const shortcutBtn = target.querySelector('.shortcut-btn');
    expect(shortcutBtn).not.toBeNull();
    expect(shortcutBtn?.getAttribute('aria-label')).toContain('Keyboard shortcuts');
    expect(target.querySelector('.shortcut-modal-overlay')).toBeNull();
    unmount(comp);
  });

  it('clicking the shortcuts button opens the shortcut modal', async () => {
    const target = document.createElement('div');
    document.body.appendChild(target);
    const comp = mount(App, { target });
    await wait();

    const shortcutBtn = target.querySelector('.shortcut-btn') as HTMLButtonElement;
    shortcutBtn.click();
    await wait();

    expect(target.querySelector('[role="dialog"]')).not.toBeNull();
    expect(target.textContent).toContain('Keyboard Shortcuts');
    expect(target.textContent).toContain('Alt + Shift + F');
    expect(target.textContent).toContain('Escape');
    expect(target.textContent).toContain('Tab');
    unmount(comp);
  });

  it('does not render tracker elements', async () => {
    const target = document.createElement('div');
    document.body.appendChild(target);
    const comp = mount(App, { target });
    await wait();
    expect(target.querySelector('.applications-list')).toBeNull();
    expect(target.querySelector('.search-input')).toBeNull();
    expect(target.querySelector('.status-filter')).toBeNull();
    expect(target.querySelector('.application-card')).toBeNull();
    expect(target.querySelector('.add-form')).toBeNull();
    expect(target.textContent).not.toContain('Application Tracker');
    unmount(comp);
  });

  it('renders Web Form ATS badge for a non-ATS tab', async () => {
    browser.tabs = {
      query: vi.fn().mockResolvedValue([{ url: 'https://example.com' }]),
    } as unknown as typeof browser.tabs;

    const target = document.createElement('div');
    document.body.appendChild(target);
    const comp = mount(App, { target });
    await wait();
    const badge = target.querySelector('.ats-badge');
    expect(badge).not.toBeNull();
    expect(badge?.textContent).toContain('Web Form');
    unmount(comp);
  });

  it('renders Lever ATS badge for a lever tab', async () => {
    browser.tabs = {
      query: vi.fn().mockResolvedValue([{ url: 'https://jobs.lever.co/company/abc' }]),
    } as unknown as typeof browser.tabs;

    const target = document.createElement('div');
    document.body.appendChild(target);
    const comp = mount(App, { target });
    await wait();
    const badge = target.querySelector('.ats-badge');
    expect(badge).not.toBeNull();
    expect(badge?.textContent).toContain('Lever');
    unmount(comp);
  });

  it('renders Greenhouse ATS badge for a greenhouse tab', async () => {
    browser.tabs = {
      query: vi.fn().mockResolvedValue([{ url: 'https://boards.greenhouse.io/company/abc' }]),
    } as unknown as typeof browser.tabs;

    const target = document.createElement('div');
    document.body.appendChild(target);
    const comp = mount(App, { target });
    await wait();
    const badge = target.querySelector('.ats-badge');
    expect(badge).not.toBeNull();
    expect(badge?.textContent).toContain('Greenhouse');
    unmount(comp);
  });

  it('renders Workday ATS badge for a workday tab', async () => {
    browser.tabs = {
      query: vi.fn().mockResolvedValue([{ url: 'https://mycompany.myworkdayjobs.com/en-US/abc' }]),
    } as unknown as typeof browser.tabs;

    const target = document.createElement('div');
    document.body.appendChild(target);
    const comp = mount(App, { target });
    await wait();
    const badge = target.querySelector('.ats-badge');
    expect(badge).not.toBeNull();
    expect(badge?.textContent).toContain('Workday');
    unmount(comp);
  });
});
