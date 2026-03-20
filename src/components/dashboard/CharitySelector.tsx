'use client';
import { useState } from 'react';
import { Heart, Check, Loader2, Globe, ExternalLink } from 'lucide-react';
import { formatCurrency } from '@/lib/utils';
import type { Charity } from '@/types';

interface Props {
  charities: Charity[];
  selectedId: string | null | undefined;
  contributionPercent: number;
  plan: string;
}

const BASE_AMOUNTS: Record<string, number> = { monthly: 10, yearly: 8 };

export default function CharitySelector({ charities, selectedId, contributionPercent, plan }: Props) {
  const [selected, setSelected] = useState(selectedId || '');
  const [percent, setPercent] = useState(contributionPercent);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [search, setSearch] = useState('');

  const monthlyBase = BASE_AMOUNTS[plan] || 10;
  const donationAmount = (monthlyBase * percent) / 100;

  const filtered = charities.filter(c =>
    c.name.toLowerCase().includes(search.toLowerCase()) ||
    (c.description || '').toLowerCase().includes(search.toLowerCase())
  );

  async function save() {
    if (!selected) return;
    setSaving(true);
    try {
      await fetch('/api/charity', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ charity_id: selected, contribution_percent: percent }),
      });
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-6">
      {/* Contribution slider */}
      <div className="glass-card p-6 animate-in-2">
        <h2 className="text-white font-semibold mb-4">Contribution amount</h2>
        <div className="flex items-end justify-between mb-3">
          <div>
            <span className="text-3xl font-bold gradient-text" style={{ fontFamily: 'var(--font-display)' }}>
              {formatCurrency(donationAmount)}
            </span>
            <span className="text-zinc-500 text-sm ml-2">per month</span>
          </div>
          <span className="text-zinc-400 text-sm font-medium">{percent}%</span>
        </div>
        <input
          type="range" min="10" max="100" step="5" value={percent}
          onChange={e => setPercent(Number(e.target.value))}
          className="w-full accent-emerald-500 cursor-pointer"
        />
        <div className="flex justify-between text-zinc-600 text-xs mt-1">
          <span>10% minimum</span>
          <span>100%</span>
        </div>
        <p className="text-zinc-600 text-xs mt-3">
          Based on your {plan} subscription ({formatCurrency(monthlyBase)}/month prize pool contribution)
        </p>
      </div>

      {/* Charity search */}
      <div className="animate-in-3">
        <input
          type="text" placeholder="Search charities..." value={search}
          onChange={e => setSearch(e.target.value)}
          className="input-field mb-4"
        />

        <div className="grid md:grid-cols-2 gap-4">
          {filtered.map(charity => {
            const isSelected = selected === charity.id;
            return (
              <button key={charity.id} onClick={() => setSelected(charity.id)}
                className={`text-left p-5 rounded-2xl border transition-all duration-200 ${
                  isSelected
                    ? 'bg-emerald-500/10 border-emerald-500/40'
                    : 'glass-card-hover border-white/[0.08]'
                }`}>
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3 flex-1 min-w-0">
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${
                      isSelected ? 'bg-emerald-500 text-white' : 'bg-white/[0.06] text-zinc-400'
                    }`}>
                      <Heart className="w-5 h-5" />
                    </div>
                    <div className="min-w-0">
                      <div className="text-white font-medium text-sm flex items-center gap-2">
                        {charity.name}
                        {charity.is_featured && (
                          <span className="text-xs text-amber-400 bg-amber-500/10 px-1.5 py-0.5 rounded-full border border-amber-500/20">
                            Featured
                          </span>
                        )}
                      </div>
                      {charity.description && (
                        <p className="text-zinc-500 text-xs mt-1 line-clamp-2">{charity.description}</p>
                      )}
                      {charity.website && (
                        <a href={charity.website} target="_blank" rel="noopener noreferrer"
                          onClick={e => e.stopPropagation()}
                          className="text-emerald-400 text-xs flex items-center gap-1 mt-2 hover:text-emerald-300">
                          <Globe className="w-3 h-3" /> Website <ExternalLink className="w-3 h-3" />
                        </a>
                      )}
                    </div>
                  </div>
                  {isSelected && (
                    <div className="w-5 h-5 rounded-full bg-emerald-500 flex items-center justify-center flex-shrink-0">
                      <Check className="w-3 h-3 text-white" />
                    </div>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Save */}
      <div className="flex items-center gap-4 animate-in-4">
        <button onClick={save} disabled={saving || !selected}
          className="btn-primary flex items-center gap-2 py-3 px-8 disabled:opacity-50 disabled:cursor-not-allowed">
          {saving && <Loader2 className="w-4 h-4 animate-spin" />}
          {saved ? '✓ Saved!' : 'Save preferences'}
        </button>
        {!selected && (
          <p className="text-zinc-500 text-sm">Select a charity to save</p>
        )}
      </div>
    </div>
  );
}
