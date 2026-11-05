import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { detectWorkdayStep, fillWorkday, splitName } from './workday';
import type { Profile } from '../storage/storage';

const fixture = readFileSync(
  resolve('tests/fixtures/workday-my-information.html'),
  'utf8',
);

const profile: Profile = {
  name: 'John Doe',
  email: 'john@doe.com',
  phone: '999999',
  location: {
    addressLine1: '123 Main St',
    addressLine2: 'Apt 4',
    city: 'San Francisco',
    state: 'CA',
    postalCode: '94105',
    country: 'USA',
  },
  links: {
    linkedin: 'www.linkedin.com/in/johndoe',
    github: 'github.com/johndoe',
    portfolio: 'johndoe.dev',
    website: 'johndoe.com',
    twitter: '@johndoe',
  },
  workAuthorization: {
    authorizedToWork: true,
    sponsorshipRequired: 'none',
  },
};

const input = (selector: string) =>
  document.querySelector<HTMLInputElement>(selector);

const mountFixture = () => {
  const parsed = new DOMParser().parseFromString(fixture, 'text/html');
  document.body.innerHTML = parsed.body.innerHTML;
};

describe('splitName', () => {
  it("splits a full name into first and last name", () => {
    expect(splitName('John Doe')).toEqual({
      firstName: 'John',
      lastName: 'Doe',
    });
  });

  it("keeps the remaining name parts in the last name", () => {
    expect(splitName('  John Ronald Reuel Tolkien  ')).toEqual({
      firstName: 'John',
      lastName: 'Ronald Reuel Tolkien',
    });
  });

  it("handles a single name", () => {
    expect(splitName('John')).toEqual({ firstName: 'John', lastName: '' });
  });
});

