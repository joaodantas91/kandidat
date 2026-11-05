import tokensCss from '/src/styles/tokens.css?raw';
import componentsCss from '/src/styles/components.css?raw';
import { mount } from 'svelte';
import { fillApplication } from '@/core/ats';
import { extractJobContext, type JobContext } from '@/core/ats/jobContext';
import { getProfile, getFloatingBarPosition } from '@/core/storage/storage';
import { getSettings } from '@/core/storage/settings';
import { ATS_MATCHES } from '@/core/ats/matches';
import { detectFields } from '@/core/autofill/fieldDetector';
import { detectWorkdayStep, type WorkdayStep } from '@/core/ats/workday';
import QuickFillBar from '@/lib/components/QuickFillBar.svelte';
import { playChime } from '@/core/audio/chime';

export { ATS_MATCHES };

export const AUTO_FILL_MESSAGE = 'AUTO_FILL';

export const FLOATING_HOST_ID = 'kandidat-floating-root';

function hostStyles(position: { x: number; y: number } | null): string {
  const offset = position
    ? `left: ${position.x}px !important;\n      top: ${position.y}px !important;`
    : `right: 24px !important;\n      bottom: 24px !important;`;

  return `
    :host {
      all: initial;
      font-family: var(--font-sans, system-ui, sans-serif);
      color: var(--color-text-primary);
      background: var(--color-bg-surface);
      position: fixed !important;
      ${offset}
      z-index: 2147483647 !important;
      display: block !important;
      isolation: isolate !important;
    }
  `;
}

async function playAutofillChime() {
  try {
    const settings = await getSettings();
    if (settings.soundEnabled) {
      playChime({ volume: settings.soundVolume ?? 0.2 });
    }
  } catch {
    // Sound is non-critical; never block autofill.
  }
}

async function fillProfile() {
  try {
    const profile = await getProfile();
    if (profile) {
      fillApplication(profile, new URL(location.href));
      void playAutofillChime();
    }
  } catch (error) {
    console.error('Kandidat autofill failed:', error);
  }
}

export function triggerAutoFill() {
  try {
    void Promise.resolve(browser.runtime.sendMessage(AUTO_FILL_MESSAGE)).catch(
      () => {
        // No extension listener; the local autofill below still runs.
      },
    );
  } catch {
    // Runtime unavailable (e.g. extension reload); keep local autofill working.
  }

  void fillProfile();
}

let floatingHost: HTMLDivElement | null = null;
let fieldCheckInterval: ReturnType<typeof setInterval> | null = null;
let urlWatcher: { stop: () => void } | null = null;
let stepWatcher: { stop: () => void } | null = null;

async function injectFloatingBar(doc: Document = document) {
  if (doc.getElementById(FLOATING_HOST_ID)) return null;

  const hasFields = detectFields(doc);
  if (Object.keys(hasFields).length === 0) return null;

  const position = await getFloatingBarPosition();

  const host = doc.createElement('div');
  host.id = FLOATING_HOST_ID;

  const shadow = host.attachShadow({ mode: 'open' });

  const style = doc.createElement('style');
  style.textContent = hostStyles(position);
  shadow.appendChild(style);

  const container = doc.createElement('div');
  shadow.appendChild(container);

  const tokensStyle = doc.createElement('style');
  tokensStyle.textContent = tokensCss;
  shadow.appendChild(tokensStyle);

  const componentsStyle = doc.createElement('style');
  componentsStyle.textContent = componentsCss;
  shadow.appendChild(componentsStyle);

  const jobContext = extractJobContext(new URL(location.href), doc);

  mount(QuickFillBar, { target: container, props: { jobContext } });

  (doc.body ?? doc.documentElement).append(host);

  floatingHost = host;
  return host;
}

function removeFloatingBar(doc: Document = document) {
  const host = floatingHost ?? doc.getElementById(FLOATING_HOST_ID);
  if (host && host.parentNode) {
    host.parentNode.removeChild(host);
  }
  floatingHost = null;
}

async function checkAndUpdateBar(doc: Document = document, force = false) {
  const hasFields = detectFields(doc);
  const hasHost = doc.getElementById(FLOATING_HOST_ID);

  if (Object.keys(hasFields).length > 0) {
    if (!hasHost || force) {
      if (force && hasHost) removeFloatingBar(doc);
      await injectFloatingBar(doc);
    }
  } else {
    if (hasHost) {
      removeFloatingBar();
    }
  }
}

export function startUrlWatcher(onChange: () => void, doc: Document = document) {
  const win = doc.defaultView ?? window;
  const notify = () => void onChange();

  const originalPushState = win.history.pushState.bind(win.history);
  const originalReplaceState = win.history.replaceState.bind(win.history);

  win.history.pushState = ((...args: Parameters<History['pushState']>) => {
    originalPushState(...args);
    notify();
  }) as History['pushState'];

  win.history.replaceState = ((...args: Parameters<History['replaceState']>) => {
    originalReplaceState(...args);
    notify();
  }) as History['replaceState'];

  win.addEventListener('popstate', notify);
  win.addEventListener('hashchange', notify);

  return {
    stop: () => {
      win.history.pushState = originalPushState;
      win.history.replaceState = originalReplaceState;
      win.removeEventListener('popstate', notify);
      win.removeEventListener('hashchange', notify);
    },
  };
}

export function startStepWatcher(
  onStepChange: (step: WorkdayStep | null) => void,
  root: ParentNode = document,
) {
  let current = detectWorkdayStep(root);
  const observer = new MutationObserver(() => {
    const next = detectWorkdayStep(root);
    if (next !== current) {
      current = next;
      void onStepChange(next);
    }
  });

  observer.observe(root, { childList: true, subtree: true });

  return {
    stop: () => observer.disconnect(),
  };
}

export function handleGlobalKeydown(e: KeyboardEvent, doc: Document = document): void {
  if (e.altKey && e.shiftKey && (e.code === 'KeyF' || e.key.toUpperCase() === 'F')) {
    e.preventDefault();
    triggerAutoFill();
    return;
  }

  if (e.code === 'Escape') {
    const host = doc.getElementById(FLOATING_HOST_ID);
    if (host) {
      removeFloatingBar(doc);
    }
  }
}

export default defineContentScript({
  matches: ATS_MATCHES,
  main() {
    const onKeydown = (e: KeyboardEvent) => handleGlobalKeydown(e, document);
    window.addEventListener('keydown', onKeydown);

    void checkAndUpdateBar();

    fieldCheckInterval = setInterval(() => {
      void checkAndUpdateBar();
    }, 2000);

    const observer = new MutationObserver(() => {
      void checkAndUpdateBar();
    });

    observer.observe(document.documentElement, {
      childList: true,
      subtree: true,
    });

    urlWatcher = startUrlWatcher(() => {
      void checkAndUpdateBar(document, true);
    });

    stepWatcher = startStepWatcher((step) => {
      void checkAndUpdateBar(document, true);
    }, document);

    return () => {
      window.removeEventListener('keydown', onKeydown);
      if (fieldCheckInterval) clearInterval(fieldCheckInterval);
      removeFloatingBar();
      observer.disconnect();
      urlWatcher?.stop();
      stepWatcher?.stop();
    };
  },
});