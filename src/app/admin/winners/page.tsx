import { createClient } from '@/lib/supabase/server';
import WinnersPanel from '@/components/admin/WinnersPanel';

export default async function AdminWinnersPage() {
  const supabase = createClient();
  const { data: winners } = await supabase
    .from('winners')
    .select('*, profiles(full_name, email), draws(month, year)')
    .order('created_at', { ascending: false });

  return (
    <div className="space-y-6">
      <div className="animate-in-1">
        <h1 className="page-title">Winners</h1>
        <p className="text-zinc-500 mt-1">
          Verify prize claims and track payouts.
        </p>
      </div>
      <WinnersPanel initialWinners={winners || []} />
    </div>
  );
}
