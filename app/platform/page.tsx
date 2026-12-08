import type { Metadata } from 'next';
import { SiteHeader } from '@/components/SiteHeader';
import { SiteFooter } from '@/components/SiteFooter';
import { FlagshipPlatformSections } from '@/components/FlagshipPlatformSections';
import {
  getAcademyTracks,
  getCaseStudies,
  getImpactMetrics,
  getPartners,
  getVentures,
} from '@/lib/content-query';

// Marketing content is edited in Postgres; refresh the rendered page every five
// minutes and on demand through the content API's revalidation calls.
export const revalidate = 300;

export const metadata: Metadata = {
  title: 'Bulig.ai & Flagship Digital Platform | ZenLabs Venture Management, Inc.',
  description:
    'Explore Bulig.ai ERP & AI Copilot, ZenLabs Venture Studio portfolio, enterprise AI capabilities, and ZenLabs Academy.',
};

export default async function PlatformPage() {
  const [ventures, caseStudies, academyTracks, partners, impactMetrics] = await Promise.all([
    getVentures(),
    getCaseStudies(),
    getAcademyTracks(),
    getPartners(),
    getImpactMetrics(),
  ]);

  return (
    <div className="min-h-screen flex flex-col bg-surface text-on-surface">
      <SiteHeader />
      <main className="flex-1">
        <FlagshipPlatformSections
          ventures={ventures}
          caseStudies={caseStudies}
          academyTracks={academyTracks}
          partners={partners}
          impactMetrics={impactMetrics}
        />
      </main>
      <SiteFooter />
    </div>
  );
}
