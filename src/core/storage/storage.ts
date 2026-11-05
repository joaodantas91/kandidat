import { storage } from '#imports';
import type { WatchCallback } from 'wxt/utils/storage';
import { splitName } from '../dom/setter';
import { resetSettings } from './settings';

export type ProfileLocation = {
  addressLine1?: string;
  addressLine2?: string;
  city?: string;
  state?: string;
  postalCode?: string;
  country?: string;
  countryCode?: string;
};

export type ProfileLinks = {
  linkedin?: string;
  github?: string;
  portfolio?: string;
  website?: string;
  twitter?: string;
  stackoverflow?: string;
  dribbble?: string;
  other?: string;
};

export type WorkAuthorization = {
  authorizedToWork?: boolean;
  sponsorshipRequired?: 'none' | 'now' | 'future' | 'now_or_future';
  workPermitType?: string;
  citizenship?: string;
  willingToRelocate?: boolean;
  willingToTravel?: boolean;
};

export type Compensation = {
  currency?: string;
  desiredSalary?: number;
  minimumSalary?: number;
  currentSalary?: number;
  salaryPeriod?: 'annual' | 'monthly' | 'hourly';
};

export type Experience = {
  currentCompany?: string;
  currentTitle?: string;
  yearsOfExperience?: number;
  highestDegree?: string;
  university?: string;
  fieldOfStudy?: string;
  graduationYear?: number;
  noticePeriod?: string;
  availableStartDate?: string;
  summary?: string;
};

export type Profile = {
  name: string;
  firstName?: string;
  middleName?: string;
  lastName?: string;
  preferredName?: string;
  pronouns?: string;
  email?: string;
  alternateEmail?: string;
  phone?: string;
  alternatePhone?: string;
  location?: ProfileLocation;
  links?: ProfileLinks;
  workAuthorization?: WorkAuthorization;
  compensation?: Compensation;
  experience?: Experience;
  org?: string;
  linkedin?: string;
  schemaVersion?: number;
};

export type StoredProfile = Profile & { id: string };

export const PROFILE_SCHEMA_VERSION = 2;

export class ProfileValidationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'ProfileValidationError';
  }
}

export const deriveFullName = (profile: Partial<Profile>): string => {
  if (profile.name) return profile.name;
  const { firstName, lastName } = profile;
  return (firstName || '') + ' ' + (lastName || '');
};

export const normalizeProfile = (value: any): Profile => {
  if (!value) return {} as Profile;

  let profile = { ...value };

  const trimStrings = (obj: any) => {
    if (typeof obj !== 'object' || obj === null) return;
    for (const key of Object.keys(obj)) {
      if (typeof obj[key] === 'string') {
        obj[key] = obj[key].trim();
      } else if (typeof obj[key] === 'object' && obj[key] !== null) {
        trimStrings(obj[key]);
      }
    }
  };
  trimStrings(profile);

  const cleaned: any = {};
  for (const key of Object.keys(profile)) {
    if (key === 'org' || key === 'linkedin') continue;
    if (profile[key] === '' || profile[key] === null || profile[key] === undefined) continue;
    cleaned[key] = profile[key];
  }

  const orgValue = profile.org;
  const linkedinValue = profile.linkedin;

  if (orgValue && !cleaned.experience) {
    cleaned.experience = { currentCompany: orgValue };
  }
  if (profile.experience?.currentCompany && !cleaned.org) {
    cleaned.org = profile.experience.currentCompany;
  }
  if (linkedinValue && !cleaned.links) {
    cleaned.links = { linkedin: linkedinValue };
  }
  if (profile.links?.linkedin && !cleaned.linkedin) {
    cleaned.linkedin = profile.links.linkedin;
  }

  if (!cleaned.name) {
    const fullName = deriveFullName(cleaned);
    cleaned.name = fullName.trim();
  }

  return cleaned as Profile;
};

const profile = storage.defineItem<Profile>('local:profile', {
  fallback: {
    name: '',
    schemaVersion: 1,
  },
});

const profiles = storage.defineItem<Record<string, StoredProfile>>('local:profiles', {
  fallback: {},
});

const activeProfileIdItem = storage.defineItem<string | null>('local:activeProfileId', {
  fallback: null,
});

export { profile };

const slugify = (name: string): string =>
  name.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '') || 'profile';

export const makeProfileId = (
  name: string,
  existing: Record<string, StoredProfile>,
): string => {
  let candidate = slugify(name);
  let counter = 1;
  while (existing[candidate]) {
    candidate = `${slugify(name)}-${counter++}`;
  }
  return candidate;
};

export const getProfile = async (): Promise<Profile | null> => {
  const id = await activeProfileIdItem.getValue();
  if (id) {
    const stored = (await profiles.getValue())[id];
    if (stored) return normalizeProfile(stored);
  }
  // Backwards compatibility: legacy single-profile storage.
  const legacy = await profile.getValue();
  if (legacy && legacy.name) return normalizeProfile(legacy);
  return null;
};

