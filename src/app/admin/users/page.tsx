import { createClient } from '@/lib/supabase/server';
import { formatDate, getSubscriptionBadgeColor, cn } from '@/lib/utils';
import { Users } from 'lucide-react';

export default async function AdminUsersPage({
  searchParams,
}: {
  searchParams: { q?: string; status?: string };
}) {
  const supabase = createClient();

  let query = supabase
    .from('profiles')
    .select('*, charities(name)')
    .order('created_at', { ascending: false });

  if (searchParams.status) {
    query = query.eq('subscription_status', searchParams.status);
  }

  const { data: users } = await query.limit(200);

  const filtered = users?.filter(u => {
    if (!searchParams.q) return true;
    const q = searchParams.q.toLowerCase();
    return (
      (u.full_name || '').toLowerCase().includes(q) ||
      (u.email || '').toLowerCase().includes(q)
    );
  });

  const statusOptions = ['', 'active', 'inactive', 'cancelled', 'past_due'];

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between animate-in-1">
        <div>
          <h1 className="page-title">Users</h1>
          <p className="text-zinc-500 mt-1">{filtered?.length || 0} members</p>
        </div>
      </div>

      {/* Search + filters */}
      <form className="flex flex-wrap gap-3 animate-in-2">
        <input
          name="q"
          defaultValue={searchParams.q}
          placeholder="Search name or email..."
          className="input-field flex-1 min-w-48 py-2"
        />
        <div className="flex gap-2 flex-wrap">
          {statusOptions.map(s => (
            <a
              key={s}
              href={s ? `/admin/users?status=${s}` : '/admin/users'}
              className={cn(
                'px-3 py-2 rounded-xl text-sm border transition-all capitalize',
                (searchParams.status === s) || (!searchParams.status && !s)
                  ? 'bg-emerald-500/20 border-emerald-500/40 text-emerald-400'
                  : 'glass-card-hover border-white/[0.08] text-zinc-400'
              )}
            >
              {s || 'All'}
            </a>
          ))}
        </div>
      </form>

      {/* Table */}
      <div className="glass-card overflow-hidden animate-in-3">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-white/[0.06]">
                {['Member', 'Status', 'Plan', 'Charity', '%', 'Joined'].map(h => (
                  <th key={h} className="text-left px-5 py-3 text-zinc-500 text-xs font-medium uppercase tracking-wide">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered?.map((u: any) => (
                <tr key={u.id}
                  className="border-b border-white/[0.04] hover:bg-white/[0.02] transition-colors last:border-0">
                  <td className="px-5 py-4">
                    <div className="text-white text-sm font-medium">{u.full_name || '—'}</div>
                    <div className="text-zinc-500 text-xs mt-0.5">{u.email}</div>
                  </td>
                  <td className="px-5 py-4">
                    <span className={cn('badge text-xs', getSubscriptionBadgeColor(u.subscription_status))}>
                      <span className="w-1.5 h-1.5 rounded-full bg-current" />
                      {u.subscription_status}
                    </span>
                  </td>
                  <td className="px-5 py-4">
                    <span className="text-zinc-400 text-sm capitalize">{u.subscription_plan || '—'}</span>
                  </td>
                  <td className="px-5 py-4">
                    <span className="text-zinc-400 text-sm">{u.charities?.name || '—'}</span>
                  </td>
                  <td className="px-5 py-4">
                    <span className="text-zinc-400 text-sm">{u.charity_contribution_percent}%</span>
                  </td>
                  <td className="px-5 py-4">
                    <span className="text-zinc-500 text-xs">{formatDate(u.created_at)}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {(!filtered || filtered.length === 0) && (
            <div className="text-center py-14">
              <Users className="w-8 h-8 text-zinc-700 mx-auto mb-3" />
              <p className="text-zinc-500 text-sm">No users found</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
