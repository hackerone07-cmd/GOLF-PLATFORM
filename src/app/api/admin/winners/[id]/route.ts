import { NextRequest, NextResponse } from 'next/server';
import { createClient as createServerClient } from '@/lib/supabase/server';
import { createClient } from '@supabase/supabase-js';
import { sendWinnerVerificationEmail } from '@/lib/email';

const adminDb = () => createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!);

async function assertAdmin() {
  const supabase = createServerClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;
  const { data: p } = await supabase.from('profiles').select('role').eq('id', user.id).single();
  return p?.role === 'admin' ? user : null;
}

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  if (!await assertAdmin()) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });

  const body = await req.json();
  const db = adminDb();

  const { data, error } = await db.from('winners').update(body).eq('id', params.id).select('*, profiles(full_name, email)').single();
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  // Send email on approval
  if (body.verification_status === 'approved' && data.profiles?.email) {
    try {
      await sendWinnerVerificationEmail(
        data.profiles.email,
        data.profiles.full_name || 'Winner',
        data.prize_amount
      );
    } catch { /* email errors shouldn't fail the request */ }
  }

  return NextResponse.json(data);
}
