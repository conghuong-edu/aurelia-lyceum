import fs from 'node:fs';
import path from 'node:path';

function writeUtf8(relPath, content) {
    const abs = path.resolve(relPath);
    fs.mkdirSync(path.dirname(abs), { recursive: true });
    fs.writeFileSync(abs, content, 'utf8');
    console.log('[WRITE] ' + relPath);
}

// ============================================================================
// 1. MIGRATION RLS CHO EXAM_SETS & EXAM_VARIANTS (STEP 6)
// ============================================================================
writeUtf8(
    'supabase/migrations/20261212_003_exam_rls.sql',
    `-- ============================================================================
-- AURELIA LYCEUM — STEP 6: RLS QUYEN GHI EXAM_SETS & EXAM_VARIANTS
-- ============================================================================

DROP POLICY IF EXISTS "exam_sets_teacher_write" ON public.exam_sets;
CREATE POLICY "exam_sets_teacher_write" ON public.exam_sets
  FOR ALL USING (
    owner_id = auth.uid() OR public.current_user_role() = 'admin'
  )
  WITH CHECK (
    (owner_id = auth.uid() AND public.current_user_role() IN ('teacher', 'admin'))
    OR public.current_user_role() = 'admin'
  );

DROP POLICY IF EXISTS "exam_variants_read" ON public.exam_variants;
CREATE POLICY "exam_variants_read" ON public.exam_variants
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.exam_sets es
      WHERE es.id = exam_set_id
        AND (
          es.is_published = true
          OR es.owner_id = auth.uid()
          OR public.current_user_role() = 'admin'
        )
    )
  );

DROP POLICY IF EXISTS "exam_variants_teacher_write" ON public.exam_variants;
CREATE POLICY "exam_variants_teacher_write" ON public.exam_variants
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM public.exam_sets es
      WHERE es.id = exam_set_id
        AND (es.owner_id = auth.uid() OR public.current_user_role() = 'admin')
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.exam_sets es
      WHERE es.id = exam_set_id
        AND (es.owner_id = auth.uid() OR public.current_user_role() = 'admin')
    )
  );
`
);

// ============================================================================
// 2. CAP NHAT TU DIEN SONG NGU VN/EN DONG BO 1:1 (MIEN MATRIX & EXAM)
// ============================================================================
function mergeDictionary(relPath, extra) {
    const abs = path.resolve(relPath);
    const current = JSON.parse(fs.readFileSync(abs, 'utf8'));
    const merged = { ...current, ...extra };
    fs.writeFileSync(abs, JSON.stringify(merged, null, 2) + '\n', 'utf8');
    console.log('[MERGE] ' + relPath);
}

mergeDictionary('src/i18n/dictionaries/vi.json', {
    matrix: {
        openMatrixBtn: 'Xưởng Ma trận, Trộn Đề & p-d',
        pageTitle: 'Xưởng Ma trận Đề thi, Trộn Đa Mã & Kiểm định p-d',
        pageSubtitle: 'Bốc câu theo Cây Chương trình kép, hoán đổi 1 chạm, trộn mã đề bằng shuffle_seed bảo toàn tkz-tab/tikz.',
        tabBuilder: 'Ma trận & Trộn đề',
        tabPsychometrics: 'Kiểm định p-d & Độ nhiễu',
        examTitleLabel: 'Tên đề thi',
        durationLabel: 'Thời gian (phút)',
        variantCountLabel: 'Số mã đề trộn',
        addCellBtn: 'Thêm ô ma trận',
        pickBtn: 'Bốc câu hỏi theo Ma trận',
        shuffleExportBtn: 'Trộn mã đề & Mở Phòng thi',
        downloadTexBtn: 'Tải tệp .tex mã đề',
        swapBtn: 'Đổi câu tương đương',
        noEquivalent: 'Không còn câu tương đương khác trong kho.',
        shortfallWarn: 'Thiếu câu hỏi trong kho cho một số ô ma trận.',
        roomCreated: 'Đã mở Phòng thi trực tuyến thành công! Mã phòng:',
        openRoomLink: 'Vào Phòng thi trực tuyến',
        colCell: 'Ô ma trận (Cây kép)',
        colQuestion: 'Câu hỏi đã bốc',
        colAction: 'Hoán đổi',
        colAttempts: 'Lượt làm',
        colQuality: 'Đánh giá chất lượng',
        quality_good: 'Đạt chuẩn',
        quality_too_easy: 'Quá dễ (p > 0.85)',
        quality_too_hard: 'Quá khó (p < 0.25)',
        quality_poor_discrimination: 'Phân cách kém (d < 0.20)',
        quality_insufficient_data: 'Chưa đủ dữ liệu (< 4 bài)',
        examRoomTitle: 'Phòng thi trực tuyến Aurelia Lyceum',
        submitExamBtn: 'Nộp bài & Chấm điểm',
        submittingExam: 'Đang chấm điểm phía máy chủ...',
        scoreResult: 'Kết quả bài làm',
        weakTopicsTitle: 'Chuyên đề cần củng cố',
        shortAnswerPlaceholder: 'Nhập đáp án số hoặc biểu thức ngắn...',
        trueLabel: 'Đúng',
        falseLabel: 'Sai',
    },
});

mergeDictionary('src/i18n/dictionaries/en.json', {
    matrix: {
        openMatrixBtn: 'Matrix Builder, Shuffler & p-d',
        pageTitle: 'Exam Matrix Studio, Multi-Variant Shuffler & p-d Analytics',
        pageSubtitle: 'Dual-taxonomy sampling, 1-click equivalent swap, deterministic shuffle_seed preserving tkz-tab/tikz.',
        tabBuilder: 'Matrix & Shuffler',
        tabPsychometrics: 'p-d & Distractor Analytics',
        examTitleLabel: 'Exam Title',
        durationLabel: 'Duration (minutes)',
        variantCountLabel: 'Variant Count',
        addCellBtn: 'Add Matrix Cell',
        pickBtn: 'Sample Questions from Matrix',
        shuffleExportBtn: 'Shuffle Variants & Open Exam Room',
        downloadTexBtn: 'Download Variant .tex',
        swapBtn: 'Swap Equivalent',
        noEquivalent: 'No other equivalent question available in the bank.',
        shortfallWarn: 'Insufficient bank items for one or more matrix cells.',
        roomCreated: 'Online Exam Room published! Room Code:',
        openRoomLink: 'Enter Online Exam Room',
        colCell: 'Matrix Cell (Dual Tree)',
        colQuestion: 'Selected Question',
        colAction: 'Swap',
        colAttempts: 'Attempts',
        colQuality: 'Quality Verdict',
        quality_good: 'Standard',
        quality_too_easy: 'Too Easy (p > 0.85)',
        quality_too_hard: 'Too Hard (p < 0.25)',
        quality_poor_discrimination: 'Low Discrimination (d < 0.20)',
        quality_insufficient_data: 'Insufficient Data (< 4)',
        examRoomTitle: 'Aurelia Lyceum Online Exam Room',
        submitExamBtn: 'Submit & Grade Exam',
        submittingExam: 'Grading securely on server...',
        scoreResult: 'Exam Score',
        weakTopicsTitle: 'Topics to Reinforce',
        shortAnswerPlaceholder: 'Enter numeric or short expression answer...',
        trueLabel: 'True',
        falseLabel: 'False',
    },
});

