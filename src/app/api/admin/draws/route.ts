import { NextRequest, NextResponse } from 'next/server';
import { createClient as createServerClient } from '@/lib/supabase/server';
import { createClient } from '@supabase/supabase-js';

const adminSupabase = () => createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

async function assertAdmin() {
  const supabase = createServerClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;
  const { data: profile } = await supabase.from('profiles').select('role').eq('id', user.id).single();
  return profile?.role === 'admin' ? user : null;
}

export async function POST(req: NextRequest) {
  const admin = await assertAdmin();
  if (!admin) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });

  const { month, year, draw_type } = await req.json();
  if (!month || !year) return NextResponse.json({ error: 'month and year required' }, { status: 400 });

  // Check if draw already exists for this month/year
  const supabase = adminSupabase();
  const { data: existing } = await supabase
    .from('draws').select('id').eq('month', month).eq('year', year).single();

  if (existing) return NextResponse.json({ error: 'Draw already exists for this month/year' }, { status: 409 });

  const { data, error } = await supabase.from('draws').insert({
    month, year,
    draw_type: draw_type || 'random',
    status: 'pending',
    jackpot_amount: 0,
    pool_4match: 0,
    pool_3match: 0,
    rolled_over_jackpot: 0,
  }).select().single();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json(data, { status: 201 });
}

export async function GET() {
  const admin = await assertAdmin();
  if (!admin) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });

  const supabase = adminSupabase();
  const { data, error } = await supabase
    .from('draws').select('*')
    .order('year', { ascending: false })
    .order('month', { ascending: false });

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json(data);
}
