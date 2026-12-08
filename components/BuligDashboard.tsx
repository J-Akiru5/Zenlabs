'use client';

import { useState } from 'react';
import {
  BadgeCheck,
  CheckCircle2,
  Download,
  MessageSquare,
  Send,
  Store,
  Terminal,
  Zap,
} from 'lucide-react';
import { BULIG_HUB_DATA, HubTelemetry } from '@/lib/zenlabs-data';

type HubId = HubTelemetry['id'];

interface CopilotEntry {
  id: string;
  query: string;
  answer: string;
  actionLabel: string;
  time: string;
}

const HUB_OPTIONS: { id: HubId; label: string }[] = [
  { id: 'iloilo', label: 'Iloilo Central Hub' },
  { id: 'bacolod', label: 'Bacolod Depot' },
  { id: 'manila', label: 'Metro Manila Hub' },
];

export function BuligDashboard() {
  const [selectedHub, setSelectedHub] = useState<HubId>('iloilo');
  const [timeframe, setTimeframe] = useState<'weekly' | 'monthly'>('weekly');
  const [customQuery, setCustomQuery] = useState('');
  const [copilotHistory, setCopilotHistory] = useState<Record<HubId, CopilotEntry | null>>({
    iloilo: null,
    bacolod: null,
    manila: null,
  });
  const [exportSuccess, setExportSuccess] = useState<string | null>(null);

  const hub = BULIG_HUB_DATA[selectedHub];
  const bars = timeframe === 'weekly' ? hub.weeklyBars : hub.monthlyBars;

  const activeEntry: CopilotEntry = copilotHistory[selectedHub] || {
    id: 'default',
    query: hub.copilotPrompt,
    answer: hub.copilotAnswer,
    actionLabel: hub.automatedAction,
    time: '09:14 AM',
  };

  const handleCopilotAsk = (promptText: string) => {
    const clean = promptText.trim();
    if (!clean) return;

    const lower = clean.toLowerCase();
    let answer = `${hub.name} reports ${hub.revenueMtd} MTD (${hub.revenueDelta}) with ${hub.inventoryIndex} inventory health and ${hub.workflowsCount} active automations.`;
    let actionLabel = 'Telemetry Snapshot Ready';

    if (lower.includes('tax') || lower.includes('bir') || lower.includes('vat')) {
      answer = `${hub.name} BIR ledger status: ${hub.taxStatus} (${hub.taxQuarter}). Output VAT and supplier 2307 schedules are reconciled for eFPS filing.`;
      actionLabel = '2550M Schedule Verified';
    } else if (lower.includes('stock') || lower.includes('reorder') || lower.includes('inventory')) {
      answer = `${hub.name} inventory health is ${hub.inventoryIndex}. ${hub.recommendation}`;
      actionLabel = 'Stock Reorder Drafted';
    } else if (lower.includes('margin') || lower.includes('revenue') || lower.includes('sales')) {
      answer = `${hub.copilotAnswer}`;
      actionLabel = hub.automatedAction;
    }

    setCopilotHistory((prev) => ({
      ...prev,
      [selectedHub]: {
        id: String(Date.now()),
        query: clean,
        answer,
        actionLabel,
        time: 'Just now',
      },
    }));
    setCustomQuery('');
  };

  const handleExportBir = () => {
    const csvRows = [
      ['Hub', 'Period', 'Revenue MTD', 'Growth', 'Inventory Health', 'BIR Status', 'Cycle'],
      [
        hub.name,
        timeframe === 'weekly' ? 'Weekly Velocity' : 'Monthly Projection',
        hub.revenueMtd,
        hub.revenueDelta,
        hub.inventoryIndex,
        hub.taxStatus,
        hub.taxQuarter,
      ],
    ];
    const csvContent = csvRows.map((row) => row.map((cell) => `"${cell}"`).join(',')).join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `bulig-bir-2550m-${hub.id}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    setExportSuccess(`Exported BIR 2550M summary CSV for ${hub.name}.`);
    setTimeout(() => setExportSuccess(null), 4000);
  };

  return (
    <div className="w-full rounded-xl bg-surface border border-border shadow-md p-5 sm:p-8 flex flex-col gap-6">
      {/* Dashboard Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-border">
        <div className="flex flex-wrap items-center gap-4">
          <div className="flex items-center gap-2">
            <Store className="w-4 h-4 text-secondary shrink-0" aria-hidden="true" />
            <label htmlFor="bulig-hub-select" className="sr-only">
              Select Regional Branch Hub
            </label>
            <select
              id="bulig-hub-select"
              value={selectedHub}
              onChange={(e) => setSelectedHub(e.target.value as HubId)}
              className="bg-surface-container border border-border rounded px-3 py-1.5 font-display text-sm font-bold text-primary focus:outline-none focus:ring-2 focus:ring-secondary"
            >
              {HUB_OPTIONS.map((opt) => (
                <option key={opt.id} value={opt.id}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>
          <span className="hidden md:inline-block text-outline">|</span>
          <span className="hidden md:inline-block font-body text-xs sm:text-sm text-on-surface-variant">
            {hub.syncStatus}
          </span>
        </div>

        <div className="flex items-center gap-3">
          <span className="hidden sm:inline-block font-body text-xs font-semibold text-secondary">
            Bulig AI Copilot Active
          </span>
          <button
            type="button"
            onClick={handleExportBir}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded bg-primary hover:bg-primary-hover text-on-primary font-body text-xs sm:text-sm font-semibold transition-colors duration-150 whitespace-nowrap"
          >
            <Download className="w-4 h-4" aria-hidden="true" />
            <span>Export BIR 2550M</span>
          </button>
        </div>
      </div>

      {exportSuccess && (
        <div
          role="status"
          className="flex items-center gap-2 px-4 py-2.5 rounded bg-sky-light text-primary text-sm font-medium"
        >
          <CheckCircle2 className="w-4 h-4 text-secondary shrink-0" aria-hidden="true" />
          <span>{exportSuccess}</span>
        </div>
      )}

      {/* 4 KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-4 rounded-lg bg-surface-dim border border-border flex flex-col justify-between gap-1">
          <span className="font-body text-xs font-semibold text-on-surface-variant">
            Total Revenue (MTD)
          </span>
          <div className="flex items-baseline justify-between gap-2 mt-1">
            <span className="font-display text-2xl font-bold text-primary tabular-nums">
              {hub.revenueMtd}
            </span>
            <span className="font-mono text-xs font-semibold text-secondary tabular-nums">
              {hub.revenueDelta}
            </span>
          </div>
          <span className="font-body text-xs text-text-muted">{hub.revenueSub}</span>
        </div>

        <div className="p-4 rounded-lg bg-surface-dim border border-border flex flex-col justify-between gap-1">
          <span className="font-body text-xs font-semibold text-on-surface-variant">
            Inventory Health Index
          </span>
          <div className="flex items-baseline justify-between gap-2 mt-1">
            <span className="font-display text-2xl font-bold text-primary tabular-nums">
              {hub.inventoryIndex}
            </span>
            <span className="font-body text-xs font-semibold text-secondary">Optimal</span>
          </div>
          <span className="font-body text-xs text-text-muted">{hub.inventorySub}</span>
        </div>

        <div className="p-4 rounded-lg bg-surface-dim border border-border flex flex-col justify-between gap-1">
          <span className="font-body text-xs font-semibold text-on-surface-variant">
            Automated Tax Filing
          </span>
          <div className="flex items-baseline justify-between gap-2 mt-1">
            <span className="font-display text-2xl font-bold text-primary">{hub.taxStatus}</span>
            <span className="font-body text-xs font-semibold text-secondary">
              {hub.taxQuarter}
            </span>
          </div>
          <span className="font-body text-xs text-text-muted">VAT &amp; Withholding generated</span>
        </div>

        <div className="p-4 rounded-lg bg-surface-dim border border-border flex flex-col justify-between gap-1">
          <span className="font-body text-xs font-semibold text-on-surface-variant">
            Autonomous Workflows
          </span>
          <div className="flex items-baseline justify-between gap-2 mt-1">
            <span className="font-display text-2xl font-bold text-primary tabular-nums">
              {hub.workflowsCount}
            </span>
            <span className="font-body text-xs font-semibold text-secondary">24/7 Engine</span>
          </div>
          <span className="font-body text-xs text-text-muted">{hub.hoursSaved}</span>
        </div>
      </div>

      {/* Main Chart + Copilot Feed */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8 flex flex-col gap-4">
          <div className="flex items-start sm:items-center gap-3 p-3.5 rounded-lg bg-sky-light/60 border border-border text-primary">
            <Zap className="w-5 h-5 text-secondary shrink-0 mt-0.5 sm:mt-0" aria-hidden="true" />
            <p className="font-body text-sm">
              <strong className="font-semibold">Bulig AI Recommendation:</strong>{' '}
              {hub.recommendation}
            </p>
          </div>

          <div className="p-5 rounded-lg bg-surface-dim border border-border flex flex-col gap-4 flex-1">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h4 className="font-display text-lg font-bold text-primary">
                  Branch Velocity &amp; Cash Flow Projection
                </h4>
                <p className="font-body text-xs text-on-surface-variant">
                  Real-time synchronized point of sale data · {hub.name}
                </p>
              </div>

              <div
                role="group"
                aria-label="Chart Timeframe"
                className="inline-flex items-center gap-1 p-1 bg-surface-container rounded-md border border-border"
              >
                <button
                  type="button"
                  onClick={() => setTimeframe('weekly')}
                  className={`px-3 py-1 rounded text-xs font-semibold transition-colors duration-150 whitespace-nowrap ${
                    timeframe === 'weekly'
                      ? 'bg-surface text-primary shadow-sm'
                      : 'text-on-surface-variant hover:text-primary'
                  }`}
                >
                  Weekly
                </button>
                <button
                  type="button"
                  onClick={() => setTimeframe('monthly')}
                  className={`px-3 py-1 rounded text-xs font-semibold transition-colors duration-150 whitespace-nowrap ${
                    timeframe === 'monthly'
                      ? 'bg-surface text-primary shadow-sm'
                      : 'text-on-surface-variant hover:text-primary'
                  }`}
                >
                  Monthly
                </button>
              </div>
            </div>

            {/* Interactive Velocity Bars */}
            <div className="w-full h-48 flex items-end justify-between gap-2 sm:gap-3 pt-6 px-1">
              {bars.map((bar) => (
                <div
                  key={bar.label}
                  className="flex-1 flex flex-col items-center gap-1.5 h-full justify-end group"
                >
                  <span className="font-mono text-[11px] text-on-surface-variant opacity-80 group-hover:opacity-100 tabular-nums">
                    {bar.amount}
                  </span>
                  <div
                    style={{ height: `${bar.pct}%` }}
                    className={`w-full rounded-t transition-all duration-200 ${
                      bar.highlight
                        ? 'bg-secondary'
                        : 'bg-sky-light border border-secondary/30 group-hover:bg-accent/40'
                    }`}
                    aria-label={`${bar.label}: ${bar.amount}`}
                  />
                  <span
                    className={`font-mono text-xs ${
                      bar.highlight ? 'text-primary font-bold' : 'text-text-muted'
                    }`}
                  >
                    {bar.label}
                  </span>
                </div>
              ))}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm text-on-surface-variant pt-3 border-t border-border">
              <span>
                Total transactions ({timeframe}):{' '}
                <strong className="text-primary tabular-nums">{hub.weeklyOrders}</strong>
              </span>
              <span className="font-mono text-xs font-semibold text-secondary tabular-nums">
                {hub.accuracyIndex}
              </span>
            </div>
          </div>
        </div>

        {/* Bulig Conversational Assistant Log */}
        <div className="lg:col-span-4 rounded-lg bg-surface-container/60 border border-border p-5 flex flex-col justify-between gap-4">
          <div className="flex flex-col gap-3.5">
            <div className="flex items-center justify-between pb-3 border-b border-border">
              <span className="font-display text-sm font-bold text-primary flex items-center gap-2">
                <MessageSquare className="w-4 h-4 text-secondary" aria-hidden="true" />
                Bulig Copilot Feed
              </span>
              <span className="font-body text-xs text-secondary font-semibold">Interactive</span>
            </div>

            <div className="flex flex-col gap-1">
              <span className="font-mono text-[11px] text-text-muted">
                Executive Query · {activeEntry.time}
              </span>
              <div className="p-3 rounded bg-surface border border-border text-sm text-primary">
                &ldquo;{activeEntry.query}&rdquo;
              </div>
            </div>

            <div className="flex flex-col gap-1">
              <span className="font-mono text-[11px] text-secondary font-semibold">
                Bulig AI Core · {hub.name}
              </span>
              <div className="p-3 rounded bg-surface-dim border border-border text-sm text-on-surface leading-relaxed">
                {activeEntry.answer}
              </div>
            </div>

            <div className="p-2.5 rounded bg-surface border border-border flex items-center justify-between text-xs">
              <div className="flex items-center gap-2">
                <BadgeCheck className="w-4 h-4 text-secondary shrink-0" aria-hidden="true" />
                <span className="font-semibold text-primary">{activeEntry.actionLabel}</span>
              </div>
              <span className="font-semibold text-secondary">Approved</span>
            </div>

            {/* Quick Prompt Buttons */}
            <div className="flex flex-wrap gap-1.5 pt-1">
              {[
                { label: 'Q3 Margins', query: 'Summarize Q3 gross margins and freight overhead' },
                { label: 'Reorder Plan', query: 'Check critical stock reorder recommendations' },
                { label: 'BIR 2550M', query: 'Verify BIR 2550M tax reconciliation status' },
              ].map((preset) => (
                <button
                  key={preset.label}
                  type="button"
                  onClick={() => handleCopilotAsk(preset.query)}
                  className="px-2.5 py-1 rounded bg-surface border border-border hover:border-secondary text-xs font-semibold text-primary transition-colors duration-150 whitespace-nowrap"
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleCopilotAsk(customQuery);
            }}
            className="pt-3 border-t border-border flex items-center gap-2"
          >
            <div className="flex-1 flex items-center gap-2 bg-surface border border-border focus-within:border-secondary rounded px-3 py-2">
              <Terminal className="w-4 h-4 text-text-muted shrink-0" aria-hidden="true" />
              <label htmlFor="bulig-copilot-input" className="sr-only">
                Ask Bulig about revenue, taxes, or stock
              </label>
              <input
                id="bulig-copilot-input"
                type="text"
                value={customQuery}
                onChange={(e) => setCustomQuery(e.target.value)}
                placeholder="Ask Bulig about revenue, taxes..."
                className="w-full bg-transparent text-xs sm:text-sm text-primary placeholder:text-text-muted focus:outline-none"
              />
            </div>
            <button
              type="submit"
              aria-label="Send query to Bulig Copilot"
              className="p-2.5 rounded bg-primary hover:bg-primary-hover text-on-primary transition-colors duration-150 shrink-0"
            >
              <Send className="w-4 h-4" aria-hidden="true" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