// ============================================================================
// 3. MO-DUN SRC/MODULES/TAXONOMY-MATRIX (THUAN TYPESCRIPT 0D)
// ============================================================================
writeUtf8(
    'src/modules/taxonomy-matrix/types.ts',
    `import type {
  AnswerKeyPayload,
  CognitiveLevel,
  QuestionAssetDraft,
  QuestionFormat,
} from '@/modules/latex-engine/types';

export interface MatrixCell {
  id: string;
  curriculumNodeId: string;
  topicNodeId: string;
  format: QuestionFormat;
  cognitiveLevel: CognitiveLevel;
  count: number;
  pointsPerQuestion: number;
}

export interface BankQuestionCandidate {
  id: string;
  curriculumNodeId: string;
  topicNodeId: string;
  format: QuestionFormat;
  cognitiveLevel: CognitiveLevel;
  rawTex: string;
  stem: string;
  options: string[];
  solutionTex: string;
  answerKey: AnswerKeyPayload;
  assets: QuestionAssetDraft[];
  pIndex: number | null;
  dIndex: number | null;
  attemptCount: number;
  distractorStats: Record<string, number>;
}

export interface PickedMatrixItem {
  cellId: string;
  question: BankQuestionCandidate;
}

export interface MatrixPickResult {
  picked: PickedMatrixItem[];
  shortfalls: Array<{ cellId: string; requested: number; matched: number }>;
}

export interface ShuffledQuestion {
  order: number;
  questionId: string;
  format: QuestionFormat;
  cognitiveLevel: CognitiveLevel;
  stem: string;
  options: string[];
  optionPermutation: number[];
  assets: QuestionAssetDraft[];
  solutionTex: string;
  variantAnswerKey: AnswerKeyPayload;
}

export interface ExamVariantPayload {
  variantCode: string;
  shuffleSeed: string;
  questions: ShuffledQuestion[];
}

export interface SubmissionScoreInput {
  submissionId: string;
  totalScore: number;
  responses: Array<{
    questionId: string;
    selectedOption: string | null;
    isCorrect: boolean;
  }>;
}

export type PsychometricQuality =
  | 'good'
  | 'too_easy'
  | 'too_hard'
  | 'poor_discrimination'
  | 'insufficient_data';

export interface PsychometricSummary {
  questionId: string;
  attemptCount: number;
  pIndex: number | null;
  dIndex: number | null;
  distractorStats: Record<string, number>;
  quality: PsychometricQuality;
}
`
);

writeUtf8(
    'src/modules/taxonomy-matrix/prng.ts',
    `export function hashSeed(seed: string): number {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < seed.length; i += 1) {
    h ^= seed.charCodeAt(i);
    h = Math.imul(h, 16777619) >>> 0;
  }
  return h >>> 0;
}

export function createSeededRng(seed: string): () => number {
  let state = hashSeed(seed) || 1;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function deterministicShuffle<T>(items: readonly T[], rng: () => number): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    const tmp = arr[i];
    arr[i] = arr[j];
    arr[j] = tmp;
  }
  return arr;
}
`
);

writeUtf8(
    'src/modules/taxonomy-matrix/matrix-engine.ts',
    `import { restoreFrozenAssets } from '@/modules/latex-engine/freeze-assets';
import type { AnswerKeyPayload, QuestionFormat } from '@/modules/latex-engine/types';
import { createSeededRng, deterministicShuffle } from './prng';
import type {
  BankQuestionCandidate,
  ExamVariantPayload,
  MatrixCell,
  MatrixPickResult,
  PickedMatrixItem,
  ShuffledQuestion,
} from './types';

const LETTERS = ['A', 'B', 'C', 'D'] as const;
const FORMAT_ORDER: Record<QuestionFormat, number> = {
  mcq_4: 1,
  true_false: 2,
  short_answer: 3,
};

function matchesCell(q: BankQuestionCandidate, cell: MatrixCell): boolean {
  if (cell.curriculumNodeId && q.curriculumNodeId !== cell.curriculumNodeId) return false;
  if (cell.topicNodeId && q.topicNodeId !== cell.topicNodeId) return false;
  if (q.format !== cell.format) return false;
  if (q.cognitiveLevel !== cell.cognitiveLevel) return false;
  return true;
}

export function pickQuestionsForMatrix(
  blueprint: MatrixCell[],
  pool: BankQuestionCandidate[],
  seed = 'aurelia-matrix'
): MatrixPickResult {
  const rng = createSeededRng(seed);
  const usedIds = new Set<string>();
  const picked: PickedMatrixItem[] = [];
  const shortfalls: Array<{ cellId: string; requested: number; matched: number }> = [];

  for (const cell of blueprint) {
    const candidates = deterministicShuffle(
      pool.filter((q) => !usedIds.has(q.id) && matchesCell(q, cell)),
      rng
    );
    const chosen = candidates.slice(0, cell.count);
    for (const q of chosen) {
      usedIds.add(q.id);
      picked.push({ cellId: cell.id, question: q });
    }
    if (chosen.length < cell.count) {
      shortfalls.push({ cellId: cell.id, requested: cell.count, matched: chosen.length });
    }
  }

  return { picked, shortfalls };
}

export function swapEquivalentQuestion(
  currentPicked: PickedMatrixItem[],
  targetIndex: number,
  cell: MatrixCell,
  pool: BankQuestionCandidate[],
  seed = 'swap'
): BankQuestionCandidate | null {
  const usedIds = new Set(currentPicked.map((item) => item.question.id));
  const candidates = pool.filter((q) => !usedIds.has(q.id) && matchesCell(q, cell));
  if (candidates.length === 0) return null;
  const rng = createSeededRng(\`\${seed}-\${targetIndex}-\${currentPicked[targetIndex]?.question.id ?? ''}\`);
  const shuffled = deterministicShuffle(candidates, rng);
  return shuffled[0] ?? null;
}

export function generateExamVariant(
  questions: BankQuestionCandidate[],
  variantCode: string,
  shuffleSeed: string
): ExamVariantPayload {
  const rng = createSeededRng(\`\${shuffleSeed}::\${variantCode}\`);
  const grouped: Record<QuestionFormat, BankQuestionCandidate[]> = {
    mcq_4: [],
    true_false: [],
    short_answer: [],
  };

  for (const q of questions) {
    grouped[q.format].push(q);
  }

  const ordered = (['mcq_4', 'true_false', 'short_answer'] as QuestionFormat[])
    .sort((a, b) => FORMAT_ORDER[a] - FORMAT_ORDER[b])
    .flatMap((fmt) => deterministicShuffle(grouped[fmt], rng));

  const shuffledQuestions: ShuffledQuestion[] = ordered.map((q, idx) => {
    if (q.format === 'mcq_4' && q.options.length === 4) {
      const perm = deterministicShuffle([0, 1, 2, 3], rng);
      const newOptions = perm.map((origIdx) => q.options[origIdx]);
      const newCorrectIdx =
        q.answerKey.correctIndex !== undefined
          ? perm.indexOf(q.answerKey.correctIndex)
          : undefined;
      const variantAnswerKey: AnswerKeyPayload = {
        format: 'mcq_4',
        correctIndex: newCorrectIdx !== undefined && newCorrectIdx >= 0 ? newCorrectIdx : undefined,
        correctLetter:
          newCorrectIdx !== undefined && newCorrectIdx >= 0 ? LETTERS[newCorrectIdx] : undefined,
      };
      return {
        order: idx + 1,
        questionId: q.id,
        format: q.format,
        cognitiveLevel: q.cognitiveLevel,
        stem: q.stem,
        options: newOptions,
        optionPermutation: perm,
        assets: q.assets,
        solutionTex: q.solutionTex,
        variantAnswerKey,
      };
    }

    if (q.format === 'true_false' && q.options.length === 4) {
      const perm = deterministicShuffle([0, 1, 2, 3], rng);
      const newOptions = perm.map((origIdx) => q.options[origIdx]);
      const origFlags = q.answerKey.correctFlags ?? [false, false, false, false];
      const variantAnswerKey: AnswerKeyPayload = {
        format: 'true_false',
        correctFlags: perm.map((origIdx) => Boolean(origFlags[origIdx])),
      };
      return {
        order: idx + 1,
        questionId: q.id,
        format: q.format,
        cognitiveLevel: q.cognitiveLevel,
        stem: q.stem,
        options: newOptions,
        optionPermutation: perm,
        assets: q.assets,
        solutionTex: q.solutionTex,
        variantAnswerKey,
      };
    }

    return {
      order: idx + 1,
      questionId: q.id,
      format: q.format,
      cognitiveLevel: q.cognitiveLevel,
      stem: q.stem,
      options: [],
      optionPermutation: [],
      assets: q.assets,
      solutionTex: q.solutionTex,
      variantAnswerKey: {
        format: 'short_answer',
        shortAnswer: q.answerKey.shortAnswer ?? '',
      },
    };
  });

  return {
    variantCode,
    shuffleSeed,
    questions: shuffledQuestions,
  };
}

export function exportVariantToTex(title: string, payload: ExamVariantPayload): string {
  const lines: string[] = [
    '% ============================================================================',
    \`% AURELIA LYCEUM — \${title} | MA DE: \${payload.variantCode} | SEED: \${payload.shuffleSeed}\`,
    '% ============================================================================',
    '',
  ];

  for (const q of payload.questions) {
    const stemRestored = restoreFrozenAssets(q.stem, q.assets);
    const solutionRestored = restoreFrozenAssets(q.solutionTex, q.assets);
    lines.push(\`\\\\begin{ex}%[Cau \${q.order} - \${q.cognitiveLevel}]\`);
    lines.push(stemRestored);

    if (q.format === 'mcq_4') {
      lines.push('\\\\choice');
      q.options.forEach((opt, i) => {
        const prefix = q.variantAnswerKey.correctIndex === i ? '\\\\True ' : '';
        lines.push(\`{\${prefix}\${restoreFrozenAssets(opt, q.assets)}}\`);
      });
    } else if (q.format === 'true_false') {
      lines.push('\\\\choiceTF');
      q.options.forEach((opt, i) => {
        const prefix = q.variantAnswerKey.correctFlags?.[i] ? '\\\\True ' : '';
        lines.push(\`{\${prefix}\${restoreFrozenAssets(opt, q.assets)}}\`);
      });
    } else {
      lines.push(\`\\\\shortans{\${q.variantAnswerKey.shortAnswer ?? ''}}\`);
    }

    if (solutionRestored.trim()) {
      lines.push(\`\\\\loigiai{\${solutionRestored}}\`);
    }
    lines.push('\\\\end{ex}');
    lines.push('');
  }

  return lines.join('\\n');
}
`
);

