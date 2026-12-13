'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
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
  isGuestMode?: boolean;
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
  isGuestMode = false,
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
        <h2 className="text-base font-bold text-white">Phòng thi Online — {gradeLabel}</h2>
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
            Gồm:{' '}
            <strong className="text-white">{selectedExam.mcqQuestions.length} Trắc nghiệm</strong> ·{' '}
            <strong className="text-white">{selectedExam.trueFalseQuestions.length} Đúng/Sai</strong> ·{' '}
            <strong className="text-white">
              {selectedExam.shortAnswerQuestions.length} Trả lời ngắn
            </strong>
          </div>
          {isGuestMode ? (
            <Link
              href="/login?next=/lyceum/knowledge-tree"
              className="inline-flex items-center gap-2 rounded-xl bg-[#E6C24A] px-5 py-2.5 text-sm font-bold text-[#0B1320] hover:brightness-105"
            >
              <Maximize className="h-4 w-4" />
              <span>Đăng nhập miễn phí để vào Phòng thi (+30 ★)</span>
            </Link>
          ) : (
            <button
              type="button"
              onClick={handleStartExam}
              className="inline-flex items-center gap-2 rounded-xl bg-[#E6C24A] px-5 py-2.5 text-sm font-bold text-[#0B1320] hover:brightness-105"
            >
              <Maximize className="h-4 w-4" />
              <span>Bắt đầu vào Phòng thi</span>
            </button>
          )}
        </div>
      </div>
    );
  }

  if (phase === 'taking') {
    const answeredMcqCount = selectedExam.mcqQuestions.filter(
      (q, idx) => mcqAnswers[q.id || 'mcq-' + idx] !== undefined
    ).length;
    const answeredSaCount = Object.values(saAnswers).filter((v) => v.trim().length > 0).length;

    return (
      <div
        className="select-none space-y-4 rounded-2xl border border-[#E6C24A]/50 bg-[#0B1320] p-4 sm:p-5"
        onContextMenu={(e) => e.preventDefault()}
      >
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
          <div className="space-y-5 lg:col-span-8">
            <div className="space-y-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#E6C24A]">
                Phần I. Trắc nghiệm nhiều phương án lựa chọn ({selectedExam.mcqQuestions.length} câu)
              </h3>
              {selectedExam.mcqQuestions.map((q, idx) => {
                const qId = q.id || 'mcq-' + idx;
                return (
                  <div
                    key={qId}
                    id={'exam-q-' + qId}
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
                        const active = mcqAnswers[qId] === oIdx;
                        return (
                          <button
                            key={oIdx}
                            type="button"
                            onClick={() =>
                              setMcqAnswers((prev) => ({ ...prev, [qId]: oIdx }))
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
                );
              })}
            </div>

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

          <div className="space-y-3 rounded-xl border border-[#24324A] bg-[#131D2E] p-4 text-xs lg:sticky lg:top-32 lg:col-span-4">
            <div className="font-bold text-[#E6C24A]">Phiếu trả lời nhanh (Trắc nghiệm)</div>
            <div className="grid grid-cols-4 gap-1.5">
              {selectedExam.mcqQuestions.map((q, idx) => {
                const qId = q.id || 'mcq-' + idx;
                const picked = mcqAnswers[qId];
                return (
                  <a
                    key={qId}
                    href={'#exam-q-' + qId}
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
              const qId = q.id || 'mcq-' + idx;
              const picked = mcqAnswers[qId];
              const ok = picked === q.correctIndex;
              return (
                <div
                  key={qId}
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