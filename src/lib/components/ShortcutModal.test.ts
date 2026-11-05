import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { mount, unmount } from 'svelte';
import ShortcutModal from './ShortcutModal.svelte';

const wait = () => new Promise((resolve) => setTimeout(resolve, 50));

describe('ShortcutModal', () => {
  let target: HTMLElement;
  let comp: ReturnType<typeof mount>;

  beforeEach(() => {
    document.body.innerHTML = '';
    target = document.createElement('div');
    document.body.appendChild(target);
  });

  afterEach(() => {
    unmount(comp);
    document.body.innerHTML = '';
  });

  it('does not render when open is false', () => {
    comp = mount(ShortcutModal, { target, props: { open: false } });
    expect(target.querySelector('[role="dialog"]')).toBeNull();
    expect(target.querySelector('.shortcut-modal-overlay')).toBeNull();
  });

  it('renders an ARIA dialog when open is true', async () => {
    comp = mount(ShortcutModal, { target, props: { open: true } });
    await wait();

    const dialog = target.querySelector('[role="dialog"]');
    expect(dialog).not.toBeNull();
    expect(dialog?.getAttribute('aria-modal')).toBe('true');
    expect(dialog?.getAttribute('aria-labelledby')).toBe('shortcut-modal-title');
    expect(target.querySelector('#shortcut-modal-title')?.textContent).toContain('Keyboard Shortcuts');
  });

  it('lists all three shortcuts with kbd elements', async () => {
    comp = mount(ShortcutModal, { target, props: { open: true } });
    await wait();

    const keys = Array.from(target.querySelectorAll('kbd')).map((el) => el.textContent);
    expect(keys).toContain('Alt + Shift + F');
    expect(keys).toContain('Escape');
    expect(keys).toContain('Tab');
  });

  it('calls onClose when Escape key is pressed', async () => {
    const onClose = vi.fn();
    comp = mount(ShortcutModal, { target, props: { open: true, onClose } });
    await wait();

    const dialog = target.querySelector('[role="dialog"]')!;
    dialog.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', code: 'Escape', bubbles: true }));

    await wait();
    expect(onClose).toHaveBeenCalled();
  });

  it('calls onClose when close button is clicked', async () => {
    const onClose = vi.fn();
    comp = mount(ShortcutModal, { target, props: { open: true, onClose } });
    await wait();

    const closeBtn = target.querySelector<HTMLButtonElement>('[aria-label="Close dialog"]')!;
    closeBtn.click();

    await wait();
    expect(onClose).toHaveBeenCalled();
  });

  it('calls onClose when clicking the overlay outside the dialog', async () => {
    const onClose = vi.fn();
    comp = mount(ShortcutModal, { target, props: { open: true, onClose } });
    await wait();

    const overlay = target.querySelector<HTMLElement>('.shortcut-modal-overlay')!;
    overlay.click();

    await wait();
    expect(onClose).toHaveBeenCalled();
  });

  it('does not close when clicking inside the dialog', async () => {
    const onClose = vi.fn();
    comp = mount(ShortcutModal, { target, props: { open: true, onClose } });
    await wait();

    const dialog = target.querySelector<HTMLElement>('[role="dialog"]')!;
    dialog.click();

    await wait();
    expect(onClose).not.toHaveBeenCalled();
  });
});
