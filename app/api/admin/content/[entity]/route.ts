import { NextRequest, NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import { getEntity } from '@/lib/content-schema';
import { createRow, isUniqueViolation, listRows, validateInput } from '@/lib/content-store';
import { clientIp, currentUser, jsonError, readJson } from '@/lib/api';
import { recordAudit } from '@/lib/audit';

export const dynamic = 'force-dynamic';

interface RouteContext {
  params: Promise<{ entity: string }>;
}

export async function GET(req: NextRequest, context: RouteContext) {
  const user = await currentUser(req);
  if (!user) return jsonError(401, 'Authentication required');

  const { entity: key } = await context.params;
  const entity = getEntity(key);
  if (!entity) return jsonError(404, 'Unknown content type');

  try {
    return NextResponse.json({ data: await listRows(entity) });
  } catch {
    return jsonError(503, 'Could not load content');
  }
}

export async function POST(req: NextRequest, context: RouteContext) {
  const user = await currentUser(req);
  if (!user) return jsonError(401, 'Authentication required');

  const { entity: key } = await context.params;
  const entity = getEntity(key);
  if (!entity) return jsonError(404, 'Unknown content type');

  const body = await readJson(req);
  if (!body) return jsonError(400, 'Expected a JSON object body');

  const { values, errors } = validateInput(entity, body, 'create');
  if (Object.keys(errors).length > 0) {
    return jsonError(422, 'Please correct the highlighted fields.', errors);
  }

  try {
    const row = await createRow(entity, values);

    await recordAudit({
      action: 'content.created',
      entity: key,
      entityId: String(row.id),
      actorId: user.id,
      actorEmail: user.email,
      ip: clientIp(req),
      userAgent: req.headers.get('user-agent'),
      metadata: { label: row[entity.labelField] ?? null },
    });

    revalidatePath('/');
    revalidatePath('/platform');

    return NextResponse.json({ data: row }, { status: 201 });
  } catch (error) {
    if (isUniqueViolation(error)) {
      return jsonError(409, 'That slug is already in use.');
    }
    return jsonError(503, 'Could not create the record');
  }
}
