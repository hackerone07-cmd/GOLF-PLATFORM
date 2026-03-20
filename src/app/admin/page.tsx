import { createClient } from '@/lib/supabase/server';
import { formatCurrency } from '@/lib/utils';
import { Users, Trophy, Heart, TrendingUp, DollarSign, Award } from 'lucide-react';

export default async function AdminPage() {
  const supabase = createClient();

  const [
    { count: totalUsers },
    { count: activeSubscribers },
    { count: totalDraws },
    { data: recentWinners },
    { data: charityStats },
  ] = await Promise.all([
    supabase.from('profiles').select('*', { count: 'exact', head: true }),
    supabase.from('profiles').select('*', { count: 'exact', head: true }).eq('subscription_status', 'active'),
    supabase.from('draws').select('*', { count: 'exact', head: true }).eq('status', 'published'),
    supabase.from('winners')
      .select('*, profiles(full_name,email), draws(month,year)')
      .order('created_at', { ascending: false })
      .limit(5),
    supabase.from('profiles')
      .select('charity_contribution_percent, subscription_plan, subscription_status')
      .eq('subscription_status', 'active'),
  ]);

  const monthlyRevenue = (activeSubscribers || 0) * 10;
  const totalCharity = charityStats?.reduce((sum, p) => {
    const base = p.subscription_plan === 'yearly' ? 8 : 10;
    return sum + (base * (p.charity_contribution_percent || 10) / 100);
  }, 0) || 0;

  const stats = [
    { label: 'Total members', value: totalUsers || 0, icon: Users, color: 'text-blue-400', border: 'border-blue-500/20' },
    { label: 'Active subscribers', value: activeSubscribers || 0, icon: TrendingUp, color: 'text-emerald-400', border: 'border-emerald-500/20' },
    { label: 'Monthly revenue', value: formatCurrency(monthlyRevenue), icon: DollarSign, color: 'text-amber-400', border: 'border-amber-500/20' },
    { label: 'Monthly charity', value: formatCurrency(totalCharity), icon: Heart, color: 'text-pink-400', border: 'border-pink-500/20' },
    { label: 'Draws published', value: totalDraws || 0, icon: Trophy, color: 'text-purple-400', border: 'border-purple-500/20' },
    { label: 'Prize pool /mo', value: formatCurrency((activeSubscribers || 0) * 8), icon: Award, color: 'text-orange-400', border: 'border-orange-500/20' },
  ];

  return (
    <div className="space-y-8">
      <div className="animate-in-1">
        <h1 className="page-title">Admin Overview</h1>
        <p className="text-zinc-500 mt-1">Platform health at a glance.</p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 gap-4 animate-in-2">
        {stats.map(({ label, value, icon: Icon, color, border }) => (
          <div key={label} className={`glass-card p-5 border ${border}`}>
            <Icon className={`w-5 h-5 ${color} mb-3`} />
            <div className="text-2xl font-bold text-white" style={{ fontFamily: 'var(--font-display)' }}>
              {String(value)}
            </div>
            <div className="text-zinc-500 text-sm mt-1">{label}</div>
          </div>
        ))}
      </div>

      {/* Recent winners */}
      <div className="glass-card p-6 animate-in-3">
        <h2 className="text-white font-semibold mb-5 flex items-center gap-2">
          <Award className="w-4 h-4 text-amber-400" />
          Recent winners
        </h2>
        {recentWinners && recentWinners.length > 0 ? (
          <div className="space-y-3">
            {recentWinners.map((w: any) => (
              <div key={w.id}
                className="flex items-center justify-between py-3 border-b border-white/[0.05] last:border-0">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-full bg-amber-500/20 border border-amber-500/30 flex items-center justify-center flex-shrink-0">
                    <Trophy className="w-4 h-4 text-amber-400" />
                  </div>
                  <div>
                    <div className="text-white text-sm font-medium">
                      {w.profiles?.full_name || w.profiles?.email || 'Unknown'}
                    </div>
                    <div className="text-zinc-500 text-xs capitalize">
                      {w.match_type} · {w.draws ? `${w.draws.month}/${w.draws.year}` : ''}
                    </div>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-emerald-400 font-semibold text-sm">
                    {formatCurrency(w.prize_amount)}
                  </div>
                  <div className={`text-xs capitalize ${
                    w.verification_status === 'approved' ? 'text-emerald-400' : 'text-amber-400'
                  }`}>
                    {w.verification_status}
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-zinc-500 text-sm">No winners yet.</p>
        )}
      </div>
    </div>
  );
}
