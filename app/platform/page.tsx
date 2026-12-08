import type { Metadata } from 'next';
import { SiteHeader } from '@/components/SiteHeader';
import { SiteFooter } from '@/components/SiteFooter';
import { FlagshipPlatformSections } from '@/components/FlagshipPlatformSections';

export const metadata: Metadata = {
  title: 'Bulig.ai & Flagship Digital Platform | ZenLabs Venture Management, Inc.',
  description:
    'Explore Bulig.ai ERP & AI Copilot, ZenLabs Venture Studio portfolio, enterprise AI capabilities, and ZenLabs Academy.',
};

export default function PlatformPage() {
  return (
    <div className="min-h-screen flex flex-col bg-surface text-on-surface">
      <SiteHeader />
      <main className="flex-1">
        <FlagshipPlatformSections />
      </main>
      <SiteFooter />
    </div>
  );
}
