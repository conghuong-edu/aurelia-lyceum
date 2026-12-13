import type { PracticeItem } from '@/modules/knowledge-tree/learning-path-engine';
import {
  isShortAnswerCorrect,
  type ShortAnswerQuestion,
  type TrueFalseQuestion,
} from '@/modules/knowledge-tree/grade12-week1-challenge';
import { buildGrade12Chapter1ReviewPack } from '@/modules/knowledge-tree/grade12-ch1-review';
import { buildGrade12Lesson5PracticePack } from '@/modules/knowledge-tree/grade12-ch1-lesson5';
import {
  awardStudyStars,
  type StudentStarWalletState,
} from '@/modules/student/student-profile-engine';

export interface ProctoredExamSpec {
  id: string;
  gradeCode: string;
  code: string;
  title: string;
  subtitle: string;
  durationMinutes: number;
  maxTabViolations: number;
  solutionUnlockCostStars: number;
  highScoreBonusStars: number;
  highScoreThreshold: number;
  mcqQuestions: PracticeItem[];
  trueFalseQuestions: TrueFalseQuestion[];
  shortAnswerQuestions: ShortAnswerQuestion[];
}

export interface ProctoredExamSubmission {
  mcqAnswers: Record<string, number>;
  tfAnswers: Record<string, boolean>;
  saAnswers: Record<string, string>;
  tabViolations: number;
  autoSubmittedReason: 'manual' | 'timeout' | 'anti_cheat_tab_limit';
  elapsedSeconds: number;
}

export interface ProctoredExamScoreReport {
  score10: number;
  mcqCorrect: number;
  mcqTotal: number;
  tfScore: number;
  tfMaxScore: number;
  saCorrect: number;
  saTotal: number;
  eligibleForBonus: boolean;
  bonusStars: number;
}

export const EXAM_UNLOCKED_SOLUTIONS_STORAGE_KEY = 'aurelia_unlocked_exam_solutions_v1';
export const DEFAULT_MAX_TAB_VIOLATIONS = 3;
export const EXAM_SOLUTION_UNLOCK_COST = 5;
export const EXAM_HIGH_SCORE_BONUS = 10;

export function getProctoredExamCatalogForGrade(gradeCode: string): ProctoredExamSpec[] {
  if (gradeCode !== '12') return [];

  const ch1Review = buildGrade12Chapter1ReviewPack();
  const b5Pack = buildGrade12Lesson5PracticePack();

  // Exam 01: 12 MCQ + 2 TF + 4 SA (all verified Chapter I items)
  const mcq12 = [
    ...ch1Review.mcqQuestions,
    ...b5Pack.mcqQuestions.slice(0, 2),
  ];

  return [
    {
      id: 'exam-g12-ch1-trial-01',
      gradeCode: '12',
      code: 'Đề Thử sức 01',
      title: 'Đề Kiểm tra Thử sức Chương I — Lần 01 (Lớp 12)',
      subtitle:
        'Cấu trúc chuẩn Bộ GD: 12 câu Trắc nghiệm · 2 câu Đúng/Sai · 4 câu Trả lời ngắn · Giám sát chống chuyển tab.',
      durationMinutes: 45,
      maxTabViolations: DEFAULT_MAX_TAB_VIOLATIONS,
      solutionUnlockCostStars: EXAM_SOLUTION_UNLOCK_COST,
      highScoreBonusStars: EXAM_HIGH_SCORE_BONUS,
      highScoreThreshold: 8,
      mcqQuestions: mcq12,
      trueFalseQuestions: ch1Review.trueFalseQuestions,
      shortAnswerQuestions: ch1Review.shortAnswerQuestions,
    },
  ];
}

/**
 * Computes official 10-point score:
 * - MCQ: 0.25 pt each (12 x 0.25 = 3.0)
 * - True/False (4 statements per item): 1->0.1, 2->0.25, 3->0.5, 4->1.0 (scaled proportionally)
 * - Short Answer: 0.5 pt each
 * Normalized cleanly to 10.00 scale for any question count.
 */
