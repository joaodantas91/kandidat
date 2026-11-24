<script lang="ts">
  import { onMount, onDestroy } from 'svelte';
  import { toasts, dismissToast, dismissAllToasts } from '@/lib/toastStore';

  function onEscape(e: KeyboardEvent) {
    if (e.key === 'Escape') {
      dismissAllToasts();
    }
  }

  onMount(() => {
    window.addEventListener('keydown', onEscape);
    return () => window.removeEventListener('keydown', onEscape);
  });
</script>

<div class="toast-container" aria-live="polite" aria-atomic="true">
  {#each toasts as toast}
    <div
      class="toast toast-{toast.type}"
      role="alert"
      data-toast-id={toast.id}
    >
      <span class="toast-message">{toast.message}</span>
      <button
        class="toast-close"
        aria-label="Dismiss toast"
        onclick={(e) => {
          e.stopPropagation();
          dismissToast(toast.id);
        }}
      >
        ×
      </button>
    </div>
  {/each}
</div>

<style>
  .toast-container {
    pointer-events: none;
    position: fixed;
    top: var(--space-6);
    right: var(--space-6);
    display: flex;
    flex-direction: column;
    gap: var(--space-2);
    z-index: 1000;
  }

  .toast {
    pointer-events: auto;
    background: var(--color-bg-elevated);
    border: 1px solid var(--color-border-default);
    border-radius: var(--radius-md);
    padding: var(--space-2) var(--space-4);
    font-size: var(--font-md);
    color: var(--color-text-primary);
    display: flex;
    align-items: center;
    gap: var(--space-2);
  min-width: 240px;
  box-shadow: 0 var(--space-2) var(--space-3) rgba(0, 0, 0, 0.15);
  animation: slideIn 0.3s ease-out;
}

@media (prefers-reduced-motion: reduce) {
  .toast {
    animation: none;
    opacity: 1;
  }
}

@media (prefers-contrast: high), (forced-colors: active) {
  .toast {
    border: 2px solid var(--color-border-focus);
  }
}

  .toast-info {
    border-left: 3px solid var(--color-info);
  }

  .toast-success {
    border-left: 3px solid var(--color-success);
  }

  .toast-error {
    border-left: 3px solid var(--color-destructive);
  }

  .toast-close {
    background: transparent;
    border: none;
    color: var(--color-text-muted);
    cursor: pointer;
    padding: var(--space-1);
    font-size: var(--font-sm);
    line-height: 1;
    pointer-events: auto;
    flex-shrink: 0;
  }

  .toast-close:hover {
    color: var(--color-text-primary);
  }

  @keyframes slideIn {
    from {
      opacity: 0;
      transform: translateY(var(--space-2));
    }
    to {
      opacity: 1;
      transform: translateY(0);
    }
  }
</style>