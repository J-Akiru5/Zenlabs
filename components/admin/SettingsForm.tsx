'use client';

import { useState } from 'react';
import { Save } from 'lucide-react';
import type { SettingGroup } from '@/lib/settings-schema';

type Values = Record<string, string | number>;

interface SettingsFormProps {
  group: SettingGroup;
  initial: Values;
}

export function SettingsForm({ group, initial }: SettingsFormProps) {
  const [values, setValues] = useState<Values>(initial);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [status, setStatus] = useState<'idle' | 'saving' | 'saved'>('idle');

  const setValue = (name: string, value: string | number) => {
    setValues((current) => ({ ...current, [name]: value }));
    setStatus('idle');
  };

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setStatus('saving');
    setErrors({});
    setFormError(null);

    try {
      const response = await fetch(`/api/admin/settings/${group.key}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(values),
      });

      const payload = await response.json().catch(() => null);

      if (!response.ok) {
        if (payload?.details && typeof payload.details === 'object') {
          setErrors(payload.details as Record<string, string>);
        }
        setFormError(payload?.error ?? 'Could not save settings.');
        setStatus('idle');
        return;
      }

      if (payload?.data) setValues(payload.data as Values);
      setStatus('saved');
    } catch {
      setFormError('Network error — settings were not saved.');
      setStatus('idle');
    }
  };

  return (
    <form
      onSubmit={submit}
      className="bg-surface border border-border rounded-lg p-5 flex flex-col gap-4"
    >
      <div className="flex flex-col gap-1">
        <h2 className="font-display text-lg font-bold text-primary">{group.label}</h2>
        <p className="font-body text-sm text-on-surface-variant">{group.description}</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {group.fields.map((field) => {
          const id = `setting-${group.key}-${field.name}`;
          const error = errors[field.name];
          const wide = field.type === 'textarea';

          return (
            <div
              key={field.name}
              className={`flex flex-col gap-1.5 ${wide ? 'md:col-span-2' : ''}`}
            >
              <label htmlFor={id} className="font-body text-xs font-semibold text-primary">
                {field.label}
                {field.required && <span className="text-red-600"> *</span>}
              </label>

              {field.type === 'textarea' ? (
                <textarea
                  id={id}
                  rows={3}
                  value={String(values[field.name] ?? '')}
                  onChange={(event) => setValue(field.name, event.target.value)}
                  className="w-full bg-surface border border-border focus:border-secondary focus:outline-none rounded px-3 py-2 font-body text-sm text-on-surface resize-y"
                />
              ) : (
                <input
                  id={id}
                  type={field.type === 'number' ? 'number' : field.type === 'email' ? 'email' : 'text'}
                  value={String(values[field.name] ?? '')}
                  onChange={(event) => setValue(field.name, event.target.value)}
                  className="w-full bg-surface border border-border focus:border-secondary focus:outline-none rounded px-3 py-2 font-body text-sm text-on-surface"
                />
              )}

              {field.help && <span className="font-body text-[11px] text-text-muted">{field.help}</span>}
              {error && <span className="font-body text-xs text-red-600">{error}</span>}
            </div>
          );
        })}
      </div>

      {formError && (
        <p role="alert" className="text-sm font-medium text-red-600">
          {formError}
        </p>
      )}

      <div className="flex items-center gap-3">
        <button
          type="submit"
          disabled={status === 'saving'}
          className="inline-flex items-center gap-2 bg-primary hover:bg-primary-hover disabled:opacity-60 text-on-primary px-4 py-2 rounded font-body text-sm font-semibold"
        >
          <Save className="w-4 h-4" aria-hidden="true" />
          {status === 'saving' ? 'Saving…' : 'Save settings'}
        </button>

        {status === 'saved' && (
          <span role="status" className="font-body text-sm text-emerald-700">
            Saved. Public pages updated.
          </span>
        )}
      </div>
    </form>
  );
}
