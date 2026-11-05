import { describe, expect, it, vi } from 'vitest';
import {
  annotateResumeUploads,
  detectResumeUploads,
  findDropzoneContainers,
  findResumeFileInputs,
  isDropzoneContainer,
  isResumeFileInput,
} from './resumeUpload';

const mount = (html: string) => {
  document.body.innerHTML = html;
};

describe('isResumeFileInput', () => {
  it('returns true for a resume file input by id', () => {
    document.body.innerHTML = '<input id="resume" type="file" />';
    const input = document.querySelector<HTMLInputElement>('#resume')!;
    expect(isResumeFileInput(input)).toBe(true);
  });

  it('returns true for a CV file input by name', () => {
    document.body.innerHTML = '<input name="cv_file" type="file" />';
    const input = document.querySelector<HTMLInputElement>('[name="cv_file"]')!;
    expect(isResumeFileInput(input)).toBe(true);
  });

  it('returns true when the label mentions resume', () => {
    document.body.innerHTML =
      '<label for="file">Upload Resume</label><input id="file" type="file" />';
    const input = document.querySelector<HTMLInputElement>('#file')!;
    expect(isResumeFileInput(input)).toBe(true);
  });

  it('returns false for a non-file input', () => {
    document.body.innerHTML = '<input id="resume" type="text" />';
    const input = document.querySelector<HTMLInputElement>('#resume')!;
    expect(isResumeFileInput(input)).toBe(false);
  });

  it('returns false for a file input unrelated to resume', () => {
    document.body.innerHTML = '<input id="photo" type="file" />';
    const input = document.querySelector<HTMLInputElement>('#photo')!;
    expect(isResumeFileInput(input)).toBe(false);
  });

  it('returns false for null', () => {
    expect(isResumeFileInput(null)).toBe(false);
  });
});

describe('findResumeFileInputs', () => {
  it('finds only resume file inputs', () => {
    mount(`
      <input id="resume" type="file" />
      <input id="photo" type="file" />
      <input id="text" type="text" />
    `);
    const inputs = findResumeFileInputs(document);
    expect(inputs).toHaveLength(1);
    expect(inputs[0]!.id).toBe('resume');
  });
});

describe('findDropzoneContainers', () => {
  it('finds a resume dropzone by class', () => {
    mount('<div class="resume-dropzone" aria-label="Drop your resume here"></div>');
    const zones = findDropzoneContainers(document);
    expect(zones).toHaveLength(1);
    expect(zones[0]!.classList.contains('resume-dropzone')).toBe(true);
  });

  it('finds a dropzone by aria-label', () => {
    mount('<div class="upload-area" aria-label="Upload CV"></div>');
    expect(findDropzoneContainers(document)).toHaveLength(1);
  });

  it('ignores plain divs and file inputs', () => {
    mount('<div>hello</div><input id="resume" type="file" />');
    expect(findDropzoneContainers(document)).toHaveLength(0);
  });
});

describe('detectResumeUploads', () => {
  it('detects a file input and a dropzone separately', () => {
    mount(`
      <input id="resume" type="file" />
      <div class="cv-dropzone" aria-label="Drop CV"></div>
    `);
    const result = detectResumeUploads(document);
    expect(result.hasFileInput).toBe(true);
    expect(result.hasDropzone).toBe(true);
    expect(result.targets).toHaveLength(2);
  });

  it('does not double count a file input inside a dropzone', () => {
    mount(`
      <div class="resume-dropzone" aria-label="Drop CV">
        <input id="resume" type="file" />
      </div>
    `);
    const result = detectResumeUploads(document);
    expect(result.targets).toHaveLength(1);
    expect(result.targets[0]!.kind).toBe('dropzone');
  });

  it('returns empty result when nothing matches', () => {
    mount('<input id="photo" type="file" /><div>nothing</div>');
    const result = detectResumeUploads(document);
    expect(result.targets).toHaveLength(0);
    expect(result.hasFileInput).toBe(false);
    expect(result.hasDropzone).toBe(false);
  });
});

describe('annotateResumeUploads', () => {
  it('adds helper classes and inserts a hint for a file input', () => {
    mount('<input id="resume" type="file" />');
    const input = document.querySelector<HTMLInputElement>('#resume')!;

    annotateResumeUploads(document);

    expect(input.classList.contains('ats-resume-input')).toBe(true);
    const hint = input.nextElementSibling;
    expect(hint?.classList.contains('ats-resume-hint')).toBe(true);
    expect(hint?.getAttribute('role')).toBe('alert');
    expect(hint?.textContent).toContain('Attach your resume/CV here');
    expect(input.getAttribute('data-ats-resume-annotated')).toBe('1');
  });

  it('adds dropzone class and hint inside a dropzone', () => {
    mount('<div class="resume-dropzone" aria-label="Drop CV"></div>');
    const zone = document.querySelector<HTMLElement>('.resume-dropzone')!;

    annotateResumeUploads(document);

    expect(zone.classList.contains('ats-resume-dropzone')).toBe(true);
    expect(zone.querySelector('.ats-resume-hint')).not.toBeNull();
  });

  it('is idempotent and does not duplicate hints', () => {
    mount('<input id="resume" type="file" />');
    annotateResumeUploads(document);
    annotateResumeUploads(document);
    expect(
      document.querySelectorAll('.ats-resume-hint').length,
    ).toBe(1);
  });

  it('does not crash on an empty document', () => {
    document.body.innerHTML = '';
    expect(() => annotateResumeUploads(document)).not.toThrow();
  });

  it('does not dispatch input/change events while annotating', () => {
    mount('<input id="resume" type="file" />');
    const handler = vi.fn();
    document.addEventListener('input', handler);
    document.addEventListener('change', handler);

    annotateResumeUploads(document);

    expect(handler).not.toHaveBeenCalled();
    document.removeEventListener('input', handler);
    document.removeEventListener('change', handler);
  });
});
