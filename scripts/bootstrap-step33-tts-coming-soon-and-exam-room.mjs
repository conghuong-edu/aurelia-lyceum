import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();

function writeFile(relPath, content) {
    const fullPath = path.join(ROOT, relPath);
    fs.mkdirSync(path.dirname(fullPath), { recursive: true });
    fs.writeFileSync(fullPath, content.replace(/\r\n/g, '\n'), 'utf8');
    console.log('[WRITE]', relPath);
}

function readClean(relPath) {
    return fs.readFileSync(path.join(ROOT, relPath), 'utf8').replace(/\r\n/g, '\n');
}

// ============================================================================
// 1. PURE TTS SPEECH CLEANER (LATEX -> NATURAL VIETNAMESE SPEECH)
// ============================================================================
writeFile(
    'src/modules/student/tts-speech-engine.ts',
    String.raw`export interface SpeechSegment {
  id: string;
  label?: string;
  text: string;
}

export type SpeechRateOption = 0.9 | 1 | 1.15;

export const SPEECH_RATE_OPTIONS: Array<{ value: SpeechRateOption; label: string }> = [
  { value: 0.9, label: '0.9×' },
  { value: 1, label: '1.0×' },
  { value: 1.15, label: '1.15×' },
];

/**
 * Converts common math LaTeX tokens into natural Vietnamese spoken phrases
 * so Web Speech API reads lessons smoothly without stuttering on raw symbols.
 */
export function cleanTextForVietnameseSpeech(raw: string): string {
  return raw
    .replace(/\$\$/g, ' ')
    .replace(/\$/g, ' ')
    .replace(/\\frac\{([^{}]+)\}\{([^{}]+)\}/g, '$1 phần $2')
    .replace(/\\sqrt\{([^{}]+)\}/g, 'căn bậc hai của $1')
    .replace(/\\infty/g, 'vô cực')
    .replace(/\\mathbb\{R\}/g, 'tập số thực R')
    .replace(/\\forall/g, 'với mọi')
    .replace(/\\in/g, 'thuộc')
    .replace(/\\neq/g, 'khác')
    .replace(/\\le/g, 'nhỏ hơn hoặc bằng')
    .replace(/\\ge/g, 'lớn hơn hoặc bằng')
    .replace(/\\Rightarrow/g, 'suy ra')
    .replace(/\\Leftrightarrow/g, 'tương đương')
    .replace(/\\to/g, 'tiến tới')
    .replace(/\\lim/g, 'giới hạn')
    .replace(/\\cdot/g, 'nhân')
    .replace(/\\text\{([^{}]+)\}/g, '$1')
    .replace(/f'\(x\)/g, 'f phẩy x')
    .replace(/y'/g, 'y phẩy')
    .replace(/\\[a-zA-Z]+/g, ' ')
    .replace(/[{}]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}
`
);

// ============================================================================
// 2. REUSABLE TTS AUDIO PLAYER BAR COMPONENT (PLAY / PAUSE / STOP + SEGMENT READ)
// ============================================================================
writeFile(
    'src/components/student/SpeechReaderBar.tsx',
    String.raw`'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Pause, Play, Square, Volume2 } from 'lucide-react';
import {
  SPEECH_RATE_OPTIONS,
  cleanTextForVietnameseSpeech,
  type SpeechRateOption,
  type SpeechSegment,
} from '@/modules/student/tts-speech-engine';

interface Props {
  segments: SpeechSegment[];
  title?: string;
  compact?: boolean;
  activeSegmentId?: string | null;
  onActiveSegmentChange?: (segmentId: string | null) => void;
  externalPlayRequest?: { segmentId: string; nonce: number } | null;
}

export function SpeechReaderBar({
  segments,
  title = 'Đọc âm thanh',
  compact = false,
  onActiveSegmentChange,
  externalPlayRequest,
}: Props) {
  const [status, setStatus] = useState<'idle' | 'playing' | 'paused'>('idle');
  const [rate, setRate] = useState<SpeechRateOption>(1);
  const [supported, setSupported] = useState<boolean>(true);
  const [activeIdx, setActiveIdx] = useState<number>(-1);

  const queueRef = useRef<SpeechSegment[]>([]);
  const currentIdxRef = useRef<number>(-1);
  const rateRef = useRef<SpeechRateOption>(1);
  const isStoppingRef = useRef<boolean>(false);

  useEffect(() => {
    rateRef.current = rate;
  }, [rate]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
        setSupported(false);
      }
    }, 0);
    return () => {
      window.clearTimeout(timer);
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const stopCompletely = useCallback(() => {
    isStoppingRef.current = true;
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    queueRef.current = [];
    currentIdxRef.current = -1;
    setActiveIdx(-1);
    setStatus('idle');
    onActiveSegmentChange?.(null);
  }, [onActiveSegmentChange]);

  const speakAtIndex = useCallback(
    (idx: number) => {
      if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
      const list = queueRef.current;
      if (idx < 0 || idx >= list.length) {
        currentIdxRef.current = -1;
        setActiveIdx(-1);
        setStatus('idle');
        onActiveSegmentChange?.(null);
        return;
      }

      const seg = list[idx];
      const cleaned = cleanTextForVietnameseSpeech(seg.text);
      if (!cleaned) {
        speakAtIndex(idx + 1);
        return;
      }

      isStoppingRef.current = false;
      currentIdxRef.current = idx;
      setActiveIdx(idx);
      setStatus('playing');
      onActiveSegmentChange?.(seg.id);

      const utter = new SpeechSynthesisUtterance(cleaned);
      utter.lang = 'vi-VN';
      utter.rate = rateRef.current;

      const voices = window.speechSynthesis.getVoices();
      const viVoice = voices.find((v) => v.lang.toLowerCase().startsWith('vi'));
      if (viVoice) utter.voice = viVoice;

      utter.onend = () => {
        if (isStoppingRef.current) return;
        speakAtIndex(idx + 1);
      };
      utter.onerror = () => {
        if (isStoppingRef.current) return;
        setStatus('idle');
        setActiveIdx(-1);
        onActiveSegmentChange?.(null);
      };

      window.speechSynthesis.speak(utter);
    },
    [onActiveSegmentChange]
  );

  const handlePlayAll = useCallback(() => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    if (status === 'paused') {
      window.speechSynthesis.resume();
      setStatus('playing');
      return;
    }
    isStoppingRef.current = true;
    window.speechSynthesis.cancel();
    queueRef.current = segments;
    window.setTimeout(() => speakAtIndex(0), 30);
  }, [segments, speakAtIndex, status]);

  const handlePlaySingleSegment = useCallback(
    (segmentId: string) => {
      if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
      const found = segments.find((s) => s.id === segmentId);
      if (!found) return;
      isStoppingRef.current = true;
      window.speechSynthesis.cancel();
      queueRef.current = [found];
      window.setTimeout(() => speakAtIndex(0), 30);
    },
    [segments, speakAtIndex]
  );

  useEffect(() => {
    if (!externalPlayRequest) return;
    const timer = window.setTimeout(() => {
      handlePlaySingleSegment(externalPlayRequest.segmentId);
    }, 0);
    return () => window.clearTimeout(timer);
  }, [externalPlayRequest, handlePlaySingleSegment]);

  const handlePauseResume = () => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    if (status === 'playing') {
      window.speechSynthesis.pause();
      setStatus('paused');
    } else if (status === 'paused') {
      window.speechSynthesis.resume();
      setStatus('playing');
    }
  };

  if (!supported || segments.length === 0) return null;

  return (
    <div
      className={
        'flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#24324A] bg-[#131D2E]/90 text-xs ' +
        (compact ? 'px-2.5 py-1.5' : 'px-3 py-2')
      }
    >
      <div className="flex flex-wrap items-center gap-1.5">
        <Volume2 className="h-3.5 w-3.5 shrink-0 text-[#E6C24A]" />
        <span className="font-semibold text-[#F1ECE1]">{title}</span>

        {status === 'idle' ? (
          <button
            type="button"
            onClick={handlePlayAll}
            className="inline-flex items-center gap-1 rounded-lg bg-[#E6C24A] px-2.5 py-1 text-[11px] font-bold text-[#0B1320] hover:brightness-105"
          >
            <Play className="h-3 w-3 fill-current" />
            <span>Nghe hết</span>
          </button>
        ) : (
          <>
            <button
              type="button"
              onClick={handlePauseResume}
              className="inline-flex items-center gap-1 rounded-lg border border-[#E6C24A]/60 bg-[#E6C24A]/15 px-2.5 py-1 text-[11px] font-bold text-[#E6C24A]"
            >
              {status === 'playing' ? (
                <>
                  <Pause className="h-3 w-3" />
                  <span>Tạm dừng</span>
                </>
              ) : (
                <>
                  <Play className="h-3 w-3 fill-current" />
                  <span>Tiếp tục</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={stopCompletely}
              className="inline-flex items-center gap-1 rounded-lg border border-rose-400/50 bg-rose-950/40 px-2.5 py-1 text-[11px] font-bold text-rose-200 hover:bg-rose-900/50"
            >
              <Square className="h-3 w-3 fill-current" />
              <span>Dừng hẳn</span>
            </button>
          </>
        )}

        {status !== 'idle' && activeIdx >= 0 && queueRef.current[activeIdx]?.label && (
          <span className="hidden text-[10px] text-sky-300 sm:inline">
            Đang đọc: {queueRef.current[activeIdx].label}
          </span>
        )}
      </div>

      <div className="flex items-center gap-1">
        <span className="text-[10px] text-[#94A3B8]">Tốc độ:</span>
        {SPEECH_RATE_OPTIONS.map((opt) => (
          <button
            key={opt.value}
            type="button"
            onClick={() => setRate(opt.value)}
            className={
              'rounded px-1.5 py-0.5 font-mono text-[10px] font-bold transition ' +
              (rate === opt.value
                ? 'bg-sky-400 text-[#0B1320]'
                : 'bg-[#0B1320] text-[#94A3B8] hover:text-white')
            }
          >
            {opt.label}
          </button>
        ))}
      </div>
    </div>
  );
}
`
);

