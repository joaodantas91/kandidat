import { beforeEach, describe, expect, it } from 'vitest';
import { detectAts } from './platform';

describe('detectAts() Ashby', () => {
  beforeEach(() => {
    document.body.innerHTML = '';
  });

  it.each([
    {
      platform: 'ashby',
      url: 'https://jobs.ashbyhq.com/acme/123e4567-e89b-12d3-a456-426614174000/apply',
    },
    {
      platform: 'ashby',
      url: 'https://jobs.ashbyhq.com/acme/123e4567-e89b-12d3-a456-426614174000',
    },
    {
      platform: 'ashby',
      url: 'https://ashbyhq.com/apply',
    },
  ])('detects ashby from $url', ({ url }) => {
    expect(detectAts(url)?.platform).toBe('ashby');
  });

  it.each([
    'https://example.com/jobs/123',
    'https://jobs.lever.co.evil.com/acme/123/apply',
    'https://evilmyworkdayjobs.com/acme/job/123',
    'https://myworkdayjobs.com.evil.com/acme/job/123',
  ])('returns null for unrelated URL %s', (url) => {
    expect(detectAts(url)).toBeNull();
  });

  it('detects ashby from DOM markers on unknown host', () => {
    document.body.innerHTML =
      '<form data-testid="ashby-application-form"><input type="text" /></form>';

    expect(detectAts('https://example.com/careers', document)?.platform).toBe(
      'ashby',
    );
  });

  it('detects ashby from form action ashbyhq.com', () => {
    document.body.innerHTML =
      '<form action="https://jobs.ashbyhq.com/application"><input type="text" /></form>';

    expect(detectAts('https://example.com/careers', document)?.platform).toBe(
      'ashby',
    );
  });

  it('returns an adapter whose matcher agrees with the detected URL', () => {
    const url = 'https://jobs.ashbyhq.com/acme/123e4567-e89b-12d3-a456-426614174000/apply';
    const adapter = detectAts(url);

    expect(adapter?.platform).toBe('ashby');
    expect(adapter?.matches(new URL(url))).toBe(true);
  });
});