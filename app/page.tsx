import { SiteHeader } from '@/components/SiteHeader';
import { SiteFooter } from '@/components/SiteFooter';
import { CorporateHomeSections } from '@/components/CorporateHomeSections';

export default function HomePage() {
  return (
    <div className="min-h-screen flex flex-col bg-surface text-on-surface">
      <SiteHeader />
      <main className="flex-1">
        <CorporateHomeSections />
      </main>
      <SiteFooter />
    </div>
  );
}
