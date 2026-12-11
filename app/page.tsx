import type { Metadata } from 'next';
import { SiteHeader } from '@/components/SiteHeader';
import { SiteFooter } from '@/components/SiteFooter';
import { CorporateHomeSections } from '@/components/CorporateHomeSections';
import { getInsights, getVentures } from '@/lib/content-query';
import { getContactSettings } from '@/lib/settings-store';
import { DEFAULT_OG_IMAGE } from '@/lib/seo';

const HOME_TITLE = 'Digital Transformation Venture Studio | Iloilo | ZenLabs';
const HOME_DESCRIPTION =
  'ZenLabs helps Philippine organisations modernise with AI, automation, and business systems. Based in Iloilo City, building practical technology for real operations.';

export const metadata: Metadata = {
  title: { absolute: HOME_TITLE },
  description: HOME_DESCRIPTION,
  alternates: { canonical: '/' },
  openGraph: {
    url: '/',
    title: HOME_TITLE,
    description: HOME_DESCRIPTION,
    images: [{ url: DEFAULT_OG_IMAGE, width: 1200, height: 630, alt: 'ZenLabs' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: HOME_TITLE,
    description: HOME_DESCRIPTION,
    images: [DEFAULT_OG_IMAGE],
  },
};

// Marketing content is edited in Postgres; refresh the rendered page every five
// minutes and on demand through the content API's revalidation calls.
export const revalidate = 300;

export default async function HomePage() {
  const [ventures, insights, contact] = await Promise.all([
    getVentures('venture'),
    getInsights(),
    getContactSettings(),
  ]);

  return (
    <div className="min-h-screen flex flex-col bg-surface text-on-surface">
      <SiteHeader />
      <main className="flex-1">
        <CorporateHomeSections ventures={ventures} insights={insights} contact={contact} />
      </main>
      <SiteFooter />
    </div>
  );
}
