'use client';

import { useState } from 'react';
import { KeyRound } from 'lucide-react';

export function PasswordForm() {
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [revokeOthers, setRevokeOthers] = useState(true);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [status, setStatus] = useState<'idle' | 'saving' | 'saved'>('idle');
  const [revoked, setRevoked] = useState<number | null>(null);

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setErrors({});
    setFormError(null);

    if (newPassword !== confirmPassword) {
      setErrors({ confirmPassword: 'Passwords do not match.' });
      return;
    }

    setStatus('saving');

    try {
      const response = await fetch('/api/admin/password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ currentPassword, newPassword, revokeOthers }),
      });

      const payload = await response.json().catch(() => null);

      if (!response.ok) {
        if (payload?.details && typeof payload.details === 'object') {
          setErrors(payload.details as Record<string, string>);
        }
        setFormError(payload?.error ?? 'Could not change the password.');
        setStatus('idle');
        return;
      }

      setStatus('saved');
      setRevoked(typeof payload?.revokedSessions === 'number' ? payload.revokedSessions : null);
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch {
      setFormError('Network error — the password was not changed.');
      setStatus('idle');
    }
  };

  return (
    <form
      onSubmit={submit}
      className="bg-surface border border-border rounded-lg p-5 flex flex-col gap-4"
    >
      <div className="flex flex-col gap-1">
        <h2 className="font-display text-lg font-bold text-primary">Your account</h2>
        <p className="font-body text-sm text-on-surface-variant">
          Change your sign-in password. At least 10 characters.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="flex flex-col gap-1.5">
          <label htmlFor="pw-current" className="font-body text-xs font-semibold text-primary">
            Current password
          </label>
          <input
            id="pw-current"
            type="password"
            autoComplete="current-password"
            value={currentPassword}
            onChange={(event) => setCurrentPassword(event.target.value)}
            className="w-full bg-surface border border-border focus:border-secondary focus:outline-none rounded px-3 py-2 font-body text-sm text-on-surface"
          />
          {errors.currentPassword && (
            <span className="font-body text-xs text-red-600">{errors.currentPassword}</span>
          )}
        </div>

        <div className="flex flex-col gap-1.5">
          <label htmlFor="pw-new" className="font-body text-xs font-semibold text-primary">
            New password
          </label>
          <input
            id="pw-new"
            type="password"
            autoComplete="new-password"
            value={newPassword}
            onChange={(event) => setNewPassword(event.target.value)}
            className="w-full bg-surface border border-border focus:border-secondary focus:outline-none rounded px-3 py-2 font-body text-sm text-on-surface"
          />
          {errors.newPassword && (
            <span className="font-body text-xs text-red-600">{errors.newPassword}</span>
          )}
        </div>

        <div className="flex flex-col gap-1.5">
          <label htmlFor="pw-confirm" className="font-body text-xs font-semibold text-primary">
            Confirm new password
          </label>
          <input
            id="pw-confirm"
            type="password"
            autoComplete="new-password"
            value={confirmPassword}
            onChange={(event) => setConfirmPassword(event.target.value)}
            className="w-full bg-surface border border-border focus:border-secondary focus:outline-none rounded px-3 py-2 font-body text-sm text-on-surface"
          />
          {errors.confirmPassword && (
            <span className="font-body text-xs text-red-600">{errors.confirmPassword}</span>
          )}
        </div>
      </div>

      <label className="inline-flex items-center gap-2 font-body text-sm text-on-surface-variant">
        <input
          type="checkbox"
          checked={revokeOthers}
          onChange={(event) => setRevokeOthers(event.target.checked)}
          className="w-4 h-4"
        />
        <span>Sign out all other sessions after the change</span>
      </label>

      {formError && (
        <p role="alert" className="text-sm font-medium text-red-600">
          {formError}
        </p>
      )}

      <div className="flex items-center gap-3">
        <button
          type="submit"
          disabled={status === 'saving'}
          className="inline-flex items-center gap-2 bg-primary hover:bg-primary-hover disabled:opacity-60 text-on-primary px-4 py-2 rounded font-body text-sm font-semibold"
        >
          <KeyRound className="w-4 h-4" aria-hidden="true" />
          {status === 'saving' ? 'Updating…' : 'Update password'}
        </button>

        {status === 'saved' && (
          <span role="status" className="font-body text-sm text-emerald-700">
            Password updated
            {revoked !== null ? ` · ${revoked} other session${revoked === 1 ? '' : 's'} signed out` : ''}.
          </span>
        )}
      </div>
    </form>
  );
}
