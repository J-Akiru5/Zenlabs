'use client';

import { useRef, useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  Award,
  BarChart3,
  Bot,
  Brain,
  Briefcase,
  Building2,
  Check,
  CheckCircle2,
  Cloud,
  Code2,
  Compass,
  Cpu,
  Database,
  FileSpreadsheet,
  GraduationCap,
  Layers,
  Mail,
  MapPin,
  MessageSquare,
  Microscope,
  Network,
  Package,
  Presentation,
  RefreshCw,
  Rocket,
  ScanText,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  Sprout,
  Terminal,
  TrendingUp,
  Users,
  Wallet,
  Workflow,
  Clock,
} from 'lucide-react';
import { BuligDashboard } from '@/components/BuligDashboard';
import { ConsultationForm } from '@/components/ConsultationForm';
import { gsap, ScrollTrigger, useGSAP } from '@/components/anim/gsap';
import {
  MOTION_QUERY,
  REDUCED_MOTION_QUERY,
  useSectionReveals,
} from '@/components/anim/useSectionReveals';
import {
  ACADEMY_TRACKS,
  ECOSYSTEM_PARTNERS,
  ENTERPRISE_AI_APPLICATIONS,
  FIELD_CASE_STUDIES,
  IMPACT_METRICS,
  IMPLEMENTATION_STAGES,
  PLATFORM_VENTURES,
  type VentureCardItem,
} from '@/lib/zenlabs-data';
import { DEFAULT_CONTACT, type ContactSettings } from '@/lib/settings-schema';

type VentureFilter = 'all' | 'live' | 'incubation';

type CaseStudyItem = (typeof FIELD_CASE_STUDIES)[number];
type AcademyTrackItem = (typeof ACADEMY_TRACKS)[number];
type PartnerItem = (typeof ECOSYSTEM_PARTNERS)[number];
type ImpactMetricItem = (typeof IMPACT_METRICS)[number];

interface FlagshipPlatformSectionsProps {
  ventures?: VentureCardItem[];
  caseStudies?: CaseStudyItem[];
  academyTracks?: AcademyTrackItem[];
  partners?: PartnerItem[];
  impactMetrics?: ImpactMetricItem[];
  contact?: ContactSettings;
}

function getCapabilityIcon(index: number) {
  const icons = [Package, FileSpreadsheet, BarChart3, Brain, Workflow, Layers];
  const Icon = icons[index % icons.length];
  return <Icon className="w-5 h-5" aria-hidden="true" />;
}

function getAiAppIcon(index: number) {
  const icons = [
    Bot,
    ScanText,
    Wallet,
    MessageSquare,
    TrendingUp,
    Workflow,
    BarChart3,
    Database,
  ];
  const Icon = icons[index % icons.length];
  return <Icon className="w-5 h-5 text-secondary" aria-hidden="true" />;
}

function getPartnerIcon(index: number) {
  const icons = [Microscope, Building2, GraduationCap, Cloud, Cpu];
  const Icon = icons[index % icons.length];
  return <Icon className="w-6 h-6 text-secondary" aria-hidden="true" />;
}

