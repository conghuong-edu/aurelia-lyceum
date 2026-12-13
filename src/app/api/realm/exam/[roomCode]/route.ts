import { NextResponse } from 'next/server';
import { z } from 'zod';
import { createClient as createServiceClient } from '@supabase/supabase-js';
import { createClient } from '@/lib/supabase/server';
import { getServerSession } from '@/lib/auth/session';
import type { AnswerKeyPayload } from '@/modules/latex-engine/types';

const submitSchema = z.object({
  variantId: z.string().uuid(),
  answers: z.record(z.string(), z.string()),
});

const LETTERS = ['A', 'B', 'C', 'D'] as const;

export async function POST(
  request: Request,
  context: { params: Promise<{ roomCode: string }> }
) {
  const session = await getServerSession();
  if (session.isGuest || !session.profile) {
    return NextResponse.json({ error: 'Authentication required to submit exam' }, { status: 401 });
  }

  const { roomCode } = await context.params;
  const body = await request.json().catch(() => null);
  const parsed = submitSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid submission payload' }, { status: 400 });
  }

  const supabase = await createClient();
  const { data: examSet } = await supabase
    .from('exam_sets')
    .select('id, title, selected_question_ids')
    .eq('room_code', roomCode)
    .eq('is_published', true)
    .maybeSingle();

  if (!examSet) {
    return NextResponse.json({ error: 'Exam room not found' }, { status: 404 });
  }

  const { data: variant } = await supabase
    .from('exam_variants')
    .select('id, rendered_payload')
    .eq('id', parsed.data.variantId)
    .eq('exam_set_id', examSet.id)
    .maybeSingle();

  if (!variant) {
    return NextResponse.json({ error: 'Exam variant not found' }, { status: 404 });
  }

  // Dung service_role chi o may chu de cham diem doi chieu question_secrets
  const serviceUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!serviceUrl || !serviceKey) {
    return NextResponse.json({ error: 'Server grading key unavailable' }, { status: 500 });
  }
  const adminDb = createServiceClient(serviceUrl, serviceKey, {
    auth: { persistSession: false },
  });

  const payload = variant.rendered_payload as {
    questions: Array<{
      questionId: string;
      format: 'mcq_4' | 'true_false' | 'short_answer';
      optionPermutation: number[];
    }>;
  };
  const qIds = payload.questions.map((q) => q.questionId);

  const [secRes, qMetaRes] = await Promise.all([
    adminDb.from('question_secrets').select('question_id, answer_key').in('question_id', qIds),
    adminDb
      .from('question_bank')
      .select('id, topic_node_id, topic_nodes(title_vi, title_en)')
      .in('id', qIds),
  ]);

  const secMap = new Map((secRes.data ?? []).map((s) => [s.question_id, s.answer_key as AnswerKeyPayload]));
  const topicMap = new Map(
    (qMetaRes.data ?? []).map((row) => {
      const tn = row.topic_nodes as unknown as { title_vi?: string; title_en?: string } | null;
      return [row.id, { vi: tn?.title_vi ?? 'Chuyên đề', en: tn?.title_en ?? 'Topic' }];
    })
  );

  let correctCount = 0;
  const weakTopicsSet = new Set<string>();
  const itemRows: Array<{ question_id: string; selected_option: string; is_correct: boolean }> = [];

  for (const q of payload.questions) {
    const userAns = (parsed.data.answers[q.questionId] ?? '').trim();
    const key = secMap.get(q.questionId);
    let isCorrect = false;

    if (key) {
      if (q.format === 'mcq_4' && key.correctIndex !== undefined) {
        const expectedPos = q.optionPermutation.indexOf(key.correctIndex);
        const expectedLetter = expectedPos >= 0 ? LETTERS[expectedPos] : '';
        isCorrect = userAns.toUpperCase() === expectedLetter;
      } else if (q.format === 'true_false' && Array.isArray(key.correctFlags)) {
        const expectedPattern = q.optionPermutation
          .map((origIdx) => (key.correctFlags?.[origIdx] ? 'T' : 'F'))
          .join('');
        isCorrect = userAns.toUpperCase() === expectedPattern;
      } else if (q.format === 'short_answer' && key.shortAnswer !== undefined) {
        isCorrect = userAns.replace(/\s+/g, '') === key.shortAnswer.replace(/\s+/g, '');
      }
    }

    if (isCorrect) {
      correctCount += 1;
    } else {
      const topicInfo = topicMap.get(q.questionId);
      if (topicInfo) weakTopicsSet.add(topicInfo.vi);
    }

    itemRows.push({
      question_id: q.questionId,
      selected_option: userAns || 'BLANK',
      is_correct: isCorrect,
    });
  }

  const maxScore = 10;
  const score =
    payload.questions.length > 0
      ? Math.round((correctCount / payload.questions.length) * maxScore * 100) / 100
      : 0;
  const weakTopics = Array.from(weakTopicsSet);

  const { data: subRow, error: subErr } = await adminDb
    .from('exam_submissions')
    .insert({
      exam_set_id: examSet.id,
      variant_id: variant.id,
      student_id: session.profile.id,
      score,
      max_score: maxScore,
      weak_topic_summary: weakTopics,
      submitted_at: new Date().toISOString(),
    })
    .select('id')
    .single();

  if (subErr || !subRow) {
    return NextResponse.json({ error: subErr?.message || 'Failed to save submission' }, { status: 500 });
  }

  await adminDb.from('item_responses').insert(
    itemRows.map((r) => ({
      submission_id: subRow.id,
      question_id: r.question_id,
      selected_option: r.selected_option,
      is_correct: r.is_correct,
    }))
  );

  // Tu dong cap nhat p, d va do nhieu dap an ngay trong PostgreSQL
  await adminDb.rpc('recompute_question_psychometrics', { p_exam_set_id: examSet.id });

  return NextResponse.json({
    submissionId: subRow.id,
    score,
    maxScore,
    correctCount,
    totalQuestions: payload.questions.length,
    weakTopics,
  });
}