writeUtf8(
    'src/modules/taxonomy-matrix/psychometrics.ts',
    `import type {
  PsychometricQuality,
  PsychometricSummary,
  SubmissionScoreInput,
} from './types';

function round4(val: number): number {
  return Math.round(val * 10000) / 10000;
}

export function classifyPsychometricQuality(
  attemptCount: number,
  pIndex: number | null,
  dIndex: number | null
): PsychometricQuality {
  if (attemptCount < 4 || pIndex === null) return 'insufficient_data';
  if (dIndex !== null && dIndex < 0.2) return 'poor_discrimination';
  if (pIndex > 0.85) return 'too_easy';
  if (pIndex < 0.25) return 'too_hard';
  return 'good';
}

export function computePsychometrics(
  submissions: SubmissionScoreInput[],
  questionIds: string[]
): PsychometricSummary[] {
  const sorted = [...submissions].sort((a, b) => b.totalScore - a.totalScore);
  const n = sorted.length;
  const groupSize = n >= 4 ? Math.max(1, Math.round(n * 0.27)) : 0;

  const upperIds = new Set(sorted.slice(0, groupSize).map((s) => s.submissionId));
  const lowerIds = new Set(sorted.slice(n - groupSize).map((s) => s.submissionId));

  return questionIds.map((qId) => {
    let attempts = 0;
    let correct = 0;
    let upperAttempts = 0;
    let upperCorrect = 0;
    let lowerAttempts = 0;
    let lowerCorrect = 0;
    const distractors: Record<string, number> = {};

    for (const sub of sorted) {
      const resp = sub.responses.find((r) => r.questionId === qId);
      if (!resp) continue;

      attempts += 1;
      if (resp.isCorrect) correct += 1;

      const optKey = resp.selectedOption && resp.selectedOption.trim() ? resp.selectedOption.trim() : 'BLANK';
      distractors[optKey] = (distractors[optKey] ?? 0) + 1;

      if (groupSize > 0 && upperIds.has(sub.submissionId)) {
        upperAttempts += 1;
        if (resp.isCorrect) upperCorrect += 1;
      }
      if (groupSize > 0 && lowerIds.has(sub.submissionId)) {
        lowerAttempts += 1;
        if (resp.isCorrect) lowerCorrect += 1;
      }
    }

    const pIndex = attempts > 0 ? round4(correct / attempts) : null;
    const dIndex =
      groupSize > 0 && upperAttempts > 0 && lowerAttempts > 0
        ? round4(upperCorrect / upperAttempts - lowerCorrect / lowerAttempts)
        : null;

    return {
      questionId: qId,
      attemptCount: attempts,
      pIndex,
      dIndex,
      distractorStats: distractors,
      quality: classifyPsychometricQuality(attempts, pIndex, dIndex),
    };
  });
}
`
);

writeUtf8(
    'src/modules/taxonomy-matrix/index.ts',
    `export * from './types';
export * from './prng';
export * from './matrix-engine';
export * from './psychometrics';
`
);

// ============================================================================
// 4. API ROUTE MA TRAN (/API/LYCEUM/MATRIX) & PHONG THI (/API/REALM/EXAM/[ROOMCODE])
// ============================================================================
writeUtf8(
    'src/app/api/lyceum/matrix/route.ts',
    `import { NextResponse } from 'next/server';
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
`
);

writeUtf8(
    'src/app/api/realm/exam/[roomCode]/route.ts',
    `import { NextResponse } from 'next/server';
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
        isCorrect = userAns.replace(/\\s+/g, '') === key.shortAnswer.replace(/\\s+/g, '');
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
`
);

