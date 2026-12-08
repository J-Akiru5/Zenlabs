import Link from 'next/link';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { getSessionUser, SESSION_COOKIE } from '@/lib/auth';
import { SignOutButton } from '@/components/admin/SignOutButton';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Admin | ZenLabs',
  robots: { index: false, follow: false },
};

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  const user = await getSessionUser(token);
  if (!user) redirect('/admin/login');

  return (
    <div className="min-h-screen bg-surface-dim">
      <header className="bg-primary text-on-primary">
        <div className="max-w-5xl mx-auto px-4 py-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-6">
            <Link href="/admin" className="font-display text-lg font-bold whitespace-nowrap">
              ZenLabs Admin
            </Link>
            <nav className="flex items-center gap-4 font-body text-sm">
              <Link href="/admin" className="hover:underline">
                Leads
              </Link>
              <Link href="/admin/content" className="hover:underline">
                Content
              </Link>
              <Link href="/admin/audit" className="hover:underline">
                Audit
              </Link>
              <Link href="/admin/settings" className="hover:underline">
                Settings
              </Link>
            </nav>
          </div>

          <div className="flex items-center gap-3">
            <span className="font-body text-xs opacity-80 hidden sm:inline">{user.email}</span>
            <Link href="/" className="font-body text-xs underline opacity-80 hover:opacity-100">
              View site
            </Link>
            <SignOutButton />
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 py-8">{children}</main>
    </div>
  );
}
