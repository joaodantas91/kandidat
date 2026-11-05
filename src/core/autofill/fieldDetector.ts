import {
  I18N_FIELD_DICTIONARY,
  type SupportedLocale,
} from './i18nFieldDictionary';

export const FIELD_KEYS = ['fullName', 'email', 'phone', 'linkedin'] as const;

export type FieldKey = (typeof FIELD_KEYS)[number];

export type FieldElement =
  HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement;

export type DetectedFields = Partial<Record<FieldKey, FieldElement>>;

type FieldRule = {
  key: FieldKey;
  autocomplete?: readonly string[];
  inputTypes?: readonly string[];
  identifier: RegExp;
  context: RegExp;
  exclude?: RegExp;
};

// Compile rules dynamically across all supported locales (EN, ES, PT)
function buildFieldRules(): readonly FieldRule[] {
  const locales: SupportedLocale[] = ['en', 'es', 'pt'];

  return FIELD_KEYS.map((key) => {
    const exactTerms = new Set<string>();
    const keywordTerms = new Set<string>();
    const excludeTerms = new Set<string>();

    for (const locale of locales) {
      const dict = I18N_FIELD_DICTIONARY[locale][key];
      dict.exact.forEach((term) => exactTerms.add(term));
      dict.keywords.forEach((term) => keywordTerms.add(term));
      dict.exclude.forEach((term) => excludeTerms.add(term));
    }

    const exactPattern = Array.from(exactTerms)
      .sort((a, b) => b.length - a.length)
      .map((term) => term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))
      .join('|');

    const keywordPattern = Array.from(keywordTerms)
      .sort((a, b) => b.length - a.length)
      .map((term) => term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))
      .join('|');

    const excludePattern = Array.from(excludeTerms)
      .sort((a, b) => b.length - a.length)
      .map((term) => term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))
      .join('|');

    let autocomplete: readonly string[] | undefined;
    let inputTypes: readonly string[] | undefined;

    if (key === 'fullName') {
      autocomplete = ['name'];
    } else if (key === 'email') {
      autocomplete = ['email'];
      inputTypes = ['email'];
    } else if (key === 'phone') {
      autocomplete = ['tel', 'tel-national'];
      inputTypes = ['tel'];
    } else if (key === 'linkedin') {
      autocomplete = ['linkedin'];
    }

    return {
      key,
      autocomplete,
      inputTypes,
      identifier: new RegExp(`^(${exactPattern})$`, 'i'),
      context: new RegExp(`\\b(${keywordPattern || exactPattern})\\b`, 'i'),
      exclude: excludePattern ? new RegExp(`\\b(${excludePattern})\\b`, 'i') : undefined,
    };
  });
}

const FIELD_RULES: readonly FieldRule[] = buildFieldRules();

const UNSUPPORTED_INPUT_TYPES = new Set([
  'button',
  'checkbox',
  'color',
  'file',
  'hidden',
  'image',
  'password',
  'radio',
  'range',
  'reset',
  'search',
  'submit',
]);

const normalize = (value: string | null | undefined) =>
  (value ?? '')
    .replace(/([a-z0-9])([A-Z])/g, '$1 $2')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();

const labelText = (element: FieldElement) => {
  const labels = 'labels' in element ? element.labels : null;
  if (labels?.length) {
    return Array.from(labels)
      .map((label) => label.textContent ?? '')
      .join(' ');
  }

  return element.closest('label')?.textContent ?? '';
};

const isEligible = (element: FieldElement) => {
  if (element.hidden || element.getAttribute('aria-hidden') === 'true') {
    return false;
  }

  if ('disabled' in element && element.disabled) return false;

  if (element instanceof HTMLInputElement) {
    const type = (element.type || 'text').toLowerCase();
    return !UNSUPPORTED_INPUT_TYPES.has(type);
  }

  return true;
};

const scoreElement = (element: FieldElement, rule: FieldRule) => {
  const autocompleteTokens = (element.getAttribute('autocomplete') ?? '')
    .toLowerCase()
    .split(/\s+/)
    .filter(Boolean);
  const autocomplete = normalize(autocompleteTokens.join(' '));
  const identifiers = [element.getAttribute('name'), element.id]
    .map(normalize)
    .filter(Boolean);
  const context = normalize(
    [
      element.getAttribute('placeholder'),
      element.getAttribute('aria-label'),
      element.getAttribute('title'),
      labelText(element),
    ].join(' '),
  );
  const searchable = [autocomplete, ...identifiers, context].join(' ');

  if (rule.exclude?.test(searchable)) return 0;

  if (rule.autocomplete?.some((token) => autocompleteTokens.includes(token))) {
    return 100;
  }

  if (
    element instanceof HTMLInputElement &&
    rule.inputTypes?.includes((element.type || 'text').toLowerCase())
  ) {
    return 95;
  }

  if (identifiers.some((identifier) => rule.identifier.test(identifier))) {
    return 80;
  }

  if (rule.context.test(identifiers.join(' '))) return 70;

  if (rule.context.test(context)) return 60;

  return 0;
};

export const detectFields = (root: ParentNode = document): DetectedFields => {
  const best: Partial<
    Record<FieldKey, { score: number; element: FieldElement }>
  > = {};

  for (const element of root.querySelectorAll<FieldElement>(
    'input, textarea, select',
  )) {
    if (!isEligible(element)) continue;

    for (const rule of FIELD_RULES) {
      const score = scoreElement(element, rule);
      if (score === 0) continue;

      const current = best[rule.key];
      if (!current || score > current.score) {
        best[rule.key] = { score, element };
      }
    }
  }

  const detected: DetectedFields = {};

  for (const key of FIELD_KEYS) {
    const match = best[key];
    if (match) detected[key] = match.element;
  }

  return detected;
};

export const detectFieldMap = detectFields;
