const RESUME_TEXT = /(resume|cv|curriculum\s*vitae)/i;
const FILE_INPUT_SELECTOR = 'input[type="file"]';
const DROPZONE_CLASS_HINTS = /(dropzone|file.drop|upload.area|drag.zone|drop.zone|attach.resume|upload.resume|resume.drop|resume.upload)/i;

const INPUT_CLASS = 'ats-resume-input';
const DROPZONE_CLASS = 'ats-resume-dropzone';
const HINT_CLASS = 'ats-resume-hint';
const ANNOTATED_ATTR = 'data-ats-resume-annotated';

const HINT_LABEL =
  'Attach your resume/CV here. Browser security blocks auto-attaching files, so please select your file manually.';

const inputContext = (input: HTMLInputElement): string => {
  const parts: string[] = [];
  for (const label of input.labels ?? []) parts.push(label.textContent ?? '');
  const closest = input.closest('label');
  if (closest) parts.push(closest.textContent ?? '');
  parts.push(
    input.getAttribute('aria-label') ?? '',
    input.getAttribute('placeholder') ?? '',
    input.name ?? '',
    input.id ?? '',
    input.getAttribute('accept') ?? '',
  );
  return parts.join(' ');
};

export const isResumeFileInput = (
  input: HTMLInputElement | null,
): input is HTMLInputElement => {
  if (!input || input.type !== 'file') return false;
  return RESUME_TEXT.test(inputContext(input));
};

export const findResumeFileInputs = (root: ParentNode): HTMLInputElement[] => {
  return Array.from(
    root.querySelectorAll<HTMLInputElement>(FILE_INPUT_SELECTOR),
  ).filter(isResumeFileInput);
};

export const isDropzoneContainer = (el: Element): el is HTMLElement => {
  if (!(el instanceof HTMLElement)) return false;
  if (el.tagName === 'INPUT') return false;
  const cls = el.getAttribute('class') ?? '';
  const aria = el.getAttribute('aria-label') ?? '';
  const text = (el.textContent ?? '').slice(0, 160);
  const combined = (cls + ' ' + aria + ' ' + text).toLowerCase();
  if (!RESUME_TEXT.test(combined)) return false;
  return DROPZONE_CLASS_HINTS.test(combined);
};

export const findDropzoneContainers = (root: ParentNode): HTMLElement[] => {
  return Array.from(root.querySelectorAll<HTMLElement>('*')).filter(
    isDropzoneContainer,
  );
};

export type ResumeUploadTarget = {
  kind: 'file-input' | 'dropzone';
  element: HTMLElement;
  label: string;
};

export type ResumeUploadResult = {
  targets: ResumeUploadTarget[];
  hasFileInput: boolean;
  hasDropzone: boolean;
};

const labelOf = (element: HTMLElement): string => {
  if (element instanceof HTMLInputElement) return inputContext(element).trim();
  return (
    element.getAttribute('aria-label') ?? element.textContent ?? ''
  ).trim();
};

export const detectResumeUploads = (root: ParentNode): ResumeUploadResult => {
  const targets: ResumeUploadTarget[] = [];
  const seen = new Set<HTMLElement>();

  const add = (element: HTMLElement, kind: ResumeUploadTarget['kind']) => {
    if (seen.has(element)) return;
    seen.add(element);
    targets.push({ kind, element, label: labelOf(element) });
  };

  const dropzones = findDropzoneContainers(root);
  for (const dz of dropzones) add(dz, 'dropzone');

  const fileInputs = findResumeFileInputs(root);
  for (const input of fileInputs) {
    const insideDropzone = dropzones.some((dz) => dz.contains(input));
    if (!insideDropzone) add(input, 'file-input');
  }

  return {
    targets,
    hasFileInput: targets.some((t) => t.kind === 'file-input'),
    hasDropzone: targets.some((t) => t.kind === 'dropzone'),
  };
};

const createHint = (): HTMLElement => {
  const hint = document.createElement('div');
  hint.className = HINT_CLASS;
  hint.setAttribute('role', 'alert');
  hint.innerHTML = `
    <svg width="14" height="14" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
      <path d="M16 8l2 2m0 0l-2 2m2-2l-2-2"/>
      <path d="M4 16l4.586-4.586a2 2 0 0 1 2.828 0L16 16m-2-2l1.586-1.586a2 2 0 0 1 2.828 0L20 14m-6-6h.01M6 20h12a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2z"/>
    </svg>
    <span>${HINT_LABEL}</span>
  `;
  return hint;
};

const hasHint = (element: HTMLElement): boolean => {
  if (element.getAttribute(ANNOTATED_ATTR) === '1') return true;
  if (element.querySelector(`.${HINT_CLASS}`)) return true;
  return Boolean(
    element.previousElementSibling?.classList.contains(HINT_CLASS),
  );
};

const insertHint = (element: HTMLElement, scope: HTMLElement | null) => {
  if (hasHint(element)) return;
  element.setAttribute(ANNOTATED_ATTR, '1');
  const hint = createHint();
  if (scope) scope.appendChild(hint);
  else element.after(hint);
};

export const annotateResumeUploads = (root: ParentNode): ResumeUploadResult => {
  const result = detectResumeUploads(root);
  for (const target of result.targets) {
    const el = target.element;
    if (target.kind === 'file-input') {
      el.classList.add(INPUT_CLASS);
      insertHint(el, null);
    } else {
      el.classList.add(DROPZONE_CLASS);
      insertHint(el, el);
    }
  }
  return result;
};
