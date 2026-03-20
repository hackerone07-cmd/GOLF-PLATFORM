'use client';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { LayoutDashboard, Target, Trophy, Heart, Settings, LogOut, Shield } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { cn, getInitials, getSubscriptionBadgeColor } from '@/lib/utils';
import type { Profile } from '@/types';

const NAV = [
  { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/scores', label: 'My Scores', icon: Target },
  { href: '/draws', label: 'Draws', icon: Trophy },
  { href: '/charity', label: 'My Charity', icon: Heart },
  { href: '/settings', label: 'Settings', icon: Settings },
];

export default function Sidebar({ profile }: { profile: Profile }) {
  const pathname = usePathname();
  const router = useRouter();
  const supabase = createClient();

  async function signOut() {
    await supabase.auth.signOut();
    router.push('/');
    router.refresh();
  }

  return (
    <aside className="hidden md:flex fixed left-0 top-0 bottom-0 w-64 flex-col border-r border-white/[0.06] bg-black/20 backdrop-blur-sm z-40">
      {/* Logo */}
      <div className="p-6 border-b border-white/[0.06]">
        <Link href="/" className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-emerald-500 flex items-center justify-center flex-shrink-0">
            <span className="text-white font-bold text-sm">G</span>
          </div>
          <span className="text-white font-semibold" style={{ fontFamily: 'var(--font-display)' }}>Golf Charity</span>
        </Link>
      </div>

      {/* Nav */}
      <nav className="flex-1 p-4 space-y-1">
        {NAV.map(({ href, label, icon: Icon }) => (
          <Link key={href} href={href}
            className={cn('nav-link', pathname === href || (href !== '/dashboard' && pathname.startsWith(href)) ? 'active' : '')}>
            <Icon className="w-4 h-4 flex-shrink-0" />
            {label}
          </Link>
        ))}
        {profile?.role === 'admin' && (
          <Link href="/admin"
            className={cn('nav-link mt-2', pathname.startsWith('/admin') ? 'active' : '')}>
            <Shield className="w-4 h-4 flex-shrink-0" />
            Admin Panel
          </Link>
        )}
      </nav>

      {/* User info */}
      <div className="p-4 border-t border-white/[0.06]">
        <div className="glass-card p-4 mb-3">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-emerald-500/20 border border-emerald-500/30 flex items-center justify-center flex-shrink-0">
              <span className="text-emerald-400 text-sm font-semibold">{getInitials(profile?.full_name)}</span>
            </div>
            <div className="min-w-0">
              <div className="text-white text-sm font-medium truncate">{profile?.full_name || 'Member'}</div>
              <div className={cn('badge text-xs mt-0.5', getSubscriptionBadgeColor(profile?.subscription_status || 'inactive'))}>
                <span className="w-1.5 h-1.5 rounded-full bg-current" />
                {profile?.subscription_status || 'inactive'}
              </div>
            </div>
          </div>
        </div>
        <button onClick={signOut}
          className="nav-link w-full text-red-400 hover:text-red-300 hover:bg-red-500/10">
          <LogOut className="w-4 h-4 flex-shrink-0" />
          Sign out
        </button>
      </div>
    </aside>
  );
}
