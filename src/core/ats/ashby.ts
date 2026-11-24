import type { Profile } from '../storage/storage';
import {
  resolveLocation,
  resolveLinks,
  resolveWorkAuthorization,
  setFieldValue,
  splitName,
} from './fieldMapping';
import { annotateResumeUploads } from './resumeUpload';

const FIRST_NAME_SELECTORS = [
  '[data-testid*="ashby"] [data-testid*="firstName"]',
  'input[name="firstName"]',
  'input[name="first_name"]',
  'input[autocomplete="given-name"]',
];

const LAST_NAME_SELECTORS = [
  '[data-testid*="ashby"] [data-testid*="lastName"]',
  'input[name="lastName"]',
  'input[name="last_name"]',
  'input[autocomplete="family-name"]',
];

const EMAIL_SELECTORS = [
  '[data-testid*="ashby"] [data-testid*="email"]',
  'input[name="email"]',
  'input[type="email"]',
  'input[autocomplete="email"]',
];

const PHONE_SELECTORS = [
  '[data-testid*="ashby"] [data-testid*="phone"]',
  'input[name="phone"]',
  'input[type="tel"]',
  'input[autocomplete="tel"]',
];

const LOCATION_SELECTORS = [
  '[data-testid*="ashby"] [data-testid*="location"]',
  'input[name="location"]',
  'input[autocomplete*="address" i]',
];

const LINK_SELECTORS = {
  linkedin: '[data-testid*="linkedin"]',
  github: '[data-testid*="github"]',
  portfolio: '[data-testid*="portfolio"]',
  website: '[data-testid*="website"]',
};

const findInput = (root: ParentNode, selectors: readonly string[]) => {
  for (const selector of selectors) {
    const input = root.querySelector<HTMLInputElement>(selector);
    if (input) return input;
  }
  return null;
};

const fillField = (
  root: ParentNode,
  selectors: readonly string[],
  value: string | undefined,
) => {
  if (!value) return;

  const input = findInput(root, selectors);
  if (input && input.value.trim().length === 0) setFieldValue(input, value);
};

export const fillAshby = (
  profile: Profile,
  root: ParentNode = document,
) => {
  const { firstName, lastName } = splitName(profile.name);

  fillField(root, FIRST_NAME_SELECTORS, firstName);
  fillField(root, LAST_NAME_SELECTORS, lastName);
  fillField(root, EMAIL_SELECTORS, profile.email);
  fillField(root, PHONE_SELECTORS, profile.phone);
  fillField(root, LOCATION_SELECTORS, resolveLocation(profile, 'short'));

  const links = resolveLinks(profile);
  for (const [key, value] of Object.entries(links)) {
    const selector = LINK_SELECTORS[key as keyof typeof LINK_SELECTORS];
    if (selector) {
      const input = root.querySelector<HTMLInputElement>(selector);
      if (input && value && input.value.trim().length === 0) {
        setFieldValue(input, value);
      }
    }
  }

  annotateResumeUploads(root);
};

export type AshbyProfile = Profile & {
  company?: string;
};