import { detectAts } from './platform';

export type JobContext = {
  readonly company: string;
  readonly title: string;
  readonly description: string;
};

const META_SITE_NAME = 'og:site_name';
const META_TITLE = 'og:title';
const META_TWITTER_TITLE = 'twitter:title';

const extractMetaContent = (
  root: ParentNode,
  property: string,
): string | null => {
  const el = root.querySelector<HTMLMetaElement>(
    `meta[property="${property}" i], meta[name="${property}" i]`,
  );
  return el?.content?.trim() ?? null;
};

const extractHeadingText = (root: ParentNode): string | null => {
  const el = root.querySelector<HTMLHeadingElement>('h1');
  return el?.textContent?.trim() ?? null;
};

const extractDocumentTitle = (): string | null => {
  if (typeof document === 'undefined') return null;
  return document.title.trim() || null;
};

const fallbackCompany = (root: ParentNode): string =>
  extractMetaContent(root, META_SITE_NAME) ??
  extractMetaContent(root, META_TITLE) ??
  extractDocumentTitle() ??
  '';

const fallbackTitle = (root: ParentNode): string =>
  extractHeadingText(root) ??
  extractMetaContent(root, META_TITLE) ??
  extractMetaContent(root, META_TWITTER_TITLE) ??
  extractDocumentTitle() ??
  '';

const extractCompany = (
  platform: 'lever' | 'greenhouse' | 'workday' | 'ashby',
  root: ParentNode,
): string => {
  switch (platform) {
    case 'lever': {
      const el = root.querySelector<HTMLElement>('.employer-name');
      return (el?.textContent ?? '').trim();
    }
    case 'greenhouse': {
      const el = root.querySelector<HTMLElement>('.company-name');
      const direct = (el?.textContent ?? '').trim();
      if (direct) return direct;
      return fallbackCompany(root);
    }
    case 'workday': {
      const el = root.querySelector<HTMLElement>(
        '[data-automation-id="companyName"]',
      );
      const direct = (el?.textContent ?? '').trim();
      if (direct) return direct;
      return fallbackCompany(root);
    }
    case 'ashby': {
      const el = root.querySelector<HTMLElement>('[data-testid*="company"]');
      return (el?.textContent ?? '').trim();
    }
    default: {
      return '';
    }
  }
};

const extractTitle = (
  platform: 'lever' | 'greenhouse' | 'workday' | 'ashby',
  root: ParentNode,
): string => {
  switch (platform) {
    case 'lever': {
      const el = root.querySelector<HTMLElement>('.job-title');
      return (el?.textContent ?? '').trim();
    }
    case 'greenhouse': {
      const el = root.querySelector<HTMLElement>('h1');
      const direct = (el?.textContent ?? '').trim();
      if (direct) return direct;
      return fallbackTitle(root);
    }
    case 'workday': {
      const el = root.querySelector<HTMLElement>(
        '[data-automation-id="jobTitle"]',
      );
      const direct = (el?.textContent ?? '').trim();
      if (direct) return direct;
      return fallbackTitle(root);
    }
    case 'ashby': {
      const el = root.querySelector<HTMLElement>('[data-testid*="title"]');
      return (el?.textContent ?? '').trim();
    }
    default: {
      return '';
    }
  }
};

const extractDescription = (
  platform: 'lever' | 'greenhouse' | 'workday' | 'ashby',
  root: ParentNode,
): string => {
  switch (platform) {
    case 'lever': {
      const el = root.querySelector<HTMLElement>('.job-description');
      return (el?.textContent ?? '').trim();
    }
    case 'greenhouse': {
      const el = root.querySelector<HTMLElement>('.description');
      return (el?.textContent ?? '').trim();
    }
    case 'workday': {
      const el = root.querySelector<HTMLElement>(
        '[data-automation-id="jobDescription"]',
      );
      return (el?.textContent ?? '').trim();
    }
    case 'ashby': {
      const el = root.querySelector<HTMLElement>('[data-testid*="description"]');
      return (el?.textContent ?? '').trim();
    }
    default: {
      return '';
    }
  }
};

export const extractJobContext = (
  url: URL,
  root?: ParentNode,
): JobContext | null => {
  const adapter = detectAts(url, root);
  if (!adapter) return null;

  const rootNode = root ?? (typeof document !== 'undefined' ? document : undefined);
  if (!rootNode) return null;

  return {
    company: extractCompany(adapter.platform, rootNode),
    title: extractTitle(adapter.platform, rootNode),
    description: extractDescription(adapter.platform, rootNode),
  };
};
