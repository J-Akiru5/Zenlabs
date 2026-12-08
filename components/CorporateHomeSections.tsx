'use client';

import { useRef, useState } from 'react';
import Link from 'next/link';
import {
  Activity,
  ArrowDown,
  ArrowRight,
  BadgeCheck,
  Banknote,
  BarChart3,
  Brain,
  Briefcase,
  Building,
  Building2,
  Check,
  ClipboardCheck,
  ClipboardList,
  Clock,
  Compass,
  DraftingCompass,
  ExternalLink,
  GitBranch,
  GraduationCap,
  Handshake,
  Lightbulb,
  LineChart,
  Mail,
  MapPin,
  Megaphone,
  MessageSquare,
  Network,
  Package,
  Presentation,
  RefreshCw,
  Rocket,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  Users,
  Wrench,
} from 'lucide-react';
import { ResilientImage } from '@/components/ResilientImage';
import { ConsultationForm } from '@/components/ConsultationForm';
import { useSectionReveals } from '@/components/anim/useSectionReveals';
import {
  CHANGE_MANAGEMENT_CAPABILITIES,
  CORE_DISCIPLINES,
  CORPORATE_INSIGHTS,
  CORPORATE_VENTURES,
  LOCAL_FALLBACK_ASSETS,
  STITCH_ASSETS,
  SUSTAINABILITY_PILLARS,
  TRANSFORMATION_STAGES,
  type VentureCardItem,
} from '@/lib/zenlabs-data';
import { DEFAULT_CONTACT, type ContactSettings } from '@/lib/settings-schema';

type InsightItem = (typeof CORPORATE_INSIGHTS)[number];

interface CorporateHomeSectionsProps {
  ventures?: VentureCardItem[];
  insights?: InsightItem[];
  contact?: ContactSettings;
}

function getDisciplineIcon(icon: 'strategy' | 'automation' | 'ai') {
  switch (icon) {
    case 'strategy':
      return <LineChart className="w-5 h-5 text-primary" aria-hidden="true" />;
    case 'automation':
      return <GitBranch className="w-5 h-5 text-primary" aria-hidden="true" />;
    case 'ai':
      return <Brain className="w-5 h-5 text-primary" aria-hidden="true" />;
  }
}

function getChangeIcon(index: number) {
  const icons = [
    ClipboardCheck,
    BarChart3,
    Handshake,
    Users,
    Megaphone,
    GraduationCap,
    Sparkles,
    Presentation,
    Activity,
    TrendingUp,
  ];
  const Icon = icons[index % icons.length];
  return <Icon className="w-4 h-4 text-accent shrink-0" aria-hidden="true" />;
}

function getSustainabilityIcon(icon: 'package' | 'banknote' | 'building' | 'shield') {
  switch (icon) {
    case 'package':
      return <Package className="w-5 h-5 text-secondary" aria-hidden="true" />;
    case 'banknote':
      return <Banknote className="w-5 h-5 text-secondary" aria-hidden="true" />;
    case 'building':
      return <Building className="w-5 h-5 text-secondary" aria-hidden="true" />;
    case 'shield':
      return <ShieldCheck className="w-5 h-5 text-secondary" aria-hidden="true" />;
  }
}

function getStageIcon(num: string) {
  switch (num) {
    case '01':
      return <Compass className="w-5 h-5 text-primary" aria-hidden="true" />;
    case '02':
      return <ClipboardList className="w-5 h-5 text-primary" aria-hidden="true" />;
    case '03':
      return <DraftingCompass className="w-5 h-5 text-primary" aria-hidden="true" />;
    case '04':
      return <Wrench className="w-5 h-5 text-primary" aria-hidden="true" />;
    case '05':
      return <RefreshCw className="w-5 h-5 text-primary" aria-hidden="true" />;
    case '06':
      return <ShieldCheck className="w-5 h-5 text-primary" aria-hidden="true" />;
    default:
      return <Rocket className="w-5 h-5 text-primary" aria-hidden="true" />;
  }
}

