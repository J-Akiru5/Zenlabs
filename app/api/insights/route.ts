import { NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { jsonError } from '@/lib/api';

export const dynamic = 'force-dynamic';

interface InsightRow {
  id: string;
  slug: string;
  category: string | null;
  read_time: string | null;
  title: string;
  summary: string | null;
  outcome: string | null;
  topic: string | null;
  published_at: string | null;
}

export async function GET() {
  try {
    const { rows } = await query<InsightRow>(
      `SELECT id, slug, category, read_time, title, summary, outcome, topic,
              published_at
         FROM insight
        WHERE is_published
        ORDER BY published_at DESC NULLS LAST, sort_order
        LIMIT 50`
    );

    return NextResponse.json({
      data: rows.map((row) => ({
        id: row.id,
        slug: row.slug,
        category: row.category,
        readTime: row.read_time,
        title: row.title,
        summary: row.summary,
        outcome: row.outcome,
        topic: row.topic,
        publishedAt: row.published_at,
      })),
    });
  } catch {
    return jsonError(503, 'Content is temporarily unavailable');
  }
}
