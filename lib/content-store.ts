import { query } from './db';
import type { EntityDef, FieldDef } from './content-schema';

export type ContentRow = Record<string, unknown>;

const IDENTIFIER = /^[a-z_][a-z0-9_]*$/;

/**
 * Table and column names are interpolated into SQL, so they must come from the
 * registry only. This guard makes that invariant explicit rather than implied.
 */
function assertIdentifier(name: string): void {
  if (!IDENTIFIER.test(name)) {
    throw new Error(`Refusing to use unsafe SQL identifier: ${name}`);
  }
}

export interface ValidationResult {
  values: ContentRow;
  errors: Record<string, string>;
}

function coerceField(field: FieldDef, raw: unknown): { value?: unknown; error?: string } {
  const isBlank = raw === undefined || raw === null || (typeof raw === 'string' && raw.trim() === '');

  if (isBlank) {
    if (field.required) return { error: `${field.label} is required.` };
    return { value: null };
  }

  switch (field.type) {
    case 'text':
    case 'textarea':
    case 'media': {
      if (typeof raw !== 'string') return { error: `${field.label} must be text.` };
      const value = raw.trim();
      if (field.maxLength && value.length > field.maxLength) {
        return { error: `${field.label} must be ${field.maxLength} characters or fewer.` };
      }
      return { value };
    }

    case 'number': {
      const value = typeof raw === 'number' ? raw : Number(String(raw).trim());
      if (!Number.isFinite(value) || !Number.isInteger(value)) {
        return { error: `${field.label} must be a whole number.` };
      }
      return { value };
    }

    case 'boolean': {
      if (typeof raw === 'boolean') return { value: raw };
      if (raw === 'true' || raw === 'on' || raw === 1) return { value: true };
      if (raw === 'false' || raw === 0) return { value: false };
      return { error: `${field.label} must be true or false.` };
    }

    case 'select': {
      const value = String(raw);
      if (!field.options?.includes(value)) {
        return { error: `${field.label} must be one of: ${field.options?.join(', ')}.` };
      }
      return { value };
    }

    case 'date': {
      const value = String(raw);
      if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
        return { error: `${field.label} must be a date (YYYY-MM-DD).` };
      }
      return { value };
    }

    default:
      return { error: `${field.label} has an unsupported type.` };
  }
}

/**
 * Validates and coerces a request body.
 * `create` enforces every required field; `update` only touches supplied ones.
 */
export function validateInput(
  entity: EntityDef,
  body: Record<string, unknown>,
  mode: 'create' | 'update'
): ValidationResult {
  const values: ContentRow = {};
  const errors: Record<string, string> = {};

  for (const field of entity.fields) {
    const present = Object.prototype.hasOwnProperty.call(body, field.name);
    if (!present) {
      if (mode === 'create' && field.required) errors[field.name] = `${field.label} is required.`;
      continue;
    }

    const { value, error } = coerceField(field, body[field.name]);
    if (error) {
      errors[field.name] = error;
      continue;
    }
    values[field.name] = value ?? null;
  }

  if (mode === 'create' && Object.keys(errors).length === 0) {
    // Enforce required fields that were omitted entirely (not just blank).
    for (const field of entity.fields) {
      if (field.required && !(field.name in values)) {
        errors[field.name] = `${field.label} is required.`;
      }
    }
  }

  return { values, errors };
}

/** Converts Date objects from pg into stable strings for the client. */
export function serializeRow(entity: EntityDef, row: ContentRow): ContentRow {
  const out: ContentRow = { ...row };
  for (const field of entity.fields) {
    if (field.type === 'date') {
      const value = out[field.name];
      if (value instanceof Date) {
        out[field.name] = value.toISOString().slice(0, 10);
      }
    }
  }
  return out;
}

export async function listRows(entity: EntityDef): Promise<ContentRow[]> {
  assertIdentifier(entity.table);
  const { rows } = await query(
    `SELECT * FROM ${entity.table} ORDER BY ${entity.orderBy}`,
    []
  );
  return rows.map((row) => serializeRow(entity, row as ContentRow));
}

export async function getRow(entity: EntityDef, id: string): Promise<ContentRow | null> {
  assertIdentifier(entity.table);
  const { rows } = await query(`SELECT * FROM ${entity.table} WHERE id = $1::uuid`, [id]);
  const row = rows[0] as ContentRow | undefined;
  return row ? serializeRow(entity, row) : null;
}

export async function countRows(entity: EntityDef): Promise<number> {
  assertIdentifier(entity.table);
  const { rows } = await query<{ count: string }>(
    `SELECT count(*)::text AS count FROM ${entity.table}`,
    []
  );
  return Number(rows[0]?.count ?? 0);
}

export async function createRow(entity: EntityDef, values: ContentRow): Promise<ContentRow> {
  assertIdentifier(entity.table);
  const columns = Object.keys(values);
  columns.forEach(assertIdentifier);

  if (columns.length === 0) throw new Error('No columns to insert');

  const placeholders = columns.map((_, index) => `$${index + 1}`);
  const { rows } = await query(
    `INSERT INTO ${entity.table} (${columns.join(', ')})
     VALUES (${placeholders.join(', ')})
     RETURNING *`,
    columns.map((column) => values[column])
  );

  return serializeRow(entity, rows[0] as ContentRow);
}

export async function updateRow(
  entity: EntityDef,
  id: string,
  values: ContentRow
): Promise<ContentRow | null> {
  assertIdentifier(entity.table);
  const columns = Object.keys(values);
  if (columns.length === 0) return getRow(entity, id);
  columns.forEach(assertIdentifier);

  const assignments = columns.map((column, index) => `${column} = $${index + 1}`);
  const { rows } = await query(
    `UPDATE ${entity.table}
        SET ${assignments.join(', ')}
      WHERE id = $${columns.length + 1}::uuid
      RETURNING *`,
    [...columns.map((column) => values[column]), id]
  );

  const row = rows[0] as ContentRow | undefined;
  return row ? serializeRow(entity, row) : null;
}

export async function deleteRow(entity: EntityDef, id: string): Promise<boolean> {
  assertIdentifier(entity.table);
  const result = await query(`DELETE FROM ${entity.table} WHERE id = $1::uuid`, [id]);
  return result.rowCount === 1;
}

/** Field-level before/after used in audit metadata. Long strings are clipped. */
export function diffRows(
  entity: EntityDef,
  before: ContentRow,
  after: ContentRow
): Record<string, { from: unknown; to: unknown }> {
  const changes: Record<string, { from: unknown; to: unknown }> = {};

  for (const field of entity.fields) {
    const previous = before?.[field.name] ?? null;
    const next = after?.[field.name] ?? null;

    const normalise = (value: unknown) =>
      value instanceof Date ? value.toISOString() : value;

    if (String(normalise(previous)) === String(normalise(next))) continue;

    const clip = (value: unknown) => {
      if (typeof value !== 'string') return value;
      return value.length > 120 ? `${value.slice(0, 117)}…` : value;
    };

    changes[field.name] = { from: clip(normalise(previous)), to: clip(normalise(next)) };
  }

  return changes;
}

/** Postgres unique-violation check for a friendly 409 instead of a 500. */
export function isUniqueViolation(error: unknown): boolean {
  return (
    typeof error === 'object' &&
    error !== null &&
    'code' in error &&
    (error as { code?: string }).code === '23505'
  );
}
