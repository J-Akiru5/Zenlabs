import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { CONTENT_ENTITIES } from '@/lib/content-schema';
import { countRows } from '@/lib/content-store';

export const dynamic = 'force-dynamic';

export default async function AdminContentIndexPage() {
  const counts = await Promise.all(
    CONTENT_ENTITIES.map(async (entity) => {
      try {
        return { entity, count: await countRows(entity) };
      } catch {
        return { entity, count: null };
      }
    })
  );

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-1">
        <h1 className="font-display text-2xl font-bold text-primary">Content</h1>
        <p className="font-body text-sm text-on-surface-variant">
          Edit the records that back the marketing site. Every change is audited.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {counts.map(({ entity, count }) => (
          <Link
            key={entity.key}
            href={`/admin/content/${entity.key}`}
            className="group bg-surface border border-border rounded-lg p-5 flex flex-col gap-3 hover:border-secondary transition-colors"
          >
            <div className="flex items-start justify-between gap-3">
              <span className="font-display text-base font-bold text-primary">{entity.label}</span>
              <ArrowRight
                className="w-4 h-4 text-text-muted group-hover:text-secondary transition-colors"
                aria-hidden="true"
              />
            </div>
            <span className="font-mono text-2xl text-on-surface">
              {count === null ? '—' : count}
            </span>
            <span className="font-body text-xs text-text-muted">
              {count === 1 ? 'record' : 'records'}
            </span>
          </Link>
        ))}
      </div>
    </div>
  );
}
