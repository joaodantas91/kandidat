import { describe, it, expect, vi, beforeEach } from 'vitest';
import { fakeBrowser } from 'wxt/testing/fake-browser';
import {
  handleGlobalKeydown,
  triggerAutoFill,
  FLOATING_HOST_ID,
} from './floating.content';

const mocks = vi.hoisted(() => ({
  fillApplication: vi.fn(),
  getProfile: vi.fn(),
  getSettings: vi.fn(),
  playChime: vi.fn(),
}));

vi.mock('@/core/ats', () => ({ fillApplication: mocks.fillApplication }));
vi.mock('@/core/storage/storage', () => ({ getProfile: mocks.getProfile }));
vi.mock('@/core/storage/settings', () => ({ getSettings: mocks.getSettings }));
vi.mock('@/core/audio/chime', () => ({ playChime: mocks.playChime }));

describe('floating.content keyboard hotkeys', () => {
  beforeEach(() => {
    fakeBrowser.reset();
    vi.clearAllMocks();
    document.body.innerHTML = '';
    mocks.getSettings.mockResolvedValue({
      soundEnabled: false,
      soundVolume: 0.2,
    });
  });

  it('triggers autofill on Alt+Shift+F', () => {
    mocks.getProfile.mockResolvedValue({ name: 'Jane Doe', email: 'jane@example.com' });

    const event = new KeyboardEvent('keydown', {
      code: 'KeyF',
      key: 'F',
      altKey: true,
      shiftKey: true,
      bubbles: true,
      cancelable: true,
    });

    handleGlobalKeydown(event, document);

    expect(event.defaultPrevented).toBe(true);
    expect(mocks.getProfile).toHaveBeenCalled();
  });

  it('triggers autofill on lowercase key with Alt+Shift+F code', () => {
    mocks.getProfile.mockResolvedValue({ name: 'Jane Doe', email: 'jane@example.com' });

    const event = new KeyboardEvent('keydown', {
      code: 'KeyF',
      key: 'f',
      altKey: true,
      shiftKey: true,
      bubbles: true,
      cancelable: true,
    });

    handleGlobalKeydown(event, document);

    expect(event.defaultPrevented).toBe(true);
    expect(mocks.getProfile).toHaveBeenCalled();
  });

  it('does not trigger autofill without Alt or Shift', () => {
    const event = new KeyboardEvent('keydown', {
      code: 'KeyF',
      key: 'f',
      altKey: false,
      shiftKey: false,
      bubbles: true,
      cancelable: true,
    });

    handleGlobalKeydown(event, document);

    expect(event.defaultPrevented).toBe(false);
    expect(mocks.getProfile).not.toHaveBeenCalled();
  });

  it('dismisses floating host on Escape when host exists', () => {
    const host = document.createElement('div');
    host.id = FLOATING_HOST_ID;
    document.body.appendChild(host);

    expect(document.getElementById(FLOATING_HOST_ID)).not.toBeNull();

    const escapeEvent = new KeyboardEvent('keydown', {
      code: 'Escape',
      key: 'Escape',
      bubbles: true,
    });

    handleGlobalKeydown(escapeEvent, document);

    expect(document.getElementById(FLOATING_HOST_ID)).toBeNull();
  });

  it('plays chime when autofill completes and sound is enabled', async () => {
    mocks.getProfile.mockResolvedValue({ name: 'Jane Doe', email: 'jane@example.com' });
    mocks.getSettings.mockResolvedValue({
      soundEnabled: true,
      soundVolume: 0.7,
    });

    const event = new KeyboardEvent('keydown', {
      code: 'KeyF',
      key: 'F',
      altKey: true,
      shiftKey: true,
      bubbles: true,
      cancelable: true,
    });

    handleGlobalKeydown(event, document);

    await new Promise((resolve) => setTimeout(resolve, 50));

    expect(mocks.getSettings).toHaveBeenCalled();
    expect(mocks.playChime).toHaveBeenCalledWith({ volume: 0.7 });
  });

  it('does not play chime when sound is disabled', async () => {
    mocks.getProfile.mockResolvedValue({ name: 'Jane Doe', email: 'jane@example.com' });
    mocks.getSettings.mockResolvedValue({
      soundEnabled: false,
      soundVolume: 0.2,
    });

    const event = new KeyboardEvent('keydown', {
      code: 'KeyF',
      key: 'F',
      altKey: true,
      shiftKey: true,
      bubbles: true,
      cancelable: true,
    });

    handleGlobalKeydown(event, document);

    await new Promise((resolve) => setTimeout(resolve, 50));

    expect(mocks.playChime).not.toHaveBeenCalled();
  });
});
