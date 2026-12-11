import type { MetadataRoute } from 'next';
import { query } from '@/lib/db';
import { SITE_URL } from '@/lib/seo';

/**
 * Uses the newest content edit as `lastmod` so the sitemap reflects real
 * changes. Falls back to build time when the database is unreachable.
 */
async function contentLastModified(): Promise<Date> {
  try {
    const { rows } = await query<{ last: string | null }>(
      `SELECT max(updated_at)::text AS last
         FROM (
           SELECT updated_at FROM venture
           UNION ALL SELECT updated_at FROM insight
           UNION ALL SELECT updated_at FROM case_study
         ) AS content`
    );

    const value = rows[0]?.last;
    if (!value) return new Date();
    const parsed = new Date(value);
    return Number.isNaN(parsed.getTime()) ? new Date() : parsed;
  } catch {
    return new Date();
  }
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const lastModified = await contentLastModified();

  return [
    {
      url: `${SITE_URL}/`,
      lastModified,
      changeFrequency: 'weekly',
      priority: 1,
    },
    {
      url: `${SITE_URL}/platform`,
      lastModified,
      changeFrequency: 'weekly',
      priority: 0.8,
    },
  ];
}
