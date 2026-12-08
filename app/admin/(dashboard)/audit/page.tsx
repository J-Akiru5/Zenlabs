import { query } from '@/lib/db';

export const dynamic = 'force-dynamic';

interface AuditRow {
  id: string;
  actor_email: string | null;
  action: string;
  entity: string;
  entity_id: string | null;
  metadata: Record<string, unknown>;
  ip: string | null;
  created_at: Date;
}

const dateFormat = new Intl.DateTimeFormat('en-PH', {
  dateStyle: 'medium',
  timeStyle: 'medium',
  timeZone: 'Asia/Manila',
});

function actionStyle(action: string): string {
  if (action.endsWith('.failed')) return 'border-red-200 bg-red-50 text-red-700';
  if (action === 'admin.login' || action === 'admin.logout')
    return 'border-secondary/30 bg-sky-light text-secondary';
  return 'border-border bg-surface-container text-on-surface';
}

function summarise(metadata: Record<string, unknown>): string {
  const entries = Object.entries(metadata ?? {});
  if (entries.length === 0) return '—';
  return entries
    .map(([key, value]) => `${key}: ${typeof value === 'string' ? value : JSON.stringify(value)}`)
    .join(' · ');
}

export default async function AdminAuditPage() {
  const { rows } = await query<AuditRow>(
    `SELECT id::text AS id, actor_email, action, entity, entity_id, metadata,
            host(ip) AS ip, created_at
       FROM audit_log
      ORDER BY created_at DESC, id DESC
      LIMIT 150`
  );

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-1">
        <h1 className="font-display text-2xl font-bold text-primary">Audit log</h1>
        <p className="font-body text-sm text-on-surface-variant">
          Append-only record of sign-ins, failed attempts, and lead status changes. Showing the
          latest {rows.length} events.
        </p>
      </div>

      {rows.length === 0 ? (
        <p className="font-body text-sm text-text-muted py-8 text-center">
          No audit events recorded yet.
        </p>
      ) : (
        <div className="overflow-x-auto border border-border rounded-lg bg-surface">
          <table className="w-full border-collapse font-body text-sm">
            <thead>
              <tr className="bg-surface-container text-left text-xs uppercase tracking-wide text-on-surface-variant">
                <th className="px-4 py-3 font-semibold whitespace-nowrap">When</th>
                <th className="px-4 py-3 font-semibold whitespace-nowrap">Action</th>
                <th className="px-4 py-3 font-semibold whitespace-nowrap">Actor</th>
                <th className="px-4 py-3 font-semibold whitespace-nowrap">Entity</th>
                <th className="px-4 py-3 font-semibold">Details</th>
                <th className="px-4 py-3 font-semibold whitespace-nowrap">IP</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.id} className="border-t border-border-subtle align-top">
                  <td className="px-4 py-3 font-mono text-[11px] text-text-muted whitespace-nowrap">
                    {dateFormat.format(row.created_at)}
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`inline-block px-2 py-0.5 rounded border font-mono text-[11px] ${actionStyle(
                        row.action
                      )}`}
                    >
                      {row.action}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-on-surface-variant">
                    {row.actor_email ?? <span className="text-text-muted">anonymous</span>}
                  </td>
                  <td className="px-4 py-3 font-mono text-[11px] text-text-muted">
                    {row.entity}
                    {row.entity_id ? `#${row.entity_id.slice(0, 8)}` : ''}
                  </td>
                  <td className="px-4 py-3 font-body text-xs text-on-surface-variant">
                    {summarise(row.metadata)}
                  </td>
                  <td className="px-4 py-3 font-mono text-[11px] text-text-muted whitespace-nowrap">
                    {row.ip ?? '—'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
