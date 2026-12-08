import { NextRequest, NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import { getEntity } from '@/lib/content-schema';
import {
  deleteRow,
  diffRows,
  getRow,
  isUniqueViolation,
  updateRow,
  validateInput,
} from '@/lib/content-store';
import { clientIp, currentUser, jsonError, readJson } from '@/lib/api';
import { recordAudit } from '@/lib/audit';

export const dynamic = 'force-dynamic';

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

interface RouteContext {
  params: Promise<{ entity: string; id: string }>;
}

export async function GET(req: NextRequest, context: RouteContext) {
  const user = await currentUser(req);
  if (!user) return jsonError(401, 'Authentication required');

  const { entity: key, id } = await context.params;
  const entity = getEntity(key);
  if (!entity) return jsonError(404, 'Unknown content type');
  if (!UUID.test(id)) return jsonError(400, 'Invalid id');

  try {
    const row = await getRow(entity, id);
    if (!row) return jsonError(404, 'Record not found');
    return NextResponse.json({ data: row });
  } catch {
    return jsonError(503, 'Could not load the record');
  }
}

export async function PATCH(req: NextRequest, context: RouteContext) {
  const user = await currentUser(req);
  if (!user) return jsonError(401, 'Authentication required');

  const { entity: key, id } = await context.params;
  const entity = getEntity(key);
  if (!entity) return jsonError(404, 'Unknown content type');
  if (!UUID.test(id)) return jsonError(400, 'Invalid id');

  const body = await readJson(req);
  if (!body) return jsonError(400, 'Expected a JSON object body');

  const { values, errors } = validateInput(entity, body, 'update');
  if (Object.keys(errors).length > 0) {
    return jsonError(422, 'Please correct the highlighted fields.', errors);
  }

  if (Object.keys(values).length === 0) {
    return jsonError(400, 'No editable fields supplied');
  }

  try {
    const before = await getRow(entity, id);
    if (!before) return jsonError(404, 'Record not found');

    const after = await updateRow(entity, id, values);
    if (!after) return jsonError(404, 'Record not found');

    const changes = diffRows(entity, before, after);
    if (Object.keys(changes).length > 0) {
      await recordAudit({
        action: 'content.updated',
        entity: key,
        entityId: id,
        actorId: user.id,
        actorEmail: user.email,
        ip: clientIp(req),
        userAgent: req.headers.get('user-agent'),
        metadata: { label: after[entity.labelField] ?? null, changed: changes },
      });
    }

    revalidatePath('/');
    revalidatePath('/platform');

    return NextResponse.json({ data: after, changed: Object.keys(changes) });
  } catch (error) {
    if (isUniqueViolation(error)) {
      return jsonError(409, 'That slug is already in use.');
    }
    return jsonError(503, 'Could not update the record');
  }
}

export async function DELETE(req: NextRequest, context: RouteContext) {
  const user = await currentUser(req);
  if (!user) return jsonError(401, 'Authentication required');

  const { entity: key, id } = await context.params;
  const entity = getEntity(key);
  if (!entity) return jsonError(404, 'Unknown content type');
  if (!UUID.test(id)) return jsonError(400, 'Invalid id');

  try {
    const before = await getRow(entity, id);
    if (!before) return jsonError(404, 'Record not found');

    const deleted = await deleteRow(entity, id);
    if (!deleted) return jsonError(404, 'Record not found');

    await recordAudit({
      action: 'content.deleted',
      entity: key,
      entityId: id,
      actorId: user.id,
      actorEmail: user.email,
      ip: clientIp(req),
      userAgent: req.headers.get('user-agent'),
      metadata: { label: before[entity.labelField] ?? null },
    });

    revalidatePath('/');
    revalidatePath('/platform');

    return NextResponse.json({ ok: true, id });
  } catch {
    return jsonError(503, 'Could not delete the record');
  }
}
