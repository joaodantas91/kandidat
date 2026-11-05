<script lang="ts">
  import { onDestroy, onMount } from 'svelte';

  const { open = false, onClose }: { open?: boolean; onClose?: () => void } = $props();

  let dialogRef = $state<HTMLElement | null>(null);

  function handleKeydown(event: KeyboardEvent) {
    if (!open) return;
    if (event.code === 'Escape') {
      event.preventDefault();
      close();
    }
  }

  function close() {
    onClose?.();
  }

  function focusDialog() {
    if (dialogRef) {
      dialogRef.focus();
    }
  }

  function handleOverlayKeydown(event: KeyboardEvent) {
    if (event.key === 'Enter' || event.code === 'Space') {
      event.preventDefault();
      close();
    }
  }

  onMount(() => {
    document.addEventListener('keydown', handleKeydown);
    if (open) {
      focusDialog();
    }
    return () => document.removeEventListener('keydown', handleKeydown);
  });

  onDestroy(() => {
    document.removeEventListener('keydown', handleKeydown);
  });
</script>

{#if open}
  <div
    class="shortcut-modal-overlay"
    aria-hidden="false"
    role="button"
    aria-label="Close dialog"
    tabindex="0"
    onclick="{close}"
    onkeydown="{handleOverlayKeydown}"
  >
    <div
      class="shortcut-modal"
      role="dialog"
      aria-modal="true"
      aria-labelledby="shortcut-modal-title"
      tabindex="-1"
      bind:this="{dialogRef}"
      onclick="{ (event) => event.stopPropagation() }"
      onkeydown="{handleKeydown}"
    >
      <header class="shortcut-modal-header">
        <h2 id="shortcut-modal-title">Keyboard Shortcuts</h2>
        <button
          class="shortcut-modal-close"
          type="button"
          aria-label="Close dialog"
          onclick="{close}"
        >
          <span aria-hidden="true">×</span>
        </button>
      </header>
      <ul class="shortcut-list">
        <li class="shortcut-item">
          <span class="shortcut-label">Autofill application form</span>
          <kbd class="shortcut-key">Alt + Shift + F</kbd>
        </li>
        <li class="shortcut-item">
          <span class="shortcut-label">Close this dialog</span>
          <kbd class="shortcut-key">Escape</kbd>
        </li>
        <li class="shortcut-item">
          <span class="shortcut-label">Navigate between elements</span>
          <kbd class="shortcut-key">Tab</kbd>
        </li>
      </ul>
    </div>
  </div>
{/if}

<style>
  @import '/src/styles/tokens.css';
  @import '/src/styles/components.css';

  .shortcut-modal-overlay {
    position: fixed;
    inset: 0;
    background: rgba(0, 0, 0, 0.45);
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 10000;
    padding: var(--space-4);
    box-sizing: border-box;
  }

  .shortcut-modal {
    background: var(--color-bg-surface);
    border: 1px solid var(--color-border-default);
    border-radius: var(--radius-md);
    width: min(440px, 92vw);
    max-height: 80vh;
    box-shadow: 0 8px 24px rgba(0, 0, 0, 0.4);
    display: flex;
    flex-direction: column;
    outline: none;
  }

  .shortcut-modal:focus {
    outline: 2px solid var(--color-border-focus);
    outline-offset: 2px;
  }

  .shortcut-modal-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: var(--space-4);
    border-bottom: 1px solid var(--color-border-subtle);
  }

  .shortcut-modal-header h2 {
    font-size: var(--font-lg);
    font-weight: 600;
    color: var(--color-text-primary);
    margin: 0;
  }

  .shortcut-modal-close {
    background: transparent;
    border: none;
    color: var(--color-text-secondary);
    font-size: var(--font-lg);
    line-height: 1;
    cursor: pointer;
    padding: var(--space-1);
    border-radius: var(--radius-sm);
    display: flex;
    align-items: center;
    justify-content: center;
  }

  .shortcut-modal-close:hover {
    color: var(--color-text-primary);
    background: var(--color-bg-elevated);
  }

  .shortcut-list {
    list-style: none;
    padding: var(--space-4);
    margin: 0;
    display: flex;
    flex-direction: column;
    gap: var(--space-3);
    overflow-y: auto;
  }

  .shortcut-item {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--space-4);
    padding: var(--space-2) var(--space-3);
    background: var(--color-bg-elevated);
    border: 1px solid var(--color-border-default);
    border-radius: var(--radius-sm);
  }

  .shortcut-label {
    font-size: var(--font-sm);
    color: var(--color-text-primary);
    flex: 1;
  }

  .shortcut-key {
    font-family: var(--font-sans);
    font-size: var(--font-xs);
    background: var(--color-bg-input);
    border: 1px solid var(--color-border-default);
    border-radius: var(--radius-sm);
    color: var(--color-text-secondary);
    padding: 1px var(--space-2);
    flex-shrink: 0;
    white-space: nowrap;
  }
</style>
