import { NextRequest, NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import { getSettingGroup } from '@/lib/settings-schema';
import { diffSettings, getSettings, saveSettings, validateSettings } from '@/lib/settings-store';
import { clientIp, currentUser, jsonError, readJson } from '@/lib/api';
import { recordAudit } from '@/lib/audit';

export const dynamic = 'force-dynamic';

interface RouteContext {
  params: Promise<{ key: string }>;
}

export async function GET(req: NextRequest, context: RouteContext) {
  const user = await currentUser(req);
  if (!user) return jsonError(401, 'Authentication required');

  const { key } = await context.params;
  const group = getSettingGroup(key);
  if (!group) return jsonError(404, 'Unknown settings group');

  return NextResponse.json({ group: group.key, data: await getSettings(group) });
}

export async function PUT(req: NextRequest, context: RouteContext) {
  const user = await currentUser(req);
  if (!user) return jsonError(401, 'Authentication required');

  const { key } = await context.params;
  const group = getSettingGroup(key);
  if (!group) return jsonError(404, 'Unknown settings group');

  const body = await readJson(req);
  if (!body) return jsonError(400, 'Expected a JSON object body');

  const { values, errors } = validateSettings(group, body);
  if (Object.keys(errors).length > 0) {
    return jsonError(422, 'Please correct the highlighted fields.', errors);
  }

  try {
    const { before, after } = await saveSettings(group, values);
    const changes = diffSettings(before, after);

    if (Object.keys(changes).length > 0) {
      await recordAudit({
        action: 'settings.updated',
        entity: `site_setting:${group.key}`,
        entityId: group.key,
        actorId: user.id,
        actorEmail: user.email,
        ip: clientIp(req),
        userAgent: req.headers.get('user-agent'),
        metadata: { changed: changes },
      });
    }

    revalidatePath('/');
    revalidatePath('/platform');

    return NextResponse.json({ data: after, changed: Object.keys(changes) });
  } catch {
    return jsonError(503, 'Could not save settings');
  }
}