// ============================================================================
// 5. GIAO DIEN XUONG MA TRAN & KIEM DINH P-D (/LYCEUM/MATRIX)
// ============================================================================
writeUtf8(
    'src/components/lyceum/MatrixStudioClient.tsx',
    `'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { BarChart3, Download, ExternalLink, Plus, RefreshCw, Shuffle, Sparkles } from 'lucide-react';
import { useAppContext } from '@/i18n/AppProviders';
import {
  classifyPsychometricQuality,
  exportVariantToTex,
  pickQuestionsForMatrix,
  swapEquivalentQuestion,
  type BankQuestionCandidate,
  type ExamVariantPayload,
  type MatrixCell,
  type PickedMatrixItem,
} from '@/modules/taxonomy-matrix';
import type { CognitiveLevel, QuestionFormat } from '@/modules/latex-engine/types';
import { MathLatexView } from '@/components/math/MathLatexView';
import { DualHorizontalScrollContainer } from '@/components/ui/DualHorizontalScrollContainer';
import { CenteredNumericPagination } from '@/components/ui/CenteredNumericPagination';
import type { TaxonomyNodeOption } from './IngestionBoardClient';

const PSY_PAGE_SIZE = 8;

export function MatrixStudioClient({
  curriculumNodes,
  topicNodes,
  bankQuestions,
}: {
  curriculumNodes: TaxonomyNodeOption[];
  topicNodes: TaxonomyNodeOption[];
  bankQuestions: BankQuestionCandidate[];
}) {
  const { locale, t } = useAppContext();
  const [tab, setTab] = useState<'builder' | 'psy'>('builder');
  const [examTitle, setExamTitle] = useState('Đề kiểm tra Giải tích — Aurelia Lyceum');
  const [durationMinutes, setDurationMinutes] = useState(45);
  const [variantCount, setVariantCount] = useState(4);
  const [cells, setCells] = useState<MatrixCell[]>(() => [
    {
      id: 'cell-1',
      curriculumNodeId: curriculumNodes[0]?.id ?? '',
      topicNodeId: topicNodes[0]?.id ?? '',
      format: 'mcq_4',
      cognitiveLevel: 'NB',
      count: 1,
      pointsPerQuestion: 0.25,
    },
  ]);

  const [picked, setPicked] = useState<PickedMatrixItem[]>([]);
  const [shortfallMsg, setShortfallMsg] = useState<string | null>(null);
  const [swapNotice, setSwapNotice] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);
  const [roomCode, setRoomCode] = useState<string | null>(null);
  const [generatedVariants, setGeneratedVariants] = useState<ExamVariantPayload[]>([]);
  const [psyPage, setPsyPage] = useState(1);

  const handleAddCell = () => {
    setCells((prev) => [
      ...prev,
      {
        id: \`cell-\${prev.length + 1}\`,
        curriculumNodeId: curriculumNodes[0]?.id ?? '',
        topicNodeId: topicNodes[0]?.id ?? '',
        format: 'mcq_4',
        cognitiveLevel: 'TH',
        count: 1,
        pointsPerQuestion: 0.25,
      },
    ]);
  };

  const updateCell = (id: string, patch: Partial<MatrixCell>) => {
    setCells((prev) => prev.map((c) => (c.id === id ? { ...c, ...patch } : c)));
  };

  const handlePick = () => {
    const res = pickQuestionsForMatrix(cells, bankQuestions, \`seed-\${Date.now()}\`);
    setPicked(res.picked);
    setShortfallMsg(res.shortfalls.length > 0 ? t('matrix.shortfallWarn') : null);
    setSwapNotice(null);
  };

  const handleSwap = (index: number) => {
    const currentItem = picked[index];
    if (!currentItem) return;
    const cell = cells.find((c) => c.id === currentItem.cellId);
    if (!cell) return;

    const replacement = swapEquivalentQuestion(picked, index, cell, bankQuestions, \`swap-\${Date.now()}\`);
    if (!replacement) {
      setSwapNotice(t('matrix.noEquivalent'));
      return;
    }
    setPicked((prev) =>
      prev.map((item, idx) => (idx === index ? { ...item, question: replacement } : item))
    );
    setSwapNotice(null);
  };

  const handleCreateExam = async () => {
    if (picked.length === 0) return;
    setCreating(true);
    try {
      const res = await fetch('/api/lyceum/matrix', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: examTitle,
          durationMinutes,
          variantCount,
          shuffleSeed: \`aurelia-\${Date.now()}\`,
          blueprint: cells,
          selectedQuestionIds: picked.map((p) => p.question.id),
        }),
      });
      const json = (await res.json()) as {
        roomCode?: string;
        variants?: ExamVariantPayload[];
        error?: string;
      };
      if (res.ok && json.roomCode && json.variants) {
        setRoomCode(json.roomCode);
        setGeneratedVariants(json.variants);
      } else {
        setSwapNotice(json.error || 'Failed to publish exam');
      }
    } finally {
      setCreating(false);
    }
  };

  const handleDownloadTex = (variant: ExamVariantPayload) => {
    const tex = exportVariantToTex(examTitle, variant);
    const blob = new Blob([tex], { type: 'application/x-tex;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = \`aurelia-made-\${variant.variantCode}.tex\`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const psyTotalPages = Math.max(1, Math.ceil(bankQuestions.length / PSY_PAGE_SIZE));
  const psyRows = useMemo(
    () => bankQuestions.slice((psyPage - 1) * PSY_PAGE_SIZE, psyPage * PSY_PAGE_SIZE),
    [bankQuestions, psyPage]
  );

  return (
    <div className="space-y-6">
      <section className="rounded-xl border border-[#24324A] bg-[#131D2E] p-6">
        <h1 className="al-heading text-[#D4AF37]">{t('matrix.pageTitle')}</h1>
        <p className="al-label mt-1">{t('matrix.pageSubtitle')}</p>

        <div className="mt-4 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setTab('builder')}
            className={
              tab === 'builder'
                ? 'al-label flex items-center gap-1.5 rounded-lg bg-[#D4AF37] px-4 py-2 font-semibold text-[#0B1320]'
                : 'al-label flex items-center gap-1.5 rounded-lg border border-[#24324A] bg-[#0B1320] px-4 py-2 text-[#F1ECE1]'
            }
          >
            <Shuffle className="h-4 w-4" />
            {t('matrix.tabBuilder')}
          </button>
          <button
            type="button"
            onClick={() => setTab('psy')}
            className={
              tab === 'psy'
                ? 'al-label flex items-center gap-1.5 rounded-lg bg-[#D4AF37] px-4 py-2 font-semibold text-[#0B1320]'
                : 'al-label flex items-center gap-1.5 rounded-lg border border-[#24324A] bg-[#0B1320] px-4 py-2 text-[#F1ECE1]'
            }
          >
            <BarChart3 className="h-4 w-4" />
            {t('matrix.tabPsychometrics')}
          </button>
        </div>
      </section>

      {tab === 'builder' ? (
        <div className="space-y-6">
          <section className="rounded-xl border border-[#24324A] bg-[#131D2E] p-5 space-y-4">
            <div className="grid gap-3 md:grid-cols-3">
              <div>
                <label className="al-label block mb-1">{t('matrix.examTitleLabel')}</label>
                <input
                  value={examTitle}
                  onChange={(e) => setExamTitle(e.target.value)}
                  className="al-body w-full rounded-lg border border-[#24324A] bg-[#0B1320] px-3 py-2"
                />
              </div>
              <div>
                <label className="al-label block mb-1">{t('matrix.durationLabel')}</label>
                <input
                  type="number"
                  min={5}
                  max={180}
                  value={durationMinutes}
                  onChange={(e) => setDurationMinutes(Number(e.target.value) || 45)}
                  className="al-body w-full rounded-lg border border-[#24324A] bg-[#0B1320] px-3 py-2"
                />
              </div>
              <div>
                <label className="al-label block mb-1">{t('matrix.variantCountLabel')}</label>
                <input
                  type="number"
                  min={1}
                  max={8}
                  value={variantCount}
                  onChange={(e) => setVariantCount(Number(e.target.value) || 4)}
                  className="al-body w-full rounded-lg border border-[#24324A] bg-[#0B1320] px-3 py-2"
                />
              </div>
            </div>

            <DualHorizontalScrollContainer>
              <table className="w-[1040px] border-collapse text-left">
                <thead>
                  <tr className="border-b border-[#24324A] bg-[#0B1320]">
                    <th className="al-label px-3 py-2">{t('math.curriculumTree')}</th>
                    <th className="al-label px-3 py-2">{t('math.topicTree')}</th>
                    <th className="al-label px-3 py-2">{t('math.questionFormat')}</th>
                    <th className="al-label px-3 py-2">{t('math.cognitiveLevel')}</th>
                    <th className="al-label px-3 py-2">SL</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#24324A]">
                  {cells.map((cell) => (
                    <tr key={cell.id}>
                      <td className="px-3 py-2">
                        <select
                          value={cell.curriculumNodeId}
                          onChange={(e) => updateCell(cell.id, { curriculumNodeId: e.target.value })}
                          className="al-label w-full rounded border border-[#24324A] bg-[#0B1320] px-2 py-1.5 text-[#F1ECE1]"
                        >
                          <option value="">—</option>
                          {curriculumNodes.map((n) => (
                            <option key={n.id} value={n.id}>
                              {locale === 'vi' ? n.title_vi : n.title_en}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="px-3 py-2">
                        <select
                          value={cell.topicNodeId}
                          onChange={(e) => updateCell(cell.id, { topicNodeId: e.target.value })}
                          className="al-label w-full rounded border border-[#24324A] bg-[#0B1320] px-2 py-1.5 text-[#F1ECE1]"
                        >
                          <option value="">—</option>
                          {topicNodes.map((n) => (
                            <option key={n.id} value={n.id}>
                              {locale === 'vi' ? n.title_vi : n.title_en}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="px-3 py-2">
                        <select
                          value={cell.format}
                          onChange={(e) =>
                            updateCell(cell.id, { format: e.target.value as QuestionFormat })
                          }
                          className="al-label rounded border border-[#24324A] bg-[#0B1320] px-2 py-1.5 text-[#F1ECE1]"
                        >
                          <option value="mcq_4">mcq_4</option>
                          <option value="true_false">true_false</option>
                          <option value="short_answer">short_answer</option>
                        </select>
                      </td>
                      <td className="px-3 py-2">
                        <select
                          value={cell.cognitiveLevel}
                          onChange={(e) =>
                            updateCell(cell.id, { cognitiveLevel: e.target.value as CognitiveLevel })
                          }
                          className="al-label rounded border border-[#24324A] bg-[#0B1320] px-2 py-1.5 text-[#F1ECE1]"
                        >
                          <option value="NB">NB</option>
                          <option value="TH">TH</option>
                          <option value="VD">VD</option>
                          <option value="VDC">VDC</option>
                        </select>
                      </td>
                      <td className="px-3 py-2">
                        <input
                          type="number"
                          min={1}
                          max={20}
                          value={cell.count}
                          onChange={(e) => updateCell(cell.id, { count: Number(e.target.value) || 1 })}
                          className="al-label w-20 rounded border border-[#24324A] bg-[#0B1320] px-2 py-1.5 text-[#F1ECE1]"
                        />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </DualHorizontalScrollContainer>

            <div className="flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={handleAddCell}
                className="al-label flex items-center gap-1.5 rounded-lg border border-[#24324A] bg-[#0B1320] px-3.5 py-2 text-[#F1ECE1] hover:border-[#D4AF37]"
              >
                <Plus className="h-4 w-4 text-[#D4AF37]" />
                {t('matrix.addCellBtn')}
              </button>
              <button
                type="button"
                onClick={handlePick}
                className="al-label flex items-center gap-1.5 rounded-lg bg-[#1E6F8C] px-4 py-2 font-semibold text-[#F1ECE1]"
              >
                <Sparkles className="h-4 w-4" />
                {t('matrix.pickBtn')}
              </button>
              <button
                type="button"
                disabled={creating || picked.length === 0}
                onClick={handleCreateExam}
                className="al-label flex items-center gap-1.5 rounded-lg bg-[#D4AF37] px-4 py-2 font-semibold text-[#0B1320] disabled:opacity-40"
              >
                <Shuffle className="h-4 w-4" />
                {t('matrix.shuffleExportBtn')}
              </button>
            </div>

            {shortfallMsg && <p className="al-label text-amber-300">{shortfallMsg}</p>}
            {swapNotice && <p className="al-label text-amber-300">{swapNotice}</p>}
          </section>

          {roomCode && (
            <section className="rounded-xl border border-emerald-500/40 bg-emerald-950/30 p-5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="al-body text-emerald-200">
                  {t('matrix.roomCreated')}{' '}
                  <span className="font-mono font-bold text-[#D4AF37]">{roomCode}</span>
                </p>
                <Link
                  href={\`/realm/exam/\${roomCode}\`}
                  className="al-label inline-flex items-center gap-1.5 rounded-lg bg-[#D4AF37] px-4 py-2 font-semibold text-[#0B1320]"
                >
                  <ExternalLink className="h-4 w-4" />
                  {t('matrix.openRoomLink')}
                </Link>
              </div>
              <div className="flex flex-wrap gap-2">
                {generatedVariants.map((v) => (
                  <button
                    key={v.variantCode}
                    type="button"
                    onClick={() => handleDownloadTex(v)}
                    className="al-label inline-flex items-center gap-1.5 rounded-md border border-[#24324A] bg-[#0B1320] px-3 py-1.5 text-[#F1ECE1] hover:border-[#D4AF37]"
                  >
                    <Download className="h-3.5 w-3.5 text-[#D4AF37]" />
                    {t('matrix.downloadTexBtn')} {v.variantCode}
                  </button>
                ))}
              </div>
            </section>
          )}

          {picked.length > 0 && (
            <section className="rounded-xl border border-[#24324A] bg-[#131D2E] p-5">
              <DualHorizontalScrollContainer>
                <table className="w-[1040px] border-collapse text-left align-top">
                  <thead>
                    <tr className="border-b border-[#24324A] bg-[#0B1320]">
                      <th className="al-label w-32 px-3 py-2">{t('matrix.colCell')}</th>
                      <th className="al-label px-3 py-2">{t('matrix.colQuestion')}</th>
                      <th className="al-label w-44 px-3 py-2">{t('matrix.colAction')}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#24324A]">
                    {picked.map((item, idx) => (
                      <tr key={\`\${item.cellId}-\${item.question.id}\`}>
                        <td className="al-label px-3 py-3 text-[#D4AF37]">
                          {item.question.format} · {item.question.cognitiveLevel}
                        </td>
                        <td className="px-3 py-3">
                          <MathLatexView
                            content={item.question.stem}
                            assets={item.question.assets}
                            compact
                          />
                        </td>
                        <td className="px-3 py-3">
                          <button
                            type="button"
                            onClick={() => handleSwap(idx)}
                            className="al-label inline-flex items-center gap-1.5 rounded border border-[#24324A] bg-[#0B1320] px-3 py-1.5 text-[#F1ECE1] hover:border-[#D4AF37]"
                          >
                            <RefreshCw className="h-3.5 w-3.5 text-[#D4AF37]" />
                            {t('matrix.swapBtn')}
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </DualHorizontalScrollContainer>
            </section>
          )}
        </div>
      ) : (
        <section className="rounded-xl border border-[#24324A] bg-[#131D2E] p-5">
          <DualHorizontalScrollContainer>
            <table className="w-[1100px] border-collapse text-left align-top">
              <thead>
                <tr className="border-b border-[#24324A] bg-[#0B1320]">
                  <th className="al-label w-[420px] px-3 py-2.5">{t('matrix.colQuestion')}</th>
                  <th className="al-label px-3 py-2.5">{t('math.cognitiveLevel')}</th>
                  <th className="al-label px-3 py-2.5">{t('matrix.colAttempts')}</th>
                  <th className="al-label px-3 py-2.5">{t('math.difficultyP')}</th>
                  <th className="al-label px-3 py-2.5">{t('math.discriminationD')}</th>
                  <th className="al-label px-3 py-2.5">{t('math.distractorAnalysis')}</th>
                  <th className="al-label px-3 py-2.5">{t('matrix.colQuality')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#24324A]">
                {psyRows.map((q) => {
                  const quality = classifyPsychometricQuality(q.attemptCount, q.pIndex, q.dIndex);
                  const distEntries = Object.entries(q.distractorStats);
                  return (
                    <tr key={q.id}>
                      <td className="px-3 py-3">
                        <MathLatexView content={q.stem} assets={q.assets} compact />
                      </td>
                      <td className="al-label px-3 py-3 text-[#D4AF37]">{q.cognitiveLevel}</td>
                      <td className="al-body px-3 py-3">{q.attemptCount}</td>
                      <td className="al-body px-3 py-3 text-[#D4AF37]">
                        {q.pIndex !== null ? q.pIndex.toFixed(2) : '—'}
                      </td>
                      <td className="al-body px-3 py-3 text-[#1E6F8C]">
                        {q.dIndex !== null ? q.dIndex.toFixed(2) : '—'}
                      </td>
                      <td className="al-label px-3 py-3">
                        {distEntries.length > 0
                          ? distEntries.map(([k, v]) => \`\${k}: \${v}\`).join(' | ')
                          : '—'}
                      </td>
                      <td className="al-label px-3 py-3">{t('matrix.quality_' + quality)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </DualHorizontalScrollContainer>

          <CenteredNumericPagination
            currentPage={psyPage}
            totalPages={psyTotalPages}
            onPageChange={setPsyPage}
          />
        </section>
      )}
    </div>
  );
}
`
);

