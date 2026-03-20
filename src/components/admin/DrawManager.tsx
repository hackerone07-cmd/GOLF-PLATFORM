'use client';
import { useState } from 'react';
import { Play, Send, Plus, Loader2, Trophy, Users, AlertCircle, CheckCircle } from 'lucide-react';
import { formatCurrency, getMonthName, cn } from '@/lib/utils';
import type { Draw } from '@/types';

interface SimResult {
  winningNumbers: number[];
  totalEntries: number;
  winners5: number;
  winners4: number;
  winners3: number;
  pool5: number;
  pool4: number;
  pool3: number;
  jackpotRolled: boolean;
}

export default function DrawManager({
  draws,
  currentMonth,
  currentYear,
}: {
  draws: Draw[];
  currentMonth: number;
  currentYear: number;
}) {
  const [loading, setLoading] = useState<string | null>(null);
  const [simResult, setSimResult] = useState<Record<string, SimResult>>({});
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const MONTHS = Array.from({ length: 12 }, (_, i) => i + 1);
  const YEARS = [currentYear, currentYear + 1];

  function showMessage(type: 'success' | 'error', text: string) {
    setMessage({ type, text });
    setTimeout(() => setMessage(null), 5000);
  }

  async function createDraw(month: number, year: number, drawType: string) {
    setLoading('create');
    try {
      const res = await fetch('/api/admin/draws', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ month, year, draw_type: drawType }),
      });
      if (!res.ok) throw new Error('Failed to create draw');
      showMessage('success', `Draw created for ${getMonthName(month)} ${year}`);
      window.location.reload();
    } catch (e: any) {
      showMessage('error', e.message);
    } finally {
      setLoading(null);
    }
  }

  async function simulate(drawId: string) {
    setLoading(drawId + '-sim');
    try {
      const res = await fetch(`/api/admin/draws/${drawId}/simulate`, { method: 'POST' });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Simulation failed');
      setSimResult(prev => ({ ...prev, [drawId]: data }));
      showMessage('success', 'Simulation complete — review results then publish');
    } catch (e: any) {
      showMessage('error', e.message);
    } finally {
      setLoading(null);
    }
  }

  async function publish(drawId: string) {
    setLoading(drawId + '-pub');
    try {
      const res = await fetch(`/api/admin/draws/${drawId}/publish`, { method: 'POST' });
      if (!res.ok) throw new Error('Publish failed');
      showMessage('success', 'Draw published! Results visible to subscribers.');
      window.location.reload();
    } catch (e: any) {
      showMessage('error', e.message);
    } finally {
      setLoading(null);
    }
  }

  const [newDraw, setNewDraw] = useState({ month: currentMonth, year: currentYear, drawType: 'random' });

  return (
    <div className="space-y-6">
      {message && (
        <div className={cn(
          'flex items-center gap-3 rounded-2xl px-5 py-4 border animate-in-1',
          message.type === 'success'
            ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400'
            : 'bg-red-500/10 border-red-500/20 text-red-400'
        )}>
          {message.type === 'success' ? <CheckCircle className="w-4 h-4 flex-shrink-0" /> : <AlertCircle className="w-4 h-4 flex-shrink-0" />}
          {message.text}
        </div>
      )}

      {/* Create new draw */}
      <div className="glass-card p-6 animate-in-2">
        <h2 className="text-white font-semibold mb-4 flex items-center gap-2">
          <Plus className="w-4 h-4 text-emerald-400" /> Create draw
        </h2>
        <div className="flex flex-wrap gap-3 items-end">
          <div>
            <label className="text-zinc-500 text-xs mb-1.5 block">Month</label>
            <select value={newDraw.month} onChange={e => setNewDraw({ ...newDraw, month: Number(e.target.value) })}
              className="input-field py-2 pr-8">
              {MONTHS.map(m => <option key={m} value={m}>{getMonthName(m)}</option>)}
            </select>
          </div>
          <div>
            <label className="text-zinc-500 text-xs mb-1.5 block">Year</label>
            <select value={newDraw.year} onChange={e => setNewDraw({ ...newDraw, year: Number(e.target.value) })}
              className="input-field py-2 pr-8">
              {YEARS.map(y => <option key={y} value={y}>{y}</option>)}
            </select>
          </div>
          <div>
            <label className="text-zinc-500 text-xs mb-1.5 block">Draw type</label>
            <select value={newDraw.drawType} onChange={e => setNewDraw({ ...newDraw, drawType: e.target.value })}
              className="input-field py-2 pr-8">
              <option value="random">Random</option>
              <option value="algorithmic">Algorithmic</option>
            </select>
          </div>
          <button
            onClick={() => createDraw(newDraw.month, newDraw.year, newDraw.drawType)}
            disabled={loading === 'create'}
            className="btn-primary flex items-center gap-2 py-2.5">
            {loading === 'create' ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}
            Create
          </button>
        </div>
      </div>

      {/* Draw list */}
      <div className="space-y-4 animate-in-3">
        {draws.length === 0 && (
          <div className="glass-card p-10 text-center text-zinc-500">No draws yet. Create one above.</div>
        )}
        {draws.map(draw => {
          const result = simResult[draw.id];
          const isSimLoading = loading === draw.id + '-sim';
          const isPubLoading = loading === draw.id + '-pub';

          return (
            <div key={draw.id} className="glass-card p-6">
              <div className="flex items-start justify-between gap-4 mb-4">
                <div>
                  <div className="flex items-center gap-3 mb-1">
                    <h3 className="text-white font-semibold text-lg" style={{ fontFamily: 'var(--font-display)' }}>
                      {getMonthName(draw.month)} {draw.year}
                    </h3>
                    <span className={cn('badge text-xs', {
                      'bg-zinc-500/20 text-zinc-400 border-zinc-500/30': draw.status === 'pending',
                      'bg-amber-500/20 text-amber-400 border-amber-500/30': draw.status === 'simulated',
                      'bg-emerald-500/20 text-emerald-400 border-emerald-500/30': draw.status === 'published',
                    })}>
                      {draw.status}
                    </span>
                    <span className="badge text-xs bg-blue-500/20 text-blue-400 border-blue-500/30 capitalize">
                      {draw.draw_type}
                    </span>
                  </div>
                  <div className="flex gap-4 text-sm text-zinc-500">
                    <span>Jackpot: <span className="text-white">{formatCurrency(draw.jackpot_amount + (draw.rolled_over_jackpot || 0))}</span></span>
                    {draw.rolled_over_jackpot > 0 && (
                      <span className="text-amber-400">+{formatCurrency(draw.rolled_over_jackpot)} rollover</span>
                    )}
                  </div>
                </div>

                <div className="flex gap-2 flex-shrink-0">
                  {draw.status !== 'published' && (
                    <button onClick={() => simulate(draw.id)} disabled={!!loading}
                      className="btn-secondary flex items-center gap-2 text-sm py-2">
                      {isSimLoading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Play className="w-3.5 h-3.5" />}
                      Simulate
                    </button>
                  )}
                  {(draw.status === 'simulated' || (result && draw.status !== 'published')) && (
                    <button onClick={() => publish(draw.id)} disabled={!!loading}
                      className="btn-primary flex items-center gap-2 text-sm py-2">
                      {isPubLoading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Send className="w-3.5 h-3.5" />}
                      Publish
                    </button>
                  )}
                </div>
              </div>

              {/* Winning numbers */}
              {draw.winning_numbers && (
                <div className="flex gap-2 mb-4">
                  <span className="text-zinc-500 text-xs self-center mr-1">Winning numbers:</span>
                  {draw.winning_numbers.map((n: number, i: number) => (
                    <div key={i} className="draw-number w-9 h-9 text-sm">{n}</div>
                  ))}
                </div>
              )}

              {/* Sim result */}
              {result && (
                <div className="bg-white/[0.03] rounded-xl p-4 border border-white/[0.06]">
                  <div className="text-zinc-400 text-xs font-medium mb-3 flex items-center gap-1.5">
                    <CheckCircle className="w-3.5 h-3.5 text-emerald-400" /> Simulation results
                  </div>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-sm">
                    <div><span className="text-zinc-500">Entries:</span> <span className="text-white">{result.totalEntries}</span></div>
                    <div><span className="text-zinc-500">5-match:</span> <span className={result.winners5 > 0 ? 'text-emerald-400' : 'text-zinc-400'}>{result.winners5}</span></div>
                    <div><span className="text-zinc-500">4-match:</span> <span className="text-white">{result.winners4}</span></div>
                    <div><span className="text-zinc-500">3-match:</span> <span className="text-white">{result.winners3}</span></div>
                  </div>
                  <div className="flex gap-4 mt-3 text-sm">
                    <span className="text-zinc-500">Jackpot pool: <span className="text-white">{formatCurrency(result.pool5)}</span></span>
                    {result.jackpotRolled && <span className="text-amber-400">⟳ Rolls to next month</span>}
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
