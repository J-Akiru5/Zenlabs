import { SiteHeader } from '@/components/SiteHeader';
import { SiteFooter } from '@/components/SiteFooter';
import { CorporateHomeSections } from '@/components/CorporateHomeSections';
import { getInsights, getVentures } from '@/lib/content-query';
import { getContactSettings } from '@/lib/settings-store';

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