// ============================================================================
// 3. PURE PROCTORED ONLINE EXAM ENGINE (ANTI-CHEAT, GRADING, STAR REWARD/UNLOCK)
// ============================================================================
writeFile(
    'src/modules/exam-room/proctored-exam-engine.ts',
    String.raw`import type { PracticeItem } from '@/modules/knowledge-tree/learning-path-engine';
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
  for (const q of exam.mcqQuestions) {
    if (sub.mcqAnswers[q.id] === q.correctIndex) mcqCorrect += 1;
  }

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
`
);

// ============================================================================
// 4. PROFESSIONAL PROCTORED ONLINE EXAM ROOM UI COMPONENT
// ============================================================================
writeFile(
    'src/components/lyceum/ProctoredExamRoom.tsx',
    String.raw`'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  Lock,
  Maximize,
  Send,
  ShieldAlert,
  ShieldCheck,
  Star,
  Trophy,
  Unlock,
} from 'lucide-react';
import {
  EXAM_UNLOCKED_SOLUTIONS_STORAGE_KEY,
  applyExamHighScoreBonus,
  gradeProctoredExam,
  shouldAutoSubmitForTabViolation,
  unlockExamSolutionWithStars,
  type ProctoredExamScoreReport,
  type ProctoredExamSpec,
} from '@/modules/exam-room/proctored-exam-engine';
import {
  getNowTimestampMs,
  type StudentStarWalletState,
} from '@/modules/student/student-profile-engine';
import { MathLatexView } from '@/components/math/MathLatexView';
import { MathSvgVisual } from '@/components/math/MathSvgVisuals';

interface Props {
  exams: ProctoredExamSpec[];
  gradeLabel: string;
  isStudentMode: boolean;
  wallet: StudentStarWalletState;
  onWalletUpdated: (nextWallet: StudentStarWalletState, notice?: string) => void;
  onExit: () => void;
}

function formatClock(totalSeconds: number): string {
  const safe = Math.max(0, totalSeconds);
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return String(mins).padStart(2, '0') + ':' + String(secs).padStart(2, '0');
}

export function ProctoredExamRoom({
  exams,
  gradeLabel,
  isStudentMode,
  wallet,
  onWalletUpdated,
  onExit,
}: Props) {
  const [selectedExam, setSelectedExam] = useState<ProctoredExamSpec | null>(
    exams[0] ?? null
  );
  const [phase, setPhase] = useState<'lobby' | 'taking' | 'result'>('lobby');
  const [remainingSecs, setRemainingSecs] = useState<number>(45 * 60);
  const [tabViolations, setTabViolations] = useState<number>(0);
  const [warningBanner, setWarningBanner] = useState<string>('');

  const [mcqAnswers, setMcqAnswers] = useState<Record<string, number>>({});
  const [tfAnswers, setTfAnswers] = useState<Record<string, boolean>>({});
  const [saAnswers, setSaAnswers] = useState<Record<string, string>>({});

  const [report, setReport] = useState<ProctoredExamScoreReport | null>(null);
  const [submitReason, setSubmitReason] = useState<'manual' | 'timeout' | 'anti_cheat_tab_limit'>(
    'manual'
  );
  const [unlockedExamIds, setUnlockedExamIds] = useState<string[]>([]);
  const [unlockError, setUnlockError] = useState<string>('');

  const startMsRef = useRef<number>(0);
  const submittedRef = useRef<boolean>(false);

  // Hydrate unlocked exam solutions list safely
  useEffect(() => {
    const timer = window.setTimeout(() => {
      try {
        const raw = window.localStorage.getItem(EXAM_UNLOCKED_SOLUTIONS_STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw) as string[];
          if (Array.isArray(parsed)) setUnlockedExamIds(parsed);
        }
      } catch {
        // Ignore storage errors
      }
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  const finalizeExam = useCallback(
    (reason: 'manual' | 'timeout' | 'anti_cheat_tab_limit', violationCountOverride?: number) => {
      if (!selectedExam || submittedRef.current) return;
      submittedRef.current = true;

      const finalViolations =
        typeof violationCountOverride === 'number' ? violationCountOverride : tabViolations;
      const elapsedSeconds = Math.max(
        1,
        Math.round((getNowTimestampMs() - startMsRef.current) / 1000)
      );

      const graded = gradeProctoredExam(selectedExam, {
        mcqAnswers,
        tfAnswers,
        saAnswers,
        tabViolations: finalViolations,
        autoSubmittedReason: reason,
        elapsedSeconds,
      });

      setReport(graded);
      setSubmitReason(reason);
      setPhase('result');

      if (document.fullscreenElement) {
        void document.exitFullscreen().catch(() => {});
      }

      if (isStudentMode && graded.eligibleForBonus) {
        const bonusRes = applyExamHighScoreBonus(
          wallet,
          selectedExam,
          graded,
          getNowTimestampMs()
        );
        if (bonusRes.granted > 0) {
          onWalletUpdated(
            bonusRes.nextWallet,
            'Xuất sắc! Đạt ' +
              graded.score10 +
              '/10 với 0 vi phạm — thưởng ngay +' +
              bonusRes.granted +
              ' ★ vào Ví Sao!'
          );
        }
      }
    },
    [
      isStudentMode,
      mcqAnswers,
      onWalletUpdated,
      saAnswers,
      selectedExam,
      tabViolations,
      tfAnswers,
      wallet,
    ]
  );

  // Countdown timer
  useEffect(() => {
    if (phase !== 'taking') return;
    const interval = window.setInterval(() => {
      setRemainingSecs((prev) => {
        if (prev <= 1) {
          window.clearInterval(interval);
          finalizeExam('timeout');
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(interval);
  }, [phase, finalizeExam]);

  // Anti-cheating: detect tab switching / window hiding
  useEffect(() => {
    if (phase !== 'taking' || !selectedExam) return;

    const handleVisibility = () => {
      if (document.visibilityState !== 'hidden') return;
      setTabViolations((prev) => {
        const next = prev + 1;
        if (shouldAutoSubmitForTabViolation(next, selectedExam.maxTabViolations)) {
          setWarningBanner(
            'Đã vượt quá ' +
              selectedExam.maxTabViolations +
              ' lần rời khỏi phòng thi — hệ thống tự động thu bài.'
          );
          window.setTimeout(() => finalizeExam('anti_cheat_tab_limit', next), 50);
        } else {
          setWarningBanner(
            'Cảnh báo chống gian lận: Bạn vừa rời tab phòng thi (' +
              next +
              '/' +
              selectedExam.maxTabViolations +
              ' lần). Quá ' +
              selectedExam.maxTabViolations +
              ' lần hệ thống sẽ tự nộp bài!'
          );
        }
        return next;
      });
    };

    document.addEventListener('visibilitychange', handleVisibility);
    return () => document.removeEventListener('visibilitychange', handleVisibility);
  }, [phase, selectedExam, finalizeExam]);

  const handleStartExam = () => {
    if (!selectedExam) return;
    submittedRef.current = false;
    startMsRef.current = getNowTimestampMs();
    setRemainingSecs(selectedExam.durationMinutes * 60);
    setTabViolations(0);
    setWarningBanner('');
    setMcqAnswers({});
    setTfAnswers({});
    setSaAnswers({});
    setReport(null);
    setUnlockError('');
    setPhase('taking');

    if (document.documentElement.requestFullscreen) {
      void document.documentElement.requestFullscreen().catch(() => {});
    }
  };

  const handleUnlockSolutions = () => {
    if (!selectedExam) return;
    setUnlockError('');
    const res = unlockExamSolutionWithStars(
      wallet,
      unlockedExamIds,
      selectedExam,
      getNowTimestampMs()
    );
    if (!res.ok) {
      setUnlockError(res.error || 'Chưa đủ Sao để mở lời giải.');
      return;
    }
    setUnlockedExamIds(res.nextUnlockedIds);
    try {
      window.localStorage.setItem(
        EXAM_UNLOCKED_SOLUTIONS_STORAGE_KEY,
        JSON.stringify(res.nextUnlockedIds)
      );
    } catch {
      // Ignore storage error
    }
    onWalletUpdated(
      res.nextWallet,
      'Đã mở khóa Lời giải chi tiết ' +
        selectedExam.code +
        ' (-' +
        selectedExam.solutionUnlockCostStars +
        ' ★).'
    );
  };

  if (exams.length === 0 || !selectedExam) {
    return (
      <div className="space-y-3 rounded-2xl border border-[#24324A] bg-[#131D2E] p-6 text-center text-xs text-[#CBD5E1]">
        <Trophy className="mx-auto h-8 w-8 text-[#E6C24A]" />
        <h2 className="text-base font-bold text-white">
          Phòng thi Online — {gradeLabel}
        </h2>
        <p className="mx-auto max-w-md text-[#94A3B8]">
          Các đề kiểm tra tháng và đề thử sức cho {gradeLabel} đang được Admin biên soạn và chuẩn
          bị cập nhật tiếp.
        </p>
        <button
          type="button"
          onClick={onExit}
          className="rounded-lg bg-[#E6C24A] px-4 py-2 text-xs font-bold text-[#0B1320]"
        >
          Quay lại Cây Tri thức
        </button>
      </div>
    );
  }

  const solutionsUnlocked = !isStudentMode || unlockedExamIds.includes(selectedExam.id);

  // ==========================================================================
  // PHASE 1: EXAM LOBBY
  // ==========================================================================
  if (phase === 'lobby') {
    return (
      <div className="space-y-4 rounded-2xl border border-[#E6C24A]/45 bg-[#131D2E] p-5 text-xs">
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#24324A] pb-3.5">
          <div>
            <div className="inline-flex items-center gap-1.5 rounded bg-[#E6C24A]/20 px-2 py-0.5 text-[11px] font-bold text-[#E6C24A]">
              <ShieldCheck className="h-3.5 w-3.5" />
              <span>Phòng thi Online Chuyên nghiệp · {gradeLabel}</span>
            </div>
            <h2 className="mt-1.5 text-lg font-bold text-white">{selectedExam.title}</h2>
            <p className="mt-0.5 text-[#94A3B8]">{selectedExam.subtitle}</p>
          </div>
          <button
            type="button"
            onClick={onExit}
            className="rounded-lg border border-[#2E4161] bg-[#0B1320] px-3 py-1.5 text-xs font-semibold text-[#E6C24A] hover:border-[#E6C24A]"
          >
            Quay lại Bài học
          </button>
        </div>

        {/* Exam Selector (extensible for Lần 01, Lần 02, Đề Tháng...) */}
        <div className="flex flex-wrap gap-2">
          {exams.map((ex) => (
            <button
              key={ex.id}
              type="button"
              onClick={() => setSelectedExam(ex)}
              className={
                'rounded-xl border px-3 py-1.5 text-xs font-bold transition ' +
                (selectedExam.id === ex.id
                  ? 'border-[#E6C24A] bg-[#E6C24A] text-[#0B1320]'
                  : 'border-[#24324A] bg-[#0B1320] text-[#F1ECE1]')
              }
            >
              {ex.code} ({ex.durationMinutes} phút)
            </button>
          ))}
        </div>

        {/* Rules Grid */}
        <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
          <div className="space-y-1 rounded-xl border border-[#24324A] bg-[#0B1320] p-3.5">
            <div className="flex items-center gap-1.5 font-bold text-[#E6C24A]">
              <Clock className="h-4 w-4" />
              <span>Thời gian: {selectedExam.durationMinutes} phút</span>
            </div>
            <p className="text-[11px] text-[#94A3B8]">
              Đồng hồ đếm ngược liên tục và tự động thu bài khi hết giờ.
            </p>
          </div>

          <div className="space-y-1 rounded-xl border border-[#24324A] bg-[#0B1320] p-3.5">
            <div className="flex items-center gap-1.5 font-bold text-rose-300">
              <ShieldAlert className="h-4 w-4" />
              <span>Giám sát chống gian lận</span>
            </div>
            <p className="text-[11px] text-[#94A3B8]">
              Khóa bôi đen/sao chép đề và đếm số lần rời tab. Rời quá{' '}
              <strong className="text-white">{selectedExam.maxTabViolations} lần</strong> hệ thống tự
              động nộp bài.
            </p>
          </div>

          <div className="space-y-1 rounded-xl border border-[#24324A] bg-[#0B1320] p-3.5">
            <div className="flex items-center gap-1.5 font-bold text-emerald-300">
              <Star className="h-4 w-4 fill-current" />
              <span>Cơ chế Ví Sao minh bạch</span>
            </div>
            <p className="text-[11px] text-[#94A3B8]">
              Vào thi &amp; xem điểm <strong className="text-white">Miễn phí</strong>. Đạt ≥{' '}
              {selectedExam.highScoreThreshold},0 điểm (0 vi phạm) thưởng{' '}
              <strong className="text-emerald-300">+{selectedExam.highScoreBonusStars} ★</strong>;
              mở Lời giải chi tiết tốn{' '}
              <strong className="text-[#E6C24A]">{selectedExam.solutionUnlockCostStars} ★</strong>.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <div className="text-[11px] text-[#94A3B8]">
            Gồm: <strong className="text-white">{selectedExam.mcqQuestions.length} Trắc nghiệm</strong> ·{' '}
            <strong className="text-white">{selectedExam.trueFalseQuestions.length} Đúng/Sai</strong> ·{' '}
            <strong className="text-white">{selectedExam.shortAnswerQuestions.length} Trả lời ngắn</strong>
          </div>
          <button
            type="button"
            onClick={handleStartExam}
            className="inline-flex items-center gap-2 rounded-xl bg-[#E6C24A] px-5 py-2.5 text-sm font-bold text-[#0B1320] hover:brightness-105"
          >
            <Maximize className="h-4 w-4" />
            <span>Bắt đầu vào Phòng thi</span>
          </button>
        </div>
      </div>
    );
  }

  // ==========================================================================
  // PHASE 2: ACTIVE PROCTORED EXAM TAKING
  // ==========================================================================
  if (phase === 'taking') {
    const answeredMcqCount = Object.keys(mcqAnswers).length;
    const answeredSaCount = Object.values(saAnswers).filter((v) => v.trim().length > 0).length;

    return (
      <div
        className="select-none space-y-4 rounded-2xl border border-[#E6C24A]/50 bg-[#0B1320] p-4 sm:p-5"
        onContextMenu={(e) => e.preventDefault()}
      >
        {/* Sticky Exam Top Bar */}
        <div className="sticky top-14 z-20 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#24324A] bg-[#131D2E]/95 px-4 py-2.5 backdrop-blur">
          <div>
            <div className="text-xs font-bold text-[#E6C24A]">{selectedExam.code}</div>
            <div className="text-[11px] text-[#94A3B8]">
              Đã làm: {answeredMcqCount}/{selectedExam.mcqQuestions.length} TN · {answeredSaCount}/
              {selectedExam.shortAnswerQuestions.length} TLN
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <span
              className={
                'inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 font-mono text-xs font-bold ' +
                (tabViolations > 0
                  ? 'border-rose-400 bg-rose-950/50 text-rose-200'
                  : 'border-emerald-500/40 bg-emerald-950/30 text-emerald-300')
              }
            >
              <ShieldAlert className="h-3.5 w-3.5" />
              <span>
                Rời tab: {tabViolations}/{selectedExam.maxTabViolations}
              </span>
            </span>

            <span
              className={
                'inline-flex items-center gap-1.5 rounded-lg border px-3 py-1 font-mono text-sm font-bold ' +
                (remainingSecs < 300
                  ? 'border-rose-400 bg-rose-950/60 text-rose-200'
                  : 'border-[#E6C24A]/60 bg-[#0B1320] text-[#E6C24A]')
              }
            >
              <Clock className="h-4 w-4" />
              <span>{formatClock(remainingSecs)}</span>
            </span>

            <button
              type="button"
              onClick={() => finalizeExam('manual')}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#E6C24A] px-3.5 py-1.5 text-xs font-bold text-[#0B1320] hover:brightness-105"
            >
              <Send className="h-3.5 w-3.5" />
              <span>Nộp bài</span>
            </button>
          </div>
        </div>

        {warningBanner && (
          <div className="flex items-center gap-2 rounded-xl border border-rose-500/60 bg-rose-950/50 px-4 py-2.5 text-xs font-semibold text-rose-200">
            <AlertTriangle className="h-4 w-4 shrink-0 text-rose-400" />
            <span>{warningBanner}</span>
          </div>
        )}

        <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-12">
          {/* Left 8 cols: Questions */}
          <div className="space-y-5 lg:col-span-8">
            {/* PART I: MCQ */}
            <div className="space-y-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#E6C24A]">
                Phần I. Trắc nghiệm nhiều phương án lựa chọn ({selectedExam.mcqQuestions.length} câu)
              </h3>
              {selectedExam.mcqQuestions.map((q, idx) => (
                <div
                  key={q.id}
                  id={'exam-q-' + q.id}
                  className="space-y-2.5 rounded-xl border border-[#24324A] bg-[#131D2E] p-4 text-xs"
                >
                  <div className="font-bold text-[#E6C24A]">Câu {idx + 1}</div>
                  <div className="text-[13px] text-white">
                    <MathLatexView content={q.prompt} compact richMode={false} />
                  </div>
                  {q.promptSvgVisualId && (
                    <div className="max-w-md">
                      <MathSvgVisual visualId={q.promptSvgVisualId} />
                    </div>
                  )}
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                    {q.options.map((opt, oIdx) => {
                      const active = mcqAnswers[q.id] === oIdx;
                      return (
                        <button
                          key={oIdx}
                          type="button"
                          onClick={() =>
                            setMcqAnswers((prev) => ({ ...prev, [q.id]: oIdx }))
                          }
                          className={
                            'rounded-lg border px-3 py-2 text-left transition ' +
                            (active
                              ? 'border-[#E6C24A] bg-[#E6C24A]/20 text-white'
                              : 'border-[#24324A] bg-[#0B1320] text-[#F1ECE1]/90 hover:border-[#E6C24A]/50')
                          }
                        >
                          <span className="mr-1.5 font-bold text-[#E6C24A]">
                            {String.fromCharCode(65 + oIdx)}.
                          </span>
                          <span className="inline-block align-middle">
                            <MathLatexView content={opt} compact richMode={false} />
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>

            {/* PART II: TRUE/FALSE */}
            <div className="space-y-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-sky-300">
                Phần II. Trắc nghiệm Đúng / Sai ({selectedExam.trueFalseQuestions.length} câu)
              </h3>
              {selectedExam.trueFalseQuestions.map((tf, idx) => (
                <div
                  key={tf.id}
                  className="space-y-2.5 rounded-xl border border-[#24324A] bg-[#131D2E] p-4 text-xs"
                >
                  <div className="font-bold text-sky-300">Câu Đ/S {idx + 1}</div>
                  <div className="text-[13px] text-white">
                    <MathLatexView content={tf.stem} compact richMode={false} />
                  </div>
                  {tf.svgVisualId && (
                    <div className="max-w-md">
                      <MathSvgVisual visualId={tf.svgVisualId} />
                    </div>
                  )}
                  <div className="space-y-2">
                    {tf.statements.map((st) => {
                      const sKey = tf.id + ':' + st.key;
                      const val = tfAnswers[sKey];
                      return (
                        <div
                          key={sKey}
                          className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[#24324A] bg-[#0B1320] p-2.5"
                        >
                          <div className="min-w-0 flex-1 text-[#F1ECE1]">
                            <span className="mr-1.5 font-bold text-[#E6C24A]">{st.key})</span>
                            <span className="inline-block align-top">
                              <MathLatexView content={st.text} compact richMode={false} />
                            </span>
                          </div>
                          <div className="flex shrink-0 gap-1.5">
                            <button
                              type="button"
                              onClick={() =>
                                setTfAnswers((prev) => ({ ...prev, [sKey]: true }))
                              }
                              className={
                                'rounded border px-2.5 py-1 text-[11px] font-bold ' +
                                (val === true
                                  ? 'border-emerald-400 bg-emerald-500/25 text-emerald-200'
                                  : 'border-[#24324A] bg-[#131D2E] text-[#94A3B8]')
                              }
                            >
                              Đúng
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                setTfAnswers((prev) => ({ ...prev, [sKey]: false }))
                              }
                              className={
                                'rounded border px-2.5 py-1 text-[11px] font-bold ' +
                                (val === false
                                  ? 'border-rose-400 bg-rose-500/25 text-rose-200'
                                  : 'border-[#24324A] bg-[#131D2E] text-[#94A3B8]')
                              }
                            >
                              Sai
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>

            {/* PART III: SHORT ANSWER */}
            <div className="space-y-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-emerald-300">
                Phần III. Trả lời ngắn ({selectedExam.shortAnswerQuestions.length} câu)
              </h3>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {selectedExam.shortAnswerQuestions.map((sa, idx) => (
                  <div
                    key={sa.id}
                    className="space-y-2 rounded-xl border border-[#24324A] bg-[#131D2E] p-3.5 text-xs"
                  >
                    <div className="font-bold text-emerald-300">Câu TLN {idx + 1}</div>
                    <div className="text-[13px] text-white">
                      <MathLatexView content={sa.prompt} compact richMode={false} />
                    </div>
                    <div className="flex items-center gap-2">
                      <input
                        type="text"
                        value={saAnswers[sa.id] || ''}
                        onChange={(e) =>
                          setSaAnswers((prev) => ({ ...prev, [sa.id]: e.target.value }))
                        }
                        placeholder="Nhập đáp số..."
                        className="w-40 rounded-lg border border-[#24324A] bg-[#0B1320] px-3 py-1.5 text-xs text-white focus:border-[#E6C24A] focus:outline-none"
                      />
                      {sa.unit && <span className="text-[#94A3B8]">{sa.unit}</span>}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right 4 cols: Answer Sheet Navigator */}
          <div className="space-y-3 rounded-xl border border-[#24324A] bg-[#131D2E] p-4 text-xs lg:sticky lg:top-32 lg:col-span-4">
            <div className="font-bold text-[#E6C24A]">Phiếu trả lời nhanh (Trắc nghiệm)</div>
            <div className="grid grid-cols-4 gap-1.5">
              {selectedExam.mcqQuestions.map((q, idx) => {
                const picked = mcqAnswers[q.id];
                return (
                  <a
                    key={q.id}
                    href={'#exam-q-' + q.id}
                    className={
                      'rounded-lg border py-1.5 text-center font-mono text-xs font-bold transition ' +
                      (picked !== undefined
                        ? 'border-[#E6C24A] bg-[#E6C24A] text-[#0B1320]'
                        : 'border-[#24324A] bg-[#0B1320] text-[#94A3B8] hover:border-[#E6C24A]/60')
                    }
                  >
                    {idx + 1}
                    {picked !== undefined ? '·' + String.fromCharCode(65 + picked) : ''}
                  </a>
                );
              })}
            </div>
            <button
              type="button"
              onClick={() => finalizeExam('manual')}
              className="w-full rounded-xl bg-[#E6C24A] py-2 text-xs font-bold text-[#0B1320] hover:brightness-105"
            >
              Hoàn thành &amp; Nộp bài
            </button>
          </div>
        </div>
      </div>
    );
  }

  // ==========================================================================
  // PHASE 3: SCORE REPORT + STAR-GATED DETAILED SOLUTIONS
  // ==========================================================================
  return (
    <div className="space-y-4 rounded-2xl border border-[#E6C24A]/45 bg-[#131D2E] p-5 text-xs">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#24324A] pb-3.5">
        <div>
          <div className="text-[11px] font-bold uppercase tracking-wider text-[#E6C24A]">
            Phiếu điểm Phòng thi Online · {selectedExam.code}
          </div>
          <h2 className="mt-0.5 text-xl font-bold text-white">
            Điểm số: <span className="text-[#E6C24A]">{report?.score10 ?? 0} / 10</span>
          </h2>
          <p className="mt-0.5 text-[#94A3B8]">
            {submitReason === 'anti_cheat_tab_limit'
              ? 'Bài thi tự động nộp do vượt quá số lần rời tab cho phép.'
              : submitReason === 'timeout'
                ? 'Bài thi tự động nộp khi hết thời gian làm bài.'
                : 'Đã nộp bài thành công.'}
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={handleStartExam}
            className="rounded-lg border border-[#E6C24A]/60 bg-[#0B1320] px-3.5 py-2 text-xs font-bold text-[#E6C24A] hover:bg-[#1A2740]"
          >
            Thi lại
          </button>
          <button
            type="button"
            onClick={onExit}
            className="rounded-lg bg-[#E6C24A] px-3.5 py-2 text-xs font-bold text-[#0B1320]"
          >
            Quay lại Cây Tri thức
          </button>
        </div>
      </div>

      {/* Summary Metrics */}
      {report && (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="rounded-xl border border-[#24324A] bg-[#0B1320] p-3">
            <div className="text-[11px] text-[#94A3B8]">Trắc nghiệm</div>
            <div className="mt-1 text-base font-bold text-white">
              {report.mcqCorrect}/{report.mcqTotal} câu
            </div>
          </div>
          <div className="rounded-xl border border-[#24324A] bg-[#0B1320] p-3">
            <div className="text-[11px] text-[#94A3B8]">Đúng / Sai</div>
            <div className="mt-1 text-base font-bold text-white">
              {report.tfScore}/{report.tfMaxScore} điểm
            </div>
          </div>
          <div className="rounded-xl border border-[#24324A] bg-[#0B1320] p-3">
            <div className="text-[11px] text-[#94A3B8]">Trả lời ngắn</div>
            <div className="mt-1 text-base font-bold text-white">
              {report.saCorrect}/{report.saTotal} câu
            </div>
          </div>
          <div className="rounded-xl border border-[#24324A] bg-[#0B1320] p-3">
            <div className="text-[11px] text-[#94A3B8]">Giám sát phòng thi</div>
            <div
              className={
                'mt-1 text-base font-bold ' +
                (tabViolations === 0 ? 'text-emerald-300' : 'text-rose-300')
              }
            >
              {tabViolations === 0 ? '0 vi phạm' : tabViolations + ' lần rời tab'}
            </div>
          </div>
        </div>
      )}

      {/* Star-Gated Detailed Solutions */}
      {!solutionsUnlocked ? (
        <div className="space-y-3 rounded-xl border border-[#E6C24A]/50 bg-[#0B1320] p-5 text-center">
          <Lock className="mx-auto h-7 w-7 text-[#E6C24A]" />
          <h3 className="text-sm font-bold text-white">
            Mở khóa Đáp án &amp; Lời giải chi tiết ({selectedExam.code})
          </h3>
          <p className="mx-auto max-w-lg text-xs text-[#94A3B8]">
            Dùng <strong className="text-[#E6C24A]">{selectedExam.solutionUnlockCostStars} ★</strong>{' '}
            trong Ví Sao (số dư hiện tại: <strong className="text-white">{wallet.balance} ★</strong>)
            để mở vĩnh viễn toàn bộ đáp án chuẩn và lời giải chi tiết cho đề thi này.
          </p>
          {unlockError && (
            <div className="mx-auto max-w-lg rounded-lg border border-amber-400/50 bg-amber-950/35 px-3 py-2 text-xs text-amber-200">
              {unlockError}
            </div>
          )}
          <button
            type="button"
            onClick={handleUnlockSolutions}
            className="inline-flex items-center gap-2 rounded-xl bg-[#E6C24A] px-5 py-2.5 text-xs font-bold text-[#0B1320] hover:brightness-105"
          >
            <Unlock className="h-4 w-4" />
            <span>Mở khóa Lời giải chi tiết (-{selectedExam.solutionUnlockCostStars} ★)</span>
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-emerald-300">
            <CheckCircle2 className="h-4 w-4" />
            <span>Đáp án &amp; Lời giải chi tiết đã mở khóa</span>
          </div>

          <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
            {selectedExam.mcqQuestions.map((q, idx) => {
              const picked = mcqAnswers[q.id];
              const ok = picked === q.correctIndex;
              return (
                <div
                  key={q.id}
                  className={
                    'space-y-2 rounded-xl border p-3.5 text-xs ' +
                    (ok
                      ? 'border-emerald-500/40 bg-emerald-950/20'
                      : 'border-rose-500/40 bg-rose-950/20')
                  }
                >
                  <div className="flex items-center justify-between font-bold">
                    <span className="text-[#E6C24A]">Câu {idx + 1}</span>
                    <span className={ok ? 'text-emerald-300' : 'text-rose-300'}>
                      {ok
                        ? 'Đúng (' + String.fromCharCode(65 + q.correctIndex) + ')'
                        : 'Đáp án đúng: ' + String.fromCharCode(65 + q.correctIndex)}
                    </span>
                  </div>
                  <div className="text-[#F1ECE1]">
                    <MathLatexView content={q.prompt} compact richMode={false} />
                  </div>
                  <div className="rounded-lg border border-[#24324A] bg-[#0B1320] p-2.5 text-[#CBD5E1]">
                    <MathLatexView content={q.explanation} compact richMode={false} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
`
);

