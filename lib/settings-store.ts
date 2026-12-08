import { query } from './db';
import {
  DEFAULT_CONTACT,
  DEFAULT_SETTINGS,
  getSettingGroup,
  type ContactSettings,
  type SettingGroup,
  type SettingField,
} from './settings-schema';

export type SettingValues = Record<string, string | number>;

export interface SettingsValidation {
  values: SettingValues;
  errors: Record<string, string>;
}

export type { ContactSettings };

function withDefaults(group: SettingGroup, stored?: Record<string, unknown>): SettingValues {
  const defaults = DEFAULT_SETTINGS[group.key] ?? {};
  return { ...defaults, ...(stored ?? {}) } as SettingValues;
}

/**
 * Reads one settings group. Falls back to defaults when the database is
 * unavailable so public pages never fail to render.
 */
export async function getSettings(group: SettingGroup): Promise<SettingValues> {
  try {
    const { rows } = await query<{ value: Record<string, unknown> }>(
      'SELECT value FROM site_setting WHERE key = $1',
      [group.key]
    );
    return withDefaults(group, rows[0]?.value);
  } catch {
    return withDefaults(group);
  }
}

/** Typed helper for the public site. */
export async function getContactSettings(): Promise<ContactSettings> {
  const group = getSettingGroup('contact');
  const values = group ? await getSettings(group) : {};

  return {
    email: String(values.email ?? DEFAULT_CONTACT.email),
    city: String(values.city ?? DEFAULT_CONTACT.city),
    responseHours: Number(values.responseHours ?? DEFAULT_CONTACT.responseHours),
    phone: String(values.phone ?? DEFAULT_CONTACT.phone ?? ''),
  };
}

function coerceField(field: SettingField, raw: unknown): { value?: string | number; error?: string } {
  const isBlank = raw === undefined || raw === null || (typeof raw === 'string' && raw.trim() === '');

  if (isBlank) {
    if (field.required) return { error: `${field.label} is required.` };
    return { value: field.type === 'number' ? 0 : '' };
  }

  switch (field.type) {
    case 'text':
    case 'textarea': {
      if (typeof raw !== 'string') return { error: `${field.label} must be text.` };
      const value = raw.trim();
      if (field.maxLength && value.length > field.maxLength) {
        return { error: `${field.label} must be ${field.maxLength} characters or fewer.` };
      }
      return { value };
    }

    case 'email': {
      if (typeof raw !== 'string') return { error: `${field.label} must be text.` };
      const value = raw.trim().toLowerCase();
      if (field.maxLength && value.length > field.maxLength) {
        return { error: `${field.label} is too long.` };
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
        return { error: `${field.label} must be a valid email address.` };
      }
      return { value };
    }

    case 'number': {
      const value = typeof raw === 'number' ? raw : Number(String(raw).trim());
      if (!Number.isFinite(value)) return { error: `${field.label} must be a number.` };
      if (field.min !== undefined && value < field.min) {
        return { error: `${field.label} must be at least ${field.min}.` };
      }
      if (field.max !== undefined && value > field.max) {
        return { error: `${field.label} must be at most ${field.max}.` };
      }
      return { value };
    }

    default:
      return { error: `${field.label} has an unsupported type.` };
  }
}

export function validateSettings(
  group: SettingGroup,
  body: Record<string, unknown>
): SettingsValidation {
  const values: SettingValues = {};
  const errors: Record<string, string> = {};

  for (const field of group.fields) {
    if (!Object.prototype.hasOwnProperty.call(body, field.name)) {
      if (field.required) errors[field.name] = `${field.label} is required.`;
      continue;
    }

    const { value, error } = coerceField(field, body[field.name]);
    if (error) {
      errors[field.name] = error;
      continue;
    }
    values[field.name] = value as string | number;
  }

  return { values, errors };
}

export async function saveSettings(
  group: SettingGroup,
  values: SettingValues
): Promise<{ before: SettingValues; after: SettingValues }> {
  const before = await getSettings(group);
  const merged = { ...before, ...values };

  const { rows } = await query<{ value: SettingValues }>(
    `INSERT INTO site_setting (key, value, updated_at)
     VALUES ($1, $2::jsonb, now())
     ON CONFLICT (key) DO UPDATE
       SET value = EXCLUDED.value, updated_at = now()
     RETURNING value`,
    [group.key, JSON.stringify(merged)]
  );

  return { before, after: rows[0]?.value ?? merged };
}

export function diffSettings(
  before: SettingValues,
  after: SettingValues
): Record<string, { from: unknown; to: unknown }> {
  const changes: Record<string, { from: unknown; to: unknown }> = {};
  for (const key of Object.keys(after)) {
    if (String(before[key] ?? '') !== String(after[key] ?? '')) {
      changes[key] = { from: before[key] ?? null, to: after[key] ?? null };
    }
  }
  return changes;
}
