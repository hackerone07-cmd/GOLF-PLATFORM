import { createClient } from '@/lib/supabase/server';
import DrawManager from '@/components/admin/DrawManager';

export default async function AdminDrawsPage() {
  const supabase = createClient();
  const { data: draws } = await supabase
    .from('draws')
    .select('*')
    .order('year', { ascending: false })
    .order('month', { ascending: false });

  const now = new Date();

  return (
    <div className="space-y-6">
      <div className="animate-in-1">
        <h1 className="page-title">Draw Management</h1>
        <p className="text-zinc-500 mt-1">
          Configure, simulate, and publish monthly prize draws.
        </p>
      </div>
      <DrawManager
        draws={draws || []}
        currentMonth={now.getMonth() + 1}
        currentYear={now.getFullYear()}
      />
    </div>
  );
}