// ============================================================================
// 5. CLEAN INTERNAL ADMIN PLACEHOLDER TEXT IN learning-path-engine.ts
// ============================================================================
{
    const rel = 'src/modules/knowledge-tree/learning-path-engine.ts';
    let src = readClean(rel);
    const oldAdminLine =
        "'Admin có thể bật Chế độ Biên soạn để cập nhật chi tiết phương pháp, thêm nhiều ví dụ và dán ảnh minh họa.'";
    const newStudentLine =
        "'Nội dung chuyên sâu của bài học này đang được Admin biên soạn và chuẩn bị cập nhật tiếp.'";

    if (src.includes(oldAdminLine)) {
        src = src.replace(oldAdminLine, newStudentLine);
        writeFile(rel, src);
    }
}

// ============================================================================
// 6. WIRE TTS READER BAR INTO StudentOnboardingModal.tsx & StudentLoreGuideModal.tsx
// ============================================================================
{
    const rel = 'src/components/student/StudentOnboardingModal.tsx';
    let src = readClean(rel);
    if (!src.includes('SpeechReaderBar')) {
        src = src.replace(
            "import { GreekAvatarIcon } from '@/components/student/GreekAvatarIcon';",
            "import { GreekAvatarIcon } from '@/components/student/GreekAvatarIcon';\nimport { SpeechReaderBar } from '@/components/student/SpeechReaderBar';"
        );

        src = src.replace(
            `          <p className="mt-1.5 rounded-xl border border-[#E6C24A]/30 bg-[#131D2E]/90 p-2.5 text-[11px] leading-relaxed text-[#E2E8F0]">
            {AURELIA_LORE_PROLOGUE}
          </p>`,
            `          <div className="mt-1.5 space-y-2">
            <SpeechReaderBar
              compact
              title="Nghe lời mở đầu"
              segments={[
                {
                  id: 'onboard-lore',
                  label: 'Biên niên sử Aurelia',
                  text: AURELIA_LORE_PROLOGUE,
                },
              ]}
            />
            <p className="rounded-xl border border-[#E6C24A]/30 bg-[#131D2E]/90 p-2.5 text-[11px] leading-relaxed text-[#E2E8F0]">
              {AURELIA_LORE_PROLOGUE}
            </p>
          </div>`
        );
        writeFile(rel, src);
    }
}

