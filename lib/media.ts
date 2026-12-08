import { createHash } from 'node:crypto';
import { query } from './db';

/** Upload cap; a 5 MB image fits comfortably inside a serverless request body. */
export const MEDIA_MAX_BYTES = 5 * 1024 * 1024;

export const MEDIA_MIME_TYPES = [
  'image/png',
  'image/jpeg',
  'image/webp',
  'image/avif',
  'image/gif',
] as const;

export type MediaMime = (typeof MEDIA_MIME_TYPES)[number];

/** Metadata row returned to the admin after an upload. Never includes the bytes. */
export interface MediaRow {
  id: string;
  filename: string;
  mime: string;
  size_bytes: number;
  checksum: string;
  created_at: Date | string;
}

/** Full asset used by the public route handler. */
export interface MediaAsset {
  id: string;
  filename: string;
  mime: string;
  sizeBytes: number;
  data: Buffer;
}

export interface StoreMediaInput {
  filename: string;
  mime: MediaMime;
  data: Buffer;
  uploadedBy: string | null;
}

export interface StoreMediaResult {
  row: MediaRow;
  deduplicated: boolean;
}

function startsWith(buffer: Buffer, bytes: readonly number[]): boolean {
  if (buffer.length < bytes.length) return false;
  return bytes.every((byte, index) => buffer[index] === byte);
}

function ascii(buffer: Buffer, start: number, end: number): string {
  return buffer.toString('latin1', start, end);
}

function isAvif(buffer: Buffer): boolean {
  if (buffer.length < 16 || ascii(buffer, 4, 8) !== 'ftyp') return false;

  const boxSize = buffer.readUInt32BE(0);
  if (boxSize < 16 || boxSize > buffer.length) return false;

  const majorBrand = ascii(buffer, 8, 12);
  if (majorBrand === 'avif' || majorBrand === 'avis') return true;

  // Compatible brands follow the 16-byte header, four bytes each.
  for (let offset = 16; offset + 4 <= boxSize; offset += 4) {
    const brand = ascii(buffer, offset, offset + 4);
    if (brand === 'avif' || brand === 'avis') return true;
  }

  return false;
}

/**
 * Sniffs the real image type from magic bytes.
 *
 * The client-supplied MIME type is only a hint; this is what the server trusts.
 * SVG is deliberately absent: it is an XML document that can carry scripts, so
 * accepting it would create a stored-XSS vector on an origin that also runs the
 * admin UI.
 */
export function detectImageMime(buffer: Buffer): MediaMime | null {
  if (startsWith(buffer, [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])) return 'image/png';
  if (startsWith(buffer, [0xff, 0xd8, 0xff])) return 'image/jpeg';
  if (startsWith(buffer, [0x47, 0x49, 0x46, 0x38])) return 'image/gif';

  if (buffer.length >= 12 && ascii(buffer, 0, 4) === 'RIFF' && ascii(buffer, 8, 12) === 'WEBP') {
    return 'image/webp';
  }

  if (isAvif(buffer)) return 'image/avif';

  return null;
}

/**
 * Reduces a client filename to `[a-z0-9._-]` and caps it at 120 characters.
 * Directory components are dropped so a name can never influence storage paths.
 */
export function sanitiseFilename(raw: string): string {
  const base = raw.split(/[\\/]/).pop() ?? '';

  const cleaned = base
    .toLowerCase()
    .replace(/[^a-z0-9._-]+/g, '-')
    .replace(/-{2,}/g, '-')
    .replace(/^[.-]+/, '')
    .replace(/[.-]+$/, '');

  return cleaned.slice(0, 120) || 'image';
}

export function checksumOf(data: Buffer): string {
  return createHash('sha256').update(data).digest('hex');
}

async function findByChecksum(checksum: string): Promise<MediaRow | null> {
  const { rows } = await query<MediaRow>(
    `SELECT id, filename, mime, size_bytes, checksum, created_at
       FROM media
      WHERE checksum = $1
      LIMIT 1`,
    [checksum]
  );
  return rows[0] ?? null;
}

/**
 * Stores an image, or returns the existing row when the same bytes were already
 * uploaded. `ON CONFLICT DO NOTHING` keeps concurrent duplicates safe; the
 * follow-up select returns whichever request won the insert.
 */
export async function storeMedia(input: StoreMediaInput): Promise<StoreMediaResult> {
  const checksum = checksumOf(input.data);
  const size = input.data.byteLength;

  const existing = await findByChecksum(checksum);
  if (existing) return { row: existing, deduplicated: true };

  const { rows } = await query<MediaRow>(
    `INSERT INTO media (filename, mime, size_bytes, checksum, data, uploaded_by)
     VALUES ($1, $2, $3, $4, $5, $6)
     ON CONFLICT (checksum) DO NOTHING
     RETURNING id, filename, mime, size_bytes, checksum, created_at`,
    [input.filename, input.mime, size, checksum, input.data, input.uploadedBy]
  );

  const inserted = rows[0];
  if (inserted) return { row: inserted, deduplicated: false };

  const raced = await findByChecksum(checksum);
  if (!raced) throw new Error('Media insert conflicted but no matching row exists');
  return { row: raced, deduplicated: true };
}

export async function getMedia(id: string): Promise<MediaAsset | null> {
  const { rows } = await query<{
    id: string;
    filename: string;
    mime: string;
    size_bytes: number;
    data: Buffer;
  }>(
    `SELECT id, filename, mime, size_bytes, data
       FROM media
      WHERE id = $1::uuid`,
    [id]
  );

  const row = rows[0];
  if (!row) return null;

  return {
    id: row.id,
    filename: row.filename,
    mime: row.mime,
    sizeBytes: row.size_bytes,
    data: row.data,
  };
}
