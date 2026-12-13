import { Suspense } from 'react';
import { createClient } from '@/lib/supabase/server';
import { getServerSession } from '@/lib/auth/session';
import { canAccessZone } from '@/lib/auth/rbac';
import { AccessDeniedCard } from '@/components/auth/AccessDeniedCard';
import { MatrixStudioClient } from '@/components/lyceum/MatrixStudioClient';
import type { TaxonomyNodeOption } from '@/components/lyceum/IngestionBoardClient';
import type { BankQuestionCandidate } from '@/modules/taxonomy-matrix';
import type { AnswerKeyPayload, QuestionAssetDraft } from '@/modules/latex-engine/types';

async function LyceumMatrixContent() {
  const session = await getServerSession();
  if (!canAccessZone(session.role, 'lyceum')) {
    return <AccessDeniedCard />;
  }

  const supabase = await createClient();
  const [currRes, topicRes, qRes, assetRes] = await Promise.all([
    supabase
      .from('curriculum_nodes')
      .select('id, path_slug, node_type, title_vi, title_en')
      .order('sort_order', { ascending: true }),
    supabase
      .from('topic_nodes')
      .select('id, path_slug, node_type, title_vi, title_en')
      .order('path_slug', { ascending: true }),
    supabase
      .from('question_bank')
      .select(
        'id, curriculum_node_id, topic_node_id, format, cognitive_level, raw_tex, parsed_ast, p_index, d_index, attempt_count, distractor_stats'
      )
      .eq('status', 'approved')
      .limit(200),
    supabase
      .from('question_assets')
      .select('question_id, slot_key, asset_type, latex_source, svg_content, render_status')
      .limit(400),
  ]);

  const assetMap = new Map<string, QuestionAssetDraft[]>();
  for (const a of assetRes.data ?? []) {
    const list = assetMap.get(a.question_id) ?? [];
    list.push({
      slotKey: a.slot_key,
      assetType: a.asset_type,
      latexSource: a.latex_source,
      svgContent: a.svg_content ?? '',
      renderStatus: a.render_status,
    });
    assetMap.set(a.question_id, list);
  }

  const bankQuestions: BankQuestionCandidate[] = (qRes.data ?? []).map((row) => {
    const ast = (row.parsed_ast ?? {}) as { stem?: string; options?: string[] };
    return {
      id: row.id,
      curriculumNodeId: row.curriculum_node_id,
      topicNodeId: row.topic_node_id,
      format: row.format,
      cognitiveLevel: row.cognitive_level,
      rawTex: row.raw_tex,
      stem: ast.stem ?? '',
      options: ast.options ?? [],
      solutionTex: '',
      answerKey: { format: row.format } as AnswerKeyPayload,
      assets: assetMap.get(row.id) ?? [],
      pIndex: row.p_index !== null ? Number(row.p_index) : null,
      dIndex: row.d_index !== null ? Number(row.d_index) : null,
      attemptCount: row.attempt_count ?? 0,
      distractorStats: (row.distractor_stats ?? {}) as Record<string, number>,
    };
  });

  return (
    <MatrixStudioClient
      curriculumNodes={(currRes.data ?? []) as TaxonomyNodeOption[]}
      topicNodes={(topicRes.data ?? []) as TaxonomyNodeOption[]}
      bankQuestions={bankQuestions}
    />
  );
}

export default function LyceumMatrixPage() {
  return (
    <Suspense fallback={<div className="py-6" />}>
      <LyceumMatrixContent />
    </Suspense>
  );
}
