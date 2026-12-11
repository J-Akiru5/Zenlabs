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
import { getContactSettings } from '@/lib/settings-store';
import { DEFAULT_OG_IMAGE, breadcrumbJsonLd } from '@/lib/seo';

const PLATFORM_TITLE = 'Digital Platform, Enterprise AI & Automation';
const PLATFORM_DESCRIPTION =
  'ZenLabs digital platform: enterprise AI applications, automation, the venture portfolio, and Academy training for Philippine organisations.';

export const metadata: Metadata = {
  title: PLATFORM_TITLE,
  description: PLATFORM_DESCRIPTION,
  alternates: { canonical: '/platform' },
  openGraph: {
    url: '/platform',
    title: `${PLATFORM_TITLE} | ZenLabs`,
    description: PLATFORM_DESCRIPTION,
    images: [{ url: DEFAULT_OG_IMAGE, width: 1200, height: 630, alt: 'The ZenLabs digital platform' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: `${PLATFORM_TITLE} | ZenLabs`,
    description: PLATFORM_DESCRIPTION,
    images: [DEFAULT_OG_IMAGE],
  },
};

// Marketing content is edited in Postgres; refresh the rendered page every five
// minutes and on demand through the content API's revalidation calls.
export const revalidate = 300;

export default async function PlatformPage() {
  const [ventures, caseStudies, academyTracks, partners, impactMetrics, contact] =
    await Promise.all([
      getVentures(),
      getCaseStudies(),
      getAcademyTracks(),
      getPartners(),
      getImpactMetrics(),
      getContactSettings(),
    ]);

  return (
    <div className="min-h-screen flex flex-col bg-surface text-on-surface">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(
            breadcrumbJsonLd([
              { name: 'Home', path: '/' },
              { name: 'Platform', path: '/platform' },
            ])
          ),
        }}
      />
      <SiteHeader />
      <main className="flex-1">
        <FlagshipPlatformSections
          ventures={ventures}
          caseStudies={caseStudies}
          academyTracks={academyTracks}
          partners={partners}
          impactMetrics={impactMetrics}
          contact={contact}
        />
      </main>
      <SiteFooter />
    </div>
  );
}


