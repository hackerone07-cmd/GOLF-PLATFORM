import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import CharitySelector from '@/components/dashboard/CharitySelector';

export default async function CharityPage() {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect('/login');

  const [{ data: profile }, { data: charities }] = await Promise.all([
    supabase.from('profiles')
      .select('selected_charity_id, charity_contribution_percent, subscription_plan')
      .eq('id', user.id).single(),
    supabase.from('charities')
      .select('*')
      .eq('is_active', true)
      .order('is_featured', { ascending: false })
      .order('name', { ascending: true }),
  ]);

  return (
    <div className="space-y-8">
      <div className="animate-in-1">
        <h1 className="page-title">My Charity</h1>
        <p className="text-zinc-500 mt-1">
          Choose who benefits from your subscription. Minimum 10% — give more if you'd like.
        </p>
      </div>
      <CharitySelector
        charities={charities || []}
        selectedId={profile?.selected_charity_id}
        contributionPercent={profile?.charity_contribution_percent || 10}
        plan={profile?.subscription_plan || 'monthly'}
      />
    </div>
  );
}