writeUtf8(
    'src/app/(lyceum)/lyceum/matrix/page.tsx',
    `import { createClient } from '@/lib/supabase/server';
import { getServerSession } from '@/lib/auth/session';
import { canAccessZone } from '@/lib/auth/rbac';
import { AccessDeniedCard } from '@/components/auth/AccessDeniedCard';
import { MatrixStudioClient } from '@/components/lyceum/MatrixStudioClient';
import type { TaxonomyNodeOption } from '@/components/lyceum/IngestionBoardClient';
import type { BankQuestionCandidate } from '@/modules/taxonomy-matrix';
import type { AnswerKeyPayload, QuestionAssetDraft } from '@/modules/latex-engine/types';

export default async function LyceumMatrixPage() {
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
`
);

// ============================================================================
// 6. CAP NHAT THANH THAO TAC /LYCEUM (THEM NUT MA TRAN)
// ============================================================================
writeUtf8(
    'src/components/lyceum/LyceumActionsBar.tsx',
    `'use client';

import Link from 'next/link';
import { FileCode2, Shuffle } from 'lucide-react';
import { useAppContext } from '@/i18n/AppProviders';

export function LyceumActionsBar() {
  const { t } = useAppContext();
  return (
    <div className="flex flex-wrap gap-3">
      <Link
        href="/lyceum/ingest"
        className="al-label inline-flex items-center gap-2 rounded-lg bg-[#D4AF37] px-4 py-2.5 font-semibold text-[#0B1320] hover:bg-[#e1be4d]"
      >
        <FileCode2 className="h-4 w-4" />
        {t('ingest.openIngestBtn')}
      </Link>
      <Link
        href="/lyceum/matrix"
        className="al-label inline-flex items-center gap-2 rounded-lg border border-[#1E6F8C] bg-[#131D2E] px-4 py-2.5 font-semibold text-[#F1ECE1] hover:border-[#D4AF37]"
      >
        <Shuffle className="h-4 w-4 text-[#D4AF37]" />
        {t('matrix.openMatrixBtn')}
      </Link>
    </div>
  );
}
`
);

