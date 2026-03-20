'use client';
import { useState } from 'react';
import { Loader2, CheckCircle, AlertCircle, CreditCard } from 'lucide-react';
import { formatDate, getSubscriptionBadgeColor, cn } from '@/lib/utils';
import type { Profile } from '@/types';

export default function SubscriptionPanel({ profile }: { profile: Profile }) {
  const [loading, setLoading] = useState<string | null>(null);

  async function checkout(plan: 'monthly' | 'yearly') {
    setLoading(plan);
    try {
      const res = await fetch('/api/stripe/create-checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ plan }),
      });
      const { url } = await res.json();
      if (url) window.location.href = url;
    } finally {
      setLoading(null);
    }
  }

  const isActive = profile?.subscription_status === 'active';

  return (
    <div className="glass-card p-6 animate-in-3">
      <div className="flex items-center justify-between mb-5">
        <h2 className="text-white font-semibold">Subscription</h2>
        <span className={cn('badge', getSubscriptionBadgeColor(profile?.subscription_status || 'inactive'))}>
          <span className="w-1.5 h-1.5 rounded-full bg-current" />
          {profile?.subscription_status || 'inactive'}
        </span>
      </div>

      {isActive ? (
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-white/[0.03] rounded-xl p-4">
              <div className="text-zinc-500 text-xs mb-1">Plan</div>
              <div className="text-white font-medium capitalize">{profile.subscription_plan}</div>
            </div>
            <div className="bg-white/[0.03] rounded-xl p-4">
              <div className="text-zinc-500 text-xs mb-1">Renews</div>
              <div className="text-white font-medium">
                {profile.subscription_end_date ? formatDate(profile.subscription_end_date) : '—'}
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2 bg-emerald-500/10 border border-emerald-500/20 rounded-xl p-4">
            <CheckCircle className="w-4 h-4 text-emerald-400 flex-shrink-0" />
            <p className="text-emerald-300 text-sm">You're eligible for monthly draws and can submit scores.</p>
          </div>
          <div className="flex items-center gap-2 text-zinc-500 text-sm">
            <CreditCard className="w-4 h-4" />
            <span>Manage billing via your Stripe customer portal</span>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="flex items-start gap-2 bg-amber-500/10 border border-amber-500/20 rounded-xl p-4">
            <AlertCircle className="w-4 h-4 text-amber-400 flex-shrink-0 mt-0.5" />
            <p className="text-amber-300 text-sm">Subscribe to enter draws, submit scores, and support your charity.</p>
          </div>

          <div className="grid grid-cols-2 gap-4">
            {([
              { plan: 'monthly' as const, label: 'Monthly', price: '£10/mo', badge: null },
              { plan: 'yearly' as const, label: 'Yearly', price: '£96/yr', badge: 'Save £24' },
            ]).map(({ plan, label, price, badge }) => (
              <button key={plan} onClick={() => checkout(plan)} disabled={loading !== null}
                className="glass-card-hover p-5 text-left rounded-2xl border-white/[0.08] relative disabled:opacity-60">
                {badge && (
                  <span className="absolute top-3 right-3 text-xs text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-500/20">
                    {badge}
                  </span>
                )}
                <div className="text-white font-semibold mb-1">{label}</div>
                <div className="text-zinc-400 text-sm">{price}</div>
                <div className="mt-3 btn-primary text-xs py-1.5 px-3 inline-flex items-center gap-1.5">
                  {loading === plan && <Loader2 className="w-3 h-3 animate-spin" />}
                  Subscribe
                </div>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
