'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { LogOut } from 'lucide-react';

export function SignOutButton() {
  const router = useRouter();
  const [pending, setPending] = useState(false);

  const handleClick = async () => {
    setPending(true);
    try {
      await fetch('/api/admin/logout', { method: 'POST' });
      router.replace('/admin/login');
      router.refresh();
    } finally {
      setPending(false);
    }
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={pending}
      className="inline-flex items-center gap-2 border border-border hover:bg-surface-container text-primary px-3 py-2 rounded font-body text-sm font-semibold transition-colors duration-150 disabled:opacity-60"
    >
      <LogOut className="w-4 h-4" aria-hidden="true" />
      <span>{pending ? 'Signing out…' : 'Sign out'}</span>
    </button>
  );
}
