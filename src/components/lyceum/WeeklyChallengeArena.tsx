'use client';

import React, { useEffect, useState } from 'react';
import { Eye, EyeOff, Lightbulb, Sparkles, Trophy } from 'lucide-react';
import {
  isShortAnswerCorrect,
  type WeeklyChallengePack,
} from '@/modules/knowledge-tree/grade12-week1-challenge';
import { buildMediaSlotKey } from '@/modules/knowledge-tree/question-media-store';
import { MathLatexView } from '@/components/math/MathLatexView';
import { MythosFormattedMath } from '@/components/math/MythosFormattedMath';
import {
  GreekLaurelIcon,
  GreekScrollIcon,
  GreekTempleIcon,
  GreekTorchIcon,
  MathSvgVisual,
} from '@/components/math/MathSvgVisuals';
import {
  ManagedMediaSlot,
  MediaEditQuickToggle,
  QuestionMcqCard,
  QuestionTextWithMedia,
  useQuestionMedia,
} from '@/components/math/QuestionMediaStudio';

type ArenaTab = 'essay' | 'mcq' | 'tf' | 'sa';

const DRAFT_STORE_KEY = 'aurelia_weekly_challenge_drafts_v1';

interface Props {
  pack: WeeklyChallengePack;
  initialTab?: ArenaTab;
  onBackToLesson?: () => void;
  backLabel?: string;
  badgeText?: string;
  compactHeader?: boolean;
}

