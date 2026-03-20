'use client';
import { useState } from 'react';
import { Plus, Trash2, AlertCircle, CheckCircle, Loader2, Info } from 'lucide-react';
import { formatDate } from '@/lib/utils';
import type { GolfScore } from '@/types';

interface Props {
  initialScores: GolfScore[];
  isSubscribed: boolean;
}

export default function ScoreManager({ initialScores, isSubscribed }: Props) {
  const [scores, setScores] = useState<GolfScore[]>(initialScores);
  const [form, setForm] = useState({ score: '', played_at: '' });
  const [loading, setLoading] = useState(false);
  const [deleting, setDeleting] = useState<string | null>(null);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  async function addScore(e: React.FormEvent) {
    e.preventDefault();
    if (!isSubscribed) return;
    setLoading(true);
    setMessage(null);
    try {
      const res = await fetch('/api/scores', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ score: parseInt(form.score), played_at: form.played_at }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to add score');
      // Refresh scores
      const refreshRes = await fetch('/api/scores');
      const refreshData = await refreshRes.json();
      setScores(refreshData);
      setForm({ score: '', played_at: '' });
      setMessage({ type: 'success', text: 'Score added successfully!' });
    } catch (err: any) {
      setMessage({ type: 'error', text: err.message });
    } finally {
      setLoading(false);
      setTimeout(() => setMessage(null), 3000);
    }
  }

  async function deleteScore(id: string) {
    setDeleting(id);
    try {
      await fetch(`/api/scores/${id}`, { method: 'DELETE' });
      setScores(s => s.filter(x => x.id !== id));
    } finally {
      setDeleting(null);
    }
  }

  const today = new Date().toISOString().split('T')[0];

  return (
    <div className="grid md:grid-cols-2 gap-6">
      {/* Score list */}
      <div className="glass-card p-6 animate-in-2">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-white font-semibold">Your scores</h2>
          <span className="text-zinc-500 text-sm">{scores.length}/5</span>
        </div>

        {/* Visual progress */}
        <div className="flex gap-2 mb-6">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className={`flex-1 h-1.5 rounded-full transition-all ${
              i < scores.length ? 'bg-emerald-500' : 'bg-white/[0.08]'
            }`} />
          ))}
        </div>

        {scores.length > 0 ? (
          <div className="space-y-3">
            {scores.map((s, i) => (
              <div key={s.id}
                className="flex items-center justify-between p-3 rounded-xl bg-white/[0.03] border border-white/[0.06] group hover:border-white/[0.12] transition-all">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full flex items-center justify-center font-bold font-mono text-sm"
                    style={{
                      background: `radial-gradient(circle at 30% 30%, rgba(16,185,129,0.2), rgba(16,185,129,0.05))`,
                      border: '1px solid rgba(16,185,129,0.3)',
                      color: '#10b981',
                    }}>
                    {s.score}
                  </div>
                  <div>
                    <div className="text-white text-sm font-medium">Stableford pts</div>
                    <div className="text-zinc-500 text-xs">{formatDate(s.played_at)}</div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  {i === 0 && (
                    <span className="text-xs text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full">Latest</span>
                  )}
                  <button onClick={() => deleteScore(s.id)} disabled={deleting === s.id}
                    className="text-zinc-600 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-all p-1.5 rounded-lg hover:bg-red-500/10">
                    {deleting === s.id
                      ? <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      : <Trash2 className="w-3.5 h-3.5" />}
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-10">
            <div className="w-14 h-14 rounded-2xl bg-white/[0.04] border border-white/[0.08] flex items-center justify-center mx-auto mb-4">
              <span className="text-2xl">🏌️</span>
            </div>
            <p className="text-zinc-500">No scores logged yet</p>
            <p className="text-zinc-600 text-sm mt-1">Add your first round below</p>
          </div>
        )}

        {scores.length === 5 && (
          <div className="mt-4 flex items-start gap-2 bg-blue-500/10 border border-blue-500/20 rounded-xl p-3">
            <Info className="w-4 h-4 text-blue-400 flex-shrink-0 mt-0.5" />
            <p className="text-blue-300 text-xs">You have 5 scores. Adding a new one will replace your oldest score.</p>
          </div>
        )}
      </div>

      {/* Add score form */}
      <div className="space-y-4 animate-in-3">
        <div className="glass-card p-6">
          <h2 className="text-white font-semibold mb-5">Add a score</h2>

          {!isSubscribed && (
            <div className="bg-amber-500/10 border border-amber-500/20 rounded-xl p-4 mb-5 flex items-start gap-3">
              <AlertCircle className="w-4 h-4 text-amber-400 flex-shrink-0 mt-0.5" />
              <p className="text-amber-300 text-sm">An active subscription is required to enter scores.</p>
            </div>
          )}

          <form onSubmit={addScore} className="space-y-4">
            <div>
              <label className="text-zinc-400 text-sm mb-2 block">Stableford score <span className="text-zinc-600">(1–45)</span></label>
              <input type="number" min="1" max="45" value={form.score}
                onChange={e => setForm({ ...form, score: e.target.value })}
                className="input-field" placeholder="e.g. 34" required disabled={!isSubscribed} />
            </div>
            <div>
              <label className="text-zinc-400 text-sm mb-2 block">Date played</label>
              <input type="date" max={today} value={form.played_at}
                onChange={e => setForm({ ...form, played_at: e.target.value })}
                className="input-field" required disabled={!isSubscribed} />
            </div>

            {message && (
              <div className={`flex items-center gap-2 rounded-xl px-4 py-3 text-sm ${
                message.type === 'success'
                  ? 'bg-emerald-500/10 border border-emerald-500/20 text-emerald-400'
                  : 'bg-red-500/10 border border-red-500/20 text-red-400'
              }`}>
                {message.type === 'success'
                  ? <CheckCircle className="w-4 h-4" />
                  : <AlertCircle className="w-4 h-4" />}
                {message.text}
              </div>
            )}

            <button type="submit" disabled={loading || !isSubscribed}
              className="btn-primary w-full flex items-center justify-center gap-2 py-3 disabled:opacity-50 disabled:cursor-not-allowed">
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}
              Add score
            </button>
          </form>
        </div>

        {/* Info card */}
        <div className="glass-card p-5">
          <h3 className="text-white text-sm font-medium mb-3">How scores work</h3>
          <ul className="space-y-2 text-zinc-500 text-sm">
            <li className="flex items-start gap-2"><span className="text-emerald-500 mt-0.5">•</span> Only your 5 most recent scores are kept</li>
            <li className="flex items-start gap-2"><span className="text-emerald-500 mt-0.5">•</span> Scores must be in Stableford format (1–45)</li>
            <li className="flex items-start gap-2"><span className="text-emerald-500 mt-0.5">•</span> Your 5 scores become your draw numbers for that month</li>
            <li className="flex items-start gap-2"><span className="text-emerald-500 mt-0.5">•</span> You need all 5 scores to be eligible for the draw</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
