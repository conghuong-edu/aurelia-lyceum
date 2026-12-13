import { Suspense } from 'react';
import { createClient } from '@/lib/supabase/server';
import { getServerSession } from '@/lib/auth/session';
import {
  AgoraShellClient,
  type ForumCategoryItem,
  type ForumReplyItem,
  type ForumThreadItem,
} from '@/components/zones/AgoraShellClient';

function pickAuthorLabel(profRaw: unknown): string {
  const row = Array.isArray(profRaw) ? profRaw[0] : profRaw;
  if (!row || typeof row !== 'object') return 'Học giả Lyceum';
  const p = row as { display_name?: string; alias_code?: string | null; is_under_16?: boolean };
  if (p.is_under_16 && p.alias_code) return p.alias_code;
  return p.display_name || 'Học giả Lyceum';
}

async function AgoraContent() {
  const session = await getServerSession();
  const supabase = await createClient();

  let catQuery = supabase
    .from('forum_categories')
    .select('id, slug, title_vi, title_en, min_tier_to_post')
    .order('sort_order', { ascending: true });

  let threadQuery = supabase
    .from('forum_threads')
    .select(
      'id, category_id, title, content_md, moderation_status, is_pinned, created_at, profiles(display_name, alias_code, is_under_16)'
    )
    .order('is_pinned', { ascending: false })
    .order('created_at', { ascending: false })
    .limit(40);

  if (session.isGuest) {
    catQuery = catQuery.eq('is_demo_public', true);
    threadQuery = threadQuery.eq('moderation_status', 'approved').eq('is_demo_public', true);
  } else if (session.role !== 'admin') {
    if (session.profile?.id) {
      threadQuery = threadQuery.or(
        'moderation_status.eq.approved,' + 'author_id.eq.' + session.profile.id
      );
    } else {
      threadQuery = threadQuery.eq('moderation_status', 'approved');
    }
  }

  const [catRes, threadRes, replyRes] = await Promise.all([
    catQuery,
    threadQuery,
    supabase
      .from('forum_replies')
      .select(
        'id, thread_id, content_md, moderation_status, created_at, profiles(display_name, alias_code, is_under_16)'
      )
      .eq('moderation_status', 'approved')
      .order('created_at', { ascending: true })
      .limit(100),
  ]);

  const threads: ForumThreadItem[] = (threadRes.data ?? []).map((row) => ({
    id: row.id,
    category_id: row.category_id,
    author_label: pickAuthorLabel(row.profiles),
    title: row.title,
    content_md: row.content_md,
    moderation_status: row.moderation_status,
    is_pinned: row.is_pinned,
    created_at: row.created_at,
  }));

  const replies: ForumReplyItem[] = (replyRes.data ?? []).map((row) => ({
    id: row.id,
    thread_id: row.thread_id,
    author_label: pickAuthorLabel(row.profiles),
    content_md: row.content_md,
    moderation_status: row.moderation_status,
    created_at: row.created_at,
  }));

  return (
    <AgoraShellClient
      categories={(catRes.data ?? []) as ForumCategoryItem[]}
      threads={threads}
      replies={replies}
      isGuest={session.isGuest}
      userTier={session.profile?.membership_tier ?? 'free'}
      userRole={session.role}
    />
  );
}

export default function AgoraPage() {
  return (
    <Suspense fallback={<AgoraShellClient categories={[]} threads={[]} replies={[]} isGuest={true} />}>
      <AgoraContent />
    </Suspense>
  );
}
