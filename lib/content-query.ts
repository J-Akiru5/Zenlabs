// Server-only content accessors for the public marketing pages.
//
// This module imports the Postgres pool through `@/lib/db`, so it may only be
// used from server components (or other server code). Never import it from a
// component that carries the `'use client'` directive: `pg` cannot be bundled
// for the browser.
//
// Every accessor fails soft. A missing DATABASE_URL, an unreachable database,
// a connection timeout or a query error logs one warning and returns the
// corresponding static content from `lib/zenlabs-data.ts`, so the marketing
// pages still render (and `next build` still succeeds) when Postgres is down.

import { query } from '@/lib/db';
import type { VentureCardItem } from '@/lib/zenlabs-data';
import {
  ACADEMY_TRACKS,
  CORPORATE_INSIGHTS,
  CORPORATE_VENTURES,
  ECOSYSTEM_PARTNERS,
  FIELD_CASE_STUDIES,
  IMPACT_METRICS,
  PLATFORM_VENTURES,
} from '@/lib/zenlabs-data';

export type VentureKind = 'venture' | 'platform';

export type InsightItem = (typeof CORPORATE_INSIGHTS)[number];
export type CaseStudyItem = (typeof FIELD_CASE_STUDIES)[number];
export type AcademyTrackItem = (typeof ACADEMY_TRACKS)[number];
export type PartnerItem = (typeof ECOSYSTEM_PARTNERS)[number];
export type ImpactMetricItem = (typeof IMPACT_METRICS)[number];

const STAGES: readonly VentureCardItem['stage'][] = [
  'Commercial',
  'Incubation',
  'Beta',
  'Pilot',
  'Active',
];

const FALLBACK_ICONS: readonly VentureCardItem['fallbackIcon'][] = [
  'zenterra',
  'buildwise',
  'zencare',
  'ecosystem',
];

/** Warn once per source so a down database cannot flood the logs. */
const warnedScopes = new Set<string>();

function warnOnce(scope: string, error: unknown): void {
  if (warnedScopes.has(scope)) return;
  warnedScopes.add(scope);

  const detail = error instanceof Error ? error.message : String(error);
  console.warn(
    `[content-query] ${scope} unavailable; serving static fallback content. (${detail})`
  );
}

/**
 * Runs a database-backed loader and falls back to static content on any error.
 * The fallback is also used when a public table is empty, which is what a
 * database that exists but has not been seeded yet looks like.
 */
async function withFallback<T>(scope: string, run: () => Promise<T>, fallback: T): Promise<T> {
  try {
    return await run();
  } catch (error) {
    warnOnce(scope, error);
    return fallback;
  }
}

function toStage(value: string | null): VentureCardItem['stage'] {
  return STAGES.includes(value as VentureCardItem['stage'])
    ? (value as VentureCardItem['stage'])
    : 'Active';
}

function toFallbackIcon(value: string | null): VentureCardItem['fallbackIcon'] {
  return FALLBACK_ICONS.includes(value as VentureCardItem['fallbackIcon'])
    ? (value as VentureCardItem['fallbackIcon'])
    : 'ecosystem';
}

interface VentureRow {
  slug: string;
  category: string | null;
  name: string;
  stage: string | null;
  summary: string | null;
  detail: string | null;
  metric: string | null;
  cta_label: string | null;
  image_url: string | null;
  fallback_image: string | null;
  icon: string | null;
}

function mapVenture(row: VentureRow): VentureCardItem {
  return {
    id: row.slug,
    category: row.category ?? '',
    name: row.name,
    stage: toStage(row.stage),
    description: row.summary ?? '',
    detailedDescription: row.detail ?? '',
    metric: row.metric ?? '',
    ctaLabel: row.cta_label ?? '',
    image: row.image_url ?? undefined,
    fallbackImage: row.fallback_image ?? undefined,
    fallbackIcon: toFallbackIcon(row.icon),
  };
}

const VENTURE_COLUMNS =
  'slug, category, name, stage, summary, detail, metric, cta_label, image_url, fallback_image, icon';

/**
 * Published ventures ordered by the studio's `sort_order`.
 * With no `kind`, every published venture is returned in portfolio order.
 */