// ============================================================================
// 7. PHONG THI TRUC TUYEN (/REALM/EXAM/[ROOMCODE])
// ============================================================================
writeUtf8(
    'src/components/realm/ExamRoomClient.tsx',
    `'use client';

import React, { useState } from 'react';
import { CheckCircle2, Send } from 'lucide-react';
import { useAppContext } from '@/i18n/AppProviders';
import { MathLatexView } from '@/components/math/MathLatexView';
import type { QuestionAssetDraft } from '@/modules/latex-engine/types';

export interface SafeExamQuestion {
  order: number;
  questionId: string;
  format: 'mcq_4' | 'true_false' | 'short_answer';
  cognitiveLevel: string;
  stem: string;
  options: string[];
  assets: QuestionAssetDraft[];
}

export function ExamRoomClient({
  roomCode,
  title,
  variantId,
  variantCode,
  questions,
}: {
  roomCode: string;
  title: string;
  variantId: string;
  variantCode: string;
  questions: SafeExamQuestion[];
}) {
  const { t } = useAppContext();
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<{
    score: number;
    maxScore: number;
    correctCount: number;
    totalQuestions: number;
    weakTopics: string[];
  } | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const setTfChoice = (questionId: string, stmtIdx: number, val: 'T' | 'F') => {
    setAnswers((prev) => {
      const current = (prev[questionId] || 'FFFF').padEnd(4, 'F').split('');
      current[stmtIdx] = val;
      return { ...prev, [questionId]: current.join('') };
    });
  };

  const handleSubmit = async () => {
    setSubmitting(true);
    setErrorMsg(null);
    try {
      const res = await fetch(\`/api/realm/exam/\${encodeURIComponent(roomCode)}\`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ variantId, answers }),
      });
      const json = (await res.json()) as {
        score?: number;
        maxScore?: number;
        correctCount?: number;
        totalQuestions?: number;
        weakTopics?: string[];
        error?: string;
      };
      if (!res.ok || json.score === undefined) {
        setErrorMsg(json.error || 'Submission failed');
        return;
      }
      setResult({
        score: json.score,
        maxScore: json.maxScore ?? 10,
        correctCount: json.correctCount ?? 0,
        totalQuestions: json.totalQuestions ?? questions.length,
        weakTopics: json.weakTopics ?? [],
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <section className="rounded-xl border border-[#24324A] bg-[#131D2E] p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h1 className="al-heading text-[#D4AF37]">{title}</h1>
          <span className="al-label rounded-full border border-[#D4AF37]/50 bg-[#0B1320] px-3 py-1 text-[#D4AF37]">
            {roomCode} · Mã đề {variantCode}
          </span>
        </div>
        <p className="al-label mt-1">{t('matrix.examRoomTitle')}</p>
      </section>

      {result && (
        <section className="rounded-xl border border-emerald-500/50 bg-emerald-950/30 p-5 space-y-2">
          <div className="flex items-center gap-2 text-emerald-300">
            <CheckCircle2 className="h-5 w-5" />
            <h2 className="al-heading text-emerald-200">
              {t('matrix.scoreResult')}: {result.score} / {result.maxScore} ({result.correctCount}/
              {result.totalQuestions})
            </h2>
          </div>
          {result.weakTopics.length > 0 && (
            <p className="al-label text-[#F1ECE1]">
              {t('matrix.weakTopicsTitle')}: {result.weakTopics.join(', ')}
            </p>
          )}
        </section>
      )}

      {errorMsg && (
        <div className="al-label rounded-lg border border-red-500/40 bg-red-950/40 px-4 py-3 text-red-200">
          {errorMsg}
        </div>
      )}

      <div className="space-y-4">
        {questions.map((q) => (
          <article key={q.questionId} className="rounded-xl border border-[#24324A] bg-[#131D2E] p-5">
            <div className="mb-2 flex items-center justify-between">
              <span className="al-label font-semibold text-[#D4AF37]">
                Câu {q.order} ({q.cognitiveLevel})
              </span>
              <span className="al-label">{q.format}</span>
            </div>
            <MathLatexView content={q.stem} assets={q.assets} />

            {q.format === 'mcq_4' && (
              <div className="mt-3 grid gap-2 sm:grid-cols-2">
                {q.options.map((opt, idx) => {
                  const letter = ['A', 'B', 'C', 'D'][idx];
                  const selected = answers[q.questionId] === letter;
                  return (
                    <button
                      key={letter}
                      type="button"
                      onClick={() => setAnswers((p) => ({ ...p, [q.questionId]: letter }))}
                      className={
                        selected
                          ? 'flex items-start gap-2 rounded-lg border border-[#D4AF37] bg-[#D4AF37]/15 p-3 text-left'
                          : 'flex items-start gap-2 rounded-lg border border-[#24324A] bg-[#0B1320] p-3 text-left hover:border-[#1E6F8C]'
                      }
                    >
                      <span className="al-label font-bold text-[#D4AF37]">{letter}.</span>
                      <MathLatexView content={opt} assets={q.assets} compact />
                    </button>
                  );
                })}
              </div>
            )}

            {q.format === 'true_false' && (
              <div className="mt-3 space-y-2">
                {q.options.map((opt, idx) => {
                  const cur = (answers[q.questionId] || 'FFFF')[idx] || 'F';
                  return (
                    <div
                      key={idx}
                      className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[#24324A] bg-[#0B1320] p-3"
                    >
                      <div className="flex-1">
                        <MathLatexView content={opt} assets={q.assets} compact />
                      </div>
                      <div className="flex gap-1.5">
                        <button
                          type="button"
                          onClick={() => setTfChoice(q.questionId, idx, 'T')}
                          className={
                            cur === 'T'
                              ? 'al-label rounded bg-emerald-600 px-3 py-1 font-semibold text-white'
                              : 'al-label rounded border border-[#24324A] px-3 py-1'
                          }
                        >
                          {t('matrix.trueLabel')}
                        </button>
                        <button
                          type="button"
                          onClick={() => setTfChoice(q.questionId, idx, 'F')}
                          className={
                            cur === 'F'
                              ? 'al-label rounded bg-[#1E6F8C] px-3 py-1 font-semibold text-white'
                              : 'al-label rounded border border-[#24324A] px-3 py-1'
                          }
                        >
                          {t('matrix.falseLabel')}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {q.format === 'short_answer' && (
              <input
                type="text"
                value={answers[q.questionId] ?? ''}
                onChange={(e) => setAnswers((p) => ({ ...p, [q.questionId]: e.target.value }))}
                placeholder={t('matrix.shortAnswerPlaceholder')}
                className="al-body mt-3 w-full max-w-sm rounded-lg border border-[#24324A] bg-[#0B1320] px-3 py-2 outline-none focus:border-[#D4AF37]"
              />
            )}
          </article>
        ))}
      </div>

      <button
        type="button"
        disabled={submitting}
        onClick={handleSubmit}
        className="al-body inline-flex items-center gap-2 rounded-lg bg-[#D4AF37] px-6 py-2.5 font-semibold text-[#0B1320] disabled:opacity-50"
      >
        <Send className="h-4 w-4" />
        {submitting ? t('matrix.submittingExam') : t('matrix.submitExamBtn')}
      </button>
    </div>
  );
}
`
);

