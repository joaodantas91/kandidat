import { describe, it, expect, beforeEach } from 'vitest';
import { i18n, t, resolveLocale, detectBrowserLocale } from './index';

describe('i18n engine', () => {
  beforeEach(() => {
    i18n.init('en');
  });

  it('translates nested keys accurately', () => {
    expect(t('settings.title')).toBe('Settings');
    expect(t('keywords.title')).toBe('Blacklist Keywords');
    expect(t('popup.status_ready')).toBe('Ready');
  });

  it('reacts to preference switch to Spanish', () => {
    i18n.setPreference('es');
    expect(i18n.locale).toBe('es');
    expect(t('settings.title')).toBe('Configuración');
    expect(t('keywords.title')).toBe('Palabras Clave Bloqueadas');
    expect(t('popup.status_ready')).toBe('Listo');
  });

  it('reacts to preference switch to Portuguese', () => {
    i18n.setPreference('pt');
    expect(i18n.locale).toBe('pt');
    expect(t('settings.title')).toBe('Configurações');
    expect(t('keywords.title')).toBe('Palavras-chave Bloqueadas');
    expect(t('popup.status_ready')).toBe('Pronto');
  });

  it('falls back gracefully to English when key is missing in active locale', () => {
    i18n.setPreference('es');
    expect(t('non.existent.path', 'Default Fallback')).toBe('Default Fallback');
  });

  it('resolves auto locale accurately', () => {
    expect(['en', 'es', 'pt']).toContain(resolveLocale('auto'));
    expect(resolveLocale('es')).toBe('es');
  });
});
