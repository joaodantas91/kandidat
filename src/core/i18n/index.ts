import en from './locales/en.json';
import es from './locales/es.json';
import pt from './locales/pt.json';

export type AppLocale = 'auto' | 'en' | 'es' | 'pt';
export type ResolvedLocale = 'en' | 'es' | 'pt';

const MESSAGES: Record<ResolvedLocale, typeof en> = {
  en,
  es,
  pt,
};

export function detectBrowserLocale(): ResolvedLocale {
  if (typeof navigator === 'undefined' || !navigator.language) {
    return 'en';
  }
  const lang = navigator.language.toLowerCase();
  if (lang.startsWith('pt')) return 'pt';
  if (lang.startsWith('es')) return 'es';
  return 'en';
}

export function resolveLocale(preference: AppLocale = 'auto'): ResolvedLocale {
  if (preference === 'auto') {
    return detectBrowserLocale();
  }
  return preference;
}

class I18nStore {
  locale: ResolvedLocale = 'en';
  preference: AppLocale = 'auto';
  private listeners = new Set<(locale: ResolvedLocale) => void>();

  init(preference: AppLocale = 'auto') {
    this.preference = preference;
    this.locale = resolveLocale(preference);
    this.notify();
  }

  setPreference(preference: AppLocale) {
    this.preference = preference;
    this.locale = resolveLocale(preference);
    this.notify();
  }

  subscribe(fn: (locale: ResolvedLocale) => void) {
    this.listeners.add(fn);
    fn(this.locale);
    return () => this.listeners.delete(fn);
  }

  private notify() {
    for (const fn of this.listeners) fn(this.locale);
  }

  t(path: string, fallback?: string): string {
    const keys = path.split('.');
    let current: unknown = MESSAGES[this.locale];

    for (const key of keys) {
      if (current && typeof current === 'object' && key in current) {
        current = (current as Record<string, unknown>)[key];
      } else {
        current = undefined;
        break;
      }
    }

    if (typeof current === 'string') return current;

    // Fallback to English
    let enCurrent: unknown = MESSAGES.en;
    for (const key of keys) {
      if (enCurrent && typeof enCurrent === 'object' && key in enCurrent) {
        enCurrent = (enCurrent as Record<string, unknown>)[key];
      } else {
        enCurrent = undefined;
        break;
      }
    }

    if (typeof enCurrent === 'string') return enCurrent;
    return fallback ?? path;
  }
}

export const i18n = new I18nStore();
export const t = (path: string, fallback?: string) => i18n.t(path, fallback);
