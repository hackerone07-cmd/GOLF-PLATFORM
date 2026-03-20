import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import Link from 'next/link';
import { Trophy, Target, Heart, TrendingUp, ArrowRight, AlertCircle } from 'lucide-react';
import { formatCurrency, formatDate, getMonthName } from '@/lib/utils';

export default async function DashboardPage() {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect('/login');

  const [
    { data: profile },
    { data: scores },
    { data: recentWins },
    { data: upcomingDraw },
  ] = await Promise.all([
    supabase.from('profiles').select('*, charities(name)').eq('id', user.id).single(),
    supabase.from('golf_scores').select('*').eq('user_id', user.id)
      .order('played_at', { ascending: false }).limit(5),
    supabase.from('winners').select('*, draws(month,year)').eq('user_id', user.id)
      .eq('payment_status', 'paid').order('created_at', { ascending: false }).limit(3),
    supabase.from('draws').select('*').eq('status', 'pending')
      .order('year', { ascending: true }).order('month', { ascending: true }).limit(1).single(),
  ]);

  const totalWon = recentWins?.reduce((sum, w) => sum + (w.prize_amount || 0), 0) || 0;
  const avgScore = scores?.length
    ? Math.round(scores.reduce((s, r) => s + r.score, 0) / scores.length)
    : 0;
  const isActive = profile?.subscription_status === 'active';

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="animate-in-1">
        <h1 className="page-title">
          Good to see you, {profile?.full_name?.split(' ')[0] || 'golfer'} 👋
        </h1>
        <p className="text-zinc-500 mt-1">Here's your performance at a glance.</p>
      </div>

      {/* Subscription warning */}
      {!isActive && (
        <div className="bg-amber-500/10 border border-amber-500/20 rounded-2xl p-5 flex items-start gap-4 animate-in-2">
          <AlertCircle className="w-5 h-5 text-amber-400 flex-shrink-0 mt-0.5" />
          <div className="flex-1">
            <div className="text-amber-300 font-medium">No active subscription</div>
            <p className="text-zinc-500 text-sm mt-0.5">
              Subscribe to enter draws and submit scores.
            </p>
          </div>
          <Link href="/settings" className="btn-primary text-sm py-2 px-4 flex-shrink-0">
            Subscribe
          </Link>
        </div>
      )}

      {/* Stats grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 animate-in-2">
        {[
          { label: 'Avg score', value: avgScore || '—', sub: 'Stableford pts', icon: Target, color: 'text-emerald-400' },
          { label: 'Total won', value: formatCurrency(totalWon), sub: 'All time', icon: Trophy, color: 'text-amber-400' },
          { label: 'Scores logged', value: scores?.length || 0, sub: 'of 5 max', icon: TrendingUp, color: 'text-blue-400' },
          {
            label: 'Charity',
            value: (profile as any)?.charities?.name ? '✓' : '—',
            sub: (profile as any)?.charities?.name || 'Not selected',
            icon: Heart,
            color: 'text-pink-400',
          },
        ].map(({ label, value, sub, icon: Icon, color }) => (
          <div key={label} className="stat-card">
            <Icon className={`w-4 h-4 ${color}`} />
            <div className="text-2xl font-bold text-white mt-1" style={{ fontFamily: 'var(--font-display)' }}>
              {String(value)}
            </div>
            <div className="text-zinc-600 text-xs">{label}</div>
            <div className="text-zinc-500 text-xs truncate">{sub}</div>
          </div>
        ))}
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        {/* Recent Scores */}
        <div className="glass-card p-6 animate-in-3">
          <div className="flex items-center justify-between mb-5">
            <h2 className="text-white font-semibold">Recent scores</h2>
            <Link href="/scores" className="text-emerald-400 text-sm hover:text-emerald-300 flex items-center gap-1 transition-colors">
              Manage <ArrowRight className="w-3 h-3" />
            </Link>
          </div>

          {scores && scores.length > 0 ? (
            <div className="space-y-3">
              {scores.map((s, i) => (
                <div key={s.id}
                  className="flex items-center justify-between py-2.5 border-b border-white/[0.05] last:border-0">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full flex items-center justify-center font-bold font-mono text-sm"
                      style={{
                        background: 'radial-gradient(circle at 30% 30%, rgba(16,185,129,0.15), rgba(16,185,129,0.04))',
                        border: '1px solid rgba(16,185,129,0.25)',
                        color: '#10b981',
                      }}>
                      {s.score}
                    </div>
                    <span className="text-zinc-500 text-sm">{formatDate(s.played_at)}</span>
                  </div>
                  {i === 0 && (
                    <span className="text-xs text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-500/20">
                      Latest
                    </span>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8">
              <Target className="w-8 h-8 text-zinc-700 mx-auto mb-3" />
              <p className="text-zinc-500 text-sm">No scores yet</p>
              <Link href="/scores" className="text-emerald-400 text-sm hover:text-emerald-300 mt-2 inline-block transition-colors">
                Add your first score →
              </Link>
            </div>
          )}
        </div>

        {/* Right column */}
        <div className="space-y-4 animate-in-4">
          {/* Upcoming draw */}
          {upcomingDraw && (
            <div className="glass-card p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-white font-semibold">Next draw</h2>
                <Link href="/draws" className="text-emerald-400 text-sm hover:text-emerald-300 flex items-center gap-1 transition-colors">
                  View <ArrowRight className="w-3 h-3" />
                </Link>
              </div>
              <div className="text-3xl font-bold gradient-text mb-1" style={{ fontFamily: 'var(--font-display)' }}>
                {getMonthName(upcomingDraw.month)} {upcomingDraw.year}
              </div>
              <div className="text-zinc-500 text-sm mb-4">
                Jackpot:{' '}
                <span className="text-white font-medium">
                  {formatCurrency((upcomingDraw.jackpot_amount || 0) + (upcomingDraw.rolled_over_jackpot || 0))}
                </span>
              </div>

              {isActive && scores && scores.length === 5 && (
                <div className="flex gap-2">
                  {scores.map(s => (
                    <div key={s.id}
                      className="w-9 h-9 rounded-full flex items-center justify-center text-xs font-bold font-mono"
                      style={{
                        background: 'linear-gradient(135deg, #10b981, #047857)',
                        boxShadow: '0 2px 12px rgba(16,185,129,0.35)',
                        color: '#fff',
                      }}>
                      {s.score}
                    </div>
                  ))}
                </div>
              )}

              {isActive && scores && scores.length < 5 && (
                <div className="text-amber-400 text-xs bg-amber-500/10 border border-amber-500/20 rounded-lg px-3 py-2">
                  Enter {5 - (scores?.length || 0)} more score{5 - (scores?.length || 0) !== 1 ? 's' : ''} to qualify
                </div>
              )}
            </div>
          )}

          {/* Charity */}
          <div className="glass-card p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-white font-semibold">Charity</h2>
              <Link href="/charity" className="text-emerald-400 text-sm hover:text-emerald-300 flex items-center gap-1 transition-colors">
                {(profile as any)?.charities?.name ? 'Change' : 'Choose'} <ArrowRight className="w-3 h-3" />
              </Link>
            </div>

            {(profile as any)?.charities?.name ? (
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-pink-500/20 border border-pink-500/30 flex items-center justify-center flex-shrink-0">
                  <Heart className="w-4 h-4 text-pink-400" />
                </div>
                <div>
                  <div className="text-white text-sm font-medium">{(profile as any).charities.name}</div>
                  <div className="text-zinc-500 text-xs">
                    {profile?.charity_contribution_percent}% of subscription
                  </div>
                </div>
              </div>
            ) : (
              <div className="text-center py-4">
                <Heart className="w-7 h-7 text-zinc-700 mx-auto mb-2" />
                <p className="text-zinc-500 text-sm mb-2">No charity selected yet</p>
                <Link href="/charity" className="text-emerald-400 text-sm hover:text-emerald-300 transition-colors">
                  Choose a charity →
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
