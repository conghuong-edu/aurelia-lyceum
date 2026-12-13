import { NextResponse } from 'next/server';
import { z } from 'zod';
import { createClient } from '@/lib/supabase/server';
import { getServerSession } from '@/lib/auth/session';
import { moderateAgoraContent } from '@/modules/ai-orchestrator';
import { canTierPostInRoom } from '@/modules/billing';

const createThreadSchema = z.object({
  categoryId: z.string().uuid(),
  title: z.string().min(4).max(200),
  contentMd: z.string().min(10).max(6000),
});

export async function POST(request: Request) {
  const session = await getServerSession();
  if (session.isGuest || !session.profile) {
    return NextResponse.json({ error: 'Authentication required to post in Agora.' }, { status: 401 });
  }

  const json = await request.json().catch(() => null);
  const parsed = createThreadSchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid thread payload.' }, { status: 400 });
  }

  const supabase = await createClient();
  const { data: cat } = await supabase
    .from('forum_categories')
    .select('id, min_tier_to_post')
    .eq('id', parsed.data.categoryId)
    .maybeSingle();

  if (!cat) {
    return NextResponse.json({ error: 'Forum category not found.' }, { status: 404 });
  }

  if (!canTierPostInRoom(session.profile.membership_tier, cat.min_tier_to_post, session.role)) {
    return NextResponse.json(
      {
        accepted: false,
        reasons: [`Phòng này yêu cầu tối thiểu gói ${cat.min_tier_to_post.toUpperCase()}.`,],
      },
      { status: 403 }
    );
  }

  const decision = moderateAgoraContent(parsed.data.title, parsed.data.contentMd);
  if (decision.status === 'rejected') {
    return NextResponse.json(
      { accepted: false, status: 'rejected', reasons: decision.reasons },
      { status: 422 }
    );
  }

  const { data, error } = await supabase
    .from('forum_threads')
    .insert({
      category_id: parsed.data.categoryId,
      author_id: session.profile.id,
      title: decision.sanitizedTitle,
      content_md: decision.sanitizedBody,
      moderation_status: 'pending',
      is_pinned: false,
      is_demo_public: false,
    })
    .select('id, category_id, title, content_md, moderation_status, is_pinned, created_at')
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  const authorLabel =
    session.profile.is_under_16 && session.profile.alias_code
      ? session.profile.alias_code
      : session.profile.display_name;

  return NextResponse.json({
    accepted: true,
    status: decision.status,
    reasons: decision.reasons,
    thread: { ...data, author_label: authorLabel },
  });
}