{
    const rel = 'src/components/student/StudentLoreGuideModal.tsx';
    let src = readClean(rel);
    if (!src.includes('SpeechReaderBar')) {
        src = src.replace(
            "import React, { useEffect } from 'react';",
            "import React, { useEffect, useMemo, useState } from 'react';"
        );
        src = src.replace(
            "import { BookOpen, Compass, ShieldCheck, Sparkles, Star, X } from 'lucide-react';",
            "import { BookOpen, Compass, ShieldCheck, Sparkles, Star, Volume2, X } from 'lucide-react';"
        );
        src = src.replace(
            "import {\n  AURELIA_LORE_PROLOGUE,",
            "import { SpeechReaderBar } from '@/components/student/SpeechReaderBar';\nimport {\n  AURELIA_LORE_PROLOGUE,"
        );

        src = src.replace(
            'export function StudentLoreGuideModal({ onClose }: Props) {',
            `export function StudentLoreGuideModal({ onClose }: Props) {
  const [activeSegId, setActiveSegId] = useState<string | null>(null);
  const [playReq, setPlayReq] = useState<{ segmentId: string; nonce: number } | null>(null);

  const allSegments = useMemo(
    () => [
      { id: 'prologue', label: 'Lời mở đầu', text: AURELIA_LORE_PROLOGUE },
      ...AURELIA_LORE_REALMS.map((r) => ({
        id: r.id,
        label: r.ancientName,
        text: r.ancientName + '. ' + r.mathDomain + '. ' + r.summaryVi,
      })),
      ...STUDENT_JOURNEY_STEPS.map((st) => ({
        id: 'step-' + st.step,
        label: 'Bước ' + st.step,
        text: 'Bước ' + st.step + ': ' + st.titleVi + '. ' + st.descVi,
      })),
    ],
    []
  );

  const speakSegment = (segmentId: string) => {
    setPlayReq((prev) => ({ segmentId, nonce: (prev?.nonce ?? 0) + 1 }));
  };`
        );

        src = src.replace(
            '        {/* Prologue */}',
            `        {/* TTS Audio Reader Controls (Read All or Click Any Section) */}
        <SpeechReaderBar
          title="Âm thanh Biên niên sử & Hướng dẫn"
          segments={allSegments}
          activeSegmentId={activeSegId}
          onActiveSegmentChange={setActiveSegId}
          externalPlayRequest={playReq}
        />

        {/* Prologue */}`
        );

        src = src.replace(
            `        <div className="rounded-xl border border-[#E6C24A]/35 bg-gradient-to-br from-[#131D2E] via-[#101A2B] to-[#0B1320] p-4 text-xs leading-relaxed text-[#E2E8F0]">
          <p>{AURELIA_LORE_PROLOGUE}</p>
        </div>`,
            `        <div
          className={
            'flex items-start justify-between gap-3 rounded-xl border bg-gradient-to-br from-[#131D2E] via-[#101A2B] to-[#0B1320] p-4 text-xs leading-relaxed text-[#E2E8F0] transition ' +
            (activeSegId === 'prologue'
              ? 'border-[#E6C24A] ring-2 ring-[#E6C24A]/35'
              : 'border-[#E6C24A]/35')
          }
        >
          <p className="flex-1">{AURELIA_LORE_PROLOGUE}</p>
          <button
            type="button"
            onClick={() => speakSegment('prologue')}
            title="Nghe đọc đoạn mở đầu"
            className="shrink-0 rounded-lg border border-[#24324A] bg-[#0B1320] p-1.5 text-[#E6C24A] hover:border-[#E6C24A]"
          >
            <Volume2 className="h-3.5 w-3.5" />
          </button>
        </div>`
        );

        src = src.replace(
            `              <div
                key={realm.id}
                className="space-y-1 rounded-xl border border-[#24324A] bg-[#131D2E]/85 p-3 text-xs"
              >
                <div className="font-bold text-[#E6C24A]">{realm.ancientName}</div>`,
            `              <div
                key={realm.id}
                className={
                  'space-y-1 rounded-xl border bg-[#131D2E]/85 p-3 text-xs transition ' +
                  (activeSegId === realm.id
                    ? 'border-[#E6C24A] ring-1 ring-[#E6C24A]/40'
                    : 'border-[#24324A]')
                }
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="font-bold text-[#E6C24A]">{realm.ancientName}</div>
                  <button
                    type="button"
                    onClick={() => speakSegment(realm.id)}
                    title={'Nghe đọc: ' + realm.ancientName}
                    className="rounded p-1 text-[#94A3B8] hover:text-[#E6C24A]"
                  >
                    <Volume2 className="h-3.5 w-3.5" />
                  </button>
                </div>`
        );

        writeFile(rel, src);
    }
}