describe('fillWorkday', () => {
  beforeEach(() => {
    document.body.innerHTML = '';
  });

  it("fills the My Information fields from the saved profile", () => {
    mountFixture();

    fillWorkday(profile, document);

    expect(
      input('[data-automation-id="legalNameSection_firstName"]')?.value,
    ).toBe('John');
    expect(
      input('[data-automation-id="legalNameSection_lastName"]')?.value,
    ).toBe('Doe');
    expect(input('[data-automation-id="email"]')?.value).toBe(profile.email);
    expect(input('[data-automation-id="phone-number"]')?.value).toBe(
      profile.phone,
    );
  });

  it("fills address fields from profile location", () => {
    mountFixture();

    fillWorkday(profile, document);

    expect(
      input('[data-automation-id="addressSection_addressLine1"]')?.value,
    ).toBe('123 Main St');
    expect(
      input('[data-automation-id="addressSection_addressLine2"]')?.value,
    ).toBe('Apt 4');
    expect(
      input('[data-automation-id="addressSection_city"]')?.value,
    ).toBe('San Francisco');
    expect(
      input('[data-automation-id="addressSection_postalCode"]')?.value,
    ).toBe('94105');
    expect(input('[data-automation-id="countryRegion"]')?.value).toBe('USA');
  });

  it("leaves fields from other Workday steps untouched", () => {
    mountFixture();

    fillWorkday(profile, document);

    expect(
      input('[data-automation-id="legalNameSection_middleName"]')?.value ?? '',
    ).toBe('');
    expect(
      input('[data-automation-id="workExperienceSection_jobTitle"]')?.value ?? '',
    ).toBe('');
  });

  it("does not overwrite values already entered by the user", () => {
    mountFixture();
    const current = {
      firstName: 'Jane',
      lastName: 'Roe',
      email: 'typed@example.com',
      phone: '123',
    };

    input('[data-automation-id="legalNameSection_firstName"]')!.value =
      current.firstName;
    input('[data-automation-id="legalNameSection_lastName"]')!.value =
      current.lastName;
    input('[data-automation-id="email"]')!.value = current.email;
    input('[data-automation-id="phone-number"]')!.value = current.phone;

    fillWorkday(profile, document);

    expect(
      input('[data-automation-id="legalNameSection_firstName"]')?.value,
    ).toBe(current.firstName);
    expect(
      input('[data-automation-id="legalNameSection_lastName"]')?.value,
    ).toBe(current.lastName);
    expect(input('[data-automation-id="email"]')?.value).toBe(current.email);
    expect(input('[data-automation-id="phone-number"]')?.value).toBe(
      current.phone,
    );
  });

  it("skips optional profile fields that are not set", () => {
    mountFixture();

    fillWorkday({ name: 'John Doe' }, document);

    expect(
      input('[data-automation-id="legalNameSection_firstName"]')?.value,
    ).toBe('John');
    expect(
      input('[data-automation-id="legalNameSection_lastName"]')?.value,
    ).toBe('Doe');
    expect(input('[data-automation-id="email"]')?.value).toBe('');
    expect(input('[data-automation-id="phone-number"]')?.value).toBe('');
  });

  it('no-ops when the My Information step is absent', () => {
    document.body.innerHTML = `
      <form data-automation-id="applyFlowPage">
        <input
          data-automation-id="workExperienceSection_jobTitle"
          type="text"
        />
      </form>
    `;
    const handler = vi.fn();
    document.addEventListener('input', handler);

    fillWorkday(profile, document);

    expect(
      input('[data-automation-id="workExperienceSection_jobTitle"]')?.value,
    ).toBe('');
    expect(handler).not.toHaveBeenCalled();

    document.removeEventListener('input', handler);
  });

  it('uses the native input value setter', () => {
    mountFixture();
    const setter = vi.spyOn(HTMLInputElement.prototype, 'value', 'set');

    fillWorkday(profile, document);

    expect(setter).toHaveBeenCalled();
    setter.mockRestore();
  });

  it.each(["input", "change"])(
    "dispatches bubbling %s events for filled fields",
    (eventName: string) => {
      mountFixture();
      const handler = vi.fn();
      document.addEventListener(eventName, handler);

      fillWorkday(profile, document);

      expect(handler).toHaveBeenCalled();
      for (const call of handler.mock.calls) {
        expect(call[0].bubbles).toBe(true);
      }

      document.removeEventListener(eventName, handler);
    },
  );

  it("does not submit the form or click navigation buttons", () => {
    mountFixture();
    const submitHandler = vi.fn();
    const clickHandler = vi.fn();

    document.querySelector('form')?.addEventListener('submit', submitHandler);
    document
      .querySelectorAll('button')
      .forEach((button) => button.addEventListener('click', clickHandler));

    fillWorkday(profile, document);

    expect(submitHandler).not.toHaveBeenCalled();
    expect(clickHandler).not.toHaveBeenCalled();
  });

  it("can fill a scoped root element", () => {
    document.body.innerHTML = `
      <form id="my-information">
        <input data-automation-id="legalNameSection_firstName" />
        <input data-automation-id="legalNameSection_lastName" />
      </form>
    `;
    const form = document.querySelector('#my-information');
    if (!form) throw new Error('fixture form missing');

    fillWorkday({ name: 'Jane Roe' }, form);

    expect(
      input('[data-automation-id="legalNameSection_firstName"]')?.value,
    ).toBe('Jane');
    expect(
      input('[data-automation-id="legalNameSection_lastName"]')?.value,
    ).toBe('Roe');
  });

  it("fills links from data-automation-id in My Experience", () => {
    mountFixture();

    fillWorkday(profile, document);

    expect(input('[data-automation-id="linkedin"]')?.value).toBe(
      profile.links?.linkedin || '',
    );
    expect(input('[data-automation-id="github"]')?.value).toBe(
      profile.links?.github || '',
    );
    expect(input('[data-automation-id="portfolio"]')?.value).toBe(
      profile.links?.portfolio || '',
    );
    expect(input('[data-automation-id="website"]')?.value).toBe(
      profile.links?.website || '',
    );
  });

  it('fills work authorization yes from radio label', () => {
    mountFixture();

    fillWorkday(profile, document);

    const yesRadio = input('input[value="yes"]') as HTMLInputElement;
    expect(yesRadio?.checked).toBe(true);
  });

  it('annotates a resume file input with guidance', () => {
    document.body.innerHTML = `
      <form id="my-information">
        <h2>My Information</h2>
        <input data-automation-id="legalNameSection_firstName" />
        <input id="resume" type="file" />
      </form>
    `;

    fillWorkday({ name: 'John Doe' }, document);

    const resume = input('#resume');
    expect(resume?.classList.contains('ats-resume-input')).toBe(true);
    expect(document.querySelector('.ats-resume-hint')?.textContent).toContain(
      'Attach your resume/CV here',
    );
  });
});

describe('detectWorkdayStep', () => {
  beforeEach(() => {
    document.body.innerHTML = '';
  });

  it('detects My Information step by heading', () => {
    document.body.innerHTML = '<h2>My Information</h2>';
    expect(detectWorkdayStep(document)).toBe('my-information');
  });

  it('detects Work Experience step by heading', () => {
    document.body.innerHTML = '<h2>Work Experience</h2>';
    expect(detectWorkdayStep(document)).toBe('work-experience');
  });

  it('detects Education step by heading', () => {
    document.body.innerHTML = '<h2>Education</h2>';
    expect(detectWorkdayStep(document)).toBe('education');
  });

  it('detects Application Questions step by heading', () => {
    document.body.innerHTML = '<h2>Application Questions</h2>';
    expect(detectWorkdayStep(document)).toBe('questions');
  });

  it('detects Review step by heading', () => {
    document.body.innerHTML = '<h2>Review</h2>';
    expect(detectWorkdayStep(document)).toBe('review');
  });

  it('detects step by section marker fallback', () => {
    document.body.innerHTML = '<input data-automation-id="workExperienceSection_jobTitle" />';
    expect(detectWorkdayStep(document)).toBe('work-experience');
  });

  it('returns null when no step markers are present', () => {
    document.body.innerHTML = '<div>unrelated content</div>';
    expect(detectWorkdayStep(document)).toBeNull();
  });

  it('returns null on an empty document', () => {
    expect(detectWorkdayStep(document)).toBeNull();
  });
});
