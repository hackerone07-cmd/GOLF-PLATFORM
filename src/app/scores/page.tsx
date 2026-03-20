import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import ScoreManager from '@/components/dashboard/ScoreManager';
import { Target } from 'lucide-react';

export default async function ScoresPage() {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect('/login');

  const [{ data: profile }, { data: scores }] = await Promise.all([
    supabase.from('profiles').select('subscription_status').eq('id', user.id).single(),
    supabase.from('golf_scores').select('*').eq('user_id', user.id)
      .order('played_at', { ascending: false }).limit(5),
  ]);

  return (
    <div className="space-y-8">
      <div className="animate-in-1">
        <h1 className="page-title">My Scores</h1>
        <p className="text-zinc-500 mt-1">
          Your rolling 5-score Stableford tracker. Newest score automatically replaces the oldest.
        </p>
      </div>
      <ScoreManager
        initialScores={scores || []}
        isSubscribed={profile?.subscription_status === 'active'}
      />
    </div>
  );
}
