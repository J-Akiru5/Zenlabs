// Settings registry.
//
// Dependency-free so the same definitions render the admin form and drive
// server-side validation. Values are stored one JSON object per key in the
// `site_setting` table.

export type SettingFieldType = 'text' | 'email' | 'number' | 'textarea';

export interface SettingField {
  name: string;
  label: string;
  type: SettingFieldType;
  required?: boolean;
  maxLength?: number;
  min?: number;
  max?: number;
  help?: string;
}

export interface SettingGroup {
  key: string;
  label: string;
  description: string;
  fields: readonly SettingField[];
}

export interface ContactSettings {
  email: string;
  city: string;
  responseHours: number;
  phone: string;
}

export const DEFAULT_CONTACT: ContactSettings = {
  email: 'zeno@zenlabs.me',
  city: 'Iloilo City',
  responseHours: 24,
  phone: '',
};

export const SETTING_GROUPS: readonly SettingGroup[] = [
  {
    key: 'contact',
    label: 'Contact details',
    description: 'Shown on the public site and used by the consultation form.',
    fields: [
      {
        name: 'email',
        label: 'Public email',
        type: 'email',
        required: true,
        maxLength: 254,
        help: 'Enquiries address used for mailto links and the form confirmation.',
      },
      {
        name: 'city',
        label: 'City',
        type: 'text',
        maxLength: 80,
        help: 'Appears in the confirmation copy, e.g. "our studio in <city>".',
      },
      {
        name: 'responseHours',
        label: 'Response time (hours)',
        type: 'number',
        min: 1,
        max: 168,
        help: 'Rendered as "within one business day" when set to 24.',
      },
      {
        name: 'phone',
        label: 'Phone (optional)',
        type: 'text',
        maxLength: 40,
      },
    ],
  },
];

export const DEFAULT_SETTINGS: Record<string, Record<string, string | number>> = {
  contact: {
    email: 'zeno@zenlabs.me',
    city: 'Iloilo City',
    responseHours: 24,
    phone: '',
  },
};

export function getSettingGroup(key: string): SettingGroup | undefined {
  return SETTING_GROUPS.find((group) => group.key === key);
}
