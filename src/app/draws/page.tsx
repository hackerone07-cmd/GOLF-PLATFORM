import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { formatCurrency, getMonthName } from '@/lib/utils';
import { Trophy, Clock, CheckCircle, AlertCircle } from 'lucide-react';

export default async function DrawsPage() {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect('/login');

  const [{ data: draws }, { data: myWins }, { data: scores }] = await Promise.all([
    supabase.from('draws').select('*')
      .in('status', ['published', 'pending'])
      .order('year', { ascending: false })
      .order('month', { ascending: false })
      .limit(12),
    supabase.from('winners')
      .select('*, draws(month,year)')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false }),
    supabase.from('golf_scores')
      .select('score')
      .eq('user_id', user.id)
      .order('played_at', { ascending: false })
      .limit(5),
  ]);

  const userNumbers = scores?.map(s => s.score) || [];
  const publishedDraws = draws?.filter(d => d.status === 'published') || [];
  const pendingDraw = draws?.find(d => d.status === 'pending');

  return (
    <div className="space-y-8">
      <div className="animate-in-1">
        <h1 className="page-title">Draws</h1>
        <p className="text-zinc-500 mt-1">
          Monthly prize draws — enter automatically when you have all 5 scores logged.
        </p>
      </div>

      {/* Upcoming draw */}
      {pendingDraw && (
        <div className="bg-emerald-500/[0.08] border border-emerald-500/30 rounded-2xl p-6 animate-in-2">
          <div className="flex items-start justify-between gap-4 flex-wrap">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <Clock className="w-4 h-4 text-emerald-400" />
                <span className="text-emerald-400 text-sm font-medium">Upcoming draw</span>
              </div>
              <h2 className="text-2xl text-white font-bold" style={{ fontFamily: 'var(--font-display)' }}>
                {getMonthName(pendingDraw.month)} {pendingDraw.year}
              </h2>
              <p className="text-zinc-500 text-sm mt-1">
                Jackpot:{' '}
                <span className="text-white font-semibold">
                  {formatCurrency((pendingDraw.jackpot_amount || 0) + (pendingDraw.rolled_over_jackpot || 0))}
                </span>
                {(pendingDraw.rolled_over_jackpot || 0) > 0 && (
                  <span className="text-amber-400 text-xs ml-2">
                    (includes {formatCurrency(pendingDraw.rolled_over_jackpot)} rollover)
                  </span>
                )}
              </p>
            </div>

            <div>
              <div className="text-zinc-500 text-xs mb-2">Your draw numbers</div>
              {userNumbers.length === 5 ? (
                <div className="flex gap-2">
                  {userNumbers.map((n, i) => (
                    <div key={i}
                      className="w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold font-mono"
                      style={{
                        background: 'linear-gradient(135deg, #10b981, #047857)',
                        boxShadow: '0 4px 16px rgba(16,185,129,0.35)',
                        color: '#fff',
                      }}>
                      {n}
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-amber-400 text-sm flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 flex-shrink-0" />
                  Need {5 - userNumbers.length} more score{5 - userNumbers.length !== 1 ? 's' : ''} to qualify
                </div>
              )}
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4 mt-6 pt-5 border-t border-white/[0.08]">
            {[
              { label: '3-match pool', val: formatCurrency(pendingDraw.pool_3match || 0) },
              { label: '4-match pool', val: formatCurrency(pendingDraw.pool_4match || 0) },
              { label: 'Jackpot (5-match)', val: formatCurrency((pendingDraw.jackpot_amount || 0) + (pendingDraw.rolled_over_jackpot || 0)) },
            ].map(({ label, val }) => (
              <div key={label} className="text-center">
                <div className="text-white font-semibold" style={{ fontFamily: 'var(--font-display)' }}>{val}</div>
                <div className="text-zinc-600 text-xs mt-0.5">{label}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* My winnings */}
      {myWins && myWins.length > 0 && (
        <div className="glass-card p-6 animate-in-3">
          <h2 className="text-white font-semibold mb-5 flex items-center gap-2">
            <Trophy className="w-4 h-4 text-amber-400" />
            My winnings
          </h2>
          <div className="space-y-3">
            {myWins.map((w: any) => (
              <div key={w.id}
                className="flex items-center justify-between py-3 border-b border-white/[0.05] last:border-0">
                <div>
                  <div className="text-white text-sm font-medium">
                    {w.draws ? `${getMonthName(w.draws.month)} ${w.draws.year}` : 'Draw'}
                  </div>
                  <div className="text-zinc-500 text-xs mt-0.5 capitalize">{w.match_type}</div>
                </div>
                <div className="text-right">
                  <div className="text-emerald-400 font-semibold">{formatCurrency(w.prize_amount)}</div>
                  <div className={`text-xs mt-0.5 capitalize ${w.payment_status === 'paid' ? 'text-emerald-400' : 'text-amber-400'}`}>
                    {w.payment_status}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Past draws */}
      {publishedDraws.length > 0 && (
        <div className="animate-in-4">
          <h2 className="text-white font-semibold mb-4">Past draws</h2>
          <div className="space-y-3">
            {publishedDraws.map((draw: any) => {
              const myMatch = draw.winning_numbers
                ? (draw.winning_numbers as number[]).filter(n => userNumbers.includes(n)).length
                : 0;
              return (
                <div key={draw.id} className="glass-card p-5">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <div className="text-white font-medium mb-3">
                        {getMonthName(draw.month)} {draw.year}
                      </div>
                      <div className="flex gap-2 flex-wrap">
                        {(draw.winning_numbers as number[])?.map((n, i) => (
                          <div key={i}
                            className={`w-9 h-9 rounded-full flex items-center justify-center text-sm font-bold font-mono transition-all ${
                              userNumbers.includes(n)
                                ? 'bg-emerald-500/20 border border-emerald-500/40 text-emerald-400'
                                : 'bg-white/[0.05] border border-white/[0.08] text-zinc-400'
                            }`}>
                            {n}
                          </div>
                        ))}
                      </div>
                    </div>
                    <div className="text-right flex-shrink-0">
                      {myMatch >= 3 ? (
                        <div className="flex items-center gap-1.5 text-emerald-400 text-sm">
                          <CheckCircle className="w-4 h-4" />
                          {myMatch} matched!
                        </div>
                      ) : (
                        <div className="text-zinc-600 text-xs">{myMatch} matched</div>
                      )}
                      <div className="text-zinc-600 text-xs mt-1">
                        Jackpot: {formatCurrency(draw.jackpot_amount || 0)}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {!pendingDraw && publishedDraws.length === 0 && (
        <div className="glass-card p-12 text-center animate-in-3">
          <Trophy className="w-10 h-10 text-zinc-700 mx-auto mb-4" />
          <p className="text-zinc-500">No draws yet. Check back soon.</p>
        </div>
      )}
    </div>
  );
}