export function WeeklyChallengeArena({
  pack,
  initialTab = 'essay',
  onBackToLesson,
  backLabel = 'Quay lại Bài học',
  badgeText,
  compactHeader = false,
}: Props) {
  const { editMode, store } = useQuestionMedia();

  const defaultTab: ArenaTab =
    initialTab === 'essay' && pack.essayExercises.length === 0 ? 'mcq' : initialTab;

  const [activeTab, setActiveTab] = useState<ArenaTab>(defaultTab);
  const [selectedEssayIdx, setSelectedEssayIdx] = useState<number>(0);

  const [mcqSelected, setMcqSelected] = useState<Record<string, number>>({});
  const [mcqChecked, setMcqChecked] = useState<Record<string, boolean>>({});
  const [tfAnswers, setTfAnswers] = useState<Record<string, boolean>>({});
  const [tfChecked, setTfChecked] = useState<Record<string, boolean>>({});
  const [saInputs, setSaInputs] = useState<Record<string, string>>({});
  const [saChecked, setSaChecked] = useState<Record<string, boolean>>({});

  const [showHints, setShowHints] = useState<Record<string, boolean>>({});
  const [showSolutions, setShowSolutions] = useState<Record<string, boolean>>({});
  const [essayDrafts, setEssayDrafts] = useState<Record<string, string>>({});

  useEffect(() => {
    const timer = window.setTimeout(() => {
      try {
        const rawDrafts = window.localStorage.getItem(DRAFT_STORE_KEY);
        if (rawDrafts) setEssayDrafts(JSON.parse(rawDrafts) as Record<string, string>);
      } catch {
        // Ignore storage read errors
      }
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  const saveDraftForKey = (key: string, value: string) => {
    setEssayDrafts((prev) => {
      const next = { ...prev, [key]: value };
      try {
        window.localStorage.setItem(DRAFT_STORE_KEY, JSON.stringify(next));
      } catch {
        // Ignore storage errors
      }
      return next;
    });
  };

  const safeEssayIdx = Math.min(selectedEssayIdx, Math.max(0, pack.essayExercises.length - 1));
  const currentEssay = pack.essayExercises[safeEssayIdx];
  const resolvedBadge =
    badgeText ??
    (pack.weekNumber > 0
      ? 'Lớp ' + pack.gradeCode + ' · Đấu trường Tuần'
      : 'Lớp ' + pack.gradeCode + ' · Đấu trường Tháng');

  // Prompt vs Solution SVG separation for the active essay
  const promptSvgIds = currentEssay?.promptSvgVisualIds ?? [];
  const solutionOnlySvgIds = (currentEssay?.svgVisualIds ?? []).filter(
    (id) => !promptSvgIds.includes(id)
  );
  const essayPromptImgExists = currentEssay
    ? Boolean(store.items[buildMediaSlotKey(currentEssay.id, 'essay-prompt')])
    : false;
  const showPromptRightCol = Boolean(
    currentEssay && (promptSvgIds.length > 0 || essayPromptImgExists || editMode)
  );
  const essaySolutionImgExists = currentEssay
    ? Boolean(store.items[buildMediaSlotKey(currentEssay.id, 'essay-solution')])
    : false;
  const showSolutionRightCol = Boolean(
    currentEssay && (solutionOnlySvgIds.length > 0 || essaySolutionImgExists || editMode)
  );

  return (
    <div className="space-y-3.5">
      {/* Arena Header & 4-Format Selector */}
      <div
        className={
          compactHeader
            ? 'space-y-3 border-b border-[#24324A] pb-3.5'
            : 'space-y-3 rounded-2xl border border-[#E6C24A]/45 bg-[#131D2E] p-4'
        }
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1 rounded bg-[#E6C24A]/20 px-2 py-0.5 text-[11px] font-bold text-[#E6C24A]">
                <Trophy className="h-3 w-3" />
                <span>{resolvedBadge}</span>
              </span>
              <span className="rounded border border-[#24324A] bg-[#0B1320] px-2 py-0.5 font-mono text-[11px] text-[#94A3B8]">
                {pack.durationMinutes} phút · {pack.linkedLessonLabel}
              </span>
            </div>
            <h2 className="mt-1 text-base font-bold text-white sm:text-lg">{pack.title}</h2>
            <p className="mt-0.5 text-xs text-[#94A3B8]">{pack.subtitle}</p>
          </div>

          <div className="flex shrink-0 flex-wrap items-center gap-2">
            <MediaEditQuickToggle />
            {onBackToLesson && (
              <button
                type="button"
                onClick={onBackToLesson}
                className="rounded-lg border border-[#2E4161] bg-[#0B1320] px-3 py-1.5 text-xs font-semibold text-[#E6C24A] hover:border-[#E6C24A]"
              >
                {backLabel}
              </button>
            )}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          <button
            type="button"
            disabled={pack.essayExercises.length === 0}
            onClick={() => setActiveTab('essay')}
            className={
              'flex items-center justify-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold transition disabled:opacity-40 ' +
              (activeTab === 'essay'
                ? 'border-[#E6C24A] bg-[#E6C24A] text-[#0B1320]'
                : 'border-[#24324A] bg-[#0B1320]/80 text-[#F1ECE1] hover:border-[#E6C24A]/60')
            }
          >
            <GreekScrollIcon className="h-4 w-4 shrink-0" />
            <span>Tự luận ({pack.essayExercises.length})</span>
          </button>

          <button
            type="button"
            disabled={pack.mcqQuestions.length === 0}
            onClick={() => setActiveTab('mcq')}
            className={
              'flex items-center justify-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold transition disabled:opacity-40 ' +
              (activeTab === 'mcq'
                ? 'border-[#E6C24A] bg-[#E6C24A] text-[#0B1320]'
                : 'border-[#24324A] bg-[#0B1320]/80 text-[#F1ECE1] hover:border-[#E6C24A]/60')
            }
          >
            <GreekLaurelIcon className="h-4 w-4 shrink-0" />
            <span>Trắc nghiệm ({pack.mcqQuestions.length})</span>
          </button>

          <button
            type="button"
            disabled={pack.trueFalseQuestions.length === 0}
            onClick={() => setActiveTab('tf')}
            className={
              'flex items-center justify-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold transition disabled:opacity-40 ' +
              (activeTab === 'tf'
                ? 'border-[#E6C24A] bg-[#E6C24A] text-[#0B1320]'
                : 'border-[#24324A] bg-[#0B1320]/80 text-[#F1ECE1] hover:border-[#E6C24A]/60')
            }
          >
            <GreekTempleIcon className="h-4 w-4 shrink-0" />
            <span>Đúng / Sai ({pack.trueFalseQuestions.length})</span>
          </button>

          <button
            type="button"
            disabled={pack.shortAnswerQuestions.length === 0}
            onClick={() => setActiveTab('sa')}
            className={
              'flex items-center justify-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold transition disabled:opacity-40 ' +
              (activeTab === 'sa'
                ? 'border-[#E6C24A] bg-[#E6C24A] text-[#0B1320]'
                : 'border-[#24324A] bg-[#0B1320]/80 text-[#F1ECE1] hover:border-[#E6C24A]/60')
            }
          >
            <GreekTorchIcon className="h-4 w-4 shrink-0" />
            <span>Trả lời ngắn ({pack.shortAnswerQuestions.length})</span>
          </button>
        </div>
      </div>

      {/* TAB 1: TỰ LUẬN — ĐỀ BÀI & HÌNH CỦA ĐỀ ĐẶT KẾ BÊN NHAU NGAY TỪ MÀN HÌNH LAPTOP (lg:) */}
      {activeTab === 'essay' && currentEssay && (
        <div className="space-y-4 rounded-2xl border border-[#24324A] bg-[#131D2E] p-4 sm:p-5">
          {/* Quick Pill Selector */}
          <div className="flex flex-wrap items-center gap-1.5 border-b border-[#24324A] pb-3">
            {pack.essayExercises.map((ex, idx) => {
              const isCur = idx === safeEssayIdx;
              const hasImg = Boolean(store.items[buildMediaSlotKey(ex.id, 'essay-prompt')]);
              return (
                <button
                  key={ex.id}
                  type="button"
                  onClick={() => setSelectedEssayIdx(idx)}
                  className={
                    'inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-semibold transition ' +
                    (isCur
                      ? 'border-[#E6C24A] bg-[#E6C24A] text-[#0B1320]'
                      : 'border-[#24324A] bg-[#0B1320] text-[#F1ECE1]/85 hover:border-[#E6C24A]/60')
                  }
                >
                  <span>{ex.code}</span>
                  <span className="text-[10px] opacity-75">{ex.level}</span>
                  {ex.needsCtrlVImage && !hasImg && (
                    <span
                      title="Gợi ý dán ảnh minh họa Ctrl+V"
                      className="h-1.5 w-1.5 rounded-full bg-amber-400"
                    />
                  )}
                </button>
              );
            })}
          </div>

          {/* BLOCK A: ĐỀ BÀI (TRÁI) + HÌNH CỦA ĐỀ / CTRL+V (KẾ BÊN PHẢI TỪ lg:) */}
          <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-12">
            <div
              className={
                'space-y-2.5 rounded-xl border border-sky-400/30 bg-[#0B1320]/90 p-4 ' +
                (showPromptRightCol ? 'lg:col-span-7' : 'lg:col-span-12')
              }
            >
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded bg-sky-400/20 px-2 py-0.5 font-mono text-[11px] font-bold text-sky-300">
                  {currentEssay.code} · {currentEssay.sourceRef}
                </span>
                <span className="rounded border border-[#24324A] bg-[#131D2E] px-2 py-0.5 font-mono text-[10px] text-[#E6C24A]">
                  Mức độ: {currentEssay.level}
                </span>
              </div>
              <h3 className="text-sm font-bold text-white">{currentEssay.title}</h3>
              <MythosFormattedMath lines={currentEssay.promptLines} />
            </div>

            {showPromptRightCol && (
              <div className="space-y-3 lg:col-span-5">
                {promptSvgIds.map((vid) => (
                  <MathSvgVisual key={vid} visualId={vid} />
                ))}
                <ManagedMediaSlot
                  ownerId={currentEssay.id}
                  ownerLabel={currentEssay.code}
                  role="essay-prompt"
                  highlightReminder={Boolean(currentEssay.needsCtrlVImage)}
                  hintText={
                    currentEssay.ctrlVPromptText ||
                    'Dán ảnh đề gốc hoặc hình minh họa (Ctrl + V) ngay kế bên đề bài (hỗ trợ 0.3×–1×, xóa có Hoàn tác).'
                  }
                />
              </div>
            )}
          </div>

          {/* BLOCK B: KHUNG NHÁP & NÚT ĐIỀU KHIỂN */}
          <div className="space-y-3">
            <div className="space-y-1.5 rounded-xl border border-[#24324A] bg-[#0B1320]/80 p-3.5 text-xs">
              <div className="font-semibold text-[#94A3B8]">
                Khung nháp lời giải tự luận của bạn (tự lưu cục bộ):
              </div>
              <textarea
                rows={3}
                value={essayDrafts[currentEssay.id] || ''}
                onChange={(e) => saveDraftForKey(currentEssay.id, e.target.value)}
                placeholder="Gõ tóm tắt các bước giải, điểm tới hạn hoặc kết quả của bạn trước khi mở lời giải..."
                className="w-full rounded-lg border border-[#24324A] bg-[#131D2E] p-2.5 text-xs text-[#F1ECE1] placeholder:text-[#64748B] focus:border-[#E6C24A] focus:outline-none"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() =>
                  setShowHints((prev) => ({
                    ...prev,
                    [currentEssay.id]: !prev[currentEssay.id],
                  }))
                }
                className="inline-flex items-center gap-1.5 rounded-lg border border-sky-400/50 bg-[#0B1320] px-3.5 py-2 text-xs font-semibold text-sky-300 hover:bg-sky-950/40"
              >
                <Lightbulb className="h-3.5 w-3.5" />
                <span>
                  {showHints[currentEssay.id] ? 'Ẩn gợi ý tư duy' : 'Xem gợi ý tư duy'}
                </span>
              </button>

              <button
                type="button"
                onClick={() =>
                  setShowSolutions((prev) => ({
                    ...prev,
                    [currentEssay.id]: !prev[currentEssay.id],
                  }))
                }
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#E6C24A] px-4 py-2 text-xs font-bold text-[#0B1320] hover:brightness-105"
              >
                {showSolutions[currentEssay.id] ? (
                  <EyeOff className="h-3.5 w-3.5" />
                ) : (
                  <Eye className="h-3.5 w-3.5" />
                )}
                <span>
                  {showSolutions[currentEssay.id]
                    ? 'Ẩn lời giải chi tiết'
                    : solutionOnlySvgIds.length > 0
                      ? 'Mở lời giải chi tiết & BBT / Đồ thị SVG'
                      : 'Mở lời giải chi tiết'}
                </span>
              </button>
            </div>

            {showHints[currentEssay.id] && (
              <div className="space-y-2 rounded-xl border border-sky-400/35 bg-sky-950/25 p-4">
                <div className="text-xs font-bold text-sky-300">Gợi ý hướng giải</div>
                <MythosFormattedMath lines={currentEssay.hints.map((h) => '- ' + h)} />
              </div>
            )}
          </div>

          {/* BLOCK C: LỜI GIẢI CHI TIẾT (2 CỘT SONG SONG TỪ lg:) */}
          {(showSolutions[currentEssay.id] || editMode) && (
            <div className="grid grid-cols-1 items-start gap-4 rounded-xl border border-emerald-400/35 bg-[#0B1320]/90 p-4 lg:grid-cols-12">
              <div
                className={
                  'space-y-3 ' + (showSolutionRightCol ? 'lg:col-span-7' : 'lg:col-span-12')
                }
              >
                <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-emerald-300">
                  <Sparkles className="h-3.5 w-3.5" />
                  <span>
                    {showSolutions[currentEssay.id]
                      ? 'Lời giải chi tiết (' + currentEssay.code + ')'
                      : 'Lời giải (' + currentEssay.code + ' — Chế độ Biên soạn Ctrl+V)'}
                  </span>
                </div>
                <MythosFormattedMath lines={currentEssay.solutionLines} />
              </div>

              {showSolutionRightCol && (
                <div className="space-y-3 lg:col-span-5">
                  {solutionOnlySvgIds.map((vid) => (
                    <MathSvgVisual key={vid} visualId={vid} />
                  ))}
                  <ManagedMediaSlot
                    ownerId={currentEssay.id}
                    ownerLabel={currentEssay.code}
                    role="essay-solution"
                    hintText="Dán ảnh lời giải viết tay hoặc Bảng biến thiên bổ sung (Ctrl + V)."
                  />
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* TAB 2: TRẮC NGHIỆM (6 KHE ẢNH CTRL+V) */}
      {activeTab === 'mcq' && (
        <div className="grid grid-cols-1 gap-4 rounded-2xl border border-[#24324A] bg-[#131D2E] p-4 sm:p-5 lg:grid-cols-2">
          {pack.mcqQuestions.map((q, idx) => {
            const canonicalId = q.id || pack.id + '-mcq-' + idx;
            const qKey = 'w-mcq-' + pack.id + '-' + canonicalId;
            return (
              <QuestionMcqCard
                key={qKey}
                questionId={canonicalId}
                label={q.label || 'Câu ' + (idx + 1)}
                prompt={q.prompt}
                promptSvgVisualId={q.promptSvgVisualId}
                options={q.options}
                correctIndex={q.correctIndex}
                explanation={q.explanation}
                picked={mcqSelected[qKey]}
                checked={mcqChecked[qKey]}
                onPick={(oIdx) =>
                  setMcqSelected((prev) => ({ ...prev, [qKey]: oIdx }))
                }
                onCheck={() =>
                  setMcqChecked((prev) => ({ ...prev, [qKey]: true }))
                }
                checkButtonLabel="Chấm câu này"
              />
            );
          })}
        </div>
      )}

      {/* TAB 3: ĐÚNG / SAI (HÌNH KẾ BÊN ĐỀ TỪ lg:) */}
      {activeTab === 'tf' && (
        <div className="space-y-4 rounded-2xl border border-[#24324A] bg-[#131D2E] p-4 sm:p-5">
          {pack.trueFalseQuestions.map((tf) => {
            const isChecked = Boolean(tfChecked[tf.id]);
            const tfHasRight = Boolean(
              tf.svgVisualId ||
                store.items[buildMediaSlotKey(tf.id, 'prompt')] ||
                editMode
            );
            return (
              <div
                key={tf.id}
                className="grid grid-cols-1 items-start gap-4 rounded-xl border border-[#24324A] bg-[#0B1320]/90 p-4 text-xs lg:grid-cols-12"
              >
                <div className={'space-y-3 ' + (tfHasRight ? 'lg:col-span-7' : 'lg:col-span-12')}>
                  <div className="text-[11px] font-bold text-[#E6C24A]">{tf.label}</div>
                  <div className="text-[13px] text-white">
                    <MathLatexView content={tf.stem} compact richMode={false} />
                  </div>

                  <div className="space-y-2">
                    {tf.statements.map((st) => {
                      const sKey = tf.id + ':' + st.key;
                      const chosen = tfAnswers[sKey];
                      const correct = chosen === st.isTrue;
                      return (
                        <div
                          key={sKey}
                          className="space-y-2 rounded-lg border border-[#24324A] bg-[#131D2E] p-3"
                        >
                          <div className="flex flex-wrap items-start justify-between gap-3">
                            <div className="min-w-0 flex-1 text-[#F1ECE1]">
                              <span className="mr-1.5 font-bold text-[#E6C24A]">{st.key})</span>
                              <span className="inline-block align-top">
                                <MathLatexView content={st.text} compact richMode={false} />
                              </span>
                            </div>
                            <div className="flex shrink-0 items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() =>
                                  setTfAnswers((prev) => ({ ...prev, [sKey]: true }))
                                }
                                className={
                                  'rounded-md border px-2.5 py-1 text-[11px] font-bold ' +
                                  (chosen === true
                                    ? 'border-emerald-400 bg-emerald-500/25 text-emerald-200'
                                    : 'border-[#24324A] bg-[#0B1320] text-[#94A3B8]')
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
                                  'rounded-md border px-2.5 py-1 text-[11px] font-bold ' +
                                  (chosen === false
                                    ? 'border-rose-400 bg-rose-500/25 text-rose-200'
                                    : 'border-[#24324A] bg-[#0B1320] text-[#94A3B8]')
                                }
                              >
                                Sai
                              </button>
                            </div>
                          </div>

                          {isChecked && (
                            <div
                              className={
                                'rounded border px-2.5 py-1.5 text-[11px] ' +
                                (correct
                                  ? 'border-emerald-400/40 bg-emerald-950/30 text-emerald-200'
                                  : 'border-rose-400/40 bg-rose-950/30 text-rose-200')
                              }
                            >
                              <span className="mr-1.5 font-bold">
                                Đáp án: {st.isTrue ? 'ĐÚNG' : 'SAI'} ·
                              </span>
                              <span className="inline-block align-middle">
                                <MathLatexView content={st.explanation} compact richMode={false} />
                              </span>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      setTfChecked((prev) => ({ ...prev, [tf.id]: true }))
                    }
                    className="rounded-lg bg-[#E6C24A] px-4 py-1.5 text-xs font-bold text-[#0B1320]"
                  >
                    Chấm 4 mệnh đề Đúng / Sai
                  </button>
                </div>

                {tfHasRight && (
                  <div className="space-y-3 lg:col-span-5">
                    {tf.svgVisualId && <MathSvgVisual visualId={tf.svgVisualId} />}
                    <ManagedMediaSlot
                      ownerId={tf.id}
                      ownerLabel={tf.label}
                      role="prompt"
                      highlightReminder={Boolean(tf.needsCtrlVImage)}
                      hintText={tf.ctrlVPromptText}
                    />
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* TAB 4: TRẢ LỜI NGẮN */}
      {activeTab === 'sa' && (
        <div className="grid grid-cols-1 gap-4 rounded-2xl border border-[#24324A] bg-[#131D2E] p-4 sm:p-5 lg:grid-cols-2">
          {pack.shortAnswerQuestions.map((sa) => {
            const val = saInputs[sa.id] || '';
            const checked = Boolean(saChecked[sa.id]);
            const ok = isShortAnswerCorrect(val, sa.expectedValue, sa.tolerance);
            return (
              <div
                key={sa.id}
                className="flex flex-col justify-between space-y-3 rounded-xl border border-[#24324A] bg-[#0B1320]/90 p-4 text-xs"
              >
                <div className="space-y-2">
                  <div className="text-[11px] font-bold text-[#E6C24A]">{sa.label}</div>
                  <QuestionTextWithMedia
                    questionId={sa.id}
                    questionLabel={sa.label}
                    role="prompt"
                    content={sa.prompt}
                  />
                </div>

                <div className="space-y-2.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <input
                      type="text"
                      value={val}
                      onChange={(e) =>
                        setSaInputs((prev) => ({ ...prev, [sa.id]: e.target.value }))
                      }
                      placeholder="Nhập đáp số (vd: 19,25 hoặc -1)..."
                      className="w-52 rounded-lg border border-[#24324A] bg-[#131D2E] px-3 py-1.5 text-xs text-[#F1ECE1] focus:border-[#E6C24A] focus:outline-none"
                    />
                    {sa.unit && <span className="text-[#94A3B8]">{sa.unit}</span>}
                    <button
                      type="button"
                      disabled={!val.trim()}
                      onClick={() =>
                        setSaChecked((prev) => ({ ...prev, [sa.id]: true }))
                      }
                      className="rounded-lg bg-[#E6C24A] px-3.5 py-1.5 text-xs font-bold text-[#0B1320] disabled:opacity-50"
                    >
                      Kiểm tra
                    </button>
                  </div>

                  {(checked || editMode) && (
                    <div
                      className={
                        'space-y-1.5 rounded-lg border p-3 text-xs ' +
                        (checked
                          ? ok
                            ? 'border-emerald-400/50 bg-emerald-950/35 text-emerald-200'
                            : 'border-rose-400/50 bg-rose-950/35 text-rose-200'
                          : 'border-dashed border-[#E6C24A]/40 bg-[#131D2E]/80 text-[#F1ECE1]')
                      }
                    >
                      <div className="font-bold">
                        {checked
                          ? ok
                            ? 'Chính xác! Đáp số: ' + sa.displayAnswer
                            : 'Chưa khớp — Đáp số chuẩn: ' + sa.displayAnswer
                          : 'Lời giải & Đáp số chuẩn: ' + sa.displayAnswer}
                      </div>
                      <QuestionTextWithMedia
                        questionId={sa.id}
                        questionLabel={sa.label}
                        role="explanation"
                        content={sa.explanation}
                        textClassName="text-xs text-[#F1ECE1]/95"
                      />
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