// ============================================================================
// 7. WIRE PROCTORED EXAM ROOM + TTS METHOD READER + "SẮP RA MẮT" LABELS INTO KnowledgeTreeHubClient.tsx
// ============================================================================
{
    const rel = 'src/components/lyceum/KnowledgeTreeHubClient.tsx';
    let src = readClean(rel);

    if (!src.includes('ProctoredExamRoom')) {
        src = src.replace(
            "import { StudentLoreGuideModal } from '@/components/student/StudentLoreGuideModal';",
            "import { StudentLoreGuideModal } from '@/components/student/StudentLoreGuideModal';\nimport { SpeechReaderBar } from '@/components/student/SpeechReaderBar';\nimport { ProctoredExamRoom } from '@/components/lyceum/ProctoredExamRoom';\nimport { getProctoredExamCatalogForGrade } from '@/modules/exam-room/proctored-exam-engine';"
        );

        // Add examRoomOpen state
        src = src.replace(
            '  const [loreGuideOpen, setLoreGuideOpen] = useState<boolean>(false);',
            '  const [loreGuideOpen, setLoreGuideOpen] = useState<boolean>(false);\n  const [examRoomOpen, setExamRoomOpen] = useState<boolean>(false);'
        );

        // Close examRoomOpen whenever selecting lesson/grade/period
        src = src.replace(
            '    setActivePeriod(null);\n    setChapterChallengeOpen(false);\n    setUnitMenuOpen(false);',
            '    setActivePeriod(null);\n    setChapterChallengeOpen(false);\n    setExamRoomOpen(false);\n    setUnitMenuOpen(false);'
        );

        // Add "Phòng thi Online (Chống gian lận)" entry inside Đấu trường Định kỳ dropdown
        src = src.replace(
            `                <div className="px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-[#94A3B8]">
                  Đấu trường Tự chọn Phạm vi ({activeGrade.label})
                </div>`,
            `                <div className="px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-[#E6C24A]">
                  Phòng thi Online Chuyên nghiệp ({activeGrade.label})
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setActivePeriod(null);
                    setChapterChallengeOpen(false);
                    setExamRoomOpen(true);
                    setArenaMenuOpen(false);
                  }}
                  className={
                    'mb-1.5 flex w-full items-center justify-between rounded-lg border px-2.5 py-2 text-left text-xs font-bold transition ' +
                    (examRoomOpen
                      ? 'border-[#E6C24A] bg-[#E6C24A] text-[#0B1320]'
                      : 'border-[#E6C24A]/45 bg-[#131D2E] text-[#E6C24A] hover:border-[#E6C24A]')
                  }
                >
                  <span>Phòng thi Thử sức 01 (45p)</span>
                  <span className="font-mono text-[10px] opacity-80">Chống tab</span>
                </button>

                <div className="border-t border-[#24324A] px-2.5 pt-2 pb-1 text-[10px] font-bold uppercase tracking-wider text-[#94A3B8]">
                  Đấu trường Tự chọn Phạm vi ({activeGrade.label})
                </div>`
        );

        // Render ProctoredExamRoom when examRoomOpen is true
        src = src.replace(
            '        {activePeriod ? (',
            `        {examRoomOpen ? (
          <ProctoredExamRoom
            exams={getProctoredExamCatalogForGrade(activeGrade.gradeCode)}
            gradeLabel={activeGrade.label}
            isStudentMode={isStudentMode}
            wallet={studentWallet}
            onWalletUpdated={(nextWallet, notice) => {
              if (studentProfile) {
                persistStudentState(studentProfile, nextWallet, notice);
              } else {
                setStudentWallet(nextWallet);
                if (notice) setStatusNotice(notice);
              }
            }}
            onExit={() => setExamRoomOpen(false)}
          />
        ) : activePeriod ? (`
        );

        // Add TTS Audio Reader right inside Phương pháp pane
        src = src.replace(
            '                    <div className="space-y-4">\n                      {activeMethodSections.map((sec, idx) => (',
            `                    <div className="space-y-4">
                      <SpeechReaderBar
                        compact
                        title="Nghe đọc Phương pháp"
                        segments={activeMethodSections.map((sec, idx) => ({
                          id: activeUnit.id + '-tts-' + idx,
                          label: sec.heading,
                          text:
                            sec.heading +
                            '. ' +
                            sec.lines.join('. ') +
                            (sec.calloutLines ? '. ' + sec.calloutLines.join('. ') : ''),
                        }))}
                      />
                      {activeMethodSections.map((sec, idx) => (`
        );

        // Show "Sắp ra mắt" badge in Chapter dropdown for chapters without full content yet
        src = src.replace(
            `                  {ch.code}. {ch.title}`,
            `                  {ch.code}. {ch.title}{ch.id === 'c12-ch1' ? ' (Đã mở đủ)' : ' — Sắp cập nhật'}`
        );

        writeFile(rel, src);
    }
}

