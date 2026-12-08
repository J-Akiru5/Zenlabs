import { query } from '@/lib/db';
import { LeadTable, type AdminLead } from '@/components/admin/LeadTable';

export const dynamic = 'force-dynamic';

interface LeadRow {
  id: string;
  name: string;
  email: string;
  organization: string | null;
  topic: string | null;
  focus_track: string | null;
  message: string | null;
  variant: string;
  status: string;
  created_at: Date;
}

const dateFormat = new Intl.DateTimeFormat('en-PH', {
  dateStyle: 'medium',
  timeStyle: 'short',
  timeZone: 'Asia/Manila',
});

export default async function AdminLeadsPage() {
  const [{ rows }, { rows: countRows }] = await Promise.all([
    query<LeadRow>(
      `SELECT id, name, email::text AS email, organization, topic, focus_track, message,
              variant::text AS variant, status::text AS status, created_at
         FROM consultation
        ORDER BY created_at DESC
        LIMIT 200`
    ),
    query<{ status: string; count: string }>(
      `SELECT status::text AS status, count(*)::text AS count FROM consultation GROUP BY status`
    ),
  ]);

  const leads: AdminLead[] = rows.map((row) => ({
    id: row.id,
    name: row.name,
    email: row.email,
    organization: row.organization,
    topic: row.topic,
    focusTrack: row.focus_track,
    message: row.message,
    variant: row.variant,
    status: row.status,
    createdAt: dateFormat.format(row.created_at),
  }));

  const counts: Record<string, number> = {};
  for (const row of countRows) counts[row.status] = Number(row.count);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-1">
        <h1 className="font-display text-2xl font-bold text-primary">Consultation queue</h1>
        <p className="font-body text-sm text-on-surface-variant">
          Newest first. Status changes are recorded in the audit log.
        </p>
      </div>

      <LeadTable initialLeads={leads} initialCounts={counts} />
    </div>
  );
}
