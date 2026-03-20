import Sidebar from '@/components/dashboard/Sidebar';
import MobileNav from '@/components/dashboard/MobileNav';
import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const supabase = createClient();

  const { data: { session } } = await supabase.auth.getSession();

  if (!session) {
    redirect('/login');
  }

  const { data: profile } = await supabase
    .from('profiles')
    .select('*, charities(name)')
    .eq('id', session.user.id)
    .single();

  return (
    <div className="min-h-screen bg-background flex">
      <Sidebar profile={profile} />
      <div className="flex-1 flex flex-col min-h-screen md:ml-64">
        <MobileNav profile={profile} />
        <main className="flex-1 p-6 md:p-8">
          <div className="max-w-5xl mx-auto w-full">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}