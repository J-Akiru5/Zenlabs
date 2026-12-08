'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ArrowRight, Layers, Menu, X } from 'lucide-react';
import { ResilientImage } from '@/components/ResilientImage';
import { STITCH_ASSETS } from '@/lib/zenlabs-data';

export function SiteHeader() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const pathname = usePathname();
  const isPlatform = pathname === '/platform';

  const navLinks = isPlatform
    ? [
        { label: 'Corporate Home', href: '/' },
        { label: 'Bulig.ai', href: '#bulig-flagship' },
        { label: 'Practical AI', href: '#practical-ai' },
        { label: 'Venture Studio', href: '#platform-ventures' },
        { label: 'Impact', href: '#impact-metrics' },
        { label: 'Academy', href: '#academy' },
      ]
    : [
        { label: 'Home', href: '#home' },
        { label: 'About ZenLabs', href: '#about' },
        { label: 'What We Do', href: '#what-we-do' },
        { label: 'Our Ventures', href: '#ventures' },
        { label: 'Insights', href: '#insights' },
        { label: 'Contact', href: '#contact' },
      ];

  const primaryCtaHref = isPlatform ? '#contact-conversion' : '#contact';
  const primaryCtaLabel = isPlatform ? 'TALK TO ZENLABS' : "LET'S TALK";

  return (
    <header className="sticky top-0 z-50 bg-surface/95 backdrop-blur-md border-b border-border">
      <div className="max-w-7xl mx-auto px-6 h-16 lg:h-20 flex items-center justify-between gap-6">
        {/* Zone 1: Brand Wordmark */}
        <Link
          href="/"
          className="flex items-center shrink-0 whitespace-nowrap focus:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded"
        >
          <ResilientImage
            src={STITCH_ASSETS.corporateLogo}
            alt="ZENLABS by Zeno"
            width={160}
            height={40}
            priority
            fallbackIcon="logo"
            fallbackLabel="ZENLABS"
            className="h-9 lg:h-10 w-auto object-contain"
          />
        </Link>

        {/* Zone 2: Exact Stitch Single-Line Navigation Links */}
        <nav aria-label="Primary Navigation" className="hidden lg:flex items-center gap-6">
          {navLinks.map((link, idx) => (
            <Link
              key={link.label}
              href={link.href}
              className={`font-body text-sm font-semibold whitespace-nowrap shrink-0 transition-colors duration-150 hover:text-secondary hover:underline underline-offset-4 ${
                !isPlatform && idx === 0 ? 'text-primary' : 'text-on-surface-variant'
              }`}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        {/* Zone 3: Bulig.ai Platform Button + Primary CTA + Mobile Toggle */}
        <div className="flex items-center gap-2.5 shrink-0">
          {!isPlatform ? (
            <Link
              href="/platform"
              className="hidden sm:inline-flex items-center gap-1.5 border border-outline bg-surface hover:bg-surface-dim text-primary px-3.5 py-2.5 rounded font-body text-xs sm:text-sm font-semibold whitespace-nowrap shrink-0 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-secondary"
            >
              <Layers className="w-4 h-4 text-secondary shrink-0" aria-hidden="true" />
              <span>Bulig.ai Platform</span>
            </Link>
          ) : (
            <Link
              href="/"
              className="hidden sm:inline-flex items-center gap-1.5 border border-outline bg-surface hover:bg-surface-dim text-primary px-3.5 py-2.5 rounded font-body text-xs sm:text-sm font-semibold whitespace-nowrap shrink-0 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-secondary"
            >
              <span>Corporate Site</span>
            </Link>
          )}

          <a
            href={primaryCtaHref}
            className="hidden sm:inline-flex items-center gap-2 bg-primary hover:bg-primary-hover text-on-primary px-4 sm:px-5 py-2.5 rounded font-body text-xs sm:text-sm font-semibold tracking-wide whitespace-nowrap shrink-0 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-secondary"
          >
            <span>{primaryCtaLabel}</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </a>

          <button
            type="button"
            aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((prev) => !prev)}
            className="lg:hidden inline-flex items-center justify-center min-h-[44px] min-w-[44px] rounded border border-border text-primary hover:bg-surface-dim transition-colors duration-150"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div className="lg:hidden border-t border-border bg-surface px-6 py-5">
          <div className="flex flex-col gap-3">
            {navLinks.map((link) => (
              <Link
                key={link.label}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className="font-body text-sm font-semibold text-on-surface-variant hover:text-primary py-2 whitespace-nowrap"
              >
                {link.label}
              </Link>
            ))}
            <div className="pt-2 flex flex-col gap-2.5">
              <Link
                href={isPlatform ? '/' : '/platform'}
                onClick={() => setMobileOpen(false)}
                className="inline-flex items-center justify-center gap-2 border border-outline bg-surface hover:bg-surface-dim text-primary px-5 py-3 rounded font-body text-sm font-semibold whitespace-nowrap"
              >
                <Layers className="w-4 h-4 text-secondary" aria-hidden="true" />
                <span>{isPlatform ? 'Corporate Website' : 'Bulig.ai Platform'}</span>
              </Link>
              <a
                href={primaryCtaHref}
                onClick={() => setMobileOpen(false)}
                className="inline-flex items-center justify-center gap-2 bg-primary hover:bg-primary-hover text-on-primary px-5 py-3 rounded font-body text-sm font-semibold tracking-wide whitespace-nowrap"
              >
                <span>{primaryCtaLabel}</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