// ============================================================================
// 8. VITEST UNIT TESTS FOR STEP 33 (TTS CLEANER, ANTI-CHEAT, GRADING & STAR UNLOCK)
// ============================================================================
writeFile(
    'tests/knowledge-tree/step33-tts-exam-room.test.ts',
    String.raw`import { describe, expect, it } from 'vitest';
import { cleanTextForVietnameseSpeech } from '@/modules/student/tts-speech-engine';
import {
  applyExamHighScoreBonus,
  getProctoredExamCatalogForGrade,
  gradeProctoredExam,
  shouldAutoSubmitForTabViolation,
  unlockExamSolutionWithStars,
} from '@/modules/exam-room/proctored-exam-engine';
import { createInitialStarWallet } from '@/modules/student/student-profile-engine';

describe('Step 33 — Vietnamese TTS Math Cleaner & Proctored Online Exam Room', () => {
  const T0 = Date.parse('2026-12-13T15:00:00Z');

  it('converts common LaTeX math symbols into smooth Vietnamese speech text', () => {
    const spoken = cleanTextForVietnameseSpeech(
      "Nếu $f'(x) > 0$ với $\\forall x \\in \\mathbb{R}$ và $\\lim_{x \\to +\\infty} \\frac{1}{x} = 0$"
    );
    expect(spoken).toContain('f phẩy x');
    expect(spoken).toContain('với mọi');
    expect(spoken).toContain('tập số thực R');
    expect(spoken).toContain('vô cực');
    expect(spoken).toContain('1 phần x');
    expect(spoken).not.toContain('$');
  });

  it('provides Grade 12 Chapter I Trial Exam 01 and triggers anti-cheat auto-submit at 3 tab violations', () => {
    const exams = getProctoredExamCatalogForGrade('12');
    expect(exams).toHaveLength(1);
    expect(exams[0].mcqQuestions).toHaveLength(12);
    expect(exams[0].trueFalseQuestions).toHaveLength(2);
    expect(exams[0].shortAnswerQuestions).toHaveLength(4);

    expect(shouldAutoSubmitForTabViolation(1, 3)).toBe(false);
    expect(shouldAutoSubmitForTabViolation(2, 3)).toBe(false);
    expect(shouldAutoSubmitForTabViolation(3, 3)).toBe(true);
  });

  it('grades perfect exam to 10/10, awards +10 Stars only with 0 violations, and unlocks solutions for -5 Stars', () => {
    const exam = getProctoredExamCatalogForGrade('12')[0];
    const mcqAnswers: Record<string, number> = {};
    for (const q of exam.mcqQuestions) mcqAnswers[q.id] = q.correctIndex;

    const tfAnswers: Record<string, boolean> = {};
    for (const tf of exam.trueFalseQuestions) {
      for (const st of tf.statements) tfAnswers[tf.id + ':' + st.key] = st.isTrue;
    }

    const saAnswers: Record<string, string> = {};
    for (const sa of exam.shortAnswerQuestions) saAnswers[sa.id] = sa.displayAnswer;

    // Perfect score with 0 violations -> eligible for +10 Star bonus
    const cleanReport = gradeProctoredExam(exam, {
      mcqAnswers,
      tfAnswers,
      saAnswers,
      tabViolations: 0,
      autoSubmittedReason: 'manual',
      elapsedSeconds: 900,
    });
    expect(cleanReport.score10).toBe(10);
    expect(cleanReport.eligibleForBonus).toBe(true);

    // Same score with 1 tab violation -> NO bonus stars
    const cheatedReport = gradeProctoredExam(exam, {
      mcqAnswers,
      tfAnswers,
      saAnswers,
      tabViolations: 1,
      autoSubmittedReason: 'manual',
      elapsedSeconds: 900,
    });
    expect(cheatedReport.eligibleForBonus).toBe(false);

    // Apply bonus (+10) then unlock detailed solutions (-5)
    let wallet = createInitialStarWallet(30, T0);
    const bonusRes = applyExamHighScoreBonus(wallet, exam, cleanReport, T0 + 1000);
    expect(bonusRes.granted).toBe(10);
    wallet = bonusRes.nextWallet;
    expect(wallet.balance).toBe(40);

    const unlockRes = unlockExamSolutionWithStars(wallet, [], exam, T0 + 2000);
    expect(unlockRes.ok).toBe(true);
    expect(unlockRes.nextWallet.balance).toBe(35);
    expect(unlockRes.nextUnlockedIds).toContain(exam.id);
  });
});
`
);

console.log('\n=== HOAN TAT STEP 33 (AM THANH TTS + NHAN SAP CAP NHAT + PHONG THI ONLINE CHONG GIAN LAN & VI SAO) ===');