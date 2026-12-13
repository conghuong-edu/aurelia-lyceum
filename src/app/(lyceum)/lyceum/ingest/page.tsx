import { Suspense } from 'react';
import { createClient } from '@/lib/supabase/server';
import { getServerSession } from '@/lib/auth/session';
import { canAccessZone } from '@/lib/auth/rbac';
import { AccessDeniedCard } from '@/components/auth/AccessDeniedCard';
import {
  IngestionBoardClient,
  type TaxonomyNodeOption,
} from '@/components/lyceum/IngestionBoardClient';

async function LyceumIngestContent() {
  const session = await getServerSession();
  if (!canAccessZone(session.role, 'lyceum')) {
    return <AccessDeniedCard />;
  }

  const supabase = await createClient();
  const [currRes, topicRes, hashRes] = await Promise.all([
    supabase
      .from('curriculum_nodes')
      .select('id, path_slug, node_type, title_vi, title_en')
      .order('sort_order', { ascending: true }),
    supabase
      .from('topic_nodes')
      .select('id, path_slug, node_type, title_vi, title_en')
      .order('path_slug', { ascending: true }),
    supabase.from('question_bank').select('content_hash').limit(2000),
  ]);

  return (
    <IngestionBoardClient
      curriculumNodes={(currRes.data ?? []) as TaxonomyNodeOption[]}
      topicNodes={(topicRes.data ?? []) as TaxonomyNodeOption[]}
      initialExistingHashes={(hashRes.data ?? []).map((r) => r.content_hash)}
    />
  );
}

export default function LyceumIngestPage() {
  return (
    <Suspense fallback={<div className="py-6" />}>
      <LyceumIngestContent />
    </Suspense>
  );
}
