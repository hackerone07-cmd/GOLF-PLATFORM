'use client';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { LayoutDashboard, Users, Trophy, Heart, Award, BarChart3, LogOut, ChevronLeft } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { cn } from '@/lib/utils';

const NAV = [
  { href: '/admin', label: 'Overview', icon: LayoutDashboard, exact: true },
  { href: '/admin/users', label: 'Users', icon: Users },
  { href: '/admin/draws', label: 'Draws', icon: Trophy },
  { href: '/admin/charities', label: 'Charities', icon: Heart },
  { href: '/admin/winners', label: 'Winners', icon: Award },
];

export default function AdminSidebar({ profile }: { profile: any }) {
  const pathname = usePathname();
  const router = useRouter();
  const supabase = createClient();

  async function signOut() {
    await supabase.auth.signOut();
    router.push('/');
  }

  return (
    <aside className="hidden md:flex fixed left-0 top-0 bottom-0 w-64 flex-col border-r border-white/[0.06] bg-black/30 backdrop-blur-sm z-40">
      <div className="p-6 border-b border-white/[0.06]">
        <div className="flex items-center gap-2 mb-1">
          <div className="w-8 h-8 rounded-lg bg-emerald-500 flex items-center justify-center">
            <span className="text-white font-bold text-sm">G</span>
          </div>
          <span className="text-white font-semibold" style={{ fontFamily: 'var(--font-display)' }}>Golf Charity</span>
        </div>
        <span className="text-xs text-amber-400 bg-amber-500/10 border border-amber-500/20 px-2 py-0.5 rounded-full ml-10">Admin</span>
      </div>

      <nav className="flex-1 p-4 space-y-1">
        {NAV.map(({ href, label, icon: Icon, exact }) => {
          const active = exact ? pathname === href : pathname.startsWith(href) && !(exact && pathname !== href);
          return (
            <Link key={href} href={href} className={cn('nav-link', active ? 'active' : '')}>
              <Icon className="w-4 h-4 flex-shrink-0" />{label}
            </Link>
          );
        })}
      </nav>

      <div className="p-4 border-t border-white/[0.06] space-y-2">
        <Link href="/dashboard" className="nav-link text-zinc-500">
          <ChevronLeft className="w-4 h-4" /> Back to app
        </Link>
        <button onClick={signOut} className="nav-link w-full text-red-400 hover:bg-red-500/10">
          <LogOut className="w-4 h-4" /> Sign out
        </button>
      </div>
    </aside>
  );
}