writeUtf8(
    'src/app/(realm)/realm/exam/[roomCode]/page.tsx',
    `import { createClient } from '@/lib/supabase/server';
import { ExamRoomClient, type SafeExamQuestion } from '@/components/realm/ExamRoomClient';

export default async function OnlineExamRoomPage({
  params,
}: {
  params: Promise<{ roomCode: string }>;
}) {
  const { roomCode } = await params;
  const supabase = await createClient();

  const { data: examSet } = await supabase
    .from('exam_sets')
    .select('id, title, room_code')
    .eq('room_code', roomCode)
    .eq('is_published', true)
    .maybeSingle();

  if (!examSet) {
    return (
      <div className="rounded-xl border border-[#24324A] bg-[#131D2E] p-6 text-center">
        <p className="al-body text-[#9FB0C8]">Room not found: {roomCode}</p>
      </div>
    );
  }

  const { data: variants } = await supabase
    .from('exam_variants')
    .select('id, variant_code, rendered_payload')
    .eq('exam_set_id', examSet.id)
    .order('variant_code', { ascending: true })
    .limit(1);

  const variant = variants?.[0];
  if (!variant) {
    return (
      <div className="rounded-xl border border-[#24324A] bg-[#131D2E] p-6 text-center">
        <p className="al-body text-[#9FB0C8]">No exam variant available.</p>
      </div>
    );
  }

  const payload = variant.rendered_payload as { questions?: SafeExamQuestion[] };

  return (
    <ExamRoomClient
      roomCode={examSet.room_code ?? roomCode}
      title={examSet.title}
      variantId={variant.id}
      variantCode={variant.variant_code}
      questions={payload.questions ?? []}
    />
  );
}
`
);

