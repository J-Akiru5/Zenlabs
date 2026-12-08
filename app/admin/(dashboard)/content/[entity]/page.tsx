import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
import { getEntity } from '@/lib/content-schema';
import { listRows } from '@/lib/content-store';
import { ContentManager } from '@/components/admin/ContentManager';

export const dynamic = 'force-dynamic';

interface PageProps {
  params: Promise<{ entity: string }>;
}

export default async function AdminContentEntityPage({ params }: PageProps) {
  const { entity: key } = await params;
  const entity = getEntity(key);
  if (!entity) notFound();

  const rows = await listRows(entity);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-2">
        <Link
          href="/admin/content"
          className="inline-flex items-center gap-1.5 font-body text-xs font-semibold text-secondary hover:underline w-fit"
        >
          <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
          All content
        </Link>
        <h1 className="font-display text-2xl font-bold text-primary">{entity.label}</h1>
        <p className="font-body text-sm text-on-surface-variant">
          {entity.singular} records shown in site order.
        </p>
      </div>

      <ContentManager entity={entity} initialRows={rows} />
    </div>
  );
}
