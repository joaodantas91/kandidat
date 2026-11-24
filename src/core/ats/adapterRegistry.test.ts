import { beforeEach, describe, expect, it } from 'vitest';
import { getSupportedAdapter } from './adapterRegistry';

describe('adapterRegistry.getSupportedAdapter()', () => {
  beforeEach(() => {
    document.body.innerHTML = '';
  });

  it('detects lever adapter from lever page DOM', () => {
    document.body.innerHTML = '<form id="application-form"></form>';
    const adapter = getSupportedAdapter(document);
    expect(adapter?.platform).toBe('lever');
  });

  it('detects greenhouse adapter from greenhouse page DOM', () => {
    document.body.innerHTML = '<form id="application_form"></form>';
    const adapter = getSupportedAdapter(document);
    expect(adapter?.platform).toBe('greenhouse');
  });

  it('detects workday adapter from workday page DOM', () => {
    document.body.innerHTML =
      '<input data-automation-id="legalNameSection_firstName" type="text" />';
    const adapter = getSupportedAdapter(document);
    expect(adapter?.platform).toBe('workday');
  });

  it('detects ashby adapter from ashby page DOM', () => {
    document.body.innerHTML = '<div data-testid="ashby-root"></div>';
    const adapter = getSupportedAdapter(document);
    expect(adapter?.platform).toBe('ashby');
  });

  it('returns null for unsupported page', () => {
    document.body.innerHTML = '<form><input name="email" /></form>';
    const adapter = getSupportedAdapter(document);
    expect(adapter).toBeNull();
  });
});