// ============================================================================
// 8. BO KIEM THU VITEST CHO TAXONOMY-MATRIX & PSYCHOMETRICS (7 CA KIEM THU)
// ============================================================================
writeUtf8(
    'tests/taxonomy-matrix/engine.test.ts',
    `import { describe, expect, it } from 'vitest';
import {
  computePsychometrics,
  createSeededRng,
  exportVariantToTex,
  generateExamVariant,
  pickQuestionsForMatrix,
  swapEquivalentQuestion,
  type BankQuestionCandidate,
  type MatrixCell,
} from '@/modules/taxonomy-matrix';

function makeCandidate(overrides: Partial<BankQuestionCandidate> & { id: string }): BankQuestionCandidate {
  return {
    curriculumNodeId: 'curr-1',
    topicNodeId: 'topic-1',
    format: 'mcq_4',
    cognitiveLevel: 'NB',
    rawTex: '\\\\begin{ex}Sample\\\\end{ex}',
    stem: 'Câu hỏi mẫu [[ASSET:TAB_1]]',
    options: ['Opt 0', 'Opt 1', 'Opt 2', 'Opt 3'],
    solutionTex: 'Lời giải mẫu.',
    answerKey: { format: 'mcq_4', correctIndex: 0, correctLetter: 'A' },
    assets: [
      {
        slotKey: 'TAB_1',
        assetType: 'tkz_tab',
        latexSource: '\\\\begin{tikzpicture}\\\\tkzTabInit{$x$}{$-\\\\infty$,$+\\\\infty$}\\\\end{tikzpicture}',
        svgContent: '<svg></svg>',
        renderStatus: 'ready',
      },
    ],
    pIndex: null,
    dIndex: null,
    attemptCount: 0,
    distractorStats: {},
    ...overrides,
  };
}

describe('Aurelia Lyceum — Taxonomy Matrix, Shuffler & p-d Psychometrics', () => {
  it('produces 100% reproducible PRNG sequences for the same seed', () => {
    const r1 = createSeededRng('aurelia-seed-101');
    const r2 = createSeededRng('aurelia-seed-101');
    expect([r1(), r1(), r1()]).toEqual([r2(), r2(), r2()]);
  });

  it('picks questions matching dual taxonomy cells and reports shortfalls accurately', () => {
    const pool = [
      makeCandidate({ id: 'q1', cognitiveLevel: 'NB' }),
      makeCandidate({ id: 'q2', cognitiveLevel: 'NB' }),
      makeCandidate({ id: 'q3', format: 'short_answer', cognitiveLevel: 'VD', options: [], answerKey: { format: 'short_answer', shortAnswer: '9' } }),
    ];
    const blueprint: MatrixCell[] = [
      { id: 'c1', curriculumNodeId: 'curr-1', topicNodeId: 'topic-1', format: 'mcq_4', cognitiveLevel: 'NB', count: 1, pointsPerQuestion: 0.25 },
      { id: 'c2', curriculumNodeId: 'curr-1', topicNodeId: 'topic-1', format: 'short_answer', cognitiveLevel: 'VD', count: 2, pointsPerQuestion: 0.5 },
    ];

    const res = pickQuestionsForMatrix(blueprint, pool, 'matrix-1');
    expect(res.picked).toHaveLength(2);
    expect(res.shortfalls).toEqual([{ cellId: 'c2', requested: 2, matched: 1 }]);
  });

  it('swaps an equivalent question in 1 click without duplicating already picked IDs', () => {
    const q1 = makeCandidate({ id: 'q1' });
    const q2 = makeCandidate({ id: 'q2' });
    const cell: MatrixCell = {
      id: 'c1',
      curriculumNodeId: 'curr-1',
      topicNodeId: 'topic-1',
      format: 'mcq_4',
      cognitiveLevel: 'NB',
      count: 1,
      pointsPerQuestion: 0.25,
    };

    const replacement = swapEquivalentQuestion([{ cellId: 'c1', question: q1 }], 0, cell, [q1, q2], 'swap-1');
    expect(replacement?.id).toBe('q2');

    const noneLeft = swapEquivalentQuestion(
      [{ cellId: 'c1', question: q1 }, { cellId: 'c1', question: q2 }],
      0,
      cell,
      [q1, q2],
      'swap-2'
    );
    expect(noneLeft).toBeNull();
  });

  it('shuffles mcq_4 and true_false options while preserving exact answer key mapping', () => {
    const qMcq = makeCandidate({
      id: 'mcq1',
      options: ['CorrectVal', 'Wrong1', 'Wrong2', 'Wrong3'],
      answerKey: { format: 'mcq_4', correctIndex: 0, correctLetter: 'A' },
    });
    const qTf = makeCandidate({
      id: 'tf1',
      format: 'true_false',
      options: ['TrueA', 'FalseB', 'TrueC', 'FalseD'],
      answerKey: { format: 'true_false', correctFlags: [true, false, true, false] },
    });

    const variant = generateExamVariant([qTf, qMcq], '101', 'seed-alpha');
    expect(variant.questions[0].format).toBe('mcq_4');
    expect(variant.questions[1].format).toBe('true_false');

    const mcqOut = variant.questions[0];
    expect(mcqOut.options[mcqOut.variantAnswerKey.correctIndex!]).toBe('CorrectVal');

    const tfOut = variant.questions[1];
    tfOut.options.forEach((opt, i) => {
      const shouldBeTrue = opt.startsWith('True');
      expect(tfOut.variantAnswerKey.correctFlags?.[i]).toBe(shouldBeTrue);
    });
  });

  it('exports variant .tex restoring frozen tkz-tab verbatim without loss', () => {
    const q = makeCandidate({ id: 'q-tex' });
    const variant = generateExamVariant([q], '102', 'seed-tex');
    const tex = exportVariantToTex('Đề kiểm tra', variant);
    expect(tex).toContain('\\\\begin{tikzpicture}\\\\tkzTabInit{$x$}{$-\\\\infty$,$+\\\\infty$}\\\\end{tikzpicture}');
    expect(tex).not.toContain('[[ASSET:TAB_1]]');
    expect(tex).toContain('\\\\True ');
  });

  it('computes p, d (27% upper vs 27% lower) and distractor stats matching hand calculation', () => {
    const submissions = [
      { submissionId: 's1', totalScore: 10, responses: [{ questionId: 'q1', selectedOption: 'A', isCorrect: true }] },
      { submissionId: 's2', totalScore: 9, responses: [{ questionId: 'q1', selectedOption: 'A', isCorrect: true }] },
      { submissionId: 's3', totalScore: 6, responses: [{ questionId: 'q1', selectedOption: 'B', isCorrect: false }] },
      { submissionId: 's4', totalScore: 5, responses: [{ questionId: 'q1', selectedOption: 'C', isCorrect: false }] },
      { submissionId: 's5', totalScore: 3, responses: [{ questionId: 'q1', selectedOption: 'B', isCorrect: false }] },
      { submissionId: 's6', totalScore: 2, responses: [{ questionId: 'q1', selectedOption: 'D', isCorrect: false }] },
      { submissionId: 's7', totalScore: 1, responses: [{ questionId: 'q1', selectedOption: 'A', isCorrect: true }] },
      { submissionId: 's8', totalScore: 0, responses: [{ questionId: 'q1', selectedOption: 'C', isCorrect: false }] },
    ];

    const [stat] = computePsychometrics(submissions, ['q1']);
    // N = 8 -> 27% = round(2.16) = 2 (top 2: s1, s2 -> 2/2 = 1.0; bottom 2: s7, s8 -> 1/2 = 0.5)
    expect(stat.attemptCount).toBe(8);
    expect(stat.pIndex).toBe(0.375);
    expect(stat.dIndex).toBe(0.5);
    expect(stat.distractorStats).toEqual({ A: 3, B: 2, C: 2, D: 1 });
    expect(stat.quality).toBe('good');
  });

  it('handles small sample size (N < 4) gracefully with d = null', () => {
    const subs = [
      { submissionId: 's1', totalScore: 10, responses: [{ questionId: 'q1', selectedOption: 'A', isCorrect: true }] },
      { submissionId: 's2', totalScore: 5, responses: [{ questionId: 'q1', selectedOption: 'B', isCorrect: false }] },
    ];
    const [stat] = computePsychometrics(subs, ['q1']);
    expect(stat.pIndex).toBe(0.5);
    expect(stat.dIndex).toBeNull();
    expect(stat.quality).toBe('insufficient_data');
  });
});
`
);

console.log('\n=== HOAN TAT SINH BO TEP BUOC 6 ===');