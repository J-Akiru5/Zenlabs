import { NextRequest, NextResponse } from 'next/server';
import { query } from '@/lib/db';
import {
  asEmail,
  asOptionalString,
  asString,
  clientIp,
  currentUser,
  jsonError,
  rateLimit,
  readJson,
} from '@/lib/api';
import { recordAudit } from '@/lib/audit';

export const dynamic = 'force-dynamic';

const STATUSES = ['new', 'contacted', 'qualified', 'archived'] as const;
type Status = (typeof STATUSES)[number];

interface ConsultationRow {
  id: string;
  name: string;
  email: string;
  organization: string | null;
  topic: string | null;
  focus_track: string | null;
  message: string | null;
  variant: string;
  status: string;
  source: string | null;
  created_at: string;
  handled_at: string | null;
}

/** Public: a visitor submits the consultation form. */
export async function POST(req: NextRequest) {
  const ip = clientIp(req);

  if (!rateLimit(`consultation:${ip ?? 'unknown'}`, 5, 10 * 60 * 1000)) {
    return jsonError(429, 'Too many requests. Please try again later.');
  }

  const body = await readJson(req);
  if (!body) return jsonError(400, 'Expected a JSON object body');

  // Honeypot: bots fill hidden fields, humans leave them empty.
  if (typeof body.website === 'string' && body.website.trim() !== '') {
    return NextResponse.json({ ok: true }, { status: 201 });
  }

  const name = asString(body.name, 120);
  const email = asEmail(body.email);
  const message = asOptionalString(body.message, 4000);
  const organization = asOptionalString(body.organization, 200);
  const topic = asOptionalString(body.topic, 60);
  const focusTrack = asOptionalString(body.focusTrack ?? body.focus_track, 60);
  const source = asOptionalString(body.source, 80);

  const variantInput = asOptionalString(body.variant, 20) ?? 'corporate';
  if (variantInput !== 'corporate' && variantInput !== 'platform') {
    return jsonError(400, 'variant must be "corporate" or "platform"');
  }
  const variant = variantInput;

  const errors: Record<string, string> = {};
  if (!name) errors.name = 'Please enter your full name.';
  if (!email) errors.email = 'Please enter a valid email address.';
  if (variant === 'corporate' && !message) {
    errors.message = 'Please share a brief note about how we can help.';
  }
  if (Object.keys(errors).length > 0) {
    return jsonError(422, 'Please correct the highlighted fields.', errors);
  }

  try {
    const { rows } = await query<{ id: string; created_at: string }>(
      `INSERT INTO consultation
         (name, email, organization, topic, focus_track, message, variant, source, ip, user_agent)
       VALUES ($1, $2, $3, $4, $5, $6, $7::contact_variant, $8, $9::inet, $10)
       RETURNING id, created_at`,
      [
        name,
        email,
        organization,
        topic,
        focusTrack,
        message,
        variant,
        source ?? 'website',
        ip,
        req.headers.get('user-agent')?.slice(0, 500) ?? null,
      ]
    );

    const created = rows[0];

    await recordAudit({
      action: 'consultation.created',
      entity: 'consultation',
      entityId: created?.id ?? null,
      ip,
      userAgent: req.headers.get('user-agent'),
      metadata: { variant, topic, source: source ?? 'website' },
    });

    return NextResponse.json(
      { ok: true, id: created?.id, createdAt: created?.created_at },
      { status: 201 }
    );
  } catch {
    return jsonError(503, 'We could not save your request. Please email zeno@zenlabs.me.');
  }
}

/** Admin: the lead queue. */
export async function GET(req: NextRequest) {
  const user = await currentUser(req);
  if (!user) return jsonError(401, 'Authentication required');

  const statusParam = req.nextUrl.searchParams.get('status');
  const status: Status | null = STATUSES.includes(statusParam as Status)
    ? (statusParam as Status)
    : null;

  const limit = Math.min(
    Math.max(Number(req.nextUrl.searchParams.get('limit') ?? 50) || 50, 1),
    100
  );
  const offset = Math.max(Number(req.nextUrl.searchParams.get('offset') ?? 0) || 0, 0);

  try {
    const { rows } = await query<ConsultationRow>(
      `SELECT id, name, email::text AS email, organization, topic, focus_track,
              message, variant::text AS variant, status::text AS status, source,
              created_at, handled_at
         FROM consultation
        WHERE ($1::text IS NULL OR status::text = $1)
        ORDER BY created_at DESC
        LIMIT $2 OFFSET $3`,
      [status, limit, offset]
    );

    const { rows: counts } = await query<{ status: string; count: string }>(
      `SELECT status::text AS status, count(*)::text AS count
         FROM consultation
        GROUP BY status`
    );

    return NextResponse.json({
      data: rows.map((row) => ({
        id: row.id,
        name: row.name,
        email: row.email,
        organization: row.organization,
        topic: row.topic,
        focusTrack: row.focus_track,
        message: row.message,
        variant: row.variant,
        status: row.status,
        source: row.source,
        createdAt: row.created_at,
        handledAt: row.handled_at,
      })),
      counts: Object.fromEntries(counts.map((c) => [c.status, Number(c.count)])),
      paging: { limit, offset },
    });
  } catch {
    return jsonError(503, 'Could not load the lead queue');
  }
}
