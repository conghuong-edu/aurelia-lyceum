import { restoreFrozenAssets } from '@/modules/latex-engine/freeze-assets';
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
  const rng = createSeededRng(`${seed}-${targetIndex}-${currentPicked[targetIndex]?.question.id ?? ''}`);
  const shuffled = deterministicShuffle(candidates, rng);
  return shuffled[0] ?? null;
}

export function generateExamVariant(
  questions: BankQuestionCandidate[],
  variantCode: string,
  shuffleSeed: string
): ExamVariantPayload {
  const rng = createSeededRng(`${shuffleSeed}::${variantCode}`);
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
    `% AURELIA LYCEUM — ${title} | MA DE: ${payload.variantCode} | SEED: ${payload.shuffleSeed}`,
    '% ============================================================================',
    '',
  ];

  for (const q of payload.questions) {
    const stemRestored = restoreFrozenAssets(q.stem, q.assets);
    const solutionRestored = restoreFrozenAssets(q.solutionTex, q.assets);
    lines.push(`\\begin{ex}%[Cau ${q.order} - ${q.cognitiveLevel}]`);
    lines.push(stemRestored);

    if (q.format === 'mcq_4') {
      lines.push('\\choice');
      q.options.forEach((opt, i) => {
        const prefix = q.variantAnswerKey.correctIndex === i ? '\\True ' : '';
        lines.push(`{${prefix}${restoreFrozenAssets(opt, q.assets)}}`);
      });
    } else if (q.format === 'true_false') {
      lines.push('\\choiceTF');
      q.options.forEach((opt, i) => {
        const prefix = q.variantAnswerKey.correctFlags?.[i] ? '\\True ' : '';
        lines.push(`{${prefix}${restoreFrozenAssets(opt, q.assets)}}`);
      });
    } else {
      lines.push(`\\shortans{${q.variantAnswerKey.shortAnswer ?? ''}}`);
    }

    if (solutionRestored.trim()) {
      lines.push(`\\loigiai{${solutionRestored}}`);
    }
    lines.push('\\end{ex}');
    lines.push('');
  }

  return lines.join('\n');
}
