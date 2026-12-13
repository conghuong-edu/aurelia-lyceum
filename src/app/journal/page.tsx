import { Suspense } from 'react';
import { createClient } from '@/lib/supabase/server';
import { getServerSession } from '@/lib/auth/session';
import {
  JournalShellClient,
  type JournalPollItem,
  type JournalPollOption,
  type JournalPostItem,
} from '@/components/zones/JournalShellClient';

function normalizePollOptions(raw: unknown): JournalPollOption[] {
  if (!Array.isArray(raw)) return [];
  return raw.map((entry, idx) => {
    if (typeof entry === 'string') {
      return { key: `opt_${idx}`, label_vi: entry, label_en: entry };
    }
    const obj = entry as { key?: string; label_vi?: string; label_en?: string };
    return {
      key: obj.key || `opt_${idx}`,
      label_vi: obj.label_vi || obj.key || `Option ${idx + 1}`,
      label_en: obj.label_en || obj.label_vi || `Option ${idx + 1}`,
    };
  });
}

async function JournalContent() {
  const session = await getServerSession();
  const supabase = await createClient();

  let postQuery = supabase
    .from('journal_posts')
    .select(
      'id, slug, category, title_vi, title_en, summary_vi, summary_en, content_md_vi, content_md_en, published_at'
    )
    .eq('is_published', true)
    .order('published_at', { ascending: false });

  let pollQuery = supabase
    .from('journal_polls')
    .select('id, post_id, question_vi, question_en, options, closes_at, is_demo_public');

  if (session.isGuest) {
    postQuery = postQuery.eq('is_demo_public', true);
    pollQuery = pollQuery.eq('is_demo_public', true);
  }

  const [postRes, pollRes, voteRes] = await Promise.all([
    postQuery,
    pollQuery,
    supabase.from('journal_poll_votes').select('poll_id, user_id, option_key'),
  ]);

  const votes = voteRes.data ?? [];
  const polls: JournalPollItem[] = (pollRes.data ?? []).map((p) => {
    const options = normalizePollOptions(p.options);
    const voteCounts: Record<string, number> = {};
    for (const opt of options) voteCounts[opt.key] = 0;

    let myVoteKey: string | null = null;
    for (const v of votes) {
      if (v.poll_id !== p.id) continue;
      voteCounts[v.option_key] = (voteCounts[v.option_key] ?? 0) + 1;
      if (session.profile && v.user_id === session.profile.id) {
        myVoteKey = v.option_key;
      }
    }

    return {
      id: p.id,
      post_id: p.post_id,
      question_vi: p.question_vi,
      question_en: p.question_en,
      options,
      voteCounts,
      myVoteKey,
    };
  });

  const canPublish = session.role === 'teacher' || session.role === 'admin';

  return (
    <JournalShellClient
      posts={(postRes.data ?? []) as JournalPostItem[]}
      polls={polls}
      isGuest={session.isGuest}
      canPublish={canPublish}
    />
  );
}

export default function JournalPage() {
  return (
    <Suspense fallback={<JournalShellClient posts={[]} polls={[]} isGuest={true} />}>
      <JournalContent />
    </Suspense>
  );
}
