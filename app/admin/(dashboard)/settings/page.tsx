import { SETTING_GROUPS } from '@/lib/settings-schema';
import { getSettings } from '@/lib/settings-store';
import { SettingsForm } from '@/components/admin/SettingsForm';
import { PasswordForm } from '@/components/admin/PasswordForm';

export const dynamic = 'force-dynamic';

export default async function AdminSettingsPage() {
  const groups = await Promise.all(
    SETTING_GROUPS.map(async (group) => ({ group, values: await getSettings(group) }))
  );

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-1">
        <h1 className="font-display text-2xl font-bold text-primary">Settings</h1>
        <p className="font-body text-sm text-on-surface-variant">
          Site-wide details used by the public pages, and your own account.
        </p>
      </div>

      {groups.map(({ group, values }) => (
        <SettingsForm key={group.key} group={group} initial={values} />
      ))}

      <PasswordForm />
    </div>
  );
}
