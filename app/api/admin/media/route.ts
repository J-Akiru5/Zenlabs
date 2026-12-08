import { Buffer } from 'node:buffer';
import { NextRequest, NextResponse } from 'next/server';
import { clientIp, currentUser, jsonError } from '@/lib/api';
import { recordAudit } from '@/lib/audit';
import {
  MEDIA_MAX_BYTES,
  MEDIA_MIME_TYPES,
  detectImageMime,
  sanitiseFilename,
  storeMedia,
} from '@/lib/media';

export const dynamic = 'force-dynamic';

const ALLOWED_MIME = new Set<string>(MEDIA_MIME_TYPES);

const SVG_REASON =
  'SVG uploads are not allowed because SVG files can contain scripts (XSS risk). Upload a PNG, JPEG, WebP, AVIF, or GIF instead.';

function megabytes(bytes: number): string {
  return (bytes / (1024 * 1024)).toFixed(1);
}

export async function POST(req: NextRequest) {
  const user = await currentUser(req);
  if (!user) return jsonError(401, 'Authentication required');

  let form: FormData;
  try {
    form = await req.formData();
  } catch {
    return jsonError(400, 'Expected multipart/form-data with a "file" field.');
  }

  const file = form.get('file');
  if (!(file instanceof File)) {
    return jsonError(400, 'Attach an image in the "file" field.');
  }

  const declaredMime = (file.type || '').toLowerCase();

  // SVG must never reach storage: it is an XML document that can execute
  // scripts, and the same origin also serves the admin UI.
  if (declaredMime === 'image/svg+xml') return jsonError(415, SVG_REASON);

  if (!ALLOWED_MIME.has(declaredMime)) {
    return jsonError(
      415,
      `Unsupported image type${declaredMime ? ` "${declaredMime}"` : ''}. Allowed: PNG, JPEG, WebP, AVIF, and GIF.`
    );
  }

  if (file.size === 0) return jsonError(400, 'The uploaded file is empty.');

  if (file.size > MEDIA_MAX_BYTES) {
    return jsonError(
      413,
      `Image is too large (${megabytes(file.size)} MB). The maximum is 5 MB.`
    );
  }

  const data = Buffer.from(await file.arrayBuffer());

  // The declared size is only a hint; check the bytes we actually received.
  if (data.byteLength > MEDIA_MAX_BYTES) {
    return jsonError(413, 'Image is too large. The maximum is 5 MB.');
  }

  const detected = detectImageMime(data);
  if (!detected) {
    return jsonError(415, 'The file content is not a valid PNG, JPEG, WebP, AVIF, or GIF image.');
  }

  if (detected !== declaredMime) {
    return jsonError(
      415,
      `The declared type "${declaredMime}" does not match the file content ("${detected}").`
    );
  }

  try {
    const { row, deduplicated } = await storeMedia({
      filename: sanitiseFilename(file.name),
      mime: detected,
      data,
      uploadedBy: user.id,
    });

    await recordAudit({
      action: 'media.uploaded',
      entity: 'media',
      entityId: row.id,
      actorId: user.id,
      actorEmail: user.email,
      ip: clientIp(req),
      userAgent: req.headers.get('user-agent'),
      metadata: { filename: row.filename, mime: row.mime, size: row.size_bytes },
    });

    return NextResponse.json(
      {
        data: {
          id: row.id,
          url: `/api/media/${row.id}`,
          filename: row.filename,
          mime: row.mime,
          size: row.size_bytes,
        },
      },
      { status: deduplicated ? 200 : 201 }
    );
  } catch {
    return jsonError(503, 'Could not store the image.');
  }
}
