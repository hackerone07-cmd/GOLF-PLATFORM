import { createClient } from '@supabase/supabase-js';
import { PRIZE_SPLIT } from './stripe';
import { generateRandomNumbers } from './utils';

function getAdminSupabase() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
  );
}

export async function generateAlgorithmicNumbers(): Promise<number[]> {
  const supabase = getAdminSupabase();
  const { data: scores } = await supabase.from('golf_scores').select('score');
  
  const freq: Record<number, number> = {};
  for (const s of scores || []) {
    freq[s.score] = (freq[s.score] || 0) + 1;
  }

  // Build weighted pool — more frequent scores get more entries
  const pool: number[] = [];
  for (let n = 1; n <= 45; n++) {
    const weight = Math.max(1, freq[n] || 0);
    for (let w = 0; w < weight; w++) pool.push(n);
  }

  const picked = new Set<number>();
  while (picked.size < 5) {
    picked.add(pool[Math.floor(Math.random() * pool.length)]);
  }
  return Array.from(picked).sort((a, b) => a - b);
}

export async function runDrawSimulation(drawId: string, type: 'random' | 'algorithmic') {
  const supabase = getAdminSupabase();

  const winningNumbers = type === 'algorithmic'
    ? await generateAlgorithmicNumbers()
    : generateRandomNumbers(5, 1, 45);

  // Get subscriber count for pool calculation
  const { count: subscriberCount } = await supabase
    .from('profiles')
    .select('*', { count: 'exact', head: true })
    .eq('subscription_status', 'active');

  const totalPool = (subscriberCount || 0) * 8; // £8 per subscriber goes to pool
  const { data: drawData } = await supabase.from('draws').select('rolled_over_jackpot').eq('id', drawId).single();
  const rolledOver = drawData?.rolled_over_jackpot || 0;

  const pool5 = totalPool * PRIZE_SPLIT.FIVE_MATCH + rolledOver;
  const pool4 = totalPool * PRIZE_SPLIT.FOUR_MATCH;
  const pool3 = totalPool * PRIZE_SPLIT.THREE_MATCH;

  // Get all active subscriber scores and build their entry numbers
  const { data: subscribers } = await supabase
    .from('profiles')
    .select('id')
    .eq('subscription_status', 'active');

  const results: { userId: string; numbers: number[]; matchCount: number }[] = [];

  for (const sub of subscribers || []) {
    const { data: scores } = await supabase
      .from('golf_scores')
      .select('score')
      .eq('user_id', sub.id)
      .order('played_at', { ascending: false })
      .limit(5);

    if (!scores || scores.length < 5) continue;

    const entryNumbers = scores.map(s => s.score);
    const matchCount = entryNumbers.filter(n => winningNumbers.includes(n)).length;
    results.push({ userId: sub.id, numbers: entryNumbers, matchCount });
  }

  // Group winners by tier
  const winners5 = results.filter(r => r.matchCount === 5);
  const winners4 = results.filter(r => r.matchCount === 4);
  const winners3 = results.filter(r => r.matchCount === 3);

  // Insert draw entries
  const entryInserts = results.map(r => ({
    draw_id: drawId,
    user_id: r.userId,
    numbers: r.numbers,
    match_count: r.matchCount,
    is_winner: r.matchCount >= 3,
    prize_amount: r.matchCount === 5 && winners5.length > 0
      ? pool5 / winners5.length
      : r.matchCount === 4 && winners4.length > 0
        ? pool4 / winners4.length
        : r.matchCount === 3 && winners3.length > 0
          ? pool3 / winners3.length
          : 0,
  }));

  if (entryInserts.length > 0) {
    await supabase.from('draw_entries').delete().eq('draw_id', drawId);
    await supabase.from('draw_entries').insert(entryInserts);
  }

  // Insert winner records
  const winnerInserts = [
    ...winners5.map(w => ({
      draw_id: drawId,
      user_id: w.userId,
      match_type: '5-match' as const,
      prize_amount: pool5 / winners5.length,
    })),
    ...winners4.map(w => ({
      draw_id: drawId,
      user_id: w.userId,
      match_type: '4-match' as const,
      prize_amount: pool4 / winners4.length,
    })),
    ...winners3.map(w => ({
      draw_id: drawId,
      user_id: w.userId,
      match_type: '3-match' as const,
      prize_amount: pool3 / winners3.length,
    })),
  ];

  await supabase.from('winners').delete().eq('draw_id', drawId);
  if (winnerInserts.length > 0) {
    await supabase.from('winners').insert(winnerInserts);
  }

  // Update draw record
  const nextRollover = winners5.length === 0 ? pool5 : 0;
  await supabase.from('draws').update({
    winning_numbers: winningNumbers,
    jackpot_amount: pool5,
    pool_4match: pool4,
    pool_3match: pool3,
    status: 'simulated',
  }).eq('id', drawId);

  return {
    winningNumbers,
    totalEntries: results.length,
    winners5: winners5.length,
    winners4: winners4.length,
    winners3: winners3.length,
    pool5, pool4, pool3,
    jackpotRolled: winners5.length === 0,
    nextRollover,
  };
}

export async function publishDraw(drawId: string) {
  const supabase = getAdminSupabase();
  await supabase.from('draws').update({ status: 'published' }).eq('id', drawId);

  // If no 5-match winner, roll jackpot to next draw
  const { data: draw } = await supabase.from('draws').select('*').eq('id', drawId).single();
  const { data: winners5 } = await supabase
    .from('winners').select('id').eq('draw_id', drawId).eq('match_type', '5-match');

  if (!winners5 || winners5.length === 0) {
    // Find or create next month's draw and set rolled over jackpot
    const nextMonth = draw.month === 12 ? 1 : draw.month + 1;
    const nextYear = draw.month === 12 ? draw.year + 1 : draw.year;

    let { data: nextDraw } = await supabase
      .from('draws').select('id').eq('month', nextMonth).eq('year', nextYear).single();

    if (!nextDraw) {
      const { data: created } = await supabase.from('draws').insert({
        month: nextMonth, year: nextYear, status: 'pending',
        rolled_over_jackpot: draw.jackpot_amount,
      }).select().single();
      nextDraw = created;
    } else {
      await supabase.from('draws').update({
        rolled_over_jackpot: draw.jackpot_amount,
      }).eq('id', nextDraw.id);
    }
  }
}