export function CorporateHomeSections({
  ventures = CORPORATE_VENTURES,
  insights = CORPORATE_INSIGHTS,
  contact = DEFAULT_CONTACT,
}: CorporateHomeSectionsProps) {
  const [selectedTopic, setSelectedTopic] = useState('strategy');
  const [activeStage, setActiveStage] = useState('01');
  const rootRef = useRef<HTMLDivElement>(null);

  useSectionReveals(rootRef);

  const handleInquiryTopic = (topic: string) => {
    setSelectedTopic(topic);
    const contactEl = document.getElementById('contact');
    if (contactEl) {
      contactEl.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div ref={rootRef} className="flex flex-col">
      {/* SECTION 1: HERO SECTION (Exact Stitch Corporate Parity) */}
      <section id="home" className="bg-surface bg-grid-architectural border-b border-border">
        <div className="max-w-7xl mx-auto px-6 py-16 lg:py-24 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-7 flex flex-col gap-6">
            <div
              data-hero-item
              className="inline-flex items-center gap-2 self-start bg-sky-light text-primary px-3.5 py-1.5 rounded"
            >
              <Network className="w-4 h-4 text-secondary shrink-0" aria-hidden="true" />
              <span className="font-body text-xs font-semibold uppercase tracking-wider text-primary">
                Technology &amp; Digital Transformation Venture Studio
              </span>
            </div>

            <h1
              data-hero-item
              className="font-display text-4xl sm:text-5xl lg:text-[56px] font-bold text-primary tracking-tight leading-[1.08] text-balance"
            >
              BUSINESS FIRST. TECHNOLOGY MADE SIMPLE.
            </h1>

            <p
              data-hero-item
              className="font-body text-lg text-text-secondary max-w-prose leading-relaxed"
            >
              We help organizations transform the way they work through practical technology,
              artificial intelligence, business automation, and people-centered change.
            </p>

            <p
              data-hero-item
              className="font-body text-base text-on-surface-variant max-w-prose leading-relaxed"
            >
              From understanding business challenges to implementing digital solutions and
              sustaining transformation, ZenLabs turns possibilities into practical results.
            </p>

            <div data-hero-item className="flex flex-wrap items-center gap-4 pt-2">
              <a
                href="#what-we-do"
                className="inline-flex items-center gap-2 bg-primary hover:bg-primary-hover text-on-primary px-6 py-3.5 rounded font-body text-sm font-semibold tracking-wide transition-colors duration-150 whitespace-nowrap"
              >
                <span>EXPLORE OUR SOLUTIONS</span>
                <ArrowDown className="w-4 h-4" aria-hidden="true" />
              </a>
              <a
                href="#contact"
                className="inline-flex items-center gap-2 bg-surface hover:bg-surface-dim text-primary border border-outline px-6 py-3.5 rounded font-body text-sm font-semibold tracking-wide transition-colors duration-150 whitespace-nowrap"
              >
                <span>START A CONVERSATION</span>
                <MessageSquare className="w-4 h-4 text-secondary" aria-hidden="true" />
              </a>
            </div>

            <div
              data-hero-item
              className="pt-4 border-t border-border flex items-center gap-3 text-sm font-semibold text-primary"
            >
              <BadgeCheck className="w-5 h-5 text-secondary shrink-0" aria-hidden="true" />
              <span>Iloilo-based. Philippine-built. Built for real-world impact.</span>
            </div>
          </div>

          <div data-hero-item className="lg:col-span-5 flex flex-col gap-4">
            <div data-float className="bg-surface border border-border rounded-lg p-3 shadow-sm">
              <div className="relative w-full h-72 sm:h-80 lg:h-96 overflow-hidden rounded">
                <ResilientImage
                  src={STITCH_ASSETS.heroEcosystem}
                  fallbackSrc={LOCAL_FALLBACK_ASSETS.heroEcosystem}
                  alt="Abstract interconnected digital business ecosystem representing people, processes, AI, data, automation, and platforms"
                  fill
                  priority
                  fallbackIcon="ecosystem"
                  fallbackLabel="ZenLabs Digital Transformation Ecosystem"
                  containerClassName="w-full h-full"
                  className="object-cover"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="bg-surface border border-border rounded p-3">
                <span className="font-body text-xs font-semibold uppercase tracking-wide text-secondary block">
                  STRATEGY
                </span>
                <span className="font-display text-sm font-bold text-primary">
                  People &amp; Process
                </span>
              </div>
              <div className="bg-surface border border-border rounded p-3">
                <span className="font-body text-xs font-semibold uppercase tracking-wide text-secondary block">
                  INTELLIGENCE
                </span>
                <span className="font-display text-sm font-bold text-primary">
                  AI &amp; Automation
                </span>
              </div>
              <div className="bg-surface border border-border rounded p-3">
                <span className="font-body text-xs font-semibold uppercase tracking-wide text-secondary block">
                  OUTCOME
                </span>
                <span className="font-display text-sm font-bold text-primary">
                  Sustainable Scale
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 2: WHO WE ARE */}
      <section id="about" className="bg-surface-dim border-b border-border">
        <div className="max-w-7xl mx-auto px-6 py-20 lg:py-24 flex flex-col gap-14">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            <div data-reveal-group className="lg:col-span-5 flex flex-col gap-3">
              <span
                data-reveal-item
                className="font-body text-xs font-semibold uppercase tracking-wider text-secondary"
              >
                Who We Are
              </span>
              <h2
                data-reveal-item
                className="font-display text-3xl lg:text-[40px] font-bold text-primary leading-[1.15] text-balance"
              >
                TECHNOLOGY IS ONLY THE BEGINNING. TRANSFORMATION IS THE GOAL.
              </h2>
            </div>

            <div data-reveal-group className="lg:col-span-7 flex flex-col gap-5">
              <p data-reveal-item className="font-body text-lg text-text-secondary leading-relaxed">
                ZenLabs is a technology and digital transformation venture studio that combines
                business strategy, artificial intelligence, software engineering, organizational
                change, and entrepreneurship.
              </p>
              <p
                data-reveal-item
                className="font-body text-base text-on-surface-variant leading-relaxed"
              >
                We help organizations move beyond fragmented systems, manual processes, and
                traditional operating models toward integrated, intelligent, and sustainable ways
                of working.
              </p>
              <div
                data-reveal-item
                className="bg-surface border border-border rounded-md p-5 flex items-center gap-4"
              >
                <Lightbulb className="w-6 h-6 text-secondary shrink-0" aria-hidden="true" />
                <p className="font-display text-lg font-semibold text-primary">
                  We start with understanding the problem, not selling the technology.
                </p>
              </div>
            </div>
          </div>

          <div
            data-reveal-group
            data-reveal-stagger="0.1"
            className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch"
          >
            <article
              data-reveal-item
              className="bg-surface border border-border rounded-lg p-7 flex flex-col gap-4 h-full"
            >
              <div className="w-11 h-11 rounded bg-sky-light flex items-center justify-center text-primary">
                <Briefcase className="w-5 h-5" aria-hidden="true" />
              </div>
              <h3 className="font-display text-xl font-bold text-primary">BUSINESS FIRST</h3>
              <p className="font-body text-base text-on-surface-variant leading-relaxed">
                Technology must address real business needs.
              </p>
            </article>

            <article
              data-reveal-item
              className="bg-surface border border-border rounded-lg p-7 flex flex-col gap-4 h-full"
            >
              <div className="w-11 h-11 rounded bg-sky-light flex items-center justify-center text-primary">
                <Users className="w-5 h-5" aria-hidden="true" />
              </div>
              <h3 className="font-display text-xl font-bold text-primary">PEOPLE-CENTERED</h3>
              <p className="font-body text-base text-on-surface-variant leading-relaxed">
                Transformation succeeds when people understand, embrace, and adopt change.
              </p>
            </article>

            <article
              data-reveal-item
              className="bg-surface border border-border rounded-lg p-7 flex flex-col gap-4 h-full"
            >
              <div className="w-11 h-11 rounded bg-sky-light flex items-center justify-center text-primary">
                <Building2 className="w-5 h-5" aria-hidden="true" />
              </div>
              <h3 className="font-display text-xl font-bold text-primary">BUILT TO LAST</h3>
              <p className="font-body text-base text-on-surface-variant leading-relaxed">
                Digital solutions must remain useful, maintainable, scalable, and sustainable.
              </p>
            </article>
          </div>
        </div>
      </section>

      {/* SECTION 3: WHAT WE DO (FIVE DISCIPLINES) */}
      <section id="what-we-do" className="bg-surface border-b border-border">
        <div className="max-w-7xl mx-auto px-6 py-20 lg:py-24 flex flex-col gap-12">
          <div data-reveal-group className="max-w-3xl flex flex-col gap-3">
            <span
              data-reveal-item
              className="font-body text-xs font-semibold uppercase tracking-wider text-secondary"
            >
              What We Do
            </span>
            <h2
              data-reveal-item
              className="font-display text-3xl lg:text-[40px] font-bold text-primary leading-[1.15] text-balance"
            >
              FIVE DISCIPLINES. ONE INTEGRATED TRANSFORMATION JOURNEY.
            </h2>
          </div>

          {/* Disciplines 01 - 03 */}
          <div
            data-reveal-group
            data-reveal-stagger="0.1"
            className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch"
          >
            {CORE_DISCIPLINES.map((discipline) => (
              <article
                key={discipline.id}
                data-reveal-item
                className="bg-surface-dim border border-border rounded-lg p-7 flex flex-col gap-5 h-full"
              >
                <div className="flex items-center justify-between">
                  <span className="font-display text-3xl font-bold text-secondary tabular-nums">
                    {discipline.id}
                  </span>
                  {getDisciplineIcon(discipline.icon)}
                </div>
                <h3 className="font-display text-xl font-bold text-primary leading-snug">
                  {discipline.title}
                </h3>
                <p className="font-body text-base text-on-surface-variant leading-relaxed">
                  {discipline.description}
                </p>
                <ul
                  data-reveal-group
                  data-reveal-stagger="0.05"
                  className="flex flex-col gap-2.5 pt-4 mt-auto border-t border-border font-body text-sm text-text-secondary"
                >
                  {discipline.items.map((item) => (
                    <li key={item} data-reveal-item className="flex items-center gap-2">
                      <Check className="w-4 h-4 text-secondary shrink-0" aria-hidden="true" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </article>
            ))}
          </div>

          {/* 04. Change Management & Organizational Transformation */}
          <article className="bg-primary text-on-primary rounded-lg p-8 lg:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div data-reveal className="lg:col-span-5 flex flex-col gap-4">
              <div className="flex items-center gap-3">
                <span className="font-display text-3xl font-bold text-accent tabular-nums">
                  04
                </span>
                <span className="font-body text-xs font-semibold uppercase tracking-wider text-sky-light">
                  Change Management &amp; Organizational Transformation
                </span>
              </div>
              <h3 className="font-display text-2xl lg:text-3xl font-bold text-on-primary leading-tight text-balance">
                TECHNOLOGY CHANGES SYSTEMS. PEOPLE MAKE TRANSFORMATION HAPPEN.
              </h3>
              <p className="font-body text-base text-sky-light leading-relaxed">
                Technology adoption requires organizational readiness, leadership commitment,
                employee participation, and continuous learning.
              </p>
              <div className="bg-primary-hover border border-secondary rounded p-4 mt-2">
                <p className="font-display text-lg font-semibold text-on-primary leading-snug">
                  &ldquo;We don&apos;t just deploy systems. We help people and organizations
                  successfully transition to new ways of working.&rdquo;
                </p>
              </div>
            </div>

            <div
              data-reveal-group
              data-reveal-stagger="0.03"
              className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-3"
            >
              {CHANGE_MANAGEMENT_CAPABILITIES.map((cap, idx) => (
                <div
                  key={cap}
                  data-reveal-item
                  className="bg-primary-hover rounded p-3.5 flex items-center gap-3"
                >
                  {getChangeIcon(idx)}
                  <span className="font-body text-sm text-on-primary">{cap}</span>
                </div>
              ))}
            </div>
          </article>

          {/* 05. Digital Sustainability */}
          <article className="bg-surface-dim border border-border rounded-lg p-8 lg:p-10 flex flex-col gap-8">
            <div
              data-reveal-group
              data-reveal-stagger="0.1"
              className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-end"
            >
              <div data-reveal-item className="lg:col-span-6 flex flex-col gap-2">
                <div className="flex items-center gap-3">
                  <span className="font-display text-3xl font-bold text-secondary tabular-nums">
                    05
                  </span>
                  <span className="font-body text-xs font-semibold uppercase tracking-wider text-secondary">
                    Digital Sustainability
                  </span>
                </div>
                <h3 className="font-display text-2xl lg:text-3xl font-bold text-primary">
                  BUILD TODAY. SUSTAIN TOMORROW.
                </h3>
              </div>
              <div data-reveal-item className="lg:col-span-6">
                <p className="font-body text-base text-on-surface-variant leading-relaxed">
                  Digital transformation should not end at implementation. ZenLabs helps
                  organizations build digital capabilities that remain relevant, accessible,
                  secure, maintainable, scalable, and economically viable over time.
                </p>
              </div>
            </div>

            <div
              data-reveal-group
              data-reveal-stagger="0.08"
              className="grid grid-cols-1 md:grid-cols-2 gap-5 items-stretch"
            >
              {SUSTAINABILITY_PILLARS.map((pillar) => (
                <div
                  key={pillar.title}
                  data-reveal-item
                  className="bg-surface border border-border rounded p-5 flex flex-col gap-2 h-full"
                >
                  {getSustainabilityIcon(pillar.icon)}
                  <h4 className="font-display text-sm font-bold text-primary tracking-wide">
                    {pillar.title}
                  </h4>
                  <p className="font-body text-sm text-on-surface-variant leading-relaxed">
                    {pillar.description}
                  </p>
                </div>
              ))}
            </div>

            <div data-reveal className="border-t border-border pt-5 flex items-center gap-3">
              <RefreshCw className="w-5 h-5 text-secondary shrink-0" aria-hidden="true" />
              <p className="font-display text-lg font-semibold text-primary">
                &ldquo;The goal is not simply to digitize an organization. It is to build its
                capacity to continuously adapt, innovate, and thrive.&rdquo;
              </p>
            </div>
          </article>
        </div>
      </section>

      {/* SECTION 4: OUR TRANSFORMATION FRAMEWORK */}
      <section id="framework" className="bg-surface-dim border-b border-border">
        <div className="max-w-7xl mx-auto px-6 py-20 lg:py-24 flex flex-col gap-12">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div data-reveal-group className="flex flex-col gap-3 max-w-2xl">
              <span
                data-reveal-item
                className="font-body text-xs font-semibold uppercase tracking-wider text-secondary"
              >
                Our Transformation Framework
              </span>
              <h2
                data-reveal-item
                className="font-display text-3xl lg:text-[40px] font-bold text-primary leading-[1.15] text-balance"
              >
                FROM BUSINESS PROBLEM TO SUSTAINABLE IMPACT.
              </h2>
            </div>
            <div
              data-reveal
              className="inline-flex items-center gap-2 bg-surface border border-border px-4 py-2 rounded self-start lg:self-auto"
            >
              <RefreshCw className="w-4 h-4 text-secondary shrink-0" aria-hidden="true" />
              <span className="font-body text-sm font-semibold text-primary whitespace-nowrap">
                Continuous 7-Stage Transformation Cycle
              </span>
            </div>
          </div>

          <div
            data-reveal-group
            data-reveal-stagger="0.06"
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5 items-stretch"
          >
            {TRANSFORMATION_STAGES.map((stage) => {
              const isSelected = activeStage === stage.num;
              return (
                <button
                  key={stage.num}
                  type="button"
                  data-reveal-item
                  onClick={() => setActiveStage(stage.num)}
                  className={`text-left rounded-lg p-6 flex flex-col gap-3 h-full border transition-colors duration-150 ${
                    isSelected
                      ? 'bg-surface border-secondary shadow-sm'
                      : 'bg-surface border-border hover:border-outline'
                  }`}
                >
                  <div className="flex items-center justify-between w-full">
                    <span className="font-display text-lg font-bold text-secondary tabular-nums">
                      {stage.num} — {stage.name}
                    </span>
                    {getStageIcon(stage.num)}
                  </div>
                  <p className="font-body text-sm text-on-surface-variant leading-relaxed">
                    {stage.description}
                  </p>
                </button>
              );
            })}

            <div
              data-reveal-item
              className="bg-primary text-on-primary rounded-lg p-6 flex flex-col justify-between gap-4 h-full"
            >
              <div className="flex items-center justify-between">
                <span className="font-body text-xs font-semibold uppercase tracking-wider text-sky-light">
                  Continuous Loop
                </span>
                <RefreshCw className="w-5 h-5 text-accent" aria-hidden="true" />
              </div>
              <p className="font-body text-sm text-sky-light leading-relaxed">
                Every stage feeds back into Discover &amp; Assess so capabilities evolve alongside
                your organization.
              </p>
              <button
                type="button"
                onClick={() => handleInquiryTopic('strategy')}
                className="inline-flex items-center gap-2 font-body text-sm font-semibold text-on-primary hover:text-accent transition-colors duration-150 self-start whitespace-nowrap"
              >
                <span>Book a Discovery Session</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 5: OUR VENTURE PORTFOLIO & EDTECH PARTNERS */}
      <section id="ventures" className="bg-surface border-b border-border">
        <div className="max-w-7xl mx-auto px-6 py-20 lg:py-24 flex flex-col gap-12">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div data-reveal-group className="max-w-3xl flex flex-col gap-3">
              <span
                data-reveal-item
                className="font-body text-xs font-semibold uppercase tracking-wider text-secondary"
              >
                Our Venture Portfolio
              </span>
              <h2
                data-reveal-item
                className="font-display text-3xl lg:text-[40px] font-bold text-primary leading-[1.15] text-balance"
              >
                WE DON&apos;T JUST BUILD TECHNOLOGY. WE BUILD VENTURES.
              </h2>
            </div>

            <Link
              href="/platform"
              data-reveal
              className="inline-flex items-center gap-2 bg-surface-dim hover:bg-surface-container border border-border text-primary px-5 py-2.5 rounded font-body text-sm font-semibold transition-colors duration-150 self-start lg:self-auto whitespace-nowrap"
            >
              <span>Explore Flagship Bulig.ai &amp; All 5 Ventures</span>
              <ArrowRight className="w-4 h-4 text-secondary" aria-hidden="true" />
            </Link>
          </div>

          <div
            data-reveal-group
            data-reveal-stagger="0.1"
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 items-stretch"
          >
            {ventures.map((venture) => {
              // `image_url` may be empty while a local fallback image is set.
              const imageSrc = venture.image ?? venture.fallbackImage;

              return (
                <article
                  key={venture.id}
                  data-reveal-item
                  className="bg-surface border border-border rounded-lg overflow-hidden flex flex-col h-full"
                >
                  <div className="relative w-full h-48 bg-surface-container">
                    {imageSrc && (
                      <ResilientImage
                        src={imageSrc}
                        fallbackSrc={venture.fallbackImage}
                        alt={`${venture.name} — ${venture.description}`}
                        fill
                        fallbackIcon={venture.fallbackIcon}
                        fallbackLabel={venture.name}
                        containerClassName="w-full h-full rounded-none border-0"
                        className="object-cover"
                      />
                    )}
                  </div>
                  <div className="p-6 flex flex-col justify-between gap-4 flex-1">
                    <div className="flex flex-col gap-2">
                      <span className="font-body text-xs font-semibold uppercase tracking-wider text-secondary">
                        {venture.category}
                      </span>
                      <h3 className="font-display text-2xl font-bold text-primary">
                        {venture.name}
                      </h3>
                      <p className="font-body text-base text-on-surface-variant leading-relaxed">
                        {venture.description}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleInquiryTopic('ventures')}
                      className="inline-flex items-center gap-1.5 font-body text-sm font-semibold text-secondary hover:text-primary transition-colors duration-150 self-start whitespace-nowrap"
                    >
                      <span>{venture.ctaLabel}</span>
                      <ArrowRight className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </div>
                </article>
              );
            })}
          </div>

          {/* Strategic Education Technology Partners */}
          <div className="bg-surface-dim border border-border rounded-lg p-8 lg:p-10 flex flex-col gap-8">
            <div
              data-reveal-group
              data-reveal-stagger="0.1"
              className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-end"
            >
              <div data-reveal-item className="lg:col-span-6 flex flex-col gap-2">
                <span className="font-body text-xs font-semibold uppercase tracking-wider text-secondary">
                  Strategic Education Technology Partners
                </span>
                <h3 className="font-display text-2xl lg:text-3xl font-bold text-primary text-balance">
                  A PARTNER OF TEACHAID &amp; FRONTLEARNERS.COM.
                </h3>
              </div>
              <div data-reveal-item className="lg:col-span-6">
                <p className="font-body text-base text-on-surface-variant leading-relaxed">
                  Together with premier education technology innovators TEACHAID and
                  Frontlearners.com, ZenLabs brings accessible digital learning, AI-assisted
                  teaching tools, and practical capability-building to schools, educators, and
                  communities across the Philippines.
                </p>
              </div>
            </div>

            <div
              data-reveal-group
              data-reveal-stagger="0.1"
              className="grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch"
            >
              <article
                data-reveal-item
                className="bg-surface border border-border rounded-lg p-6 flex flex-col justify-between gap-5 h-full"
              >
                <div className="flex flex-col gap-4">
                  <div className="bg-surface border border-border-subtle rounded p-4 flex items-center justify-center h-28">
                    <ResilientImage
                      src={STITCH_ASSETS.partnerTeachaid}
                      alt="TEACHAID logo"
                      width={220}
                      height={56}
                      fallbackIcon="edtech"
                      fallbackLabel="TEACHAID"
                      className="max-h-14 w-auto object-contain"
                    />
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <span className="font-body text-xs font-semibold uppercase tracking-wider text-secondary">
                      AI-Enabled Teaching &amp; Curriculum Support
                    </span>
                    <h4 className="font-display text-xl font-bold text-primary">TEACHAID</h4>
                    <p className="font-body text-base text-on-surface-variant leading-relaxed">
                      A premier education technology platform built to equip educators with
                      intelligent lesson design, automated instructional support, and modern
                      classroom tools that elevate teaching quality and student outcomes.
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => handleInquiryTopic('edtech')}
                  className="inline-flex items-center gap-1.5 font-body text-sm font-semibold text-secondary hover:text-primary transition-colors duration-150 self-start whitespace-nowrap"
                >
                  <span>Partner on EdTech Initiatives</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
              </article>

              <article
                data-reveal-item
                className="bg-surface border border-border rounded-lg p-6 flex flex-col justify-between gap-5 h-full"
              >
                <div className="flex flex-col gap-4">
                  <div className="bg-surface border border-border-subtle rounded p-4 flex items-center justify-center h-28">
                    <ResilientImage
                      src={STITCH_ASSETS.partnerFrontlearners}
                      alt="FrontLearners Transforming Learning logo"
                      width={240}
                      height={80}
                      fallbackIcon="edtech"
                      fallbackLabel="FRONTLEARNERS.COM"
                      className="max-h-20 w-auto object-contain"
                    />
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <span className="font-body text-xs font-semibold uppercase tracking-wider text-secondary">
                      Premier Digital Learning Platform
                    </span>
                    <h4 className="font-display text-xl font-bold text-primary">
                      FRONTLEARNERS.COM
                    </h4>
                    <p className="font-body text-base text-on-surface-variant leading-relaxed">
                      A premier Philippine education technology pioneer delivering offline-capable,
                      curriculum-aligned e-learning systems and interactive digital classrooms that
                      empower students and schools even in low-connectivity communities.
                    </p>
                  </div>
                </div>
                <a
                  href="https://frontlearners.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 font-body text-sm font-semibold text-secondary hover:text-primary transition-colors duration-150 self-start whitespace-nowrap"
                >
                  <span>Visit Frontlearners.com</span>
                  <ExternalLink className="w-4 h-4" aria-hidden="true" />
                </a>
              </article>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 6: INSIGHTS & FIELD PERSPECTIVES */}
      <section id="insights" className="bg-surface-dim border-b border-border">
        <div className="max-w-7xl mx-auto px-6 py-20 lg:py-24 flex flex-col gap-12">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div data-reveal-group className="max-w-2xl flex flex-col gap-3">
              <span
                data-reveal-item
                className="font-body text-xs font-semibold uppercase tracking-wider text-secondary"
              >
                Insights &amp; Field Proof
              </span>
              <h2
                data-reveal-item
                className="font-display text-3xl lg:text-[40px] font-bold text-primary leading-[1.15] text-balance"
              >
                PRACTICAL PERSPECTIVES FROM REAL-WORLD TRANSFORMATIONS.
              </h2>
            </div>

            <Link
              data-reveal
              href="/platform#impact-metrics"
              className="inline-flex items-center gap-2 font-body text-sm font-semibold text-secondary hover:text-primary transition-colors duration-150 self-start lg:self-auto whitespace-nowrap"
            >
              <span>View Full Impact Telemetry &amp; Bulig.ai</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          </div>

          <div
            data-reveal-group
            data-reveal-stagger="0.1"
            className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch"
          >
            {insights.map((insight) => (
              <article
                key={insight.title}
                data-reveal-item
                className="bg-surface border border-border rounded-lg p-7 flex flex-col justify-between gap-5 h-full"
              >
                <div className="flex flex-col gap-3">
                  <div className="flex flex-wrap items-center gap-2 font-body text-xs text-text-muted">
                    <span className="font-semibold text-secondary">{insight.category}</span>
                    <span aria-hidden="true">·</span>
                    <span>{insight.readTime}</span>
                  </div>
                  <h3 className="font-display text-xl font-bold text-primary leading-snug">
                    {insight.title}
                  </h3>
                  <p className="font-body text-sm text-on-surface-variant leading-relaxed">
                    {insight.summary}
                  </p>
                </div>

                <div className="pt-4 border-t border-border flex items-center justify-between gap-3">
                  <span className="font-mono text-xs font-semibold text-primary tabular-nums">
                    {insight.outcome}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleInquiryTopic(insight.topic)}
                    className="inline-flex items-center gap-1 font-body text-xs font-semibold text-secondary hover:text-primary transition-colors whitespace-nowrap"
                  >
                    <span>Discuss</span>
                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 7: CONTACT & CONSULTATION */}
      <section id="contact" className="bg-surface">
        <div className="max-w-7xl mx-auto px-6 py-20 lg:py-24 grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          <div
            data-reveal-group
            data-reveal-stagger="0.1"
            className="lg:col-span-5 flex flex-col gap-6"
          >
            <div data-reveal-item className="flex flex-col gap-3">
              <span className="font-body text-xs font-semibold uppercase tracking-wider text-secondary">
                Contact &amp; Consultation
              </span>
              <h2 className="font-display text-3xl lg:text-[40px] font-bold text-primary leading-[1.15] text-balance">
                START A CONVERSATION.
              </h2>
              <p className="font-display text-lg font-semibold text-secondary">
                YOUR BUSINESS. MADE EASIER.
              </p>
              <p className="font-body text-base text-text-secondary max-w-prose leading-relaxed">
                Connect with our Iloilo City venture studio team to assess your business processes,
                explore AI and automation opportunities, or co-build a sustainable digital
                transformation roadmap.
              </p>
            </div>

            <div data-reveal-item className="flex flex-col gap-4 pt-4 border-t border-border">
              <div className="flex items-start gap-3">
                <MapPin className="w-5 h-5 text-secondary mt-0.5 shrink-0" aria-hidden="true" />
                <div className="flex flex-col">
                  <span className="font-display text-sm font-bold text-primary">
                    Iloilo City Studio
                  </span>
                  <span className="font-body text-sm text-on-surface-variant">
                    Western Visayas, Philippines
                  </span>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Mail className="w-5 h-5 text-secondary mt-0.5 shrink-0" aria-hidden="true" />
                <div className="flex flex-col">
                  <span className="font-display text-sm font-bold text-primary">
                    Direct Inquiries
                  </span>
                  <a
                    href="mailto:zeno@zenlabs.me"
                    className="font-body text-sm text-secondary hover:text-primary transition-colors duration-150"
                  >
                    zeno@zenlabs.me
                  </a>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Clock className="w-5 h-5 text-secondary mt-0.5 shrink-0" aria-hidden="true" />
                <div className="flex flex-col">
                  <span className="font-display text-sm font-bold text-primary">
                    Consultation Response
                  </span>
                  <span className="font-body text-sm text-on-surface-variant">
                    Within 1 business day
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7 bg-surface-dim border border-border rounded-lg p-8 lg:p-10 shadow-sm">
            <ConsultationForm
              topic={selectedTopic}
              onTopicChange={setSelectedTopic}
              variant="corporate"
              contactEmail={contact.email}
              contactCity={contact.city}
              responseHours={contact.responseHours}
            />
          </div>
        </div>
      </section>
    </div>
  );
}
