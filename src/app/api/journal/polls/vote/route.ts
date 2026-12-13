import { NextResponse } from 'next/server';
import { z } from 'zod';
import { createClient } from '@/lib/supabase/server';
import { getServerSession } from '@/lib/auth/session';

const voteSchema = z.object({
  pollId: z.string().uuid(),
  optionKey: z.string().min(1).max(80),
});

export async function POST(request: Request) {
  const session = await getServerSession();
  if (session.isGuest || !session.profile) {
    return NextResponse.json({ error: 'Authentication required to vote.' }, { status: 401 });
  }

  const json = await request.json().catch(() => null);
  const parsed = voteSchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid poll vote payload.' }, { status: 400 });
  }

  const supabase = await createClient();
  const { error } = await supabase.from('journal_poll_votes').upsert(
    {
      poll_id: parsed.data.pollId,
      user_id: session.profile.id,
      option_key: parsed.data.optionKey,
    },
    { onConflict: 'poll_id,user_id' }
  );

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ ok: true, pollId: parsed.data.pollId, optionKey: parsed.data.optionKey });
}