export function FlagshipPlatformSections({
  ventures = PLATFORM_VENTURES,
  caseStudies = FIELD_CASE_STUDIES,
  academyTracks = ACADEMY_TRACKS,
  partners = ECOSYSTEM_PARTNERS,
  impactMetrics = IMPACT_METRICS,
  contact = DEFAULT_CONTACT,
}: FlagshipPlatformSectionsProps) {
  const [ventureFilter, setVentureFilter] = useState<VentureFilter>('all');
  const [cohortReserved, setCohortReserved] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const ventureGridRef = useRef<HTMLDivElement>(null);
  const venturesRevealed = useRef(false);

  useSectionReveals(rootRef);

  // The venture grid is filtered at runtime, so it cannot use a one-shot
  // scroll reveal: newly mounted cards would stay hidden. This hook reveals
  // the grid on first scroll and re-staggers it whenever the filter changes.
  useGSAP(
    () => {
      const grid = ventureGridRef.current;
      if (!grid) return;

      const mm = gsap.matchMedia();

      mm.add(MOTION_QUERY, () => {
        const cards = Array.from(grid.querySelectorAll<HTMLElement>('[data-venture-card]'));
        if (!cards.length) return;

        if (venturesRevealed.current) {
          gsap.fromTo(
            cards,
            { opacity: 0, y: 14 },
            {
              opacity: 1,
              y: 0,
              duration: 0.45,
              ease: 'power2.out',
              stagger: 0.06,
              overwrite: true,
            }
          );
          // A different filter changes the grid height, which moves every
          // ScrollTrigger below this section.
          ScrollTrigger.refresh();
          return;
        }

        gsap.fromTo(
          cards,
          { opacity: 0, y: 14 },
          {
            opacity: 1,
            y: 0,
            duration: 0.55,
            ease: 'power2.out',
            stagger: 0.07,
            overwrite: true,
            scrollTrigger: {
              trigger: grid,
              start: 'top 80%',
              once: true,
              onEnter: () => {
                venturesRevealed.current = true;
              },
              onRefresh: (self) => {
                if (self.progress > 0) {
                  venturesRevealed.current = true;
                  self.animation?.play();
                }
              },
            },
          }
        );
      });

      mm.add(REDUCED_MOTION_QUERY, () => {
        venturesRevealed.current = true;
        const cards = Array.from(grid.querySelectorAll<HTMLElement>('[data-venture-card]'));
        if (cards.length) {
          gsap.set(cards, {
            opacity: 1,
            y: 0,
            clearProps: 'transform',
          });
        }
      });

      return () => mm.revert();
    },
    { scope: ventureGridRef, dependencies: [ventureFilter], revertOnUpdate: true }
  );

  const filteredVentures = ventures.filter((v) => {
    if (ventureFilter === 'all') return true;
    if (ventureFilter === 'live') return v.stage === 'Commercial' || v.stage === 'Active';
    return v.stage === 'Incubation' || v.stage === 'Beta' || v.stage === 'Pilot';
  });

  return (
    <div ref={rootRef} className="flex flex-col">
      {/* 1. PLATFORM HERO SECTION */}
      <section className="w-full bg-surface bg-grid-architectural border-b border-border py-16 lg:py-24">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-7 flex flex-col gap-6">
              <span
                data-hero-item
                className="font-body text-xs sm:text-sm font-semibold text-secondary"
              >
                Iloilo-based Â· Philippine-built Â· Built for real-world business
              </span>

              <h1
                data-hero-item
                className="font-display text-4xl sm:text-5xl lg:text-[54px] font-extrabold text-primary tracking-tight leading-[1.08] text-balance"
              >
                Technology That <span className="text-secondary">Works for Business.</span>
              </h1>

              <p
                data-hero-item
                className="font-body text-lg text-text-secondary max-w-2xl leading-relaxed"
              >
                ZenLabs builds AI-powered systems, business automation, and digital ventures that
                help organizations work smarter, grow faster, and create measurable impact across
                the Philippines.
              </p>

              <div data-hero-item className="flex flex-wrap items-center gap-4 pt-2">
                <a
                  href="#bulig-flagship"
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded bg-primary hover:bg-primary-hover text-on-primary font-body text-sm font-semibold transition-colors duration-150 whitespace-nowrap"
                >
                  <span>Explore Bulig.ai</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </a>
                <a
                  href="#contact-conversion"
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded bg-surface border border-outline hover:bg-surface-dim text-primary font-body text-sm font-semibold transition-colors duration-150 whitespace-nowrap"
                >
                  <span>Talk to ZenLabs</span>
                  <MessageSquare className="w-4 h-4 text-secondary" aria-hidden="true" />
                </a>
                <Link
                  href="/"
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-secondary hover:text-primary transition-colors px-2 py-2 whitespace-nowrap"
                >
                  <span>Corporate Overview</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </Link>
              </div>

              <div
                data-hero-item
                className="pt-4 border-t border-border flex flex-col gap-1"
              >
                <span className="font-body text-xs font-semibold text-text-muted">
                  Institutional &amp; Industry Trust
                </span>
                <p className="font-body text-sm text-on-surface-variant">
                  Trusted by Regional MSMEs, Cooperatives, Local Government Units &amp; Academic
                  Innovators in Visayas and beyond.
                </p>
              </div>
            </div>

            {/* Right: Connected Business Ecosystem Matrix */}
            <div data-hero-item className="lg:col-span-5">
              <div
                data-float
                className="rounded-xl bg-surface border border-border p-6 shadow-md flex flex-col gap-4"
              >
                <div className="flex items-center justify-between pb-4 border-b border-border">
                  <span className="font-display text-sm font-bold text-primary">
                    Connected Enterprise Architecture
                  </span>
                  <span className="font-body text-xs font-semibold text-secondary">
                    Multi-Branch Sync
                  </span>
                </div>

                <div className="flex flex-col gap-3">
                  <div className="flex items-center justify-between p-3.5 rounded-lg bg-surface-dim border border-border">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded bg-primary text-on-primary flex items-center justify-center shrink-0">
                        <Bot className="w-4 h-4" aria-hidden="true" />
                      </div>
                      <div className="flex flex-col">
                        <span className="font-display text-sm font-bold text-primary">
                          Bulig.ai Copilot &amp; ERP
                        </span>
                        <span className="font-body text-xs text-on-surface-variant">
                          Core Operations Engine
                        </span>
                      </div>
                    </div>
                    <span className="font-mono text-xs font-semibold text-secondary tabular-nums">
                      +28% Efficiency
                    </span>
                  </div>

                  <div className="flex items-center justify-between p-3.5 rounded-lg bg-surface-dim border border-border">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded bg-secondary text-on-secondary flex items-center justify-center shrink-0">
                        <Wallet className="w-4 h-4" aria-hidden="true" />
                      </div>
                      <div className="flex flex-col">
                        <span className="font-display text-sm font-bold text-primary">
                          Financial Pipeline
                        </span>
                        <span className="font-body text-xs text-on-surface-variant">
                          Automated BIR &amp; Invoice Sync
                        </span>
                      </div>
                    </div>
                    <span className="font-body text-xs font-semibold text-primary">Audit Ready</span>
                  </div>

                  <div className="flex items-center justify-between p-3.5 rounded-lg bg-surface-dim border border-border">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded bg-primary text-on-primary flex items-center justify-center shrink-0">
                        <Network className="w-4 h-4" aria-hidden="true" />
                      </div>
                      <div className="flex flex-col">
                        <span className="font-display text-sm font-bold text-primary">
                          Multi-Branch Ledger
                        </span>
                        <span className="font-body text-xs text-on-surface-variant">
                          Panay, Negros, Luzon Hubs
                        </span>
                      </div>
                    </div>
                    <span className="font-mono text-xs font-semibold text-secondary tabular-nums">
                      6 Hubs Synced
                    </span>
                  </div>

                  <div className="flex items-center justify-between p-3.5 rounded-lg bg-sky-light/50 border border-border">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded bg-surface text-primary border border-border flex items-center justify-center shrink-0">
                        <Users className="w-4 h-4" aria-hidden="true" />
                      </div>
                      <div className="flex flex-col">
                        <span className="font-display text-sm font-bold text-primary">
                          Human Decision Makers
                        </span>
                        <span className="font-body text-xs text-on-surface-variant">
                          Executive &amp; Branch Oversight
                        </span>
                      </div>
                    </div>
                    <span className="font-body text-xs font-semibold text-primary">
                      Human-in-the-Loop
                    </span>
                  </div>
                </div>

                <div className="pt-3 border-t border-border flex items-center justify-between text-xs text-on-surface-variant">
                  <span>Western Visayas &amp; National Operations</span>
                  <span className="font-mono font-semibold text-primary tabular-nums">
                    99.9% Uptime
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. VENTURE STUDIO MODEL (DISCOVER / BUILD / SCALE) */}
      <section className="w-full bg-surface-dim border-b border-border py-20 lg:py-24">
        <div className="max-w-7xl mx-auto px-6 flex flex-col gap-12">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div data-reveal-group className="max-w-2xl flex flex-col gap-3">
              <span data-reveal-item className="font-body text-xs font-semibold text-secondary">
                Venture Studio Framework
              </span>
              <h2
                data-reveal-item
                className="font-display text-3xl lg:text-[40px] font-bold text-primary leading-[1.12] text-balance"
              >
                From Business Problem to Working Technology.
              </h2>
              <p
                data-reveal-item
                className="font-body text-base lg:text-lg text-on-surface-variant leading-relaxed"
              >
                We bridge high-conviction strategic advisory, modern full-stack engineering, and
                venture incubation under one institutional roof.
              </p>
            </div>
            <span
              data-reveal
              className="font-body text-sm font-semibold text-primary bg-surface border border-border px-4 py-2 rounded self-start lg:self-auto whitespace-nowrap"
            >
              Stage-Gate Iterative Delivery
            </span>
          </div>

          <div
            data-reveal-group
            data-reveal-stagger="0.12"
            className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch"
          >
            {[
              {
                stage: 'Stage 01',
                title: 'Discover',
                subtitle: 'Understand the business problem.',
                icon: Compass,
                desc: 'We run operational diagnostics, shadow employee workflows, audit bottleneck ledgers, and establish ROI feasibility before writing code.',
                items: [
                  'Operational Workflow Audit',
                  'Bottleneck & Cost Analysis',
                  'Tech Stack Architecture',
                ],
                deliverable: 'Blueprint & Specs',
              },
              {
                stage: 'Stage 02',
                title: 'Build',
                subtitle: 'Design and develop the right technology.',
                icon: Code2,
                desc: 'We design purpose-built AI agents, resilient relational architectures, cloud microservices, and workflows tailored to Philippine enterprises.',
                items: [
                  'Custom AI Business Copilots',
                  'Enterprise ERP Integration',
                  'Philippine Tax/BIR Automation',
                ],
                deliverable: 'Working Production Platform',
              },
              {
                stage: 'Stage 03',
                title: 'Scale',
                subtitle: 'Deploy, improve, and grow the solution.',
                icon: TrendingUp,
                desc: 'We manage production rollout, team retraining via ZenLabs Academy, ongoing telemetry review, and regional branch scaling.',
                items: [
                  'Staff Adoption Bootcamps',
                  'Continuous Performance Tuning',
                  'Commercial Venture Incubation',
                ],
                deliverable: 'Sustainable Business Growth',
              },
            ].map((card) => {
              const Icon = card.icon;
              return (
                <article
                  key={card.stage}
                  data-reveal-item
                  className="bg-surface border border-border rounded-lg p-7 flex flex-col justify-between gap-6 h-full"
                >
                  <div className="flex flex-col gap-5">
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-xs font-bold text-secondary">
                        {card.stage}
                      </span>
                      <Icon className="w-6 h-6 text-primary" aria-hidden="true" />
                    </div>
                    <div>
                      <h3 className="font-display text-2xl font-bold text-primary mb-1">
                        {card.title}
                      </h3>
                      <p className="font-body text-sm font-semibold text-secondary mb-3">
                        {card.subtitle}
                      </p>
                      <p className="font-body text-sm text-on-surface-variant leading-relaxed">
                        {card.desc}
                      </p>
                    </div>
                    <ul className="flex flex-col gap-2 pt-3 border-t border-border text-sm text-text-secondary">
                      {card.items.map((item) => (
                        <li key={item} className="flex items-center gap-2">
                          <Check className="w-4 h-4 text-secondary shrink-0" aria-hidden="true" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div className="pt-3 border-t border-border-subtle font-body text-xs font-semibold text-text-muted">
                    Deliverable: {card.deliverable}
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* 3. FLAGSHIP SOLUTION â€” BULIG.AI */}
      <section id="bulig-flagship" className="w-full bg-surface border-b border-border py-20 lg:py-24">
        <div className="max-w-7xl mx-auto px-6 flex flex-col gap-14">
          <div
            data-reveal-group
            data-reveal-stagger="0.07"
            className="flex flex-col items-center text-center max-w-3xl mx-auto gap-3"
          >
            <span
              data-reveal-item
              className="font-body text-xs font-semibold tracking-wide text-secondary"
            >
              Flagship Enterprise Product
            </span>
            <h2
              data-reveal-item
              className="font-display text-4xl lg:text-5xl font-extrabold text-primary tracking-tight"
            >
              Meet Bulig.ai.
            </h2>
            <p
              data-reveal-item
              className="font-display text-xl font-semibold text-secondary"
            >
              Your AI-powered business engine for the modern MSME.
            </p>
            <p
              data-reveal-item
              className="font-body text-base lg:text-lg text-on-surface-variant leading-relaxed"
            >
              Bulig.ai harmonizes enterprise resource planning, automated inventory reconciliation,
              predictive cash-flow forecasting, and natural-language AI assistance into one platform
              built for Philippine business realities.
            </p>
          </div>

          {/* Interactive Bulig.ai Dashboard */}
          <BuligDashboard />

          {/* 6 Deep Capabilities */}
          <div
            data-reveal-group
            data-reveal-stagger="0.08"
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 pt-4"
          >
            {[
              {
                title: 'Sales & Multi-Branch Inventory',
                desc: 'Real-time synchronization between physical counters, warehouses, and e-commerce depots. Prevent overselling and deadstock across islands.',
              },
              {
                title: 'Philippine BIR-Ready Accounting',
                desc: 'Built-in support for Philippine tax formats, 2550M/Q generation, CAS compliance, official receipt tracking, and withholding schedules.',
              },
              {
                title: 'Executive Business Intelligence',
                desc: 'Clear telemetry designed for business owners. Monitor gross margin trends, branch profitability, and cash conversion cycles at a glance.',
              },
              {
                title: 'Contextual AI Business Copilot',
                desc: 'Ask operational questions in English, Hiligaynon, or Tagalog. Extract instant answers on suppliers, sales variances, and cost leakages.',
              },
              {
                title: 'Zero-Code Workflow Automation',
                desc: 'Trigger automated alerts on Telegram, Viber, or SMS when stock drops, purchase orders get approved, or daily reconciliation completes.',
              },
              {
                title: 'Modular Custom Business Apps',
                desc: 'Expand into logistics dispatch, kitchen display systems, membership portals, and HR timekeeping without re-platforming.',
              },
            ].map((cap, idx) => (
              <div
                key={cap.title}
                data-reveal-item
                className="p-6 rounded-lg bg-surface-dim border border-border flex flex-col gap-3"
              >
                <div
                  className={`w-10 h-10 rounded flex items-center justify-center ${
                    idx % 2 === 0
                      ? 'bg-primary text-on-primary'
                      : 'bg-secondary text-on-secondary'
                  }`}
                >
                  {getCapabilityIcon(idx)}
                </div>
                <h3 className="font-display text-lg font-bold text-primary">{cap.title}</h3>
                <p className="font-body text-sm text-on-surface-variant leading-relaxed">
                  {cap.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 4. DIGITAL TRANSFORMATION & PRACTICAL AI */}
      <section id="practical-ai" className="w-full bg-surface-dim border-b border-border py-20 lg:py-24">
        <div className="max-w-7xl mx-auto px-6 flex flex-col gap-14">
          <div data-reveal-group className="max-w-3xl flex flex-col gap-3">
            <span data-reveal-item className="font-body text-xs font-semibold text-secondary">
              Digital Transformation &amp; Practical AI
            </span>
            <h2
              data-reveal-item
              className="font-display text-3xl lg:text-[40px] font-bold text-primary leading-[1.12] text-balance"
            >
              AI Is More Than a Tool. It&apos;s a Business Advantage.
            </h2>
            <p
              data-reveal-item
              className="font-body text-base lg:text-lg text-on-surface-variant leading-relaxed"
            >
              We reject generic AI hype and superficial chatbots. We engineer measurable,
              deterministic intelligence directly into your core operations, accounting, and supply
              chains.
            </p>
          </div>

          {/* 5-Stage Methodology Stepper */}
          <div className="w-full p-6 lg:p-8 rounded-lg bg-surface border border-border flex flex-col gap-6">
            <span
              data-reveal
              className="font-body text-xs font-semibold text-text-muted"
            >
              Execution Lifecycle: 5-Stage Implementation Methodology
            </span>
            <div
              data-reveal-group
              data-reveal-stagger="0.07"
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4"
            >
              {IMPLEMENTATION_STAGES.map((step) => (
                <div
                  key={step.num}
                  data-reveal-item
                  className="p-4 rounded bg-surface-dim border border-border flex flex-col gap-2"
                >
                  <span className="font-mono text-xs font-bold text-secondary tabular-nums">
                    {step.num}
                  </span>
                  <h3 className="font-display text-lg font-bold text-primary">{step.title}</h3>
                  <p className="font-body text-sm text-on-surface-variant leading-relaxed">
                    {step.description}
                  </p>
                  <span className="font-body text-xs font-semibold text-text-muted mt-auto pt-2 border-t border-border-subtle">
                    {step.output}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* 8 Practical Enterprise AI Applications */}
          <div className="flex flex-col gap-6">
            <h3 data-reveal className="font-display text-2xl font-bold text-primary">
              8 Practical Enterprise AI Capabilities ZenLabs Deploys
            </h3>
            <div
              data-reveal-group
              data-reveal-stagger="0.05"
              className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5"
            >
              {ENTERPRISE_AI_APPLICATIONS.map((app, idx) => (
                <div
                  key={app.title}
                  data-reveal-item
                  className="p-5 rounded-lg bg-surface border border-border flex flex-col gap-2.5"
                >
                  {getAiAppIcon(idx)}
                  <h4 className="font-display text-base font-bold text-primary">{app.title}</h4>
                  <p className="font-body text-sm text-on-surface-variant leading-relaxed">
                    {app.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 5. VENTURE STUDIO PORTFOLIO (5 ACTIVE VENTURES + FILTER) */}
      <section id="platform-ventures" className="w-full bg-surface border-b border-border py-20 lg:py-24">
        <div className="max-w-7xl mx-auto px-6 flex flex-col gap-12">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div data-reveal-group className="max-w-2xl flex flex-col gap-3">
              <span data-reveal-item className="font-body text-xs font-semibold text-secondary">
                Venture Studio Portfolio
              </span>
              <h2
                data-reveal-item
                className="font-display text-3xl lg:text-[40px] font-bold text-primary leading-[1.12] text-balance"
              >
                We Don&apos;t Just Build Software. We Build Ventures.
              </h2>
              <p
                data-reveal-item
                className="font-body text-base lg:text-lg text-on-surface-variant leading-relaxed"
              >
                Our venture studio model co-creates, validates, funds, and spins out high-growth
                technology solutions addressing regional and national industry challenges.
              </p>
            </div>

            {/* Interactive Filter Tabs */}
            <div
              data-reveal
              role="group"
              aria-label="Filter Ventures by Stage"
              className="inline-flex items-center gap-1 p-1 bg-surface-container rounded-lg border border-border self-start lg:self-auto"
            >
              {[
                { id: 'all' as VentureFilter, label: `All (${ventures.length})` },
                { id: 'live' as VentureFilter, label: 'Commercial' },
                { id: 'incubation' as VentureFilter, label: 'Incubation & Pilot' },
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setVentureFilter(tab.id)}
                  className={`px-3.5 py-1.5 rounded-md text-xs font-semibold transition-colors duration-150 whitespace-nowrap ${
                    ventureFilter === tab.id
                      ? 'bg-surface text-primary shadow-sm'
                      : 'text-on-surface-variant hover:text-primary'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          <div
            ref={ventureGridRef}
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 items-stretch"
          >
            {filteredVentures.map((venture) => (
              <article
                key={venture.id}
                data-venture-card
                className="p-7 rounded-lg bg-surface-dim border border-border flex flex-col justify-between gap-6 h-full"
              >
                <div className="flex flex-col gap-4">
                  <div className="flex items-center justify-between gap-3">
                    <h3 className="font-display text-xl font-bold text-primary">{venture.name}</h3>
                    <span className="font-body text-xs font-semibold text-secondary">
                      {venture.stage}
                    </span>
                  </div>
                  <p className="font-body text-sm text-on-surface-variant leading-relaxed">
                    {venture.detailedDescription}
                  </p>
                  <div className="pt-4 border-t border-border flex flex-col gap-0.5">
                    <span className="font-body text-xs text-text-muted">Key Metric</span>
                    <span className="font-display text-lg font-bold text-secondary tabular-nums">
                      {venture.metric}
                    </span>
                  </div>
                </div>
                <a
                  href={venture.id === 'bulig' ? '#bulig-flagship' : '#contact-conversion'}
                  className="inline-flex items-center gap-1.5 font-body text-sm font-semibold text-secondary hover:text-primary transition-colors duration-150 self-start whitespace-nowrap"
                >
                  <span>{venture.ctaLabel}</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </a>
              </article>
            ))}

            {/* Studio Invitation Card */}
            <article
              data-venture-card
              className="p-7 rounded-lg bg-primary text-on-primary flex flex-col justify-between gap-6 h-full"
            >
              <div className="flex flex-col gap-3">
                <span className="font-body text-xs font-semibold text-accent">
                  Co-Create With ZenLabs
                </span>
                <h3 className="font-display text-2xl font-bold text-on-primary leading-snug">
                  Have a venture thesis in your industry?
                </h3>
                <p className="font-body text-sm text-sky-light leading-relaxed">
                  We partner with domain experts, regional enterprises, and founders to co-fund and
                  engineer new software ventures from ground zero.
                </p>
              </div>
              <a
                href="#contact-conversion"
                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded bg-surface text-primary hover:bg-sky-light font-body text-sm font-semibold transition-colors duration-150 whitespace-nowrap"
              >
                <span>Pitch an Enterprise Venture</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </a>
            </article>
          </div>
        </div>
      </section>

      {/* 6. STRATEGIC PILLARS */}
      <section className="w-full bg-surface-dim border-b border-border py-20 lg:py-24">
        <div className="max-w-7xl mx-auto px-6 flex flex-col gap-12">
          <div data-reveal-group className="max-w-2xl flex flex-col gap-3">
            <span data-reveal-item className="font-body text-xs font-semibold text-secondary">
              Our Conviction
            </span>
            <h2
              data-reveal-item
              className="font-display text-3xl lg:text-[40px] font-bold text-primary leading-[1.12]"
            >
              Technology With Purpose.
            </h2>
            <p
              data-reveal-item
              className="font-body text-base lg:text-lg text-on-surface-variant leading-relaxed"
            >
              We operate at the nexus of operational discipline, practical AI architecture, and
              deep regional commitment.
            </p>
          </div>

          <div
            data-reveal-group
            data-reveal-stagger="0.1"
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 items-stretch"
          >
            {[
              {
                title: 'Business-First',
                desc: 'Technology starts with unit economics, real workflow friction, and actual peopleâ€”not speculative hype. We build tools that pay for themselves.',
                icon: Briefcase,
              },
              {
                title: 'AI-Powered',
                desc: 'We turn foundation models into practical, cost-effective utilities that automate repetitive work and uncover actionable patterns.',
                icon: Brain,
              },
              {
                title: 'Locally Rooted',
                desc: 'Born and built in Iloilo City. We design with first-hand empathy for regional banking hurdles, intermittent connectivity, and BIR compliance.',
                icon: MapPin,
              },
              {
                title: 'Impact-Driven',
                desc: 'We define success by verifiable business outcomes: operational hours reclaimed, revenues unlocked, and local talent empowered.',
                icon: Sprout,
              },
            ].map((pillar) => {
              const Icon = pillar.icon;
              return (
                <article
                  key={pillar.title}
                  data-reveal-item
                  className="p-7 rounded-lg bg-surface border border-border flex flex-col gap-4 h-full"
                >
                  <div className="w-11 h-11 rounded bg-sky-light flex items-center justify-center text-primary">
                    <Icon className="w-5 h-5" aria-hidden="true" />
                  </div>
                  <h3 className="font-display text-lg font-bold text-primary">{pillar.title}</h3>
                  <p className="font-body text-sm text-on-surface-variant leading-relaxed">
                    {pillar.desc}
                  </p>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* 7. IMPACT METRICS & CASE STUDIES */}
      <section id="impact-metrics" className="w-full bg-surface border-b border-border py-20 lg:py-24">
        <div className="max-w-7xl mx-auto px-6 flex flex-col gap-16">
          {/* Quantitative Metrics Bar */}
          <div className="p-8 rounded-xl bg-surface-dim border border-border">
            <div
              data-reveal-group
              data-reveal-stagger="0.08"
              className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-8 text-center"
            >
              {impactMetrics.map((metric, idx) => (
                <div
                  key={metric.label}
                  data-reveal-item
                  className={`flex flex-col items-center gap-1 ${
                    idx === 4 ? 'col-span-2 md:col-span-1' : ''
                  }`}
                >
                  <span
                    className={`font-display text-3xl lg:text-4xl font-extrabold tabular-nums ${
                      idx % 2 === 1 ? 'text-secondary' : 'text-primary'
                    }`}
                  >
                    {metric.value}
                  </span>
                  <span className="font-body text-xs font-semibold text-on-surface-variant">
                    {metric.label}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Field Case Studies */}
          <div className="flex flex-col gap-8">
            <div data-reveal-group className="flex flex-col gap-2">
              <span data-reveal-item className="font-body text-xs font-semibold text-secondary">
                Empirical Evidence
              </span>
              <h2
                data-reveal-item
                className="font-display text-3xl lg:text-[40px] font-bold text-primary leading-[1.12]"
              >
                Validated Transformations in the Field
              </h2>
            </div>

            <div
              data-reveal-group
              data-reveal-stagger="0.1"
              className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch"
            >
              {caseStudies.map((cs) => (
                <article
                  key={cs.title}
                  data-reveal-item
                  className="p-7 rounded-lg bg-surface-dim border border-border flex flex-col justify-between gap-6 h-full"
                >
                  <div className="flex flex-col gap-4">
                    <span className="font-body text-xs font-semibold text-secondary">
                      {cs.sector}
                    </span>
                    <h3 className="font-display text-xl font-bold text-primary">{cs.title}</h3>
                    <div className="flex flex-col gap-3 pt-2">
                      <div>
                        <span className="font-body text-xs font-bold text-primary block mb-0.5">
                          The Challenge
                        </span>
                        <p className="font-body text-sm text-on-surface-variant leading-relaxed">
                          {cs.challenge}
                        </p>
                      </div>
                      <div>
                        <span className="font-body text-xs font-bold text-secondary block mb-0.5">
                          The Solution
                        </span>
                        <p className="font-body text-sm text-on-surface-variant leading-relaxed">
                          {cs.solution}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="p-4 rounded bg-surface border border-border flex items-center justify-between gap-3">
                    <div>
                      <span className="font-body text-xs text-text-muted block">Outcome</span>
                      <span className="font-display text-lg font-bold text-secondary tabular-nums">
                        {cs.outcome}
                      </span>
                    </div>
                    <CheckCircle2 className="w-5 h-5 text-secondary shrink-0" aria-hidden="true" />
                  </div>
                </article>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 8. ZENLABS ACADEMY */}
      <section id="academy" className="w-full bg-surface-dim border-b border-border py-20 lg:py-24">
        <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div data-reveal-group className="lg:col-span-6 flex flex-col gap-6">
            <span
              data-reveal-item
              className="font-body text-xs font-semibold text-secondary"
            >
              Human Capability Enablement
            </span>
            <h2
              data-reveal-item
              className="font-display text-3xl lg:text-[40px] font-bold text-primary leading-[1.12] text-balance"
            >
              Build AI Capability. Build the Future.
            </h2>
            <p
              data-reveal-item
              className="font-body text-base lg:text-lg text-on-surface-variant leading-relaxed"
            >
              Technology succeeds only when teams are empowered to use it. ZenLabs Academy delivers
              executive masterclasses, prompt engineering clinics, and transformation bootcamps.
            </p>

            <div
              data-reveal-group
              data-reveal-stagger="0.08"
              className="flex flex-col gap-4"
            >
              {academyTracks.map((track, idx) => {
                const Icons = [Award, Terminal, SlidersHorizontal];
                const Icon = Icons[idx % Icons.length];
                return (
                  <div
                    key={track.title}
                    data-reveal-item
                    className="p-4 rounded-lg bg-surface border border-border flex items-start gap-4"
                  >
                    <Icon className="w-5 h-5 text-secondary mt-0.5 shrink-0" aria-hidden="true" />
                    <div>
                      <h3 className="font-display text-base font-bold text-primary">
                        {track.title}
                      </h3>
                      <p className="font-body text-sm text-on-surface-variant mt-1 leading-relaxed">
                        {track.description}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>

            <div data-reveal className="flex flex-wrap items-center gap-4 pt-2">
              <a
                href="#contact-conversion"
                className="inline-flex items-center gap-2 px-6 py-3 rounded bg-primary hover:bg-primary-hover text-on-primary font-body text-sm font-semibold transition-colors duration-150 whitespace-nowrap"
              >
                <span>Explore Academy Tracks</span>
                <GraduationCap className="w-4 h-4" aria-hidden="true" />
              </a>
              <a
                href="#contact-conversion"
                className="inline-flex items-center gap-2 px-6 py-3 rounded bg-surface border border-outline hover:bg-surface-container text-primary font-body text-sm font-semibold transition-colors duration-150 whitespace-nowrap"
              >
                <span>Request In-House Workshop</span>
              </a>
            </div>
          </div>

          <div data-reveal className="lg:col-span-6">
            <div className="rounded-xl bg-surface border border-border p-8 shadow-sm flex flex-col gap-6">
              <div className="flex items-center justify-between pb-4 border-b border-border gap-3">
                <div className="flex items-center gap-2">
                  <Presentation className="w-5 h-5 text-secondary shrink-0" aria-hidden="true" />
                  <span className="font-display text-lg font-bold text-primary">
                    Upcoming Executive Cohort
                  </span>
                </div>
                <span className="font-body text-xs font-semibold text-secondary">
                  Open for Enrollment
                </span>
              </div>

              <div className="flex flex-col gap-2">
                <h3 className="font-display text-2xl font-bold text-primary">
                  Executive AI Mastery: Western Visayas
                </h3>
                <p className="font-body text-sm sm:text-base text-on-surface-variant leading-relaxed">
                  A 2-day intensive executive residency in Iloilo City focusing on enterprise AI
                  procurement, Data Privacy Act compliance, and practical operational deployment.
                </p>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="p-3.5 rounded bg-surface-dim border border-border">
                  <span className="font-body text-xs text-text-muted block">Format</span>
                  <span className="font-display text-sm font-bold text-primary mt-0.5 block">
                    Hybrid &amp; In-Person
                  </span>
                </div>
                <div className="p-3.5 rounded bg-surface-dim border border-border">
                  <span className="font-body text-xs text-text-muted block">Location</span>
                  <span className="font-display text-sm font-bold text-primary mt-0.5 block">
                    Iloilo City Center
                  </span>
                </div>
              </div>

              <div className="p-4 rounded bg-surface-dim border border-border flex flex-wrap items-center justify-between gap-3 text-sm">
                <span className="flex items-center gap-2 text-primary font-medium">
                  <ShieldCheck className="w-4 h-4 text-secondary shrink-0" aria-hidden="true" />
                  <span>CPD Accredited Track Â· Cohort 04</span>
                </span>
                <button
                  type="button"
                  onClick={() => setCohortReserved((prev) => !prev)}
                  className={`px-3.5 py-1.5 rounded text-xs font-semibold transition-colors duration-150 whitespace-nowrap ${
                    cohortReserved
                      ? 'bg-sky-light text-primary border border-secondary'
                      : 'bg-primary hover:bg-primary-hover text-on-primary'
                  }`}
                >
                  {cohortReserved ? 'Seat Interest Saved' : 'Reserve Cohort Seat'}
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 9. PARTNERS & ECOSYSTEM */}
      <section className="w-full bg-surface border-b border-border py-20">
        <div className="max-w-7xl mx-auto px-6 flex flex-col gap-10">
          <div
            data-reveal-group
            className="flex flex-col items-center text-center gap-2 max-w-2xl mx-auto"
          >
            <span
              data-reveal-item
              className="font-body text-xs font-semibold text-secondary"
            >
              Institutional Collaboration
            </span>
            <h2
              data-reveal-item
              className="font-display text-2xl lg:text-3xl font-bold text-primary"
            >
              Institutional &amp; Technology Ecosystem
            </h2>
            <p
              data-reveal-item
              className="font-body text-sm sm:text-base text-on-surface-variant"
            >
              Collaborating with national innovation agencies, academic research centers, and
              global cloud platforms.
            </p>
          </div>

          <div
            data-reveal-group
            data-reveal-stagger="0.06"
            className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4"
          >
            {partners.map((partner, idx) => (
              <div
                key={partner.name}
                data-reveal-item
                className="p-5 rounded-lg bg-surface-dim border border-border flex flex-col items-center justify-center text-center gap-2 min-h-[116px]"
              >
                {getPartnerIcon(idx)}
                <span className="font-display text-sm font-bold text-primary">{partner.name}</span>
                <span className="font-body text-xs text-on-surface-variant">
                  {partner.subtitle}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 10. HIGH-CONTRAST CONVERSION SECTION */}
      <section id="contact-conversion" className="w-full bg-surface-dim py-20 lg:py-24">
        <div className="max-w-7xl mx-auto px-6">
          <div className="rounded-xl bg-primary text-on-primary p-8 lg:p-14 shadow-lg grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div
              data-reveal-group
              data-reveal-stagger="0.06"
              className="lg:col-span-6 flex flex-col gap-5"
            >
              <span
                data-reveal-item
                className="font-body text-xs font-semibold text-accent"
              >
                Start the Engagement
              </span>
              <h2
                data-reveal-item
                className="font-display text-3xl lg:text-5xl font-bold leading-tight text-on-primary text-balance"
              >
                Have a Business Problem Worth Solving?
              </h2>
              <p
                data-reveal-item
                className="font-body text-base lg:text-lg text-sky-light leading-relaxed"
              >
                Let&apos;s turn it into technology that works. Partner with ZenLabs to automate
                operations, deploy custom enterprise AI systems, or co-create your next venture.
              </p>
              <div
                data-reveal-item
                className="pt-3 flex flex-col gap-3 text-sm text-sky-light"
              >
                <div className="flex items-center gap-3">
                  <MapPin className="w-4 h-4 text-accent shrink-0" aria-hidden="true" />
                  <span>Iloilo City Headquarters Â· Western Visayas, Philippines</span>
                </div>
                <div className="flex items-center gap-3">
                  <Mail className="w-4 h-4 text-accent shrink-0" aria-hidden="true" />
                  <span>
                    Direct Inquiries: <strong className="text-on-primary">zeno@zenlabs.me</strong>
                  </span>
                </div>
                <div className="flex items-center gap-3">
                  <Clock className="w-4 h-4 text-accent shrink-0" aria-hidden="true" />
                  <span>Dedicated Enterprise Advisory Team Â· 1-Business-Day Response</span>
                </div>
              </div>
            </div>

            <div className="lg:col-span-6 rounded-xl bg-surface text-on-surface p-6 sm:p-8 shadow-md">
              <ConsultationForm
              variant="platform"
              contactEmail={contact.email}
              contactCity={contact.city}
              responseHours={contact.responseHours}
            />
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

