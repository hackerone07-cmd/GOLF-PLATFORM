'use client';
import { useState } from 'react';
import { CheckCircle, XCircle, DollarSign, Loader2, Trophy } from 'lucide-react';
import { formatCurrency, getMonthName, cn } from '@/lib/utils';

export default function WinnersPanel({ initialWinners }: { initialWinners: any[] }) {
  const [winners, setWinners] = useState(initialWinners);
  const [loading, setLoading] = useState<string | null>(null);
  const [filter, setFilter] = useState<'all' | 'pending' | 'approved' | 'rejected'>('all');

  async function updateStatus(id: string, verification_status?: string, payment_status?: string) {
    setLoading(id);
    const body: any = {};
    if (verification_status) body.verification_status = verification_status;
    if (payment_status) body.payment_status = payment_status;

    await fetch(`/api/admin/winners/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
    setWinners(ws => ws.map(w => w.id === id ? { ...w, ...body } : w));
    setLoading(null);
  }

  const filtered = winners.filter(w => filter === 'all' || w.verification_status === filter);

  const counts = {
    pending: winners.filter(w => w.verification_status === 'pending').length,
    approved: winners.filter(w => w.verification_status === 'approved').length,
    unpaid: winners.filter(w => w.verification_status === 'approved' && w.payment_status === 'pending').length,
  };

  return (
    <div className="space-y-5">
      {/* Summary */}
      <div className="grid grid-cols-3 gap-4 animate-in-2">
        {[
          { label: 'Pending review', value: counts.pending, color: 'text-amber-400 bg-amber-500/10 border-amber-500/20' },
          { label: 'Approved', value: counts.approved, color: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20' },
          { label: 'Unpaid', value: counts.unpaid, color: 'text-red-400 bg-red-500/10 border-red-500/20' },
        ].map(({ label, value, color }) => (
          <div key={label} className={`glass-card p-4 border ${color.split(' ').slice(1).join(' ')}`}>
            <div className={`text-2xl font-bold ${color.split(' ')[0]}`} style={{ fontFamily: 'var(--font-display)' }}>{value}</div>
            <div className="text-zinc-500 text-xs mt-1">{label}</div>
          </div>
        ))}
      </div>

      {/* Filter tabs */}
      <div className="flex gap-2 animate-in-3">
        {(['all', 'pending', 'approved', 'rejected'] as const).map(f => (
          <button key={f} onClick={() => setFilter(f)}
            className={cn('px-4 py-1.5 rounded-xl text-sm border transition-all capitalize', {
              'bg-emerald-500/20 border-emerald-500/40 text-emerald-400': filter === f,
              'glass-card-hover border-white/[0.08] text-zinc-400': filter !== f,
            })}>
            {f}
          </button>
        ))}
      </div>

      {/* Winners list */}
      <div className="space-y-3 animate-in-4">
        {filtered.length === 0 && (
          <div className="glass-card p-10 text-center">
            <Trophy className="w-8 h-8 text-zinc-700 mx-auto mb-3" />
            <p className="text-zinc-500">No winners in this category</p>
          </div>
        )}
        {filtered.map((w: any) => (
          <div key={w.id} className="glass-card p-5">
            <div className="flex items-start justify-between gap-4">
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap mb-1">
                  <span className="text-white font-medium text-sm">{w.profiles?.full_name || w.profiles?.email}</span>
                  <span className={cn('badge text-xs capitalize', {
                    'bg-amber-500/20 text-amber-400 border-amber-500/30': w.verification_status === 'pending',
                    'bg-emerald-500/20 text-emerald-400 border-emerald-500/30': w.verification_status === 'approved',
                    'bg-red-500/20 text-red-400 border-red-500/30': w.verification_status === 'rejected',
                  })}>
                    {w.verification_status}
                  </span>
                  <span className={cn('badge text-xs', {
                    'bg-zinc-500/20 text-zinc-400 border-zinc-500/30': w.payment_status === 'pending',
                    'bg-emerald-500/20 text-emerald-400 border-emerald-500/30': w.payment_status === 'paid',
                  })}>
                    {w.payment_status === 'paid' ? '✓ Paid' : 'Unpaid'}
                  </span>
                </div>
                <div className="text-zinc-500 text-xs">
                  {w.draws ? `${getMonthName(w.draws.month)} ${w.draws.year}` : 'Draw'} ·
                  <span className="capitalize ml-1">{w.match_type}</span> ·
                  <span className="text-emerald-400 font-medium ml-1">{formatCurrency(w.prize_amount)}</span>
                </div>
                {w.profiles?.email && (
                  <div className="text-zinc-600 text-xs mt-0.5">{w.profiles.email}</div>
                )}
              </div>

              <div className="flex items-center gap-2 flex-shrink-0">
                {w.verification_status === 'pending' && (
                  <>
                    <button onClick={() => updateStatus(w.id, 'approved')} disabled={loading === w.id}
                      className="p-2 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 hover:bg-emerald-500/20 transition-colors"
                      title="Approve">
                      {loading === w.id ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle className="w-4 h-4" />}
                    </button>
                    <button onClick={() => updateStatus(w.id, 'rejected')} disabled={loading === w.id}
                      className="p-2 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 hover:bg-red-500/20 transition-colors"
                      title="Reject">
                      <XCircle className="w-4 h-4" />
                    </button>
                  </>
                )}
                {w.verification_status === 'approved' && w.payment_status === 'pending' && (
                  <button onClick={() => updateStatus(w.id, undefined, 'paid')} disabled={loading === w.id}
                    className="btn-primary flex items-center gap-1.5 text-xs py-2 px-3">
                    {loading === w.id ? <Loader2 className="w-3 h-3 animate-spin" /> : <DollarSign className="w-3 h-3" />}
                    Mark paid
                  </button>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
