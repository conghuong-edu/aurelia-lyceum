import { NextResponse } from 'next/server';
import { z } from 'zod';
import { createClient } from '@/lib/supabase/server';
import { getServerSession } from '@/lib/auth/session';
import { canAccessZone } from '@/lib/auth/rbac';
import {
  generateExamVariant,
  type BankQuestionCandidate,
} from '@/modules/taxonomy-matrix';
import type { AnswerKeyPayload, QuestionAssetDraft } from '@/modules/latex-engine/types';

const createExamSchema = z.object({
  title: z.string().min(3).max(160),
  durationMinutes: z.number().int().min(5).max(180).default(45),
  variantCount: z.number().int().min(1).max(8).default(4),
  shuffleSeed: z.string().min(2).max(64).default('aurelia-2026'),
  blueprint: z.array(z.record(z.string(), z.unknown())).default([]),
  selectedQuestionIds: z.array(z.string().uuid()).min(1).max(60),
});

function generateRoomCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let out = 'AL-';
  for (let i = 0; i < 6; i += 1) {
    out += chars[Math.floor(Math.random() * chars.length)];
  }
  return out;
}

export async function POST(request: Request) {
  const session = await getServerSession();
  if (!canAccessZone(session.role, 'lyceum') || !session.profile) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  const body = await request.json().catch(() => null);
  const parsed = createExamSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid matrix payload' }, { status: 400 });
  }

  const supabase = await createClient();
  const ownerId = session.profile.id;

  const { data: qRows, error: qErr } = await supabase
    .from('question_bank')
    .select(
      'id, curriculum_node_id, topic_node_id, format, cognitive_level, raw_tex, parsed_ast, p_index, d_index, attempt_count, distractor_stats'
    )
    .in('id', parsed.data.selectedQuestionIds);

  if (qErr || !qRows || qRows.length === 0) {
    return NextResponse.json({ error: qErr?.message || 'Questions not found' }, { status: 404 });
  }

  const [secRes, assetRes] = await Promise.all([
    supabase
      .from('question_secrets')
      .select('question_id, answer_key, solution_tex')
      .in('question_id', parsed.data.selectedQuestionIds),
    supabase
      .from('question_assets')
      .select('question_id, slot_key, asset_type, latex_source, svg_content, render_status')
      .in('question_id', parsed.data.selectedQuestionIds),
  ]);

  const secMap = new Map(
    (secRes.data ?? []).map((s) => [s.question_id, s])
  );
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

  const candidates: BankQuestionCandidate[] = qRows.map((row) => {
    const ast = (row.parsed_ast ?? {}) as { stem?: string; options?: string[] };
    const sec = secMap.get(row.id);
    return {
      id: row.id,
      curriculumNodeId: row.curriculum_node_id,
      topicNodeId: row.topic_node_id,
      format: row.format,
      cognitiveLevel: row.cognitive_level,
      rawTex: row.raw_tex,
      stem: ast.stem ?? '',
      options: ast.options ?? [],
      solutionTex: sec?.solution_tex ?? '',
      answerKey: (sec?.answer_key ?? { format: row.format }) as AnswerKeyPayload,
      assets: assetMap.get(row.id) ?? [],
      pIndex: row.p_index !== null ? Number(row.p_index) : null,
      dIndex: row.d_index !== null ? Number(row.d_index) : null,
      attemptCount: row.attempt_count ?? 0,
      distractorStats: (row.distractor_stats ?? {}) as Record<string, number>,
    };
  });

  const { data: matrixRow, error: mErr } = await supabase
    .from('exam_matrices')
    .insert({
      owner_id: ownerId,
      title: parsed.data.title,
      duration_minutes: parsed.data.durationMinutes,
      blueprint: parsed.data.blueprint,
      is_demo_public: false,
    })
    .select('id')
    .single();

  if (mErr || !matrixRow) {
    return NextResponse.json({ error: mErr?.message || 'Matrix insert failed' }, { status: 500 });
  }

  const roomCode = generateRoomCode();
  const { data: examSet, error: setErr } = await supabase
    .from('exam_sets')
    .insert({
      matrix_id: matrixRow.id,
      owner_id: ownerId,
      title: parsed.data.title,
      selected_question_ids: parsed.data.selectedQuestionIds,
      room_code: roomCode,
      is_published: true,
      reveal_answers_after_submit: true,
      is_demo_public: false,
    })
    .select('id, room_code')
    .single();

  if (setErr || !examSet) {
    return NextResponse.json(
      { error: setErr?.message || 'Exam set insert failed (check 003_exam_rls.sql).' },
      { status: 500 }
    );
  }

  const variants = [];
  for (let i = 1; i <= parsed.data.variantCount; i += 1) {
    const variantCode = String(100 + i);
    const payload = generateExamVariant(candidates, variantCode, parsed.data.shuffleSeed);

    // Loc sach dap an & loi giai khoi rendered_payload truoc khi luu cho Hoc sinh doc
    const safePayload = {
      variantCode: payload.variantCode,
      shuffleSeed: payload.shuffleSeed,
      questions: payload.questions.map((q) => ({
        order: q.order,
        questionId: q.questionId,
        format: q.format,
        cognitiveLevel: q.cognitiveLevel,
        stem: q.stem,
        options: q.options,
        optionPermutation: q.optionPermutation,
        assets: q.assets.map((a) => ({
          slotKey: a.slotKey,
          assetType: a.assetType,
          svgContent: a.svgContent,
        })),
      })),
    };

    const { error: varErr } = await supabase.from('exam_variants').insert({
      exam_set_id: examSet.id,
      variant_code: variantCode,
      shuffle_seed: parsed.data.shuffleSeed,
      rendered_payload: safePayload,
    });
    if (varErr) {
      return NextResponse.json({ error: varErr.message }, { status: 500 });
    }

    variants.push(payload);
  }

  return NextResponse.json({
    examSetId: examSet.id,
    roomCode: examSet.room_code,
    variants,
  });
}
