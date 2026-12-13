import { NextResponse } from 'next/server';
import { z } from 'zod';
import { createClient } from '@/lib/supabase/server';
import { getServerSession } from '@/lib/auth/session';

const modSchema = z.object({
  threadId: z.string().uuid(),
  action: z.enum(['approved', 'rejected']),
  reason: z.string().max(300).optional(),
});

export async function PATCH(request: Request) {
  const session = await getServerSession();
  if (session.role !== 'admin' || !session.profile) {
    return NextResponse.json({ error: 'Admin role required.' }, { status: 403 });
  }

  const json = await request.json().catch(() => null);
  const parsed = modSchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid moderation payload.' }, { status: 400 });
  }

  const supabase = await createClient();
  const { error } = await supabase
    .from('forum_threads')
    .update({ moderation_status: parsed.data.action })
    .eq('id', parsed.data.threadId);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  await supabase.from('moderation_logs').insert({
    moderator_id: session.profile.id,
    target_type: 'forum_thread',
    target_id: parsed.data.threadId,
    action: parsed.data.action,
    reason: parsed.data.reason?.trim() || 'Olympus Decree 147 moderation decision',
  });

  return NextResponse.json({ ok: true, threadId: parsed.data.threadId, status: parsed.data.action });
}