export const setProfile = async (profileValue: Profile): Promise<void> => {
  const normalized = normalizeProfile(profileValue);
  if (!normalized.name.trim()) {
    throw new ProfileValidationError('Profile name must not be empty');
  }
  normalized.schemaVersion = PROFILE_SCHEMA_VERSION;
  // Legacy single-profile storage (backwards compatibility).
  await profile.setValue(normalized);
  // Register as the active named profile in the multi-profile store.
  const all = await profiles.getValue();
  const id = makeProfileId(normalized.name, all);
  all[id] = { ...normalized, id };
  await profiles.setValue(all);
  await activeProfileIdItem.setValue(id);
};

export const getProfiles = async (): Promise<StoredProfile[]> => {
  const all = await profiles.getValue();
  return Object.values(all);
};

export const getActiveProfileId = async (): Promise<string | null> => {
  return await activeProfileIdItem.getValue();
};

export const setActiveProfileId = async (id: string | null): Promise<void> => {
  await activeProfileIdItem.setValue(id);
};

export const createProfile = async (profileValue: Profile): Promise<string> => {
  const normalized = normalizeProfile(profileValue);
  if (!normalized.name.trim()) {
    throw new ProfileValidationError('Profile name must not be empty');
  }
  normalized.schemaVersion = PROFILE_SCHEMA_VERSION;
  const all = await profiles.getValue();
  const id = makeProfileId(normalized.name, all);
  all[id] = { ...normalized, id };
  await profiles.setValue(all);
  await activeProfileIdItem.setValue(id);
  await profile.setValue(normalized);
  return id;
};

export const saveProfile = async (stored: StoredProfile): Promise<void> => {
  if (!stored.name.trim()) {
    throw new ProfileValidationError('Profile name must not be empty');
  }
  const normalized = normalizeProfile(stored);
  normalized.schemaVersion = PROFILE_SCHEMA_VERSION;
  const all = await profiles.getValue();
  all[stored.id] = { ...normalized, id: stored.id };
  await profiles.setValue(all);
  const active = await activeProfileIdItem.getValue();
  if (active === stored.id) {
    await profile.setValue(normalized);
  }
};

export const deleteProfile = async (id: string): Promise<void> => {
  const all = await profiles.getValue();
  if (!all[id]) return;
  delete all[id];
  await profiles.setValue(all);
    const active = await activeProfileIdItem.getValue();
    if (active === id) {
      const remaining = Object.keys(all);
      await activeProfileIdItem.setValue(remaining[0] ?? null);
      if (!remaining.length) {
        await profile.setValue({ name: '', schemaVersion: PROFILE_SCHEMA_VERSION });
      }
    }
};

export const exportProfileJson = async (): Promise<string> => {
  const value = await getProfile();
  if (!value) {
    throw new Error('No profile to export');
  }
  return JSON.stringify({ schemaVersion: PROFILE_SCHEMA_VERSION, profile: value }, null, 2);
};

export const importProfileJson = async (
  rawJson: string,
): Promise<{ success: boolean; error?: string }> => {
  let parsed: unknown;
  try {
    parsed = JSON.parse(rawJson);
  } catch {
    return { success: false, error: 'Invalid JSON syntax' };
  }

  if (parsed === null || typeof parsed !== 'object' || Array.isArray(parsed)) {
    return { success: false, error: 'Invalid profile JSON: expected an object' };
  }

  const record = parsed as Record<string, unknown>;

  if (record['schemaVersion'] === undefined || record['schemaVersion'] === null) {
    return { success: false, error: 'Missing schemaVersion' };
  }

  const profileValue = record['profile'];
  if (profileValue === null || typeof profileValue !== 'object' || Array.isArray(profileValue)) {
    return { success: false, error: 'Missing or invalid profile section' };
  }

  const profile = profileValue as Profile;
  if (!profile.name || !profile.name.trim()) {
    return { success: false, error: 'Profile name must not be empty' };
  }

  try {
    await setProfile(profile);
  } catch (err) {
    return {
      success: false,
      error: err instanceof Error ? err.message : 'Failed to save profile',
    };
  }

  return { success: true };
};

export const updateProfile = async (patch: Partial<Profile>): Promise<Profile> => {
  const existing = await profile.getValue();
  if (!existing) {
    await setProfile(patch as Profile);
  const result = await getProfile();
  if (!result) throw new ProfileValidationError('Failed to retrieve updated profile');
  return result;
  }
  const merged = { ...existing, ...patch };
  const normalized = normalizeProfile(merged);
  if (!normalized.name.trim()) {
    throw new ProfileValidationError('Profile name must not be empty');
  }
  await setProfile(normalized);
  return normalized;
};

export const onChangeProfile = async (cb: WatchCallback<Profile | null>) => {
  return profile.watch(cb);
};

export type FloatingBarPosition = {
  x: number;
  y: number;
};

const floatingBarPosition = storage.defineItem<FloatingBarPosition | null>(
  'local:floatingBarPosition',
  {
    fallback: null,
  },
);

export const getFloatingBarPosition = async (): Promise<FloatingBarPosition | null> => {
  return await floatingBarPosition.getValue();
};

export const setFloatingBarPosition = async (value: FloatingBarPosition): Promise<void> => {
  await floatingBarPosition.setValue(value);
};

export const clearAllData = async (): Promise<void> => {
  await profile.setValue({ name: '', schemaVersion: PROFILE_SCHEMA_VERSION });
  await profiles.setValue({});
  await activeProfileIdItem.setValue(null);
  await resetSettings();
};