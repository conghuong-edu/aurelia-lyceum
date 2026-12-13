import { NextResponse } from 'next/server';
import { z } from 'zod';
import { createClient } from '@/lib/supabase/server';
import { getServerSession } from '@/lib/auth/session';
import { moderateAgoraContent } from '@/modules/ai-orchestrator';

const replySchema = z.object({
  threadId: z.string().uuid(),
  contentMd: z.string().min(5).max(3000),
});

export async function POST(request: Request) {
  const session = await getServerSession();
  if (session.isGuest || !session.profile) {
    return NextResponse.json({ error: 'Authentication required.' }, { status: 401 });
  }

  const json = await request.json().catch(() => null);
  const parsed = replySchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid reply payload.' }, { status: 400 });
  }

  const check = moderateAgoraContent('Phan hoi thao luan Agora', parsed.data.contentMd);
  if (check.status === 'rejected') {
    return NextResponse.json({ error: check.reasons.join(' ') }, { status: 422 });
  }

  const supabase = await createClient();
  const { data, error } = await supabase
    .from('forum_replies')
    .insert({
      thread_id: parsed.data.threadId,
      author_id: session.profile.id,
      content_md: check.sanitizedBody,
      moderation_status: check.piiDetected ? 'pending' : 'approved',
    })
    .select('id, thread_id, content_md, moderation_status, created_at')
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  const authorLabel =
    session.profile.is_under_16 && session.profile.alias_code
      ? session.profile.alias_code
      : session.profile.display_name;

  return NextResponse.json({ reply: { ...data, author_label: authorLabel } });
}
