import { NextRequest, NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { jsonError } from '@/lib/api';

export const dynamic = 'force-dynamic';

interface VentureRow {
  id: string;
  slug: string;
  name: string;
  kind: string;
  category: string | null;
  stage: string | null;
  summary: string | null;
  detail: string | null;
  metric: string | null;
  cta_label: string | null;
  image_url: string | null;
  fallback_image: string | null;
  icon: string | null;
  sort_order: number;
}

function toVenture(row: VentureRow) {
  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    kind: row.kind,
    category: row.category,
    stage: row.stage,
    summary: row.summary,
    detail: row.detail,
    metric: row.metric,
    ctaLabel: row.cta_label,
    imageUrl: row.image_url,
    fallbackImage: row.fallback_image,
    icon: row.icon,
    sortOrder: row.sort_order,
  };
}

export async function GET(req: NextRequest) {
  const kind = req.nextUrl.searchParams.get('kind');

  if (kind && kind !== 'venture' && kind !== 'platform') {
    return jsonError(400, 'kind must be "venture" or "platform"');
  }

  try {
    const { rows } = await query<VentureRow>(
      `SELECT id, slug, name, kind::text AS kind, category, stage, summary, detail,
              metric, cta_label, image_url, fallback_image, icon, sort_order
         FROM venture
        WHERE is_published
          AND ($1::text IS NULL OR kind::text = $1)
        ORDER BY sort_order, name`,
      [kind]
    );

    return NextResponse.json({ data: rows.map(toVenture) });
  } catch {
    return jsonError(503, 'Content is temporarily unavailable');
  }
}