export function gradeProctoredExam(
  exam: ProctoredExamSpec,
  sub: ProctoredExamSubmission
): ProctoredExamScoreReport {
  let mcqCorrect = 0;
  exam.mcqQuestions.forEach((q, idx) => { const qId = q.id || ('mcq-' + idx); if (sub.mcqAnswers[qId] === q.correctIndex) mcqCorrect += 1; });

  let tfScore = 0;
  const tfMaxScore = exam.trueFalseQuestions.length * 1.0;
  for (const tf of exam.trueFalseQuestions) {
    let rightCount = 0;
    for (const st of tf.statements) {
      const key = tf.id + ':' + st.key;
      if (sub.tfAnswers[key] === st.isTrue) rightCount += 1;
    }
    if (rightCount === 1) tfScore += 0.1;
    else if (rightCount === 2) tfScore += 0.25;
    else if (rightCount === 3) tfScore += 0.5;
    else if (rightCount === 4) tfScore += 1.0;
  }

  let saCorrect = 0;
  for (const sa of exam.shortAnswerQuestions) {
    const raw = sub.saAnswers[sa.id] ?? '';
    if (isShortAnswerCorrect(raw, sa.expectedValue, sa.tolerance)) {
      saCorrect += 1;
    }
  }

  const rawPoints = mcqCorrect * 0.25 + tfScore + saCorrect * 0.5;
  const maxRawPoints =
    exam.mcqQuestions.length * 0.25 + tfMaxScore + exam.shortAnswerQuestions.length * 0.5;
  const score10 =
    maxRawPoints > 0 ? Math.round(((rawPoints / maxRawPoints) * 10) * 100) / 100 : 0;

  const eligibleForBonus =
    score10 >= exam.highScoreThreshold && sub.tabViolations === 0;

  return {
    score10,
    mcqCorrect,
    mcqTotal: exam.mcqQuestions.length,
    tfScore: Math.round(tfScore * 100) / 100,
    tfMaxScore,
    saCorrect,
    saTotal: exam.shortAnswerQuestions.length,
    eligibleForBonus,
    bonusStars: eligibleForBonus ? exam.highScoreBonusStars : 0,
  };
}

export function shouldAutoSubmitForTabViolation(
  nextViolationCount: number,
  maxAllowed = DEFAULT_MAX_TAB_VIOLATIONS
): boolean {
  return nextViolationCount >= maxAllowed;
}

export function unlockExamSolutionWithStars(
  wallet: StudentStarWalletState,
  unlockedExamIds: string[],
  exam: ProctoredExamSpec,
  nowMs: number
): {
  ok: boolean;
  nextWallet: StudentStarWalletState;
  nextUnlockedIds: string[];
  error?: string;
} {
  if (unlockedExamIds.includes(exam.id)) {
    return { ok: true, nextWallet: wallet, nextUnlockedIds: unlockedExamIds };
  }
  const cost = exam.solutionUnlockCostStars;
  if (wallet.balance < cost) {
    return {
      ok: false,
      nextWallet: wallet,
      nextUnlockedIds: unlockedExamIds,
      error:
        'Cần ' +
        cost +
        ' ★ để mở khóa Lời giải chi tiết đề này (bạn còn thiếu ' +
        (cost - wallet.balance) +
        ' ★ — hãy làm thêm bài Thử sức trên Cây Tri thức để tích Sao).',
    };
  }

  const nextWallet: StudentStarWalletState = {
    ...wallet,
    balance: wallet.balance - cost,
    history: [
      {
        id: 'unlock-exam-sol-' + exam.id + '-' + nowMs,
        delta: -cost,
        label: 'Mở lời giải chi tiết: ' + exam.code,
        atMs: nowMs,
      },
      ...wallet.history,
    ].slice(0, 30),
  };

  return {
    ok: true,
    nextWallet,
    nextUnlockedIds: [...unlockedExamIds, exam.id],
  };
}

export function applyExamHighScoreBonus(
  wallet: StudentStarWalletState,
  exam: ProctoredExamSpec,
  report: ProctoredExamScoreReport,
  nowMs: number
): { nextWallet: StudentStarWalletState; granted: number } {
  if (!report.eligibleForBonus || report.bonusStars <= 0) {
    return { nextWallet: wallet, granted: 0 };
  }
  const res = awardStudyStars(
    wallet,
    'exam-bonus-' + exam.id,
    report.bonusStars,
    'Thưởng đạt ' + report.score10 + '/10 (' + exam.code + ' · 0 vi phạm)',
    nowMs
  );
  return { nextWallet: res.nextWallet, granted: res.granted };
}
