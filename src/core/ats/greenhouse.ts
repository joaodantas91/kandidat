import type { Profile } from '../storage/storage';
import {
  resolveLocation,
  resolveLinks,
  resolveWorkAuthorization,
  setFieldValue,
  splitName,
} from '../ats/fieldMapping';
import { annotateResumeUploads } from './resumeUpload';

export { splitName };

const HEADING_PATTERNS = {
  'your-profile': (/your profile|personal info|contact info/i),
  'experience': (/experience|work history/i),
  'questions': (/questions|additional info/i),
  'review': (/review|submit/i),
};

const PAGE_SELECTORS = {
  'your-profile': '#your-profile',
  'experience': '[data-section="experience"]',
  'questions': '[data-section="questions"]',
  'review': '[data-section="review"]',
} as const;

export type GreenhousePage = keyof typeof HEADING_PATTERNS;

export const detectGreenhousePage = (root: ParentNode = document): GreenhousePage | null => {
  for (const heading of root.querySelectorAll('h1, h2, h3, h4, h5, h6')) {
    const text = (heading as HTMLHeadingElement).textContent?.trim().toLowerCase() ?? '';
    for (const [key, pattern] of Object.entries(HEADING_PATTERNS)) {
      if (pattern.test(text)) return key as GreenhousePage;
    }
  }

  for (const [key, selector] of Object.entries(PAGE_SELECTORS)) {
    if (root.querySelector(selector)) return key as GreenhousePage;
  }

  return null;
};

const FIRST_NAME_SELECTORS = [
  '#first_name',
  'input[name="first_name"]',
  'input[autocomplete="given-name"]',
];

const LAST_NAME_SELECTORS = [
  '#last_name',
  'input[name="last_name"]',
  'input[autocomplete="family-name"]',
];

const EMAIL_SELECTORS = [
  '#email',
  'input[autocomplete="email"]',
  'input[type="email"]',
  'input[name="email"]',
];

const PHONE_SELECTORS = [
  '#phone',
  'input[autocomplete="tel"]',
  'input[type="tel"]',
  'input[name="phone"]',
];

const LOCATION_SELECTORS = [
  'input[name="job_application[location]"]',
  '#location',
  'input[name="location"]',
  'input[autocomplete*="address" i]',
];

const QUESTION_FIELD = /(^|[\s_-])question_/i;
const LINKEDIN_TEXT = /linked\s*in/i;
const AUTH_TEXT = /(legally\s+authorized|sponsorship)/i;

const EEO_TEXT = /(equal\s+employment|eeo|diversity|inclusion|self.identif|voluntary|demograph|race|ethnicity|gender|veteran|disability|disabled)/i;
const DECLINE_TEXT = /(prefer\s+not|decline|do\s+not\s+wish|not\s+disclose)/i;

const findInput = (root: ParentNode, selectors: readonly string[]) => {
  for (const selector of selectors) {
    const input = root.querySelector<HTMLInputElement>(selector);
    if (input) return input;
  }
  return null;
};

const labelText = (input: HTMLInputElement) => {
  const labels = input.labels;
  if (labels?.length) {
    return Array.from(labels)
      .map((label) => label.textContent ?? '')
      .join(' ');
  }
  return input.closest('label')?.textContent ?? '';
};

const LINKEDIN_SELECTORS = [
  '#linkedin',
  'input[name*="linkedin" i]',
  'input[autocomplete="linkedin"]',
];

const findLinkedInQuestion = (root: ParentNode) => {
  const direct = findInput(root, LINKEDIN_SELECTORS);
  if (direct) return direct;

  for (const input of root.querySelectorAll<HTMLInputElement>('input')) {
    if (!QUESTION_FIELD.test(`${input.name} ${input.id}`)) continue;

    const context = [
      labelText(input),
      input.getAttribute('aria-label'),
      input.getAttribute('placeholder'),
      input.getAttribute('title'),
    ].join(' ');

    if (LINKEDIN_TEXT.test(context)) return input;
  }

  return null;
};

