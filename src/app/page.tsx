import Link from 'next/link';
import { ArrowRight, Heart, Trophy, Target, Star } from 'lucide-react';

const CHARITIES = [
  { name: 'Cancer Research UK', cause: 'Medical Research', color: '#10b981' },
  { name: 'Macmillan Cancer Support', cause: 'Patient Care', color: '#3b82f6' },
  { name: 'British Red Cross', cause: 'Emergency Relief', color: '#ef4444' },
  { name: 'Oxfam', cause: 'Poverty Relief', color: '#f59e0b' },
];

const HOW_IT_WORKS = [
  { step: '01', title: 'Subscribe', desc: 'Choose monthly or yearly. A portion goes directly to your chosen charity.' },
  { step: '02', title: 'Enter Scores', desc: 'Log your last 5 Stableford scores after each round. Your 5 scores become your draw numbers.' },
  { step: '03', title: 'Win', desc: 'Match 3, 4, or all 5 numbers in our monthly draw. Jackpot rolls over until someone wins.' },
];

export default function HomePage() {
  return (
    <div className="hero-bg min-h-screen">
      {/* Nav */}
      <nav className="fixed top-0 inset-x-0 z-50 border-b border-white/[0.06] bg-black/40 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-emerald-500 flex items-center justify-center">
              <span className="text-white font-bold text-sm">G</span>
            </div>
            <span className="text-white font-semibold text-lg" style={{ fontFamily: 'var(--font-display)' }}>
              Golf Charity
            </span>
          </div>
          <div className="hidden md:flex items-center gap-8">
            <Link href="#how" className="text-zinc-400 hover:text-white text-sm transition-colors">How it works</Link>
            <Link href="#charities" className="text-zinc-400 hover:text-white text-sm transition-colors">Charities</Link>
            <Link href="#prizes" className="text-zinc-400 hover:text-white text-sm transition-colors">Prizes</Link>
          </div>
          <div className="flex items-center gap-3">
            <Link href="/login" className="text-zinc-400 hover:text-white text-sm transition-colors">Log in</Link>
            <Link href="/signup" className="btn-primary text-sm py-2 px-4">Get started</Link>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="pt-32 pb-24 px-6">
        <div className="max-w-5xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 bg-emerald-500/10 border border-emerald-500/20 rounded-full px-4 py-1.5 mb-8 animate-in-1">
            <Heart className="w-3.5 h-3.5 text-emerald-400" />
            <span className="text-emerald-400 text-sm font-medium">£24,000+ donated to charity this year</span>
          </div>

          <h1 className="text-6xl md:text-8xl text-white leading-[1.05] mb-6 animate-in-1" style={{ fontFamily: 'var(--font-display)' }}>
            Play golf.<br />
            <span className="gradient-text italic">Win prizes.</span><br />
            Change lives.
          </h1>

          <p className="text-zinc-400 text-xl max-w-2xl mx-auto mb-10 animate-in-2 leading-relaxed">
            Every score you enter could win you a cash prize — and every subscription supports 
            a charity you believe in. Golf with purpose.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center animate-in-3">
            <Link href="/signup" className="btn-primary flex items-center justify-center gap-2 text-base py-3 px-8">
              Start playing <ArrowRight className="w-4 h-4" />
            </Link>
            <Link href="#how" className="btn-secondary flex items-center justify-center gap-2 text-base py-3 px-8">
              How it works
            </Link>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-3 gap-6 mt-20 max-w-2xl mx-auto animate-in-4">
            {[
              { value: '2,400+', label: 'Active members' },
              { value: '£8,200', label: 'Current jackpot' },
              { value: '14', label: 'Charity partners' },
            ].map(stat => (
              <div key={stat.label} className="text-center">
                <div className="text-3xl font-bold text-white gradient-text" style={{ fontFamily: 'var(--font-display)' }}>
                  {stat.value}
                </div>
                <div className="text-zinc-500 text-sm mt-1">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section id="how" className="py-24 px-6 border-t border-white/[0.06]">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl text-white mb-4" style={{ fontFamily: 'var(--font-display)' }}>
              Simple as a birdie putt
            </h2>
            <p className="text-zinc-500">Three steps to play, win, and give.</p>
          </div>
          <div className="grid md:grid-cols-3 gap-8">
            {HOW_IT_WORKS.map((item, i) => (
              <div key={i} className="glass-card p-8 relative overflow-hidden group">
                <div className="text-7xl font-bold text-white/[0.04] absolute -top-2 -right-2"
                  style={{ fontFamily: 'var(--font-display)' }}>{item.step}</div>
                <div className="w-10 h-10 rounded-xl bg-emerald-500/20 border border-emerald-500/30 
                               flex items-center justify-center mb-6 group-hover:bg-emerald-500/30 transition-colors">
                  <span className="text-emerald-400 font-bold text-sm">{item.step}</span>
                </div>
                <h3 className="text-xl text-white font-semibold mb-3">{item.title}</h3>
                <p className="text-zinc-500 leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Prize pools */}
      <section id="prizes" className="py-24 px-6">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl text-white mb-4" style={{ fontFamily: 'var(--font-display)' }}>
              Three ways to win
            </h2>
            <p className="text-zinc-500">Match 3, 4, or all 5 of your scores to the monthly draw.</p>
          </div>
          <div className="grid md:grid-cols-3 gap-6">
            {[
              { match: '3 numbers', share: '25%', desc: 'Match any 3 of 5', icon: <Target className="w-5 h-5" /> },
              { match: '4 numbers', share: '35%', desc: 'Match any 4 of 5', icon: <Star className="w-5 h-5" /> },
              { match: '5 numbers', share: '40% + Rollover', desc: 'Full house jackpot', icon: <Trophy className="w-5 h-5" />, highlight: true },
            ].map((tier, i) => (
              <div key={i} className={`p-8 rounded-2xl border transition-all ${
                tier.highlight
                  ? 'bg-emerald-500/10 border-emerald-500/30 emerald-glow'
                  : 'glass-card'
              }`}>
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center mb-6 ${
                  tier.highlight ? 'bg-emerald-500 text-white' : 'bg-white/[0.06] text-zinc-400'
                }`}>
                  {tier.icon}
                </div>
                <div className={`text-3xl font-bold mb-1 ${tier.highlight ? 'gradient-text' : 'text-white'}`}
                  style={{ fontFamily: 'var(--font-display)' }}>
                  {tier.share}
                </div>
                <div className="text-white font-medium mb-1">{tier.match}</div>
                <div className="text-zinc-500 text-sm">{tier.desc}</div>
                {tier.highlight && (
                  <div className="mt-4 text-xs text-emerald-400 bg-emerald-500/10 rounded-lg px-3 py-2">
                    Rolls over if unclaimed each month
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Charities */}
      <section id="charities" className="py-24 px-6 border-t border-white/[0.06]">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <div className="inline-flex items-center gap-2 text-emerald-400 mb-4">
              <Heart className="w-4 h-4" />
              <span className="text-sm font-medium">Choose your cause</span>
            </div>
            <h2 className="text-4xl md:text-5xl text-white" style={{ fontFamily: 'var(--font-display)' }}>
              Every subscription gives back
            </h2>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
            {CHARITIES.map((c, i) => (
              <div key={i} className="glass-card-hover p-6 rounded-2xl cursor-pointer">
                <div className="w-10 h-10 rounded-xl mb-4" style={{ backgroundColor: `${c.color}20`, border: `1px solid ${c.color}40` }}>
                  <Heart className="w-5 h-5 m-2.5" style={{ color: c.color }} />
                </div>
                <div className="text-white font-medium text-sm mb-1">{c.name}</div>
                <div className="text-zinc-500 text-xs">{c.cause}</div>
              </div>
            ))}
          </div>
          <p className="text-center text-zinc-600 text-sm mt-8">
            10% of every subscription — you can choose to give more
          </p>
        </div>
      </section>

      {/* Pricing */}
      <section className="py-24 px-6 border-t border-white/[0.06]">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl text-white mb-4" style={{ fontFamily: 'var(--font-display)' }}>
              Simple, honest pricing
            </h2>
            <p className="text-zinc-500">No hidden fees. Cancel any time.</p>
          </div>
          <div className="grid md:grid-cols-2 gap-6">
            {[
              { name: 'Monthly', price: '£10', period: 'per month', savings: null, plan: 'monthly' },
              { name: 'Yearly', price: '£96', period: 'per year', savings: 'Save £24', plan: 'yearly' },
            ].map(plan => (
              <div key={plan.plan} className={`p-8 rounded-2xl border ${
                plan.plan === 'yearly' ? 'bg-emerald-500/10 border-emerald-500/30' : 'glass-card'
              }`}>
                <div className="flex items-start justify-between mb-6">
                  <div>
                    <div className="text-white font-semibold mb-1">{plan.name}</div>
                    <div className="text-3xl text-white font-bold" style={{ fontFamily: 'var(--font-display)' }}>
                      {plan.price}
                    </div>
                    <div className="text-zinc-500 text-sm">{plan.period}</div>
                  </div>
                  {plan.savings && (
                    <span className="bg-emerald-500/20 text-emerald-400 text-xs font-medium px-2.5 py-1 rounded-full border border-emerald-500/30">
                      {plan.savings}
                    </span>
                  )}
                </div>
                <ul className="space-y-3 mb-8">
                  {['Monthly prize draw entry', '5-score rolling tracker', 'Charity contribution', 'Full dashboard access'].map(f => (
                    <li key={f} className="flex items-center gap-2 text-sm text-zinc-400">
                      <div className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                      {f}
                    </li>
                  ))}
                </ul>
                <Link href="/signup" className={plan.plan === 'yearly' ? 'btn-primary w-full text-center block' : 'btn-secondary w-full text-center block'}>
                  Get started
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-white/[0.06] py-12 px-6">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded bg-emerald-500 flex items-center justify-center">
              <span className="text-white font-bold text-xs">G</span>
            </div>
            <span className="text-zinc-500 text-sm">Golf Charity Platform</span>
          </div>
          <div className="text-zinc-600 text-xs">
            © 2026 Golf Charity. Built with care for the community.
          </div>
        </div>
      </footer>
    </div>
  );
}