export async function getVentures(kind?: VentureKind): Promise<VentureCardItem[]> {
  const fallback = kind === 'venture' ? CORPORATE_VENTURES : PLATFORM_VENTURES;

  return withFallback(
    'ventures',
    async () => {
      const { rows } = kind
        ? await query<VentureRow>(
            `SELECT ${VENTURE_COLUMNS}
               FROM venture
              WHERE is_published = TRUE AND kind = $1
              ORDER BY sort_order ASC, name ASC`,
            [kind]
          )
        : await query<VentureRow>(
            `SELECT ${VENTURE_COLUMNS}
               FROM venture
              WHERE is_published = TRUE
              ORDER BY sort_order ASC, name ASC`
          );

      return rows.length > 0 ? rows.map(mapVenture) : fallback;
    },
    fallback
  );
}

interface InsightRow {
  category: string | null;
  read_time: string | null;
  title: string;
  summary: string | null;
  outcome: string | null;
  topic: string | null;
}

/** Published insights, newest first. */
export async function getInsights(): Promise<InsightItem[]> {
  return withFallback(
    'insights',
    async () => {
      const { rows } = await query<InsightRow>(
        `SELECT category, read_time, title, summary, outcome, topic
           FROM insight
          WHERE is_published = TRUE
          ORDER BY published_at DESC NULLS LAST, sort_order ASC`
      );

      return rows.length > 0
        ? rows.map((row) => ({
            category: row.category ?? '',
            readTime: row.read_time ?? '',
            title: row.title,
            summary: row.summary ?? '',
            outcome: row.outcome ?? '',
            topic: row.topic ?? '',
          }))
        : CORPORATE_INSIGHTS;
    },
    CORPORATE_INSIGHTS
  );
}

interface CaseStudyRow {
  sector: string | null;
  title: string;
  challenge: string | null;
  solution: string | null;
  outcome: string | null;
}

/** Published field case studies. */
export async function getCaseStudies(): Promise<CaseStudyItem[]> {
  return withFallback(
    'case studies',
    async () => {
      const { rows } = await query<CaseStudyRow>(
        `SELECT sector, title, challenge, solution, outcome
           FROM case_study
          WHERE is_published = TRUE
          ORDER BY sort_order ASC, title ASC`
      );

      return rows.length > 0
        ? rows.map((row) => ({
            sector: row.sector ?? '',
            title: row.title,
            challenge: row.challenge ?? '',
            solution: row.solution ?? '',
            outcome: row.outcome ?? '',
          }))
        : FIELD_CASE_STUDIES;
    },
    FIELD_CASE_STUDIES
  );
}

interface AcademyTrackRow {
  title: string;
  description: string | null;
}

/** Published ZenLabs Academy tracks. */
export async function getAcademyTracks(): Promise<AcademyTrackItem[]> {
  return withFallback(
    'academy tracks',
    async () => {
      const { rows } = await query<AcademyTrackRow>(
        `SELECT title, description
           FROM academy_track
          WHERE is_published = TRUE
          ORDER BY sort_order ASC, title ASC`
      );

      return rows.length > 0
        ? rows.map((row) => ({
            title: row.title,
            description: row.description ?? '',
          }))
        : ACADEMY_TRACKS;
    },
    ACADEMY_TRACKS
  );
}

interface PartnerRow {
  name: string;
  subtitle: string | null;
}

/** Published ecosystem partners. */
export async function getPartners(): Promise<PartnerItem[]> {
  return withFallback(
    'partners',
    async () => {
      const { rows } = await query<PartnerRow>(
        `SELECT name, subtitle
           FROM partner
          WHERE is_published = TRUE
          ORDER BY sort_order ASC, name ASC`
      );

      return rows.length > 0
        ? rows.map((row) => ({
            name: row.name,
            subtitle: row.subtitle ?? '',
          }))
        : ECOSYSTEM_PARTNERS;
    },
    ECOSYSTEM_PARTNERS
  );
}

interface ImpactMetricRow {
  value: string;
  label: string;
}

/**
 * Impact metrics. `impact_metric` has no publish flag in the schema, so every
 * row is public content.
 */
export async function getImpactMetrics(): Promise<ImpactMetricItem[]> {
  return withFallback(
    'impact metrics',
    async () => {
      const { rows } = await query<ImpactMetricRow>(
        `SELECT value, label
           FROM impact_metric
          ORDER BY sort_order ASC, label ASC`
      );

      return rows.length > 0
        ? rows.map((row) => ({ value: row.value, label: row.label }))
        : IMPACT_METRICS;
    },
    IMPACT_METRICS
  );
}