const findAuthQuestion = (root: ParentNode) => {
  for (const input of root.querySelectorAll<HTMLInputElement>('input')) {
    if (!QUESTION_FIELD.test(`${input.name} ${input.id}`)) continue;

    const context = [
      labelText(input),
      input.getAttribute('aria-label'),
      input.getAttribute('placeholder'),
      input.getAttribute('title'),
    ].join(' ');

    if (AUTH_TEXT.test(context)) return input;
  }
  return null;
};

const fieldContextText = (el: Element): string => {
  const parts: string[] = [];
  const fieldset = el.closest('fieldset');
  if (fieldset) {
    const legend = fieldset.querySelector<HTMLElement>('legend');
    if (legend) parts.push(legend.textContent ?? '');
  }
  const label = el.closest('label');
  if (label) parts.push(label.textContent ?? '');
  const labeled = el as HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement;
  for (const l of labeled.labels ?? []) parts.push(l.textContent ?? '');
  parts.push(el.getAttribute('aria-label') ?? '', el.getAttribute('name') ?? '', el.id ?? '');
  return parts.join(' ');
};

const isDeclineLabel = (el: Element): boolean => DECLINE_TEXT.test(fieldContextText(el));

const findEeoRadioGroups = (root: ParentNode): HTMLInputElement[][] => {
  const radios = Array.from(root.querySelectorAll<HTMLInputElement>('input[type="radio"]'));
  const byName = new Map<string, HTMLInputElement[]>();
  for (const radio of radios) {
    const key = radio.name || radio.id;
    if (!key) continue;
    const group = byName.get(key);
    if (group) group.push(radio);
    else byName.set(key, [radio]);
  }
  const groups: HTMLInputElement[][] = [];
  for (const group of byName.values()) {
    if (group.some((radio) => EEO_TEXT.test(fieldContextText(radio)))) groups.push(group);
  }
  return groups;
};

const selectDeclineOption = (group: HTMLInputElement[]): void => {
  if (group.some((radio) => radio.checked)) return;
  const decline = group.find(isDeclineLabel);
  if (!decline) return;
  decline.checked = true;
  decline.dispatchEvent(new Event('change', { bubbles: true }));
};

const findDemographicSelects = (root: ParentNode): HTMLSelectElement[] => {
  return Array.from(root.querySelectorAll<HTMLSelectElement>('select')).filter(
    (select) => EEO_TEXT.test(fieldContextText(select)),
  );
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

export const fillGreenhouse = (
  profile: Profile,
  root: ParentNode = document,
) => {
  const { firstName, lastName } = splitName(profile.name);

  fillField(root, FIRST_NAME_SELECTORS, firstName);
  fillField(root, LAST_NAME_SELECTORS, lastName);
  fillField(root, EMAIL_SELECTORS, profile.email);
  fillField(root, PHONE_SELECTORS, profile.phone);

  fillField(root, LOCATION_SELECTORS, resolveLocation(profile, 'short'));

  if (profile.linkedin) {
    const linkedin = findLinkedInQuestion(root);
    if (linkedin && linkedin.value.trim().length === 0) {
      setFieldValue(linkedin, profile.linkedin);
    }
  }

  const authInput = findAuthQuestion(root);
  if (authInput) {
    const wa = resolveWorkAuthorization(profile, labelText(authInput) || '');
    if (wa === 'yes' || wa === 'no') {
      setFieldValue(authInput, wa);
    }
  }

  const links = resolveLinks(profile);
  for (const [key, value] of Object.entries(links)) {
    const linkInput = root.querySelector<HTMLInputElement>(
      `input[name*="${key}"], input[id*="${key}"]`,
    );
    if (linkInput && value && linkInput.value.trim().length === 0) {
      setFieldValue(linkInput, value);
    }
  }

  for (const group of findEeoRadioGroups(root)) selectDeclineOption(group);

  for (const select of findDemographicSelects(root)) {
    if (select.value) continue;
    const decline = Array.from(select.options).find(
      (option) => DECLINE_TEXT.test(option.textContent ?? ''),
    );
    if (decline) setFieldValue(select, decline.value);
  }

  annotateResumeUploads(root);
};