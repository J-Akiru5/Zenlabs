// Single source of truth for the admin content editors.
//
// This module must stay dependency-free: it is imported by client components
// (to render forms) and by server code (to build parameterised SQL). Only
// identifiers from this registry may ever be interpolated into SQL.

export type FieldType =
  | 'text'
  | 'textarea'
  | 'number'
  | 'boolean'
  | 'select'
  | 'date'
  /** Same storage as text (a URL), but the admin renders an upload control. */
  | 'media';

export interface FieldDef {
  /** Database column name. */
  name: string;
  label: string;
  type: FieldType;
  required?: boolean;
  maxLength?: number;
  options?: readonly string[];
  help?: string;
  /** Show in the list table. */
  list?: boolean;
}

export interface EntityDef {
  key: string;
  table: string;
  label: string;
  singular: string;
  /** Column used as the row title in lists and delete confirmations. */
  labelField: string;
  orderBy: string;
  fields: readonly FieldDef[];
}

export const CONTENT_ENTITIES: readonly EntityDef[] = [
  {
    key: 'ventures',
    table: 'venture',
    label: 'Ventures',
    singular: 'Venture',
    labelField: 'name',
    orderBy: 'sort_order ASC, name ASC',
    fields: [
      { name: 'slug', label: 'Slug', type: 'text', required: true, maxLength: 80 },
      { name: 'name', label: 'Name', type: 'text', required: true, maxLength: 120, list: true },
      {
        name: 'kind',
        label: 'Kind',
        type: 'select',
        required: true,
        options: ['venture', 'platform'],
        list: true,
      },
      { name: 'category', label: 'Category', type: 'text', maxLength: 120, list: true },
      { name: 'stage', label: 'Stage', type: 'text', maxLength: 60, list: true },
      { name: 'summary', label: 'Summary', type: 'textarea', maxLength: 400 },
      { name: 'detail', label: 'Detail', type: 'textarea', maxLength: 2000 },
      { name: 'metric', label: 'Metric', type: 'text', maxLength: 80, list: true },
      { name: 'cta_label', label: 'CTA label', type: 'text', maxLength: 80 },
      { name: 'image_url', label: 'Image URL', type: 'media', maxLength: 500 },
      { name: 'fallback_image', label: 'Fallback image', type: 'media', maxLength: 300 },
      { name: 'icon', label: 'Icon key', type: 'text', maxLength: 40 },
      { name: 'sort_order', label: 'Sort order', type: 'number', list: true },
      { name: 'is_published', label: 'Published', type: 'boolean', list: true },
    ],
  },
  {
    key: 'insights',
    table: 'insight',
    label: 'Insights',
    singular: 'Insight',
    labelField: 'title',
    orderBy: 'published_at DESC NULLS LAST, sort_order ASC',
    fields: [
      { name: 'slug', label: 'Slug', type: 'text', required: true, maxLength: 80 },
      { name: 'title', label: 'Title', type: 'text', required: true, maxLength: 200, list: true },
      { name: 'category', label: 'Category', type: 'text', maxLength: 120, list: true },
      { name: 'read_time', label: 'Read time', type: 'text', maxLength: 80 },
      { name: 'summary', label: 'Summary', type: 'textarea', maxLength: 600 },
      { name: 'outcome', label: 'Outcome', type: 'text', maxLength: 120, list: true },
      { name: 'topic', label: 'Topic', type: 'text', maxLength: 60 },
      { name: 'body', label: 'Body', type: 'textarea', maxLength: 20000 },
      { name: 'published_at', label: 'Published at', type: 'date', list: true },
      { name: 'is_published', label: 'Published', type: 'boolean', list: true },
      { name: 'sort_order', label: 'Sort order', type: 'number' },
    ],
  },
  {
    key: 'case-studies',
    table: 'case_study',
    label: 'Case studies',
    singular: 'Case study',
    labelField: 'title',
    orderBy: 'sort_order ASC, title ASC',
    fields: [
      { name: 'slug', label: 'Slug', type: 'text', required: true, maxLength: 80 },
      { name: 'title', label: 'Title', type: 'text', required: true, maxLength: 200, list: true },
      { name: 'sector', label: 'Sector', type: 'text', maxLength: 120, list: true },
      { name: 'challenge', label: 'Challenge', type: 'textarea', maxLength: 2000 },
      { name: 'solution', label: 'Solution', type: 'textarea', maxLength: 2000 },
      { name: 'outcome', label: 'Outcome', type: 'text', maxLength: 120, list: true },
      { name: 'sort_order', label: 'Sort order', type: 'number', list: true },
      { name: 'is_published', label: 'Published', type: 'boolean', list: true },
    ],
  },
  {
    key: 'academy-tracks',
    table: 'academy_track',
    label: 'Academy tracks',
    singular: 'Academy track',
    labelField: 'title',
    orderBy: 'sort_order ASC, title ASC',
    fields: [
      { name: 'slug', label: 'Slug', type: 'text', required: true, maxLength: 80 },
      { name: 'title', label: 'Title', type: 'text', required: true, maxLength: 200, list: true },
      { name: 'description', label: 'Description', type: 'textarea', maxLength: 2000 },
      { name: 'sort_order', label: 'Sort order', type: 'number', list: true },
      { name: 'is_published', label: 'Published', type: 'boolean', list: true },
    ],
  },
  {
    key: 'partners',
    table: 'partner',
    label: 'Partners',
    singular: 'Partner',
    labelField: 'name',
    orderBy: 'sort_order ASC, name ASC',
    fields: [
      { name: 'slug', label: 'Slug', type: 'text', required: true, maxLength: 80 },
      { name: 'name', label: 'Name', type: 'text', required: true, maxLength: 120, list: true },
      { name: 'subtitle', label: 'Subtitle', type: 'text', maxLength: 160, list: true },
      { name: 'logo_url', label: 'Logo URL', type: 'media', maxLength: 500 },
      { name: 'sort_order', label: 'Sort order', type: 'number', list: true },
      { name: 'is_published', label: 'Published', type: 'boolean', list: true },
    ],
  },
  {
    key: 'impact-metrics',
    table: 'impact_metric',
    label: 'Impact metrics',
    singular: 'Impact metric',
    labelField: 'label',
    orderBy: 'sort_order ASC, label ASC',
    fields: [
      { name: 'label', label: 'Label', type: 'text', required: true, maxLength: 80, list: true },
      { name: 'value', label: 'Value', type: 'text', required: true, maxLength: 40, list: true },
      { name: 'sort_order', label: 'Sort order', type: 'number', list: true },
    ],
  },
];

export function getEntity(key: string): EntityDef | undefined {
  return CONTENT_ENTITIES.find((entity) => entity.key === key);
}

/** Columns the API is allowed to write, in registry order. */
export function writableColumns(entity: EntityDef): string[] {
  return entity.fields.map((field) => field.name);
}

