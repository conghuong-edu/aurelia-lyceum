'use client';

import React, { useMemo, useState } from 'react';
import { CheckSquare, Play, SlidersHorizontal, Square, Trophy } from 'lucide-react';
import type { CurriculumGradeNode } from '@/modules/knowledge-tree/learning-path-engine';
import {
  buildAdaptiveSprintPack,
  getLessonPracticeCounts,
  type SprintDifficulty,
  type SprintPeriod,
} from '@/modules/knowledge-tree/adaptive-sprint-engine';
import { WeeklyChallengeArena } from '@/components/lyceum/WeeklyChallengeArena';

interface Props {
  gradeNode: CurriculumGradeNode;
  initialPeriod: SprintPeriod;
  currentLessonId: string;
  onExit: () => void;
}

export function AdaptiveSprintPanel({
  gradeNode,
  initialPeriod,
  currentLessonId,
  onExit,
}: Props) {
  const [period, setPeriod] = useState<SprintPeriod>(initialPeriod);
  const [difficulty, setDifficulty] = useState<SprintDifficulty>('all');

  // Default selection: all lessons in the current chapter that have rich banks, or currentLessonId
  const [selectedLessonIds, setSelectedLessonIds] = useState<string[]>(() => {
    const richIds: string[] = [];
    for (const ch of gradeNode.chapters) {
      for (const ls of ch.lessons) {
        if (getLessonPracticeCounts(ls).hasRichBank) {
          richIds.push(ls.id);
        }
      }
    }
    if (richIds.length > 0) return richIds;
    return currentLessonId ? [currentLessonId] : [];
  });

  const [started, setStarted] = useState<boolean>(false);

  const sprintPack = useMemo(
    () => buildAdaptiveSprintPack(gradeNode, selectedLessonIds, period, difficulty),
    [gradeNode, selectedLessonIds, period, difficulty]
  );

  const toggleLesson = (id: string) => {
    setSelectedLessonIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const selectChapter = (chapterId: string) => {
    const ch = gradeNode.chapters.find((c) => c.id === chapterId);
    if (!ch) return;
    const ids = ch.lessons.map((l) => l.id);
    setSelectedLessonIds((prev) => {
      const allSelected = ids.every((id) => prev.includes(id));
      if (allSelected) return prev.filter((id) => !ids.includes(id));
      return Array.from(new Set([...prev, ...ids]));
    });
  };

  if (started) {
    return (
      <WeeklyChallengeArena
        key={sprintPack.id}
        pack={sprintPack}
        initialTab={sprintPack.essayExercises.length > 0 ? 'essay' : 'mcq'}
        onBackToLesson={() => setStarted(false)}
        backLabel="Đổi phạm vi ôn tập"
        badgeText={
          gradeNode.label +
          ' · ' +
          (period === 'month' ? 'Thử thách Tháng tự chọn' : 'Thử thách Tuần tự chọn')
        }
      />
    );
  }

  const totalCount =
    sprintPack.essayExercises.length +
    sprintPack.mcqQuestions.length +
    sprintPack.trueFalseQuestions.length +
    sprintPack.shortAnswerQuestions.length;

  return (
    <div className="space-y-4 rounded-2xl border border-[#E6C24A]/45 bg-[#131D2E] p-5">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#24324A] pb-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#E6C24A]">
            <SlidersHorizontal className="h-4 w-4" />
            <span>Đấu trường Tự chọn Phạm vi ({gradeNode.label})</span>
          </div>
          <h2 className="mt-1 text-lg font-bold text-white">
            {period === 'month' ? 'Thử thách Tháng theo tiến độ cá nhân' : 'Thử thách Tuần theo tiến độ cá nhân'}
          </h2>
          <p className="mt-0.5 text-xs text-[#94A3B8]">
            Học sinh học nhanh hay chậm đều tự tích đúng những bài mình vừa hoàn thành; hệ thống tự tổng hợp đề trộn từ dữ liệu gốc, không trùng lặp.
          </p>
        </div>

        <button
          type="button"
          onClick={onExit}
          className="rounded-lg border border-[#2E4161] bg-[#0B1320] px-3 py-1.5 text-xs font-semibold text-[#94A3B8] hover:border-[#E6C24A] hover:text-white"
        >
          Quay lại Bài học
        </button>
      </div>

      {/* Mode & Difficulty Controls */}
      <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
        <div className="space-y-1.5 rounded-xl border border-[#24324A] bg-[#0B1320]/85 p-3.5 text-xs">
          <div className="font-semibold text-[#E6C24A]">1. Chọn nhịp tổng ôn</div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setPeriod('week')}
              className={
                'rounded-lg border px-3 py-1.5 font-semibold transition ' +
                (period === 'week'
                  ? 'border-[#E6C24A] bg-[#E6C24A] text-[#0B1320]'
                  : 'border-[#24324A] bg-[#131D2E] text-[#F1ECE1]')
              }
            >
              Thử thách Tuần (15–45 phút)
            </button>
            <button
              type="button"
              onClick={() => setPeriod('month')}
              className={
                'rounded-lg border px-3 py-1.5 font-semibold transition ' +
                (period === 'month'
                  ? 'border-[#E6C24A] bg-[#E6C24A] text-[#0B1320]'
                  : 'border-[#24324A] bg-[#131D2E] text-[#F1ECE1]')
              }
            >
              Thử thách Tháng (35–90 phút)
            </button>
          </div>
        </div>

        <div className="space-y-1.5 rounded-xl border border-[#24324A] bg-[#0B1320]/85 p-3.5 text-xs">
          <div className="font-semibold text-sky-300">2. Chọn mức độ ưu tiên (Tự luận)</div>
          <div className="flex flex-wrap gap-2">
            {(
              [
                { id: 'all', label: 'Tổng hợp mọi mức' },
                { id: 'basic', label: 'Cơ bản (NB – TH)' },
                { id: 'advanced', label: 'Khá – Giỏi (VD – VDC)' },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setDifficulty(opt.id)}
                className={
                  'rounded-lg border px-3 py-1.5 font-semibold transition ' +
                  (difficulty === opt.id
                    ? 'border-sky-400 bg-sky-400/20 text-sky-200'
                    : 'border-[#24324A] bg-[#131D2E] text-[#F1ECE1]')
                }
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Scope Checkboxes by Chapter */}
      <div className="space-y-3 rounded-xl border border-[#24324A] bg-[#0B1320]/85 p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="text-xs font-semibold text-[#E6C24A]">
            3. Tích chọn các bài bạn đã học xong ({selectedLessonIds.length} bài đang chọn)
          </div>
          <div className="flex flex-wrap gap-2 text-[11px]">
            {currentLessonId && (
              <button
                type="button"
                onClick={() => setSelectedLessonIds([currentLessonId])}
                className="rounded border border-[#24324A] bg-[#131D2E] px-2.5 py-1 text-[#F1ECE1] hover:border-[#E6C24A]"
              >
                Chỉ Bài đang xem
              </button>
            )}
            <button
              type="button"
              onClick={() => setSelectedLessonIds([])}
              className="rounded border border-[#24324A] bg-[#131D2E] px-2.5 py-1 text-[#94A3B8] hover:text-white"
            >
              Bỏ chọn tất cả
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
          {gradeNode.chapters.map((ch) => {
            const allInCh =
              ch.lessons.length > 0 && ch.lessons.every((l) => selectedLessonIds.includes(l.id));
            return (
              <div
                key={ch.id}
                className="space-y-2 rounded-xl border border-[#24324A] bg-[#131D2E]/80 p-3 text-xs"
              >
                <div className="flex items-center justify-between gap-2 border-b border-[#24324A] pb-2">
                  <div className="font-bold text-white">
                    <span className="text-[#E6C24A]">{ch.code}. </span>
                    {ch.title}
                  </div>
                  <button
                    type="button"
                    onClick={() => selectChapter(ch.id)}
                    className="shrink-0 rounded border border-[#E6C24A]/50 bg-[#0B1320] px-2 py-0.5 text-[10px] font-semibold text-[#E6C24A]"
                  >
                    {allInCh ? 'Bỏ cả chương' : 'Chọn cả chương'}
                  </button>
                </div>

                <div className="space-y-1">
                  {ch.lessons.map((ls) => {
                    const checked = selectedLessonIds.includes(ls.id);
                    const counts = getLessonPracticeCounts(ls);
                    return (
                      <button
                        key={ls.id}
                        type="button"
                        onClick={() => toggleLesson(ls.id)}
                        className={
                          'flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-1.5 text-left transition ' +
                          (checked
                            ? 'bg-[#E6C24A]/15 text-white ring-1 ring-[#E6C24A]/45'
                            : 'text-[#CBD5E1] hover:bg-[#0B1320]')
                        }
                      >
                        <div className="flex min-w-0 items-center gap-2">
                          {checked ? (
                            <CheckSquare className="h-3.5 w-3.5 shrink-0 text-[#E6C24A]" />
                          ) : (
                            <Square className="h-3.5 w-3.5 shrink-0 text-[#64748B]" />
                          )}
                          <span className="truncate">
                            {ls.code}. {ls.title}
                          </span>
                        </div>
                        <span
                          className={
                            'shrink-0 font-mono text-[10px] ' +
                            (counts.hasRichBank ? 'text-emerald-300' : 'text-[#64748B]')
                          }
                        >
                          {counts.hasRichBank
                            ? counts.essays + ' TL · ' + (counts.mcq + counts.tf + counts.sa) + ' câu'
                            : counts.mcq + ' câu'}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Live Preview & Launch CTA */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#E6C24A]/35 bg-[#0B1320] px-4 py-3">
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <Trophy className="h-4 w-4 text-[#E6C24A]" />
          <span className="font-semibold text-white">Đề tổng hợp dự kiến:</span>
          <span className="rounded bg-[#131D2E] px-2 py-0.5 font-mono text-[#E6C24A]">
            {sprintPack.essayExercises.length} Tự luận
          </span>
          <span className="rounded bg-[#131D2E] px-2 py-0.5 font-mono text-sky-300">
            {sprintPack.mcqQuestions.length} Trắc nghiệm
          </span>
          <span className="rounded bg-[#131D2E] px-2 py-0.5 font-mono text-emerald-300">
            {sprintPack.trueFalseQuestions.length} Đúng/Sai
          </span>
          <span className="rounded bg-[#131D2E] px-2 py-0.5 font-mono text-purple-300">
            {sprintPack.shortAnswerQuestions.length} Trả lời ngắn
          </span>
        </div>

        <button
          type="button"
          disabled={selectedLessonIds.length === 0 || totalCount === 0}
          onClick={() => setStarted(true)}
          className="inline-flex items-center gap-2 rounded-xl bg-[#E6C24A] px-5 py-2 text-xs font-bold text-[#0B1320] transition hover:brightness-105 disabled:opacity-40"
        >
          <Play className="h-3.5 w-3.5 fill-current" />
          <span>Bắt đầu Đấu trường ({sprintPack.durationMinutes} phút)</span>
        </button>
      </div>
    </div>
  );
}
