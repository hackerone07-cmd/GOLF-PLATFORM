import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import SubscriptionPanel from '@/components/dashboard/SubscriptionPanel';
import ProfileForm from '@/components/dashboard/ProfileForm';

export default async function SettingsPage() {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect('/login');

  const { data: profile } = await supabase
    .from('profiles').select('*').eq('id', user.id).single();

  return (
    <div className="space-y-8">
      <div className="animate-in-1">
        <h1 className="page-title">Settings</h1>
        <p className="text-zinc-500 mt-1">Manage your profile and subscription.</p>
      </div>
      <div className="grid gap-6">
        <ProfileForm profile={profile} />
        <SubscriptionPanel profile={profile} />
      </div>
    </div>
  );
}
