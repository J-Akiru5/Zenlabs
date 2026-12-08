import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { getSessionUser, SESSION_COOKIE } from '@/lib/auth';
import { LoginForm } from '@/components/admin/LoginForm';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Admin sign in | ZenLabs',
  robots: { index: false, follow: false },
};

export default async function AdminLoginPage() {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  const user = await getSessionUser(token);
  if (user) redirect('/admin');

  return (
    <main className="min-h-screen bg-surface-dim flex items-center justify-center px-4 py-16">
      <div className="w-full max-w-md bg-surface border border-border rounded-xl p-8 flex flex-col gap-6">
        <div className="flex flex-col gap-1">
          <span className="font-mono text-[11px] tracking-[0.2em] text-secondary">
            ZENLABS CONTROL
          </span>
          <h1 className="font-display text-2xl font-bold text-primary">Admin sign in</h1>
          <p className="font-body text-sm text-on-surface-variant">
            Lead queue and audit trail.
          </p>
        </div>

        <LoginForm />
      </div>
    </main>
  );
}
