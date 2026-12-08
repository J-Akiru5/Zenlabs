'use client';

import { useMemo, useState } from 'react';
import { Plus, Save, Trash2, X } from 'lucide-react';
import type { EntityDef, FieldDef } from '@/lib/content-schema';
import { MediaInput } from './MediaInput';

type Row = Record<string, unknown>;

interface ContentManagerProps {
  entity: EntityDef;
  initialRows: Row[];
}

function emptyValues(entity: EntityDef): Row {
  const values: Row = {};
  for (const field of entity.fields) {
    if (field.type === 'boolean') values[field.name] = false;
    else if (field.type === 'number') values[field.name] = 0;
    else values[field.name] = '';
  }
  return values;
}

function toInputValue(field: FieldDef, value: unknown): string | boolean {
  if (field.type === 'boolean') return Boolean(value);
  if (value === null || value === undefined) return '';
  return String(value);
}

function displayValue(field: FieldDef, value: unknown): string {
  if (value === null || value === undefined || value === '') return '—';
  if (field.type === 'boolean') return value ? 'Yes' : 'No';
  return String(value);
}

export function ContentManager({ entity, initialRows }: ContentManagerProps) {
  const [rows, setRows] = useState<Row[]>(initialRows);
  const [editing, setEditing] = useState<Row | null>(null);
  const [creating, setCreating] = useState(false);
  const [values, setValues] = useState<Row>({});
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [query, setQuery] = useState('');

  const listFields = useMemo(() => {
    const fields = entity.fields.filter((field) => field.list);
    return fields.length > 0 ? fields : entity.fields.slice(0, 3);
  }, [entity.fields]);

  const openCreate = () => {
    setValues(emptyValues(entity));
    setErrors({});
    setFormError(null);
    setCreating(true);
    setEditing(null);
  };

  const openEdit = (row: Row) => {
    const next: Row = {};
    for (const field of entity.fields) next[field.name] = toInputValue(field, row[field.name]);
    setValues(next);
    setErrors({});
    setFormError(null);
    setEditing(row);
    setCreating(false);
  };

  const closeForm = () => {
    setCreating(false);
    setEditing(null);
    setErrors({});
    setFormError(null);
  };

  const refresh = async () => {
    const response = await fetch(`/api/admin/content/${entity.key}`, { cache: 'no-store' });
    if (!response.ok) return;
    const payload = await response.json();
    if (Array.isArray(payload?.data)) setRows(payload.data);
  };

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setSaving(true);
    setErrors({});
    setFormError(null);

    const isEdit = Boolean(editing);
    const url = isEdit
      ? `/api/admin/content/${entity.key}/${String(editing?.id)}`
      : `/api/admin/content/${entity.key}`;

    try {
      const response = await fetch(url, {
        method: isEdit ? 'PATCH' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(values),
      });

      const payload = await response.json().catch(() => null);

      if (!response.ok) {
        if (payload?.details && typeof payload.details === 'object') {
          setErrors(payload.details as Record<string, string>);
        }
        setFormError(payload?.error ?? 'Could not save the record.');
        return;
      }

      await refresh();
      closeForm();
    } catch {
      setFormError('Network error — the record was not saved.');
    } finally {
      setSaving(false);
    }
  };

  const remove = async (row: Row) => {
    const id = String(row.id);
    setBusyId(id);
    try {
      const response = await fetch(`/api/admin/content/${entity.key}/${id}`, {
        method: 'DELETE',
      });
      if (response.ok) await refresh();
      else setFormError('Could not delete the record.');
    } catch {
      setFormError('Network error — the record was not deleted.');
    } finally {
      setBusyId(null);
      setConfirmDeleteId(null);
    }
  };

  const visible = query.trim()
    ? rows.filter((row) =>
        String(row[entity.labelField] ?? '')
          .toLowerCase()
          .includes(query.trim().toLowerCase())
      )
    : rows;

  const formOpen = creating || Boolean(editing);

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <input
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder={`Search ${entity.label.toLowerCase()}…`}
          className="bg-surface border border-border rounded px-3 py-2 font-body text-sm text-on-surface w-full sm:w-72"
        />
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-2 bg-primary hover:bg-primary-hover text-on-primary px-4 py-2 rounded font-body text-sm font-semibold"
        >
          <Plus className="w-4 h-4" aria-hidden="true" />
          New {entity.singular.toLowerCase()}
        </button>
      </div>

      {formError && !formOpen && (
        <p role="alert" className="text-sm font-medium text-red-600">
          {formError}
        </p>
      )}

      {formOpen && (
        <form
          onSubmit={submit}
          className="bg-surface border border-border rounded-lg p-5 flex flex-col gap-4"
        >
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-bold text-primary">
              {editing ? `Edit ${entity.singular.toLowerCase()}` : `New ${entity.singular.toLowerCase()}`}
            </h2>
            <button
              type="button"
              onClick={closeForm}
              className="p-1.5 rounded hover:bg-surface-container text-on-surface-variant"
              aria-label="Close editor"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {entity.fields.map((field) => {
              const id = `field-${field.name}`;
              const error = errors[field.name];
              const wide = field.type === 'textarea' || field.type === 'media';

              return (
                <div
                  key={field.name}
                  className={`flex flex-col gap-1.5 ${wide ? 'md:col-span-2' : ''}`}
                >
                  <label
                    htmlFor={field.type === 'media' ? undefined : id}
                    className="font-body text-xs font-semibold text-primary"
                  >
                    {field.label}
                    {field.required && <span className="text-red-600"> *</span>}
                  </label>

                  {field.type === 'textarea' ? (
                    <textarea
                      id={id}
                      rows={3}
                      value={String(values[field.name] ?? '')}
                      onChange={(event) =>
                        setValues((current) => ({ ...current, [field.name]: event.target.value }))
                      }
                      className="w-full bg-surface border border-border focus:border-secondary focus:outline-none rounded px-3 py-2 font-body text-sm text-on-surface resize-y"
                    />
                  ) : field.type === 'boolean' ? (
                    <label className="inline-flex items-center gap-2 font-body text-sm text-on-surface">
                      <input
                        id={id}
                        type="checkbox"
                        checked={Boolean(values[field.name])}
                        onChange={(event) =>
                          setValues((current) => ({ ...current, [field.name]: event.target.checked }))
                        }
                        className="w-4 h-4"
                      />
                      <span>{field.label}</span>
                    </label>
                  ) : field.type === 'select' ? (
                    <select
                      id={id}
                      value={String(values[field.name] ?? '')}
                      onChange={(event) =>
                        setValues((current) => ({ ...current, [field.name]: event.target.value }))
                      }
                      className="w-full bg-surface border border-border focus:border-secondary focus:outline-none rounded px-3 py-2 font-body text-sm text-on-surface"
                    >
                      {field.options?.map((option) => (
                        <option key={option} value={option}>
                          {option}
                        </option>
                      ))}
                    </select>
                  ) : field.type === 'media' ? (
                    <MediaInput
                      fieldLabel={field.label}
                      value={String(values[field.name] ?? '')}
                      onChange={(next) =>
                        setValues((current) => ({ ...current, [field.name]: next }))
                      }
                      error={error}
                    />
                  ) : (
                    <input
                      id={id}
                      type={field.type === 'number' ? 'number' : field.type === 'date' ? 'date' : 'text'}
                      value={String(values[field.name] ?? '')}
                      onChange={(event) =>
                        setValues((current) => ({
                          ...current,
                          [field.name]:
                            field.type === 'number' ? event.target.value : event.target.value,
                        }))
                      }
                      className="w-full bg-surface border border-border focus:border-secondary focus:outline-none rounded px-3 py-2 font-body text-sm text-on-surface"
                    />
                  )}

                  {error && field.type !== 'media' && (
                    <span className="font-body text-xs text-red-600">{error}</span>
                  )}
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
              disabled={saving}
              className="inline-flex items-center gap-2 bg-primary hover:bg-primary-hover disabled:opacity-60 text-on-primary px-4 py-2 rounded font-body text-sm font-semibold"
            >
              <Save className="w-4 h-4" aria-hidden="true" />
              {saving ? 'Saving…' : 'Save'}
            </button>
            <button
              type="button"
              onClick={closeForm}
              className="px-4 py-2 rounded border border-border font-body text-sm font-semibold text-primary hover:bg-surface-container"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      <div className="overflow-x-auto border border-border rounded-lg bg-surface">
        <table className="w-full border-collapse font-body text-sm">
          <thead>
            <tr className="bg-surface-container text-left text-xs uppercase tracking-wide text-on-surface-variant">
              {listFields.map((field) => (
                <th key={field.name} className="px-4 py-3 font-semibold whitespace-nowrap">
                  {field.label}
                </th>
              ))}
              <th className="px-4 py-3 font-semibold text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {visible.map((row) => {
              const id = String(row.id);
              return (
                <tr key={id} className="border-t border-border-subtle">
                  {listFields.map((field) => (
                    <td key={field.name} className="px-4 py-3 text-on-surface-variant">
                      {displayValue(field, row[field.name])}
                    </td>
                  ))}
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => openEdit(row)}
                        className="px-3 py-1.5 rounded border border-border hover:bg-surface-container font-body text-xs font-semibold text-primary"
                      >
                        Edit
                      </button>

                      {confirmDeleteId === id ? (
                        <>
                          <button
                            type="button"
                            onClick={() => remove(row)}
                            disabled={busyId === id}
                            className="px-3 py-1.5 rounded bg-red-600 hover:bg-red-700 text-white font-body text-xs font-semibold disabled:opacity-60"
                          >
                            {busyId === id ? 'Deleting…' : 'Confirm'}
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(null)}
                            className="px-2 py-1.5 rounded border border-border font-body text-xs text-on-surface-variant"
                          >
                            Cancel
                          </button>
                        </>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(id)}
                          className="p-1.5 rounded border border-border hover:bg-red-50 text-red-600"
                          aria-label={`Delete ${String(row[entity.labelField] ?? '')}`}
                        >
                          <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              );
            })}

            {visible.length === 0 && (
              <tr>
                <td
                  colSpan={listFields.length + 1}
                  className="px-4 py-8 text-center text-text-muted"
                >
                  No records yet.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <p className="font-body text-xs text-text-muted">
        {rows.length} record{rows.length === 1 ? '' : 's'} · changes are recorded in the audit log.
      </p>
    </div>
  );
}
