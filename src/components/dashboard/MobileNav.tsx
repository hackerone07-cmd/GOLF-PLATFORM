'use client';
import { useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { Menu, X, LayoutDashboard, Target, Trophy, Heart, Settings, LogOut, Shield } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { cn } from '@/lib/utils';
import type { Profile } from '@/types';

const NAV = [
  { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/scores', label: 'My Scores', icon: Target },
  { href: '/draws', label: 'Draws', icon: Trophy },
  { href: '/charity', label: 'My Charity', icon: Heart },
  { href: '/settings', label: 'Settings', icon: Settings },
];

export default function MobileNav({ profile }: { profile: Profile }) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const router = useRouter();
  const supabase = createClient();

  async function signOut() {
    await supabase.auth.signOut();
    router.push('/');
  }

  return (
    <>
      <header className="md:hidden flex items-center justify-between px-6 h-16 border-b border-white/[0.06] bg-black/30 backdrop-blur-sm sticky top-0 z-30">
        <Link href="/" className="flex items-center gap-2">
          <div className="w-7 h-7 rounded bg-emerald-500 flex items-center justify-center">
            <span className="text-white font-bold text-xs">G</span>
          </div>
          <span className="text-white font-semibold text-sm" style={{ fontFamily: 'var(--font-display)' }}>Golf Charity</span>
        </Link>
        <button onClick={() => setOpen(true)} className="text-zinc-400 hover:text-white p-1">
          <Menu className="w-5 h-5" />
        </button>
      </header>

      {open && (
        <div className="fixed inset-0 z-50 md:hidden">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setOpen(false)} />
          <div className="absolute right-0 top-0 bottom-0 w-72 bg-zinc-950 border-l border-white/[0.08] flex flex-col">
            <div className="flex items-center justify-between p-5 border-b border-white/[0.06]">
              <span className="text-white font-semibold" style={{ fontFamily: 'var(--font-display)' }}>Menu</span>
              <button onClick={() => setOpen(false)} className="text-zinc-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>
            <nav className="flex-1 p-4 space-y-1">
              {NAV.map(({ href, label, icon: Icon }) => (
                <Link key={href} href={href} onClick={() => setOpen(false)}
                  className={cn('nav-link', pathname === href ? 'active' : '')}>
                  <Icon className="w-4 h-4" />{label}
                </Link>
              ))}
              {profile?.role === 'admin' && (
                <Link href="/admin" onClick={() => setOpen(false)}
                  className={cn('nav-link', pathname.startsWith('/admin') ? 'active' : '')}>
                  <Shield className="w-4 h-4" />Admin Panel
                </Link>
              )}
            </nav>
            <div className="p-4 border-t border-white/[0.06]">
              <div className="text-white text-sm font-medium mb-1">{profile?.full_name}</div>
              <div className="text-zinc-500 text-xs mb-4">{profile?.email}</div>
              <button onClick={signOut} className="nav-link w-full text-red-400 hover:bg-red-500/10">
                <LogOut className="w-4 h-4" />Sign out
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
