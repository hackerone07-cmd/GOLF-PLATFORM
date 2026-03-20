import { createClient } from '@/lib/supabase/server';
import CharityAdminPanel from '@/components/admin/CharityAdminPanel';

export default async function AdminCharitiesPage() {
  const supabase = createClient();
  const { data: charities } = await supabase
    .from('charities')
    .select('*')
    .order('is_featured', { ascending: false })
    .order('name', { ascending: true });

  return (
    <div className="space-y-6">
      <div className="animate-in-1">
        <h1 className="page-title">Charities</h1>
        <p className="text-zinc-500 mt-1">
          Manage the charity listings visible to subscribers.
        </p>
      </div>
      <CharityAdminPanel initialCharities={charities || []} />
    </div>
  );
}
