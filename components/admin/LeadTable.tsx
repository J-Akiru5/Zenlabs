'use client';

import { useMemo, useState } from 'react';

export interface AdminLead {
  id: string;
  name: string;
  email: string;
  organization: string | null;
  topic: string | null;
  focusTrack: string | null;
  message: string | null;
  variant: string;
  status: string;
  createdAt: string;
}

const STATUSES = ['new', 'contacted', 'qualified', 'archived'] as const;

const STATUS_STYLES: Record<string, string> = {
  new: 'bg-sky-light text-secondary border-secondary/30',
  contacted: 'bg-surface-container text-on-surface border-outline',
  qualified: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  archived: 'bg-surface-container-high text-text-muted border-outline',
};

interface LeadTableProps {
  initialLeads: AdminLead[];
  initialCounts: Record<string, number>;
}

export function LeadTable({ initialLeads, initialCounts }: LeadTableProps) {
  const [leads, setLeads] = useState<AdminLead[]>(initialLeads);
  const [error, setError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [filter, setFilter] = useState<string>('all');

  const counts = useMemo(() => {
    const next: Record<string, number> = { ...initialCounts };
    const local: Record<string, number> = {};
    for (const lead of leads) local[lead.status] = (local[lead.status] ?? 0) + 1;
    return { ...next, ...local };
  }, [leads, initialCounts]);

  const visible = filter === 'all' ? leads : leads.filter((lead) => lead.status === filter);

  const updateStatus = async (lead: AdminLead, status: string) => {
    if (lead.status === status) return;

    const previous = lead.status;
    setBusyId(lead.id);
    setError(null);
    setLeads((rows) => rows.map((row) => (row.id === lead.id ? { ...row, status } : row)));

    try {
      const response = await fetch(`/api/admin/consultations/${lead.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      });

      if (!response.ok) {
        const payload = await response.json().catch(() => null);
        setError(payload?.error ?? 'Could not update this lead.');
        setLeads((rows) =>
          rows.map((row) => (row.id === lead.id ? { ...row, status: previous } : row))
        );
      }
    } catch {
      setError('Network error — the lead was not updated.');
      setLeads((rows) =>
        rows.map((row) => (row.id === lead.id ? { ...row, status: previous } : row))
      );
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => setFilter('all')}
          className={`px-3 py-1.5 rounded font-body text-xs font-semibold border transition-colors ${
            filter === 'all'
              ? 'bg-primary text-on-primary border-primary'
              : 'bg-surface text-on-surface border-border hover:bg-surface-container'
          }`}
        >
          All ({leads.length})
        </button>
        {STATUSES.map((status) => (
          <button
            key={status}
            type="button"
            onClick={() => setFilter(status)}
            className={`px-3 py-1.5 rounded font-body text-xs font-semibold border capitalize transition-colors ${
              filter === status
                ? 'bg-primary text-on-primary border-primary'
                : 'bg-surface text-on-surface border-border hover:bg-surface-container'
            }`}
          >
            {status} ({counts[status] ?? 0})
          </button>
        ))}
      </div>

      {error && (
        <p role="alert" className="text-sm font-medium text-red-600">
          {error}
        </p>
      )}

      {visible.length === 0 ? (
        <p className="font-body text-sm text-text-muted py-8 text-center">
          No consultations in this view.
        </p>
      ) : (
        <ul className="flex flex-col gap-3">
          {visible.map((lead) => (
            <li
              key={lead.id}
              className="bg-surface border border-border rounded-lg p-4 flex flex-col gap-3"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="flex flex-col">
                  <span className="font-display text-base font-bold text-primary">{lead.name}</span>
                  <a
                    href={`mailto:${lead.email}`}
                    className="font-body text-sm text-secondary hover:underline"
                  >
                    {lead.email}
                  </a>
                  {lead.organization && (
                    <span className="font-body text-sm text-on-surface-variant">
                      {lead.organization}
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  <span
                    className={`px-2 py-1 rounded border font-body text-xs font-semibold capitalize ${
                      STATUS_STYLES[lead.status] ?? STATUS_STYLES.new
                    }`}
                  >
                    {lead.status}
                  </span>
                  <select
                    aria-label={`Change status for ${lead.name}`}
                    value={lead.status}
                    disabled={busyId === lead.id}
                    onChange={(event) => updateStatus(lead, event.target.value)}
                    className="bg-surface border border-border rounded px-2 py-1 font-body text-xs text-on-surface disabled:opacity-60"
                  >
                    {STATUSES.map((status) => (
                      <option key={status} value={status}>
                        {status}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {lead.message && (
                <p className="font-body text-sm text-on-surface-variant leading-relaxed whitespace-pre-line">
                  {lead.message}
                </p>
              )}

              <div className="flex flex-wrap items-center gap-3 font-mono text-[11px] text-text-muted">
                <span>{lead.createdAt}</span>
                <span aria-hidden="true">·</span>
                <span>{lead.variant}</span>
                {lead.topic && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span>{lead.topic}</span>
                  </>
                )}
                {lead.focusTrack && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span>{lead.focusTrack}</span>
                  </>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
