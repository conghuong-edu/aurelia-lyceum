import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();

function writeFile(relPath, content) {
    const fullPath = path.join(ROOT, relPath);
    fs.mkdirSync(path.dirname(fullPath), { recursive: true });
    fs.writeFileSync(fullPath, content.replace(/\r\n/g, '\n'), 'utf8');
    console.log('[WRITE]', relPath);
}

// ============================================================================
// 1. ADAPTIVE SPRINT & SINGLE-SOURCE LESSON PRACTICE ENGINE (ZERO DUPLICATION)
// ============================================================================
writeFile(
    'src/modules/knowledge-tree/adaptive-sprint-engine.ts',
    String.raw`import type {
  CurriculumGradeNode,
  CurriculumLessonNode,
  PracticeItem,
} from './learning-path-engine';
import {
  buildGrade12Week1Challenge,
  type EssayExerciseItem,
  type ShortAnswerQuestion,
  type TrueFalseQuestion,
  type WeeklyChallengePack,
} from './grade12-week1-challenge';
import { buildGrade12Week2Challenge } from './grade12-week2-challenge';

export type SprintPeriod = 'week' | 'month';
export type SprintDifficulty = 'all' | 'basic' | 'advanced';

/**
 * Single source of truth mapping a lessonId to its rich end-of-lesson practice pack
 * (Essays + MCQ + True/False + Short Answer). Reused by both Lesson view and Adaptive Sprint.
 */
export function getRichLessonPracticePack(lessonId: string): WeeklyChallengePack | null {
  if (lessonId === 'c12-b1') {
    const raw = buildGrade12Week1Challenge();
    return {
      ...raw,
      id: 'lesson-pack-c12-b1',
      title: 'Luyện tập cuối Bài 1: Tính đơn điệu & Cực trị của hàm số',
      subtitle:
        'Trọn bộ Bài tập cuối Bài 1 (SGK Tr.13–14: Bài 1.1 → 1.9) với đủ 4 định dạng: Tự luận · Trắc nghiệm · Đúng/Sai · Trả lời ngắn.',
    };
  }
  if (lessonId === 'c12-b2') {
    const raw = buildGrade12Week2Challenge();
    return {
      ...raw,
      id: 'lesson-pack-c12-b2',
      title: 'Luyện tập cuối Bài 2: Giá trị lớn nhất & Giá trị nhỏ nhất của hàm số',
      subtitle:
        'Trọn bộ Bài tập cuối Bài 2 (SGK Tr.19: Bài 1.10 → 1.15) với đủ 4 định dạng: Tự luận · Trắc nghiệm · Đúng/Sai · Trả lời ngắn.',
    };
  }
  return null;
}

export function getLessonPracticeCounts(lesson: CurriculumLessonNode): {
  essays: number;
  mcq: number;
  tf: number;
  sa: number;
  totalItems: number;
  hasRichBank: boolean;
} {
  const rich = getRichLessonPracticePack(lesson.id);
  if (rich) {
    const essays = rich.essayExercises.length;
    const mcq = rich.mcqQuestions.length;
    const tf = rich.trueFalseQuestions.length;
    const sa = rich.shortAnswerQuestions.length;
    return {
      essays,
      mcq,
      tf,
      sa,
      totalItems: essays + mcq + tf + sa,
      hasRichBank: true,
    };
  }
  const fallbackMcq = Math.max(
    lesson.lessonChallenge.questions.length,
    lesson.units.reduce((acc, u) => acc + (u.practices?.length || 1), 0)
  );
  return {
    essays: 0,
    mcq: fallbackMcq,
    tf: 0,
    sa: 0,
    totalItems: fallbackMcq,
    hasRichBank: false,
  };
}

function matchesDifficulty(
  level: EssayExerciseItem['level'],
  difficulty: SprintDifficulty
): boolean {
  if (difficulty === 'all') return true;
  if (difficulty === 'basic') return level === 'NB' || level === 'TH';
  return level === 'VD' || level === 'VDC';
}

/**
 * Dynamically composes a Weekly or Monthly Sprint Pack from ANY combination
 * of lessons selected by the student (zero content duplication).
 */
export function buildAdaptiveSprintPack(
  gradeNode: CurriculumGradeNode,
  selectedLessonIds: string[],
  period: SprintPeriod,
  difficulty: SprintDifficulty = 'all'
): WeeklyChallengePack {
  const selectedSet = new Set(selectedLessonIds);
  const selectedLessons: Array<{ chapterCode: string; lesson: CurriculumLessonNode }> = [];

  for (const ch of gradeNode.chapters) {
    for (const ls of ch.lessons) {
      if (selectedSet.has(ls.id)) {
        selectedLessons.push({ chapterCode: ch.code, lesson: ls });
      }
    }
  }

  const mcqMap = new Map<string, PracticeItem>();
  const tfMap = new Map<string, TrueFalseQuestion>();
  const saMap = new Map<string, ShortAnswerQuestion>();
  const essayMap = new Map<string, EssayExerciseItem>();

  for (const { lesson } of selectedLessons) {
    const rich = getRichLessonPracticePack(lesson.id);
    if (rich) {
      for (const q of rich.mcqQuestions) {
        const key = q.id || q.prompt;
        if (!mcqMap.has(key)) mcqMap.set(key, q);
      }
      for (const tf of rich.trueFalseQuestions) {
        if (!tfMap.has(tf.id)) tfMap.set(tf.id, tf);
      }
      for (const sa of rich.shortAnswerQuestions) {
        if (!saMap.has(sa.id)) saMap.set(sa.id, sa);
      }
      for (const es of rich.essayExercises) {
        if (matchesDifficulty(es.level, difficulty) && !essayMap.has(es.id)) {
          essayMap.set(es.id, es);
        }
      }
    } else {
      // Universal fallback for any other grade/lesson without a dedicated essay pack yet
      for (const q of lesson.lessonChallenge.questions) {
        const key = (q.id || q.prompt) + '-' + lesson.id;
        if (!mcqMap.has(key)) {
          mcqMap.set(key, {
            ...q,
            id: key,
            label: lesson.code + ' · ' + (q.label || 'Tổng hợp'),
          });
        }
      }
      for (const u of lesson.units) {
        const list = u.practices && u.practices.length > 0 ? u.practices : [u.practice];
        for (const q of list) {
          const key = (q.id || q.prompt) + '-' + u.id;
          if (!mcqMap.has(key)) {
            mcqMap.set(key, {
              ...q,
              id: key,
              label: lesson.code + ' · ' + (q.label || u.problemTypeTitle),
            });
          }
        }
      }
    }
  }

  const lessonCodes = selectedLessons.map((x) => x.lesson.code);
  const scopeSummary =
    lessonCodes.length === 0
      ? 'Chưa chọn bài học'
      : lessonCodes.length <= 4
        ? lessonCodes.join(', ')
        : lessonCodes.slice(0, 3).join(', ') + ' (+' + (lessonCodes.length - 3) + ' bài)';

  const diffLabel =
    difficulty === 'basic'
      ? 'Cơ bản (NB–TH)'
      : difficulty === 'advanced'
        ? 'Khá – Giỏi (VD–VDC)'
        : 'Tổng hợp mọi mức độ';

  const isMonth = period === 'month';
  const durationMinutes = isMonth
    ? Math.min(90, Math.max(35, selectedLessons.length * 20))
    : Math.min(45, Math.max(15, selectedLessons.length * 15));

  return {
    id: 'sprint-' + gradeNode.gradeCode + '-' + period + '-' + difficulty + '-' + lessonCodes.length,
    gradeCode: gradeNode.gradeCode,
    weekNumber: isMonth ? 0 : 1,
    title:
      (isMonth ? 'Đấu trường Tháng tự chọn' : 'Đấu trường Tuần tự chọn') +
      ' — ' +
      gradeNode.label,
    subtitle:
      'Phạm vi bạn đã chọn: ' +
      scopeSummary +
      ' · Mức độ: ' +
      diffLabel +
      ' · Tự động tổng hợp không trùng lặp từ dữ liệu gốc của từng bài.',
    durationMinutes,
    linkedLessonLabel: scopeSummary,
    mcqQuestions: Array.from(mcqMap.values()),
    trueFalseQuestions: Array.from(tfMap.values()),
    shortAnswerQuestions: Array.from(saMap.values()),
    essayExercises: Array.from(essayMap.values()),
  };
}
`
);

// ============================================================================
// 2. UPGRADE WeeklyChallengeArena.tsx (FULL-WIDTH 2-COLUMN SPLIT & EMBEDDED MODE)
// ============================================================================
writeFile(
    'src/components/lyceum/WeeklyChallengeArena.tsx',
    String.raw`'use client';

import React, { useEffect, useRef, useState } from 'react';
import {
  CheckCircle2,
  Eye,
  EyeOff,
  ImagePlus,
  Lightbulb,
  Sparkles,
  Trophy,
} from 'lucide-react';
import {
  isShortAnswerCorrect,
  type WeeklyChallengePack,
} from '@/modules/knowledge-tree/grade12-week1-challenge';
import { MathLatexView } from '@/components/math/MathLatexView';
import { MythosFormattedMath } from '@/components/math/MythosFormattedMath';
import {
  GreekLaurelIcon,
  GreekScrollIcon,
  GreekTempleIcon,
  GreekTorchIcon,
  MathSvgVisual,
} from '@/components/math/MathSvgVisuals';

type ArenaTab = 'essay' | 'mcq' | 'tf' | 'sa';

const IMAGE_STORE_KEY = 'aurelia_weekly_challenge_images_v1';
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
  const [attachedImages, setAttachedImages] = useState<Record<string, string>>({});
  const [pasteNotice, setPasteNotice] = useState<string>('');

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const activeAttachTargetRef = useRef<string>('');

  useEffect(() => {
    const timer = window.setTimeout(() => {
      try {
        const rawImgs = window.localStorage.getItem(IMAGE_STORE_KEY);
        if (rawImgs) setAttachedImages(JSON.parse(rawImgs) as Record<string, string>);
        const rawDrafts = window.localStorage.getItem(DRAFT_STORE_KEY);
        if (rawDrafts) setEssayDrafts(JSON.parse(rawDrafts) as Record<string, string>);
      } catch {
        // Ignore storage read errors
      }
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  const saveImageForKey = (key: string, dataUrl: string) => {
    setAttachedImages((prev) => {
      const next = { ...prev, [key]: dataUrl };
      try {
        window.localStorage.setItem(IMAGE_STORE_KEY, JSON.stringify(next));
      } catch {
        // Ignore storage quota errors
      }
      return next;
    });
    setPasteNotice('Đã lưu ảnh đính kèm (Ctrl + V) ngay kế bên bài tập.');
  };

  const removeImageForKey = (key: string) => {
    setAttachedImages((prev) => {
      const next = { ...prev };
      delete next[key];
      try {
        window.localStorage.setItem(IMAGE_STORE_KEY, JSON.stringify(next));
      } catch {
        // Ignore storage errors
      }
      return next;
    });
  };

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

  const handlePasteIntoKey = (
    e: React.ClipboardEvent<HTMLElement>,
    targetKey: string
  ) => {
    const items = e.clipboardData?.items;
    if (!items) return;
    for (const item of items) {
      if (item.type.startsWith('image/')) {
        const file = item.getAsFile();
        if (file) {
          e.preventDefault();
          const reader = new FileReader();
          reader.onload = () => {
            if (typeof reader.result === 'string') {
              saveImageForKey(targetKey, reader.result);
            }
          };
          reader.readAsDataURL(file);
        }
        break;
      }
    }
  };

  const handleFileSelected = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    const targetKey = activeAttachTargetRef.current;
    if (!file || !targetKey) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        saveImageForKey(targetKey, reader.result);
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const safeEssayIdx = Math.min(selectedEssayIdx, Math.max(0, pack.essayExercises.length - 1));
  const currentEssay = pack.essayExercises[safeEssayIdx];
  const resolvedBadge =
    badgeText ??
    (pack.weekNumber > 0
      ? 'Lớp ' + pack.gradeCode + ' · Đấu trường Tuần'
      : 'Lớp ' + pack.gradeCode + ' · Đấu trường Tháng');

  return (
    <div className="space-y-3.5">
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleFileSelected}
        className="hidden"
      />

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

          {onBackToLesson && (
            <button
              type="button"
              onClick={onBackToLesson}
              className="shrink-0 rounded-lg border border-[#2E4161] bg-[#0B1320] px-3 py-1.5 text-xs font-semibold text-[#E6C24A] hover:border-[#E6C24A]"
            >
              {backLabel}
            </button>
          )}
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

      {pasteNotice && (
        <div className="flex items-center justify-between gap-2 rounded-xl border border-emerald-500/40 bg-emerald-950/30 px-3.5 py-2 text-xs text-emerald-200">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
            <span>{pasteNotice}</span>
          </div>
          <button
            type="button"
            onClick={() => setPasteNotice('')}
            className="text-[11px] text-emerald-300/80 hover:text-white"
          >
            Đóng
          </button>
        </div>
      )}

      {/* TAB 1: TỰ LUẬN — BỐ CỤC 2 CỘT SONG SONG TOÀN MÀN HÌNH (55% ĐỀ & GIẢI | 45% HÌNH SVG & CTRL+V) */}
      {activeTab === 'essay' && currentEssay && (
        <div
          className="space-y-4 rounded-2xl border border-[#24324A] bg-[#131D2E] p-4 sm:p-5"
          onPaste={(e) => handlePasteIntoKey(e, currentEssay.id)}
        >
          {/* Quick Pill Selector for Essays */}
          <div className="flex flex-wrap items-center gap-1.5 border-b border-[#24324A] pb-3">
            {pack.essayExercises.map((ex, idx) => {
              const isCur = idx === safeEssayIdx;
              const hasImg = Boolean(attachedImages[ex.id]);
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
                      title="Gợi ý dán hình Ctrl+V"
                      className="h-1.5 w-1.5 rounded-full bg-amber-400"
                    />
                  )}
                </button>
              );
            })}
          </div>

          {/* Wide 2-Column Interactive Split */}
          <div className="grid grid-cols-1 items-start gap-4 xl:grid-cols-12">
            {/* LEFT 58%: Prompt + Scratchpad + Hints + Detailed Solution */}
            <div className="space-y-3.5 xl:col-span-7">
              <div className="space-y-2.5 rounded-xl border border-sky-400/30 bg-[#0B1320]/90 p-4">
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
                      ? 'Ẩn lời giải & Hình SVG'
                      : 'Mở lời giải chi tiết & BBT / Đồ thị SVG'}
                  </span>
                </button>
              </div>

              {showHints[currentEssay.id] && (
                <div className="space-y-2 rounded-xl border border-sky-400/35 bg-sky-950/25 p-4">
                  <div className="text-xs font-bold text-sky-300">Gợi ý hướng giải</div>
                  <MythosFormattedMath lines={currentEssay.hints.map((h) => '- ' + h)} />
                </div>
              )}

              {showSolutions[currentEssay.id] && (
                <div className="space-y-3 rounded-xl border border-emerald-400/35 bg-[#0B1320]/90 p-4">
                  <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-emerald-300">
                    <Sparkles className="h-3.5 w-3.5" />
                    <span>Lời giải chi tiết ({currentEssay.code})</span>
                  </div>
                  <MythosFormattedMath lines={currentEssay.solutionLines} />
                </div>
              )}
            </div>

            {/* RIGHT 42% (STICKY): SVG Visuals + Ctrl+V Image Panel Side-by-Side */}
            <div className="space-y-3.5 xl:sticky xl:top-4 xl:col-span-5">
              {showSolutions[currentEssay.id] && (currentEssay.svgVisualIds ?? []).length > 0 && (
                <div className="space-y-3">
                  {(currentEssay.svgVisualIds ?? []).map((vid) => (
                    <MathSvgVisual key={vid} visualId={vid} />
                  ))}
                </div>
              )}

              {!showSolutions[currentEssay.id] && (currentEssay.svgVisualIds ?? []).length > 0 && (
                <div className="rounded-xl border border-[#24324A] bg-[#0B1320]/75 p-4 text-xs text-[#94A3B8]">
                  Hệ thống đã chuẩn bị sẵn <strong className="text-[#E6C24A]">{(currentEssay.svgVisualIds ?? []).length} hình vẽ SVG / Bảng biến thiên</strong> cho {currentEssay.code}. Bấm nút <strong className="text-white">Mở lời giải chi tiết &amp; BBT / Đồ thị SVG</strong> bên trái để đối chiếu song song ngay tại cột này.
                </div>
              )}

              <div
                className={
                  'space-y-2.5 rounded-xl border border-dashed p-4 text-xs ' +
                  (currentEssay.needsCtrlVImage && !attachedImages[currentEssay.id]
                    ? 'border-[#E6C24A]/70 bg-[#E6C24A]/8'
                    : 'border-[#2E4161] bg-[#0B1320]/70')
                }
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 font-semibold text-[#E6C24A]">
                    <ImagePlus className="h-4 w-4 shrink-0" />
                    <span>Hình minh họa / Đề gốc (Ctrl + V)</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      activeAttachTargetRef.current = currentEssay.id;
                      fileInputRef.current?.click();
                    }}
                    className="rounded-lg border border-[#E6C24A]/50 bg-[#131D2E] px-2.5 py-1 text-[11px] font-semibold text-[#E6C24A] hover:bg-[#1A2740]"
                  >
                    Chọn ảnh
                  </button>
                </div>

                {attachedImages[currentEssay.id] ? (
                  <div className="space-y-2">
                    <div className="overflow-hidden rounded-lg border border-[#24324A] bg-[#08101C] p-1.5">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={attachedImages[currentEssay.id]}
                        alt={currentEssay.code}
                        className="mx-auto max-h-64 rounded object-contain"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() => removeImageForKey(currentEssay.id)}
                      className="text-[11px] text-rose-300 hover:underline"
                    >
                      Gỡ ảnh đính kèm
                    </button>
                  </div>
                ) : (
                  <p className="text-[11px] leading-relaxed text-[#CBD5E1]">
                    {currentEssay.ctrlVPromptText ||
                      'Bạn có thể chụp ảnh đề gốc SGK hoặc bài làm viết tay (Win + Shift + S) rồi bấm vào khung này và nhấn Ctrl + V để đối chiếu trực tiếp.'}
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: TRẮC NGHIỆM */}
      {activeTab === 'mcq' && (
        <div className="grid grid-cols-1 gap-4 rounded-2xl border border-[#24324A] bg-[#131D2E] p-4 sm:p-5 xl:grid-cols-2">
          {pack.mcqQuestions.map((q, idx) => {
            const qKey = 'w-mcq-' + pack.id + '-' + (q.id ?? idx);
            const picked = mcqSelected[qKey];
            const checked = mcqChecked[qKey];
            return (
              <div
                key={qKey}
                className="flex flex-col justify-between space-y-3 rounded-xl border border-[#24324A] bg-[#0B1320]/90 p-4 text-xs"
              >
                <div className="space-y-2.5">
                  <div className="text-[11px] font-bold text-[#E6C24A]">
                    {q.label || 'Câu ' + (idx + 1)}
                  </div>
                  <div className="text-[13px] text-white">
                    <MathLatexView content={q.prompt} compact richMode={false} />
                  </div>
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                    {q.options.map((opt, oIdx) => (
                      <button
                        key={oIdx}
                        type="button"
                        onClick={() =>
                          setMcqSelected((prev) => ({ ...prev, [qKey]: oIdx }))
                        }
                        className={
                          'rounded-lg border px-3 py-2 text-left transition ' +
                          (picked === oIdx
                            ? 'border-[#E6C24A] bg-[#E6C24A]/15 text-white'
                            : 'border-[#24324A] bg-[#131D2E] text-[#F1ECE1]/90 hover:border-[#E6C24A]/50')
                        }
                      >
                        <span className="mr-1.5 font-bold text-[#E6C24A]">
                          {String.fromCharCode(65 + oIdx)}.
                        </span>
                        <span className="inline-block align-middle">
                          <MathLatexView content={opt} compact richMode={false} />
                        </span>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-2 pt-1">
                  <button
                    type="button"
                    disabled={picked === undefined}
                    onClick={() =>
                      setMcqChecked((prev) => ({ ...prev, [qKey]: true }))
                    }
                    className="rounded-lg bg-[#E6C24A] px-3.5 py-1.5 text-xs font-bold text-[#0B1320] disabled:opacity-50"
                  >
                    Chấm câu này
                  </button>
                  {checked && (
                    <div
                      className={
                        'rounded-lg border p-3 text-xs ' +
                        (picked === q.correctIndex
                          ? 'border-emerald-400/50 bg-emerald-950/35 text-emerald-200'
                          : 'border-rose-400/50 bg-rose-950/35 text-rose-200')
                      }
                    >
                      <div className="mb-1 font-bold">
                        {picked === q.correctIndex ? 'Chính xác!' : 'Chưa đúng — lời giải:'}
                      </div>
                      <MathLatexView content={q.explanation} compact richMode={false} />
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* TAB 3: ĐÚNG / SAI */}
      {activeTab === 'tf' && (
        <div className="space-y-4 rounded-2xl border border-[#24324A] bg-[#131D2E] p-4 sm:p-5">
          {pack.trueFalseQuestions.map((tf) => {
            const isChecked = Boolean(tfChecked[tf.id]);
            return (
              <div
                key={tf.id}
                onPaste={(e) => handlePasteIntoKey(e, tf.id)}
                className="grid grid-cols-1 items-start gap-4 rounded-xl border border-[#24324A] bg-[#0B1320]/90 p-4 text-xs xl:grid-cols-12"
              >
                <div className="space-y-3 xl:col-span-7">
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

                <div className="space-y-3 xl:col-span-5">
                  {tf.svgVisualId && <MathSvgVisual visualId={tf.svgVisualId} />}
                  {tf.needsCtrlVImage && (
                    <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-dashed border-[#E6C24A]/50 bg-[#E6C24A]/8 px-3 py-2 text-[11px] text-[#F1ECE1]/90">
                      <span>{tf.ctrlVPromptText}</span>
                      <button
                        type="button"
                        onClick={() => {
                          activeAttachTargetRef.current = tf.id;
                          fileInputRef.current?.click();
                        }}
                        className="rounded border border-[#E6C24A]/60 bg-[#131D2E] px-2 py-0.5 font-semibold text-[#E6C24A]"
                      >
                        Chọn ảnh
                      </button>
                    </div>
                  )}
                  {attachedImages[tf.id] && (
                    <div className="overflow-hidden rounded-lg border border-[#24324A] bg-[#08101C] p-2">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={attachedImages[tf.id]}
                        alt={tf.label}
                        className="mx-auto max-h-56 rounded object-contain"
                      />
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* TAB 4: TRẢ LỜI NGẮN */}
      {activeTab === 'sa' && (
        <div className="grid grid-cols-1 gap-4 rounded-2xl border border-[#24324A] bg-[#131D2E] p-4 sm:p-5 xl:grid-cols-2">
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
                  <div className="text-[13px] text-white">
                    <MathLatexView content={sa.prompt} compact richMode={false} />
                  </div>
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

                  {checked && (
                    <div
                      className={
                        'rounded-lg border p-3 text-xs ' +
                        (ok
                          ? 'border-emerald-400/50 bg-emerald-950/35 text-emerald-200'
                          : 'border-rose-400/50 bg-rose-950/35 text-rose-200')
                      }
                    >
                      <div className="mb-1 font-bold">
                        {ok
                          ? 'Chính xác! Đáp số: ' + sa.displayAnswer
                          : 'Chưa khớp — Đáp số chuẩn: ' + sa.displayAnswer}
                      </div>
                      <MathLatexView content={sa.explanation} compact richMode={false} />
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
`
);

// ============================================================================
// 3. ADAPTIVE WEEKLY / MONTHLY SPRINT PANEL (SELF-PACED SCOPE SELECTOR)
// ============================================================================
writeFile(
    'src/components/lyceum/AdaptiveSprintPanel.tsx',
    String.raw`'use client';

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
`
);

// ============================================================================
// 4. REWRITE KnowledgeTreeHubClient.tsx (100% FULL WIDTH + 1-ROW BREADCRUMB + SLIDE-OVER DRAWER)
// ============================================================================
writeFile(
    'src/components/lyceum/KnowledgeTreeHubClient.tsx',
    String.raw`'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Edit3,
  ImagePlus,
  PanelLeft,
  Plus,
  Save,
  Trash2,
  Trophy,
  X,
} from 'lucide-react';
import {
  EDUCATION_STAGES,
  PERIODIC_MILESTONES,
  buildDefaultUnit,
  buildFullCurriculumCatalog,
  toYouTubeEmbedUrl,
  type ChallengePeriodCode,
  type CurriculumChapterNode,
  type CurriculumGradeNode,
  type CurriculumLessonNode,
  type LearningPathUnit,
  type WorkedExampleItem,
} from '@/modules/knowledge-tree/learning-path-engine';
import type { MultiGradeTaxonomyMap } from '@/modules/taxonomy-engine/grade12-toc-seed';
import {
  getLessonPracticeCounts,
  getRichLessonPracticePack,
} from '@/modules/knowledge-tree/adaptive-sprint-engine';
import { MathLatexView } from '@/components/math/MathLatexView';
import { MythosFormattedMath } from '@/components/math/MythosFormattedMath';
import {
  GreekLaurelIcon,
  GreekScrollIcon,
  GreekTempleIcon,
  GreekTorchIcon,
  MathSvgVisual,
} from '@/components/math/MathSvgVisuals';
import { WeeklyChallengeArena } from '@/components/lyceum/WeeklyChallengeArena';
import { AdaptiveSprintPanel } from '@/components/lyceum/AdaptiveSprintPanel';

const TAXONOMY_STORAGE_KEY = 'aurelia_taxonomy_by_grade_v2';
const LEARNING_PATH_STORAGE_KEY = 'aurelia_knowledge_tree_paths_v5';

type ActivePane = 'method' | 'examples' | 'video' | 'practice' | 'end_practice';

interface Props {
  isAdminEditor: boolean;
  viewerName: string;
}

export function KnowledgeTreeHubClient({ isAdminEditor, viewerName }: Props) {
  const [catalog, setCatalog] = useState<CurriculumGradeNode[]>(() => buildFullCurriculumCatalog());
  const [selectedGradeCode, setSelectedGradeCode] = useState<string>('12');
  const [expandedChapters, setExpandedChapters] = useState<Record<string, boolean>>({
    'c12-ch1': true,
    'c11-ch1': true,
  });
  const [selectedChapterId, setSelectedChapterId] = useState<string>('c12-ch1');
  const [selectedLessonId, setSelectedLessonId] = useState<string>('c12-b1');

  // Slide-over Curriculum Drawer (Closed by default -> 100% full width)
  const [drawerOpen, setDrawerOpen] = useState<boolean>(false);
  const [arenaMenuOpen, setArenaMenuOpen] = useState<boolean>(false);

  // Focused Lesson Navigation State
  const [selectedUnitId, setSelectedUnitId] = useState<string>('c12-b1-d1');
  const [unitMenuOpen, setUnitMenuOpen] = useState<boolean>(false);
  const [activePane, setActivePane] = useState<ActivePane>('method');
  const [selectedExampleIdx, setSelectedExampleIdx] = useState<number>(0);

  const [editMode, setEditMode] = useState<boolean>(false);
  const [activePeriod, setActivePeriod] = useState<ChallengePeriodCode | null>(null);
  const [chapterChallengeOpen, setChapterChallengeOpen] = useState<boolean>(false);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, number>>({});
  const [checkedAnswers, setCheckedAnswers] = useState<Record<string, boolean>>({});
  const [newUnitTitle, setNewUnitTitle] = useState<string>('');
  const [statusNotice, setStatusNotice] = useState<string>('');

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      try {
        const savedPathsRaw = window.localStorage.getItem(LEARNING_PATH_STORAGE_KEY);
        if (savedPathsRaw) {
          const parsed = JSON.parse(savedPathsRaw) as CurriculumGradeNode[];
          if (Array.isArray(parsed) && parsed.length > 0) {
            setCatalog(parsed);
            return;
          }
        }
        const savedTaxRaw = window.localStorage.getItem(TAXONOMY_STORAGE_KEY);
        if (savedTaxRaw) {
          const taxMap = JSON.parse(savedTaxRaw) as MultiGradeTaxonomyMap;
          setCatalog(buildFullCurriculumCatalog(taxMap));
        }
      } catch {
        // Ignore storage read errors
      }
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  const persistCatalog = (next: CurriculumGradeNode[], msg?: string) => {
    setCatalog(next);
    try {
      window.localStorage.setItem(LEARNING_PATH_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage quota errors
    }
    if (msg) setStatusNotice(msg);
  };

  const activeGrade: CurriculumGradeNode = useMemo(
    () => catalog.find((g) => g.gradeCode === selectedGradeCode) ?? catalog[0],
    [catalog, selectedGradeCode]
  );

  const activeChapter: CurriculumChapterNode | undefined = useMemo(
    () => activeGrade.chapters.find((c) => c.id === selectedChapterId) ?? activeGrade.chapters[0],
    [activeGrade, selectedChapterId]
  );

  const activeLesson: CurriculumLessonNode | undefined = useMemo(
    () => activeChapter?.lessons.find((l) => l.id === selectedLessonId) ?? activeChapter?.lessons[0],
    [activeChapter, selectedLessonId]
  );

  const activeUnit: LearningPathUnit | undefined = useMemo(
    () => activeLesson?.units.find((u) => u.id === selectedUnitId) ?? activeLesson?.units[0],
    [activeLesson, selectedUnitId]
  );

  const activeUnitIndex = useMemo(() => {
    if (!activeLesson || !activeUnit) return 0;
    const idx = activeLesson.units.findIndex((u) => u.id === activeUnit.id);
    return idx >= 0 ? idx : 0;
  }, [activeLesson, activeUnit]);

  const activeExamples: WorkedExampleItem[] = useMemo(() => {
    if (!activeUnit) return [];
    if (activeUnit.examples && activeUnit.examples.length > 0) return activeUnit.examples;
    return [
      {
        id: activeUnit.id + '-fallback',
        label: 'Ví dụ 1',
        title: activeUnit.problemTypeTitle,
        prompt: '',
        solutionLines: activeUnit.workedExample.split(/\r?\n/).filter(Boolean),
      },
    ];
  }, [activeUnit]);

  const safeExampleIdx = Math.min(selectedExampleIdx, Math.max(0, activeExamples.length - 1));
  const currentExample = activeExamples[safeExampleIdx];

  const activePractices = useMemo(() => {
    if (!activeUnit) return [];
    if (activeUnit.practices && activeUnit.practices.length > 0) return activeUnit.practices;
    return [activeUnit.practice];
  }, [activeUnit]);

  const activeLessonRichPack = useMemo(
    () => (activeLesson ? getRichLessonPracticePack(activeLesson.id) : null),
    [activeLesson]
  );

  const activeLessonEndCounts = useMemo(
    () => (activeLesson ? getLessonPracticeCounts(activeLesson) : null),
    [activeLesson]
  );

  const activeMilestone = useMemo(
    () => PERIODIC_MILESTONES.find((m) => m.code === activePeriod) ?? null,
    [activePeriod]
  );

  const handleSelectGrade = (gradeCode: string) => {
    setSelectedGradeCode(gradeCode);
    setActivePeriod(null);
    setChapterChallengeOpen(false);
    setUnitMenuOpen(false);
    const found = catalog.find((g) => g.gradeCode === gradeCode);
    const firstCh = found?.chapters[0];
    const firstLs = firstCh?.lessons[0];
    if (firstCh) {
      setSelectedChapterId(firstCh.id);
      setExpandedChapters((prev) => ({ ...prev, [firstCh.id]: true }));
    }
    if (firstLs) {
      setSelectedLessonId(firstLs.id);
      setSelectedUnitId(firstLs.units[0]?.id ?? '');
      setSelectedExampleIdx(0);
      setActivePane('method');
    }
  };

  const handleSelectChapter = (chapterId: string) => {
    const ch = activeGrade.chapters.find((c) => c.id === chapterId);
    if (!ch) return;
    setSelectedChapterId(ch.id);
    setExpandedChapters((prev) => ({ ...prev, [ch.id]: true }));
    const firstLs = ch.lessons[0];
    if (firstLs) {
      setSelectedLessonId(firstLs.id);
      setSelectedUnitId(firstLs.units[0]?.id ?? '');
      setSelectedExampleIdx(0);
      setActivePane('method');
    }
    setActivePeriod(null);
    setChapterChallengeOpen(false);
    setUnitMenuOpen(false);
  };

  const handleSelectLesson = (chapterId: string, lesson: CurriculumLessonNode) => {
    setSelectedChapterId(chapterId);
    setSelectedLessonId(lesson.id);
    setSelectedUnitId(lesson.units[0]?.id ?? '');
    setSelectedExampleIdx(0);
    setActivePane('method');
    setActivePeriod(null);
    setChapterChallengeOpen(false);
    setUnitMenuOpen(false);
    setDrawerOpen(false);
  };

  const handleSelectUnit = (unitId: string) => {
    setSelectedUnitId(unitId);
    setSelectedExampleIdx(0);
    setUnitMenuOpen(false);
    if (activePane === 'end_practice') {
      setActivePane('method');
    }
  };

  const updateActiveLessonUnits = (
    updater: (units: LearningPathUnit[]) => LearningPathUnit[],
    notice?: string
  ) => {
    if (!activeChapter || !activeLesson) return;
    const next = catalog.map((g) =>
      g.gradeCode !== activeGrade.gradeCode
        ? g
        : {
            ...g,
            chapters: g.chapters.map((ch) =>
              ch.id !== activeChapter.id
                ? ch
                : {
                    ...ch,
                    lessons: ch.lessons.map((ls) =>
                      ls.id !== activeLesson.id ? ls : { ...ls, units: updater(ls.units) }
                    ),
                  }
            ),
          }
    );
    persistCatalog(next, notice);
  };

  const handleAddUnit = () => {
    const title = newUnitTitle.trim();
    if (!title || !activeLesson) return;
    const newId = 'unit-' + Date.now().toString(36);
    const unit = buildDefaultUnit(newId, title, activeLesson.title);
    updateActiveLessonUnits((units) => [...units, unit], 'Đã thêm dạng toán: ' + title);
    setSelectedUnitId(newId);
    setNewUnitTitle('');
  };

  const handleDeleteCurrentUnit = () => {
    if (!activeUnit || !activeLesson || activeLesson.units.length <= 1) return;
    const remaining = activeLesson.units.filter((u) => u.id !== activeUnit.id);
    updateActiveLessonUnits(() => remaining, 'Đã xóa dạng toán khỏi bài học.');
    setSelectedUnitId(remaining[0]?.id ?? '');
  };

  const handleUpdateCurrentUnit = (
    patcher: (u: LearningPathUnit) => LearningPathUnit,
    notice?: string
  ) => {
    if (!activeUnit) return;
    updateActiveLessonUnits(
      (units) => units.map((u) => (u.id !== activeUnit.id ? u : patcher(u))),
      notice
    );
  };

  const handleAttachIllustrationToExample = (exampleId: string, dataUrl: string) => {
    handleUpdateCurrentUnit(
      (u) => ({
        ...u,
        examples: u.examples.map((ex) =>
          ex.id !== exampleId ? ex : { ...ex, illustrationUrl: dataUrl }
        ),
      }),
      'Đã đính kèm hình minh họa vào ví dụ.'
    );
  };

  const handlePasteIllustration = (
    e: React.ClipboardEvent<HTMLDivElement>,
    exampleId: string
  ) => {
    const items = e.clipboardData?.items;
    if (!items) return;
    for (const item of items) {
      if (item.type.startsWith('image/')) {
        const file = item.getAsFile();
        if (file) {
          e.preventDefault();
          const reader = new FileReader();
          reader.onload = () => {
            if (typeof reader.result === 'string') {
              handleAttachIllustrationToExample(exampleId, reader.result);
            }
          };
          reader.readAsDataURL(file);
        }
        break;
      }
    }
  };

  const handleSelectIllustrationFile = (
    e: React.ChangeEvent<HTMLInputElement>,
    exampleId: string
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        handleAttachIllustrationToExample(exampleId, reader.result);
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleAddExampleToUnit = () => {
    if (!activeUnit) return;
    const nextIdx = activeExamples.length + 1;
    const newEx: WorkedExampleItem = {
      id: activeUnit.id + '-ex-' + Date.now().toString(36),
      label: 'Ví dụ ' + nextIdx,
      title: 'Ví dụ minh họa ' + nextIdx,
      prompt: 'Nhập đề bài ví dụ tại đây...',
      solutionLines: [
        '1. Bước 1: Tìm tập xác định và phân tích giả thiết.',
        '2. Bước 2: Giải chi tiết và kết luận.',
      ],
      needsIllustration: true,
    };
    handleUpdateCurrentUnit(
      (u) => ({ ...u, examples: [...u.examples, newEx] }),
      'Đã thêm Ví dụ ' + nextIdx + ' cho dạng toán hiện tại.'
    );
    setSelectedExampleIdx(activeExamples.length);
  };

  return (
    <div className="w-full space-y-3 py-2 text-[#F1ECE1]">
      {/* ====================================================================
          SLIM SINGLE-ROW BREADCRUMB & NAVIGATION BAR (MAXIMIZES CANVAS WIDTH)
         ==================================================================== */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[#E6C24A]/35 bg-[#131D2E] px-3 py-2">
        {/* Left: Drawer Trigger + Horizontal Grade / Chapter / Lesson Breadcrumb */}
        <div className="flex min-w-0 flex-1 flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-[#E6C24A]/55 bg-[#0B1320] px-2.5 py-1.5 text-xs font-bold text-[#E6C24A] transition hover:bg-[#1A2740]"
            title="Mở ngăn Cây Chương trình (Lớp 1 → Đại học)"
          >
            <PanelLeft className="h-4 w-4" />
            <span>Mục lục</span>
          </button>

          <select
            aria-label="Chọn Khối lớp"
            value={activeGrade.gradeCode}
            onChange={(e) => handleSelectGrade(e.target.value)}
            className="rounded-lg border border-[#24324A] bg-[#0B1320] px-2.5 py-1.5 text-xs font-bold text-[#E6C24A] focus:border-[#E6C24A] focus:outline-none"
          >
            {EDUCATION_STAGES.map((st) => (
              <optgroup key={st.id} label={st.label}>
                {st.grades.map((gCode) => {
                  const found = catalog.find((c) => c.gradeCode === gCode);
                  return (
                    <option key={gCode} value={gCode}>
                      {found ? found.label : gCode}
                    </option>
                  );
                })}
              </optgroup>
            ))}
          </select>

          <ChevronRight className="hidden h-3.5 w-3.5 shrink-0 text-[#64748B] sm:inline" />

          {activeChapter && (
            <select
              aria-label="Chọn Chương"
              value={activeChapter.id}
              onChange={(e) => handleSelectChapter(e.target.value)}
              className="max-w-[240px] truncate rounded-lg border border-[#24324A] bg-[#0B1320] px-2.5 py-1.5 text-xs font-semibold text-white focus:border-[#E6C24A] focus:outline-none"
            >
              {activeGrade.chapters.map((ch) => (
                <option key={ch.id} value={ch.id}>
                  {ch.code}. {ch.title}
                </option>
              ))}
            </select>
          )}

          <ChevronRight className="hidden h-3.5 w-3.5 shrink-0 text-[#64748B] sm:inline" />

          {activeChapter && activeLesson && (
            <select
              aria-label="Chọn Bài học"
              value={activeLesson.id}
              onChange={(e) => {
                const found = activeChapter.lessons.find((l) => l.id === e.target.value);
                if (found) handleSelectLesson(activeChapter.id, found);
              }}
              className="max-w-[320px] flex-1 truncate rounded-lg border border-[#24324A] bg-[#0B1320] px-2.5 py-1.5 text-xs font-semibold text-[#F1ECE1] focus:border-[#E6C24A] focus:outline-none"
            >
              {activeChapter.lessons.map((ls) => (
                <option key={ls.id} value={ls.id}>
                  {ls.code}. {ls.title}
                </option>
              ))}
            </select>
          )}
        </div>

        {/* Right: Periodic Arena Dropdown + Admin Editor Toggle */}
        <div className="flex shrink-0 items-center gap-2">
          <div className="relative">
            <button
              type="button"
              onClick={() => setArenaMenuOpen((o) => !o)}
              className={
                'inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-bold transition ' +
                (activePeriod || chapterChallengeOpen
                  ? 'border-[#E6C24A] bg-[#E6C24A] text-[#0B1320]'
                  : 'border-[#E6C24A]/55 bg-[#0B1320] text-[#E6C24A] hover:bg-[#1A2740]')
              }
            >
              <Trophy className="h-3.5 w-3.5" />
              <span>
                {chapterChallengeOpen
                  ? 'Thử thách Chương'
                  : activeMilestone
                    ? activeMilestone.shortLabel
                    : 'Đấu trường Định kỳ'}
              </span>
              <ChevronDown
                className={'h-3.5 w-3.5 transition-transform ' + (arenaMenuOpen ? 'rotate-180' : '')}
              />
            </button>

            {arenaMenuOpen && (
              <div className="absolute right-0 z-30 mt-1.5 w-64 overflow-hidden rounded-xl border border-[#E6C24A]/45 bg-[#0B1320] p-1.5 shadow-2xl">
                <div className="px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-[#94A3B8]">
                  Tự chọn phạm vi (Mọi tốc độ học)
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setChapterChallengeOpen(false);
                    setActivePeriod('week');
                    setArenaMenuOpen(false);
                  }}
                  className="flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-left text-xs font-semibold text-[#E6C24A] hover:bg-[#131D2E]"
                >
                  <span>Thử thách Tuần (Tự chọn)</span>
                  <span className="font-mono text-[10px] text-[#94A3B8]">15–45p</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setChapterChallengeOpen(false);
                    setActivePeriod('month');
                    setArenaMenuOpen(false);
                  }}
                  className="flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-left text-xs font-semibold text-sky-300 hover:bg-[#131D2E]"
                >
                  <span>Thử thách Tháng (Tự chọn)</span>
                  <span className="font-mono text-[10px] text-[#94A3B8]">35–90p</span>
                </button>

                <div className="my-1 border-t border-[#24324A]" />
                <div className="px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-[#94A3B8]">
                  Mốc chuẩn hóa ({activeGrade.label})
                </div>

                {activeChapter && (
                  <button
                    type="button"
                    onClick={() => {
                      setActivePeriod(null);
                      setChapterChallengeOpen(true);
                      setArenaMenuOpen(false);
                    }}
                    className="flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 text-left text-xs text-amber-300 hover:bg-[#131D2E]"
                  >
                    <span>Thử thách cuối {activeChapter.code}</span>
                    <span className="font-mono text-[10px] opacity-75">25p</span>
                  </button>
                )}

                {PERIODIC_MILESTONES.filter((m) => m.code !== 'week' && m.code !== 'month').map(
                  (m) => (
                    <button
                      key={m.code}
                      type="button"
                      onClick={() => {
                        setChapterChallengeOpen(false);
                        setActivePeriod(m.code);
                        setArenaMenuOpen(false);
                      }}
                      className="flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 text-left text-xs text-[#F1ECE1] hover:bg-[#131D2E]"
                    >
                      <span>{m.fullLabel}</span>
                      <span className="font-mono text-[10px] text-[#94A3B8]">{m.shortLabel}</span>
                    </button>
                  )
                )}
              </div>
            )}
          </div>

          {isAdminEditor && (
            <button
              type="button"
              onClick={() => setEditMode((v) => !v)}
              className={
                'inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-bold transition ' +
                (editMode
                  ? 'border-emerald-400 bg-emerald-500/20 text-emerald-200'
                  : 'border-[#24324A] bg-[#0B1320] text-[#F1ECE1] hover:border-[#E6C24A]')
              }
              title={'Chế độ biên soạn (' + viewerName + ')'}
            >
              {editMode ? <Save className="h-3.5 w-3.5" /> : <Edit3 className="h-3.5 w-3.5" />}
              <span className="hidden md:inline">{editMode ? 'Đang biên soạn' : 'Biên soạn'}</span>
            </button>
          )}
        </div>
      </div>

      {statusNotice && (
        <div className="flex items-center justify-between gap-2 rounded-xl border border-emerald-500/40 bg-emerald-950/30 px-3.5 py-2 text-xs text-emerald-200">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
            <span>{statusNotice}</span>
          </div>
          <button
            type="button"
            onClick={() => setStatusNotice('')}
            className="text-[11px] text-emerald-300/80 hover:text-white"
          >
            Đóng
          </button>
        </div>
      )}

      {/* ====================================================================
          SLIDE-OVER CURRICULUM TREE DRAWER (ONLY VISIBLE WHEN CLICKED)
         ==================================================================== */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 flex">
          <button
            type="button"
            aria-label="Đóng ngăn Mục lục"
            onClick={() => setDrawerOpen(false)}
            className="fixed inset-0 bg-black/60 backdrop-blur-[1px]"
          />

          <aside className="al-scrollbar relative z-10 flex h-full w-[360px] max-w-[90vw] flex-col border-r border-[#E6C24A]/35 bg-[#0B1320] shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#24324A] px-4 py-3">
              <div>
                <div className="text-xs font-bold uppercase tracking-wider text-[#E6C24A]">
                  Cây Chương trình (Lớp 1 → ĐH)
                </div>
                <div className="text-[11px] text-[#94A3B8]">{viewerName}</div>
              </div>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                className="rounded-lg border border-[#24324A] bg-[#131D2E] p-1.5 text-[#94A3B8] hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="al-scrollbar flex-1 space-y-3 overflow-y-auto p-3.5">
              {/* Grade Switcher Pills */}
              <div className="space-y-2 border-b border-[#24324A] pb-3">
                {EDUCATION_STAGES.map((stage) => (
                  <div key={stage.id} className="space-y-1">
                    <div className="text-[10px] font-semibold uppercase tracking-wider text-[#94A3B8]">
                      {stage.label}
                    </div>
                    <div className="flex flex-wrap gap-1">
                      {stage.grades.map((gCode) => {
                        const active = selectedGradeCode === gCode;
                        return (
                          <button
                            key={gCode}
                            type="button"
                            onClick={() => handleSelectGrade(gCode)}
                            className={
                              'rounded-md border px-2 py-0.5 text-[11px] font-semibold transition ' +
                              (active
                                ? 'border-[#E6C24A] bg-[#E6C24A] text-[#0B1320]'
                                : 'border-[#24324A] bg-[#131D2E] text-[#F1ECE1]/85 hover:border-[#E6C24A]/50')
                            }
                          >
                            {gCode === 'uni' ? 'Đại học' : 'L' + gCode}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>

              {/* Chapters & Lessons Accordion */}
              <div className="space-y-2">
                {activeGrade.chapters.map((ch) => {
                  const isOpen = Boolean(expandedChapters[ch.id] || ch.id === activeChapter?.id);
                  return (
                    <div
                      key={ch.id}
                      className="overflow-hidden rounded-xl border border-[#24324A] bg-[#131D2E]/85"
                    >
                      <button
                        type="button"
                        onClick={() =>
                          setExpandedChapters((prev) => ({ ...prev, [ch.id]: !isOpen }))
                        }
                        className="flex w-full items-start justify-between gap-2 px-3 py-2 text-left hover:bg-[#1A2740]"
                      >
                        <div className="text-xs">
                          <span className="font-bold text-[#E6C24A]">{ch.code}. </span>
                          <span className="font-semibold text-white">{ch.title}</span>
                        </div>
                        {isOpen ? (
                          <ChevronDown className="mt-0.5 h-4 w-4 shrink-0 text-[#E6C24A]" />
                        ) : (
                          <ChevronRight className="mt-0.5 h-4 w-4 shrink-0 text-[#94A3B8]" />
                        )}
                      </button>

                      {isOpen && (
                        <div className="space-y-1 border-t border-[#24324A] bg-[#0B1320]/70 p-2">
                          {ch.lessons.map((ls) => {
                            const isSelected = activeLesson?.id === ls.id && !activePeriod;
                            const c = getLessonPracticeCounts(ls);
                            return (
                              <button
                                key={ls.id}
                                type="button"
                                onClick={() => handleSelectLesson(ch.id, ls)}
                                className={
                                  'flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-1.5 text-left text-xs transition ' +
                                  (isSelected
                                    ? 'bg-[#E6C24A]/18 font-semibold text-[#E6C24A] ring-1 ring-[#E6C24A]/50'
                                    : 'text-[#F1ECE1]/85 hover:bg-[#131D2E]')
                                }
                              >
                                <span className="truncate">
                                  {ls.code}. {ls.title}
                                </span>
                                <span className="shrink-0 font-mono text-[10px] text-[#94A3B8]">
                                  {c.hasRichBank ? ls.units.length + 'D · ' + c.essays + 'TL' : ls.units.length + ' dạng'}
                                </span>
                              </button>
                            );
                          })}

                          <button
                            type="button"
                            onClick={() => {
                              setSelectedChapterId(ch.id);
                              setActivePeriod(null);
                              setChapterChallengeOpen(true);
                              setDrawerOpen(false);
                            }}
                            className="mt-1 flex w-full items-center gap-1.5 rounded-lg border border-amber-500/35 bg-amber-950/25 px-2.5 py-1.5 text-left text-[11px] font-semibold text-amber-300 hover:bg-amber-950/45"
                          >
                            <Trophy className="h-3.5 w-3.5 shrink-0" />
                            <span>Thử thách cuối {ch.code}</span>
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </aside>
        </div>
      )}

      {/* ====================================================================
          100% FULL-WIDTH MAIN LEARNING / ARENA CANVAS
         ==================================================================== */}
      <main className="w-full space-y-4">
        {activeMilestone &&
        (activeMilestone.code === 'week' || activeMilestone.code === 'month') ? (
          <AdaptiveSprintPanel
            key={activeGrade.gradeCode + '-' + activeMilestone.code}
            gradeNode={activeGrade}
            initialPeriod={activeMilestone.code}
            currentLessonId={activeLesson?.id ?? ''}
            onExit={() => setActivePeriod(null)}
          />
        ) : activeMilestone ? (
          <div className="space-y-4 rounded-2xl border border-[#E6C24A]/45 bg-[#131D2E] p-6">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#24324A] pb-3">
              <div>
                <span className="rounded bg-[#E6C24A]/20 px-2 py-0.5 text-[11px] font-bold text-[#E6C24A]">
                  {activeGrade.label} · {activeMilestone.shortLabel}
                </span>
                <h2 className="mt-1 text-lg font-bold text-white">{activeMilestone.fullLabel}</h2>
                <p className="mt-0.5 text-xs text-[#94A3B8]">{activeMilestone.description}</p>
              </div>
              <span className="rounded-lg border border-[#24324A] bg-[#0B1320] px-3 py-1.5 font-mono text-xs text-[#E6C24A]">
                Thời lượng chuẩn: {activeMilestone.durationMinutes} phút
              </span>
            </div>

            <div className="rounded-xl border border-[#24324A] bg-[#0B1320]/80 p-4 text-xs leading-relaxed text-[#F1ECE1]">
              Khu vực kiểm tra định kỳ chuẩn hóa này liên kết trực tiếp với <strong>Xưởng Ma trận &amp; Ngân hàng câu hỏi</strong> của {activeGrade.label}. Đề thi cho mốc <strong>{activeMilestone.fullLabel}</strong> áp dụng thống nhất theo khung chương trình và cập nhật chỉ số <strong>p–d</strong>.
            </div>

            <button
              type="button"
              onClick={() => setActivePeriod(null)}
              className="rounded-lg border border-[#2E4161] bg-[#0B1320] px-3.5 py-1.5 text-xs font-semibold text-[#E6C24A] hover:border-[#E6C24A]"
            >
              Quay lại nội dung bài học
            </button>
          </div>
        ) : chapterChallengeOpen && activeChapter ? (
          <div className="space-y-4 rounded-2xl border border-amber-400/45 bg-[#131D2E] p-5">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#24324A] pb-3">
              <div>
                <span className="inline-flex items-center gap-1 rounded bg-amber-500/20 px-2 py-0.5 text-[11px] font-bold text-amber-300">
                  <Trophy className="h-3 w-3" />
                  <span>
                    Thử thách cuối Chương ({activeChapter.chapterChallenge.durationMinutes} phút)
                  </span>
                </span>
                <h2 className="mt-1 text-base font-bold text-white">
                  {activeChapter.chapterChallenge.title}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setChapterChallengeOpen(false)}
                className="rounded-lg border border-[#24324A] bg-[#0B1320] px-3 py-1.5 text-xs text-[#E6C24A] hover:border-[#E6C24A]"
              >
                Quay lại Bài học
              </button>
            </div>

            <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
              {activeChapter.chapterChallenge.questions.map((q, qIdx) => {
                const qKey = 'ch-chal-' + activeChapter.id + '-' + qIdx;
                const picked = selectedAnswers[qKey];
                const checked = checkedAnswers[qKey];
                return (
                  <div
                    key={qKey}
                    className="space-y-3 rounded-xl border border-[#24324A] bg-[#0B1320]/85 p-4 text-xs"
                  >
                    <div className="text-[11px] font-bold text-[#E6C24A]">Câu {qIdx + 1}</div>
                    <div className="text-[13px] font-medium text-white">
                      <MathLatexView content={q.prompt} compact richMode={false} />
                    </div>
                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                      {q.options.map((opt, idx) => (
                        <button
                          key={idx}
                          type="button"
                          onClick={() =>
                            setSelectedAnswers((prev) => ({ ...prev, [qKey]: idx }))
                          }
                          className={
                            'rounded-lg border px-3 py-2 text-left transition ' +
                            (picked === idx
                              ? 'border-[#E6C24A] bg-[#E6C24A]/15 text-white'
                              : 'border-[#24324A] bg-[#131D2E] text-[#F1ECE1]/90 hover:border-[#E6C24A]/50')
                          }
                        >
                          <span className="mr-1.5 font-bold text-[#E6C24A]">
                            {String.fromCharCode(65 + idx)}.
                          </span>
                          <span className="inline-block align-middle">
                            <MathLatexView content={opt} compact richMode={false} />
                          </span>
                        </button>
                      ))}
                    </div>
                    <button
                      type="button"
                      disabled={picked === undefined}
                      onClick={() =>
                        setCheckedAnswers((prev) => ({ ...prev, [qKey]: true }))
                      }
                      className="rounded-lg bg-[#E6C24A] px-4 py-1.5 text-xs font-bold text-[#0B1320] disabled:opacity-50"
                    >
                      Chấm câu này
                    </button>
                    {checked && (
                      <div
                        className={
                          'rounded-lg border px-3 py-2 text-xs ' +
                          (picked === q.correctIndex
                            ? 'border-emerald-400/50 bg-emerald-950/35 text-emerald-200'
                            : 'border-rose-400/50 bg-rose-950/35 text-rose-200')
                        }
                      >
                        <div className="mb-1 font-bold">
                          {picked === q.correctIndex ? 'Chính xác!' : 'Chưa đúng — xem lại hướng dẫn:'}
                        </div>
                        <MathLatexView content={q.explanation} compact richMode={false} />
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        ) : activeChapter && activeLesson && activeUnit ? (
          <div className="space-y-3.5">
            {/* Compact Lesson Strip: Problem-Type Dropdown + 5 Focused Section Pills */}
            <div className="space-y-3 rounded-2xl border border-[#24324A] bg-[#131D2E] p-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="min-w-0">
                  <div className="text-[11px] font-semibold text-[#E6C24A]">
                    {activeGrade.label} · {activeChapter.code}: {activeChapter.title}
                  </div>
                  <h1 className="mt-0.5 text-lg font-bold text-white">
                    {activeLesson.code}. {activeLesson.title}
                  </h1>
                </div>

                {/* Problem-Type Dropdown Selector */}
                <div className="relative w-full lg:w-[480px] xl:w-[560px]">
                  <button
                    type="button"
                    onClick={() => setUnitMenuOpen((o) => !o)}
                    className="flex w-full items-center justify-between gap-3 rounded-xl border border-[#E6C24A]/55 bg-[#0B1320] px-3.5 py-2 text-left transition hover:border-[#E6C24A]"
                  >
                    <div className="flex min-w-0 items-center gap-2">
                      <span className="shrink-0 rounded-md bg-[#E6C24A]/20 px-2 py-0.5 font-mono text-[11px] font-bold text-[#E6C24A]">
                        Chặng {activeUnitIndex + 1}/{activeLesson.units.length}
                      </span>
                      <span className="truncate text-xs font-bold text-white sm:text-sm">
                        {activeUnit.problemTypeTitle}
                      </span>
                    </div>
                    <ChevronDown
                      className={
                        'h-4 w-4 shrink-0 text-[#E6C24A] transition-transform ' +
                        (unitMenuOpen ? 'rotate-180' : '')
                      }
                    />
                  </button>

                  {unitMenuOpen && (
                    <div className="absolute right-0 left-0 z-20 mt-1.5 overflow-hidden rounded-xl border border-[#E6C24A]/45 bg-[#0B1320] p-1.5 shadow-2xl">
                      {activeLesson.units.map((u, idx) => {
                        const isCur = u.id === activeUnit.id;
                        return (
                          <button
                            key={u.id}
                            type="button"
                            onClick={() => handleSelectUnit(u.id)}
                            className={
                              'flex w-full items-center justify-between gap-2 rounded-lg px-3 py-2 text-left text-xs transition ' +
                              (isCur
                                ? 'bg-[#E6C24A]/20 font-bold text-[#E6C24A]'
                                : 'text-[#F1ECE1] hover:bg-[#131D2E]')
                            }
                          >
                            <span className="truncate">
                              <span className="mr-2 font-mono text-[11px] opacity-75">
                                {idx + 1}.
                              </span>
                              {u.problemTypeTitle}
                            </span>
                            <span className="shrink-0 text-[10px] text-[#94A3B8]">
                              {u.examples.length} VD · {u.practices.length} BT
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>

              {/* Focused 5-Tab Bar (4 Tabs for Current Problem Type + 1 Full End-of-Lesson Practice Tab) */}
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5">
                <button
                  type="button"
                  onClick={() => setActivePane('method')}
                  className={
                    'flex items-center justify-center gap-2 rounded-xl border px-3 py-2 text-xs font-semibold transition ' +
                    (activePane === 'method'
                      ? 'border-[#E6C24A] bg-[#E6C24A] text-[#0B1320]'
                      : 'border-[#24324A] bg-[#0B1320]/80 text-[#F1ECE1] hover:border-[#E6C24A]/60')
                  }
                >
                  <GreekScrollIcon className="h-4 w-4 shrink-0" />
                  <span>Phương pháp</span>
                </button>

                <button
                  type="button"
                  onClick={() => setActivePane('examples')}
                  className={
                    'flex items-center justify-center gap-2 rounded-xl border px-3 py-2 text-xs font-semibold transition ' +
                    (activePane === 'examples'
                      ? 'border-[#E6C24A] bg-[#E6C24A] text-[#0B1320]'
                      : 'border-[#24324A] bg-[#0B1320]/80 text-[#F1ECE1] hover:border-[#E6C24A]/60')
                  }
                >
                  <GreekTempleIcon className="h-4 w-4 shrink-0" />
                  <span>Ví dụ ({activeExamples.length})</span>
                </button>

                <button
                  type="button"
                  onClick={() => setActivePane('video')}
                  className={
                    'flex items-center justify-center gap-2 rounded-xl border px-3 py-2 text-xs font-semibold transition ' +
                    (activePane === 'video'
                      ? 'border-[#E6C24A] bg-[#E6C24A] text-[#0B1320]'
                      : 'border-[#24324A] bg-[#0B1320]/80 text-[#F1ECE1] hover:border-[#E6C24A]/60')
                  }
                >
                  <GreekTorchIcon className="h-4 w-4 shrink-0" />
                  <span>Video mô phỏng</span>
                </button>

                <button
                  type="button"
                  onClick={() => setActivePane('practice')}
                  className={
                    'flex items-center justify-center gap-2 rounded-xl border px-3 py-2 text-xs font-semibold transition ' +
                    (activePane === 'practice'
                      ? 'border-[#E6C24A] bg-[#E6C24A] text-[#0B1320]'
                      : 'border-[#24324A] bg-[#0B1320]/80 text-[#F1ECE1] hover:border-[#E6C24A]/60')
                  }
                >
                  <GreekLaurelIcon className="h-4 w-4 shrink-0" />
                  <span>Thử sức ({activePractices.length})</span>
                </button>

                <button
                  type="button"
                  onClick={() => setActivePane('end_practice')}
                  className={
                    'col-span-2 flex items-center justify-center gap-2 rounded-xl border px-3 py-2 text-xs font-bold transition sm:col-span-1 ' +
                    (activePane === 'end_practice'
                      ? 'border-amber-300 bg-amber-400 text-[#0B1320]'
                      : 'border-amber-400/50 bg-amber-950/30 text-amber-200 hover:border-amber-300')
                  }
                >
                  <Trophy className="h-4 w-4 shrink-0" />
                  <span className="truncate">
                    Luyện tập cuối Bài
                    {activeLessonEndCounts?.hasRichBank
                      ? ' (' + activeLessonEndCounts.essays + ' TL)'
                      : ''}
                  </span>
                </button>
              </div>
            </div>

            {/* ==============================================================
                FOCUSED FULL-WIDTH CONTENT CANVAS
               ============================================================== */}
            <div className="min-h-[440px] rounded-2xl border border-[#24324A] bg-[#131D2E] p-4 sm:p-5">
              {/* PANE 1: PHƯƠNG PHÁP */}
              {activePane === 'method' && (
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#24324A] pb-3">
                    <div className="flex items-center gap-2 text-sm font-bold text-[#E6C24A]">
                      <GreekScrollIcon className="h-4 w-4" />
                      <span>Phương pháp &amp; Kiến thức cốt lõi — {activeUnit.problemTypeTitle}</span>
                    </div>
                    {editMode && activeLesson.units.length > 1 && (
                      <button
                        type="button"
                        onClick={handleDeleteCurrentUnit}
                        className="inline-flex items-center gap-1 rounded-lg border border-rose-500/40 px-2.5 py-1 text-[11px] text-rose-300 hover:bg-rose-950/40"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        <span>Xóa dạng này</span>
                      </button>
                    )}
                  </div>

                  {editMode ? (
                    <div className="space-y-3 text-xs">
                      <label className="block space-y-1">
                        <span className="text-[#94A3B8]">Tên Dạng toán</span>
                        <input
                          type="text"
                          value={activeUnit.problemTypeTitle}
                          onChange={(e) =>
                            handleUpdateCurrentUnit((u) => ({
                              ...u,
                              problemTypeTitle: e.target.value,
                            }))
                          }
                          className="w-full rounded-lg border border-[#24324A] bg-[#0B1320] px-3 py-2 text-[#F1ECE1]"
                        />
                      </label>
                      <label className="block space-y-1">
                        <span className="text-[#94A3B8]">
                          Nội dung Phương pháp (mỗi ý một dòng, hỗ trợ LaTeX $...$)
                        </span>
                        <textarea
                          rows={7}
                          value={
                            activeUnit.methodSections?.[0]?.lines.join('\n') ||
                            activeUnit.theoryContent
                          }
                          onChange={(e) => {
                            const lines = e.target.value.split('\n');
                            handleUpdateCurrentUnit((u) => ({
                              ...u,
                              theoryContent: e.target.value,
                              methodSections:
                                u.methodSections.length > 0
                                  ? [
                                      { ...u.methodSections[0], lines },
                                      ...u.methodSections.slice(1),
                                    ]
                                  : [{ heading: 'Phương pháp giải', lines }],
                            }));
                          }}
                          className="w-full rounded-lg border border-[#24324A] bg-[#0B1320] p-3 text-[#F1ECE1]"
                        />
                      </label>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
                      {(activeUnit.methodSections ?? []).map((sec, idx) => (
                        <div
                          key={idx}
                          className={
                            'space-y-3 rounded-xl border border-[#24324A] bg-[#0B1320]/85 p-4 ' +
                            ((activeUnit.methodSections ?? []).length === 1 ? 'xl:col-span-2' : '')
                          }
                        >
                          <h3 className="text-sm font-bold text-[#E6C24A]">{sec.heading}</h3>
                          <MythosFormattedMath lines={sec.lines} />

                          {sec.calloutLines && sec.calloutLines.length > 0 && (
                            <div className="mt-2 space-y-2 rounded-xl border border-[#E6C24A]/35 bg-[#E6C24A]/8 p-3.5">
                              <div className="text-xs font-bold text-[#E6C24A]">
                                {sec.calloutTitle || 'Chú ý quan trọng'}
                              </div>
                              <MythosFormattedMath lines={sec.calloutLines} />
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* PANE 2: VÍ DỤ MINH HỌA — 2 CỘT SONG SONG TOÀN MÀN HÌNH */}
              {activePane === 'examples' && currentExample && (
                <div
                  className="space-y-4"
                  onPaste={(e) => handlePasteIllustration(e, currentExample.id)}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#24324A] pb-3">
                    <div className="flex flex-wrap items-center gap-1.5">
                      {activeExamples.map((ex, idx) => {
                        const isCur = idx === safeExampleIdx;
                        return (
                          <button
                            key={ex.id}
                            type="button"
                            onClick={() => setSelectedExampleIdx(idx)}
                            className={
                              'rounded-lg border px-3 py-1.5 text-xs font-semibold transition ' +
                              (isCur
                                ? 'border-sky-400 bg-sky-400/20 text-sky-200'
                                : 'border-[#24324A] bg-[#0B1320] text-[#94A3B8] hover:text-white')
                            }
                          >
                            {ex.label}
                          </button>
                        );
                      })}
                    </div>

                    {editMode && (
                      <button
                        type="button"
                        onClick={handleAddExampleToUnit}
                        className="inline-flex items-center gap-1 rounded-lg bg-sky-400 px-2.5 py-1 text-[11px] font-bold text-[#0B1320]"
                      >
                        <Plus className="h-3.5 w-3.5" />
                        <span>Thêm Ví dụ</span>
                      </button>
                    )}
                  </div>

                  {editMode ? (
                    <div className="space-y-3 text-xs">
                      <label className="block space-y-1">
                        <span className="text-[#94A3B8]">Tiêu đề Ví dụ</span>
                        <input
                          type="text"
                          value={currentExample.title}
                          onChange={(e) =>
                            handleUpdateCurrentUnit((u) => ({
                              ...u,
                              examples: u.examples.map((ex) =>
                                ex.id !== currentExample.id
                                  ? ex
                                  : { ...ex, title: e.target.value }
                              ),
                            }))
                          }
                          className="w-full rounded-lg border border-[#24324A] bg-[#0B1320] px-3 py-1.5 text-[#F1ECE1]"
                        />
                      </label>
                      <label className="block space-y-1">
                        <span className="text-[#94A3B8]">Đề bài (hỗ trợ LaTeX $...$)</span>
                        <textarea
                          rows={2}
                          value={currentExample.prompt}
                          onChange={(e) =>
                            handleUpdateCurrentUnit((u) => ({
                              ...u,
                              examples: u.examples.map((ex) =>
                                ex.id !== currentExample.id
                                  ? ex
                                  : { ...ex, prompt: e.target.value }
                              ),
                            }))
                          }
                          className="w-full rounded-lg border border-[#24324A] bg-[#0B1320] p-2.5 text-[#F1ECE1]"
                        />
                      </label>
                      <label className="block space-y-1">
                        <span className="text-[#94A3B8]">Lời giải từng bước (mỗi bước một dòng)</span>
                        <textarea
                          rows={5}
                          value={currentExample.solutionLines.join('\n')}
                          onChange={(e) =>
                            handleUpdateCurrentUnit((u) => ({
                              ...u,
                              examples: u.examples.map((ex) =>
                                ex.id !== currentExample.id
                                  ? ex
                                  : { ...ex, solutionLines: e.target.value.split('\n') }
                              ),
                            }))
                          }
                          className="w-full rounded-lg border border-[#24324A] bg-[#0B1320] p-2.5 text-[#F1ECE1]"
                        />
                      </label>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 items-start gap-4 xl:grid-cols-12">
                      {/* Left 55%: Prompt + Detailed Solution */}
                      <div className="space-y-3.5 xl:col-span-7">
                        <div className="space-y-2 rounded-xl border border-sky-400/30 bg-[#0B1320]/90 p-4">
                          <div className="text-xs font-bold uppercase tracking-wider text-sky-300">
                            {currentExample.label}
                          </div>
                          <h3 className="text-sm font-bold text-white">
                            <MathLatexView content={currentExample.title} compact richMode={false} />
                          </h3>
                          {currentExample.prompt && (
                            <div className="rounded-lg border border-[#24324A] bg-[#131D2E]/80 p-3 text-[13px] text-[#F1ECE1]">
                              <MathLatexView content={currentExample.prompt} compact richMode={false} />
                            </div>
                          )}
                        </div>

                        <div className="space-y-2.5 rounded-xl border border-[#24324A] bg-[#0B1320]/85 p-4">
                          <div className="text-xs font-bold uppercase tracking-wider text-[#E6C24A]">
                            Lời giải chi tiết
                          </div>
                          <MythosFormattedMath lines={currentExample.solutionLines} />
                        </div>
                      </div>

                      {/* Right 45% (Sticky): SVG Graph/BBT + Ctrl+V Illustration Box */}
                      <div className="space-y-3.5 xl:sticky xl:top-4 xl:col-span-5">
                        {currentExample.svgVisualId && (
                          <MathSvgVisual visualId={currentExample.svgVisualId} />
                        )}

                        {(currentExample.illustrationUrl ||
                          currentExample.needsIllustration ||
                          isAdminEditor) && (
                          <div className="space-y-2.5 rounded-xl border border-dashed border-[#2E4161] bg-[#0B1320]/60 p-3.5 text-xs">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <div className="flex items-center gap-1.5 font-semibold text-[#94A3B8]">
                                <ImagePlus className="h-4 w-4 text-[#E6C24A]" />
                                <span>Ảnh minh họa (Ctrl + V hoặc chọn file)</span>
                              </div>
                              <button
                                type="button"
                                onClick={() => fileInputRef.current?.click()}
                                className="rounded-lg border border-[#2E4161] bg-[#131D2E] px-2.5 py-1 text-[11px] font-semibold text-[#E6C24A] hover:border-[#E6C24A]"
                              >
                                Chọn ảnh
                              </button>
                              <input
                                ref={fileInputRef}
                                type="file"
                                accept="image/*"
                                onChange={(e) => handleSelectIllustrationFile(e, currentExample.id)}
                                className="hidden"
                              />
                            </div>

                            {currentExample.illustrationUrl ? (
                              <div className="overflow-hidden rounded-lg border border-[#24324A] bg-[#08101C] p-2">
                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                <img
                                  src={currentExample.illustrationUrl}
                                  alt={currentExample.title}
                                  className="mx-auto max-h-64 rounded object-contain"
                                />
                              </div>
                            ) : (
                              <p className="text-[11px] text-[#64748B]">
                                {currentExample.illustrationHint ||
                                  'Đang để trống — chụp màn hình rồi nhấn Ctrl + V ngay tại đây để đính kèm hình minh họa.'}
                              </p>
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* PANE 3: VIDEO & MÔ PHỎNG */}
              {activePane === 'video' && (
                <div className="space-y-4">
                  <div className="flex items-center gap-2 border-b border-[#24324A] pb-3 text-sm font-bold text-purple-300">
                    <GreekTorchIcon className="h-4 w-4" />
                    <span>Video bài giảng &amp; Mô phỏng trực quan</span>
                  </div>

                  {editMode && (
                    <label className="block space-y-1 text-xs">
                      <span className="text-[#94A3B8]">Dán đường dẫn YouTube hoặc MP4</span>
                      <input
                        type="url"
                        value={activeUnit.videoUrl}
                        onChange={(e) =>
                          handleUpdateCurrentUnit((u) => ({ ...u, videoUrl: e.target.value }))
                        }
                        placeholder="https://www.youtube.com/watch?v=..."
                        className="w-full rounded-lg border border-[#24324A] bg-[#0B1320] px-3 py-2 text-[#F1ECE1]"
                      />
                    </label>
                  )}

                  {(() => {
                    const embedUrl = toYouTubeEmbedUrl(activeUnit.videoUrl);
                    if (embedUrl) {
                      return (
                        <div className="mx-auto aspect-video w-full max-w-4xl overflow-hidden rounded-xl border border-[#24324A]">
                          <iframe
                            src={embedUrl}
                            title={activeUnit.problemTypeTitle}
                            className="h-full w-full"
                            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                            allowFullScreen
                          />
                        </div>
                      );
                    }
                    if (activeUnit.videoUrl.trim()) {
                      return (
                        <a
                          href={activeUnit.videoUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-block rounded-lg border border-sky-400/40 bg-[#0B1320] px-4 py-2 text-xs text-sky-300 underline"
                        >
                          Mở video mô phỏng: {activeUnit.videoUrl}
                        </a>
                      );
                    }
                    return (
                      <div className="rounded-xl border border-dashed border-[#2E4161] bg-[#0B1320]/70 p-8 text-center text-xs text-[#94A3B8]">
                        Dạng toán này chưa gắn video mô phỏng. Admin có thể bật nút <span className="font-semibold text-[#E6C24A]">Biên soạn</span> để dán link YouTube Manim / bài giảng bất cứ lúc nào.
                      </div>
                    );
                  })()}
                </div>
              )}

              {/* PANE 4: THỬ SỨC NHANH THEO DẠNG TOÁN */}
              {activePane === 'practice' && (
                <div className="space-y-4">
                  <div className="flex items-center gap-2 border-b border-[#24324A] pb-3 text-sm font-bold text-emerald-300">
                    <GreekLaurelIcon className="h-4 w-4" />
                    <span>Bài tập thử sức theo dạng ({activePractices.length} câu)</span>
                  </div>

                  <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
                    {activePractices.map((item, pIdx) => {
                      const qKey = 'prac-' + activeUnit.id + '-' + (item.id ?? pIdx);
                      const picked = selectedAnswers[qKey];
                      const checked = checkedAnswers[qKey];
                      return (
                        <div
                          key={qKey}
                          className="flex flex-col justify-between space-y-3 rounded-xl border border-[#24324A] bg-[#0B1320]/90 p-4 text-xs"
                        >
                          <div className="space-y-2.5">
                            <div className="text-[11px] font-bold text-[#E6C24A]">
                              {item.label || 'Câu ' + (pIdx + 1)}
                            </div>
                            <div className="text-[13px] text-white">
                              <MathLatexView content={item.prompt} compact richMode={false} />
                            </div>
                            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                              {item.options.map((opt, oIdx) => (
                                <button
                                  key={oIdx}
                                  type="button"
                                  onClick={() =>
                                    setSelectedAnswers((prev) => ({ ...prev, [qKey]: oIdx }))
                                  }
                                  className={
                                    'rounded-lg border px-3 py-2 text-left transition ' +
                                    (picked === oIdx
                                      ? 'border-[#E6C24A] bg-[#E6C24A]/15 text-white'
                                      : 'border-[#24324A] bg-[#131D2E] text-[#F1ECE1]/90 hover:border-[#E6C24A]/50')
                                  }
                                >
                                  <span className="mr-1.5 font-bold text-[#E6C24A]">
                                    {String.fromCharCode(65 + oIdx)}.
                                  </span>
                                  <span className="inline-block align-middle">
                                    <MathLatexView content={opt} compact richMode={false} />
                                  </span>
                                </button>
                              ))}
                            </div>
                          </div>

                          <div className="space-y-2 pt-1">
                            <div className="flex items-center gap-3">
                              <button
                                type="button"
                                disabled={picked === undefined}
                                onClick={() =>
                                  setCheckedAnswers((prev) => ({ ...prev, [qKey]: true }))
                                }
                                className="rounded-lg bg-[#E6C24A] px-3.5 py-1.5 text-xs font-bold text-[#0B1320] disabled:opacity-50"
                              >
                                Kiểm tra đáp án
                              </button>
                              {checked && (
                                <span
                                  className={
                                    'font-semibold ' +
                                    (picked === item.correctIndex
                                      ? 'text-emerald-300'
                                      : 'text-rose-300')
                                  }
                                >
                                  {picked === item.correctIndex
                                    ? 'Chính xác!'
                                    : 'Chưa đúng — xem lời giải bên dưới'}
                                </span>
                              )}
                            </div>
                            {checked && (
                              <div className="rounded-lg border border-[#24324A] bg-[#131D2E] p-3 text-xs text-[#F1ECE1]/95">
                                <MathLatexView content={item.explanation} compact richMode={false} />
                              </div>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* PANE 5: LUYỆN TẬP CUỐI BÀI (TRẢ TRỌN BỘ TỰ LUẬN + TN + Đ/S + TLN VỀ ĐÚNG BÀI HỌC) */}
              {activePane === 'end_practice' && (
                <div>
                  {activeLessonRichPack ? (
                    <WeeklyChallengeArena
                      key={activeLessonRichPack.id}
                      pack={activeLessonRichPack}
                      initialTab="essay"
                      compactHeader
                      badgeText={activeGrade.label + ' · Bài tập cuối ' + activeLesson.code}
                    />
                  ) : (
                    <div className="space-y-4">
                      <div className="border-b border-[#24324A] pb-3">
                        <div className="text-xs font-bold uppercase tracking-wider text-amber-300">
                          Luyện tập cuối {activeLesson.code}
                        </div>
                        <h3 className="mt-0.5 text-base font-bold text-white">
                          {activeLesson.lessonChallenge.title}
                        </h3>
                      </div>

                      <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
                        {activeLesson.lessonChallenge.questions.map((q, qIdx) => {
                          const qKey = 'ls-end-' + activeLesson.id + '-' + qIdx;
                          const picked = selectedAnswers[qKey];
                          const checked = checkedAnswers[qKey];
                          return (
                            <div
                              key={qKey}
                              className="space-y-3 rounded-xl border border-[#24324A] bg-[#0B1320]/85 p-4 text-xs"
                            >
                              <div className="text-[11px] font-bold text-[#E6C24A]">
                                {q.label || 'Câu ' + (qIdx + 1)}
                              </div>
                              <div className="text-[13px] font-medium text-white">
                                <MathLatexView content={q.prompt} compact richMode={false} />
                              </div>
                              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                                {q.options.map((opt, idx) => (
                                  <button
                                    key={idx}
                                    type="button"
                                    onClick={() =>
                                      setSelectedAnswers((prev) => ({ ...prev, [qKey]: idx }))
                                    }
                                    className={
                                      'rounded-lg border px-3 py-2 text-left transition ' +
                                      (picked === idx
                                        ? 'border-[#E6C24A] bg-[#E6C24A]/15 text-white'
                                        : 'border-[#24324A] bg-[#131D2E] text-[#F1ECE1]/90 hover:border-[#E6C24A]/50')
                                    }
                                  >
                                    <span className="mr-1.5 font-bold text-[#E6C24A]">
                                      {String.fromCharCode(65 + idx)}.
                                    </span>
                                    <span className="inline-block align-middle">
                                      <MathLatexView content={opt} compact richMode={false} />
                                    </span>
                                  </button>
                                ))}
                              </div>
                              <button
                                type="button"
                                disabled={picked === undefined}
                                onClick={() =>
                                  setCheckedAnswers((prev) => ({ ...prev, [qKey]: true }))
                                }
                                className="rounded-lg bg-[#E6C24A] px-4 py-1.5 text-xs font-bold text-[#0B1320] disabled:opacity-50"
                              >
                                Chấm câu này
                              </button>
                              {checked && (
                                <div
                                  className={
                                    'rounded-lg border px-3 py-2 text-xs ' +
                                    (picked === q.correctIndex
                                      ? 'border-emerald-400/50 bg-emerald-950/35 text-emerald-200'
                                      : 'border-rose-400/50 bg-rose-950/35 text-rose-200')
                                  }
                                >
                                  <div className="mb-1 font-bold">
                                    {picked === q.correctIndex ? 'Chính xác!' : 'Chưa đúng — hướng dẫn:'}
                                  </div>
                                  <MathLatexView content={q.explanation} compact richMode={false} />
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Admin Bar: Add New Problem Type */}
            {editMode && (
              <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-dashed border-[#E6C24A]/50 bg-[#0B1320]/80 p-3.5">
                <input
                  type="text"
                  value={newUnitTitle}
                  onChange={(e) => setNewUnitTitle(e.target.value)}
                  placeholder="Nhập tên Dạng toán mới muốn thêm vào bài học..."
                  className="flex-1 rounded-lg border border-[#24324A] bg-[#131D2E] px-3 py-1.5 text-xs text-[#F1ECE1]"
                />
                <button
                  type="button"
                  onClick={handleAddUnit}
                  className="inline-flex items-center gap-1 rounded-lg bg-[#E6C24A] px-3.5 py-1.5 text-xs font-bold text-[#0B1320]"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>Thêm Dạng toán</span>
                </button>
              </div>
            )}
          </div>
        ) : null}
      </main>
    </div>
  );
}
`
);

// ============================================================================
// 5. VITEST UNIT TESTS FOR STEP 23 (SINGLE SOURCE + ADAPTIVE MULTI-LESSON SPRINT)
// ============================================================================
writeFile(
    'tests/knowledge-tree/step23-fullwidth-adaptive-sprint.test.ts',
    String.raw`import { describe, expect, it } from 'vitest';
import { buildFullCurriculumCatalog } from '@/modules/knowledge-tree/learning-path-engine';
import {
  buildAdaptiveSprintPack,
  getLessonPracticeCounts,
  getRichLessonPracticePack,
} from '@/modules/knowledge-tree/adaptive-sprint-engine';

describe('Step 23 — Single-Source Lesson Practice & Adaptive Self-Paced Sprint', () => {
  it('returns rich end-of-lesson practice packs directly inside Lesson 1 (1.1-1.9) and Lesson 2 (1.10-1.15)', () => {
    const p1 = getRichLessonPracticePack('c12-b1');
    const p2 = getRichLessonPracticePack('c12-b2');

    expect(p1?.essayExercises).toHaveLength(9);
    expect(p2?.essayExercises).toHaveLength(6);
    expect(getRichLessonPracticePack('c12-b3')).toBeNull();
  });

  it('merges multiple selected lessons into one deduplicated adaptive sprint for fast learners', () => {
    const catalog = buildFullCurriculumCatalog();
    const grade12 = catalog.find((g) => g.gradeCode === '12')!;

    const combined = buildAdaptiveSprintPack(grade12, ['c12-b1', 'c12-b2'], 'week', 'all');
    expect(combined.essayExercises).toHaveLength(15);
    expect(combined.mcqQuestions).toHaveLength(10);
    expect(combined.trueFalseQuestions).toHaveLength(4);
    expect(combined.shortAnswerQuestions).toHaveLength(8);
  });

  it('filters essays cleanly by difficulty (basic NB-TH vs advanced VD-VDC)', () => {
    const catalog = buildFullCurriculumCatalog();
    const grade12 = catalog.find((g) => g.gradeCode === '12')!;

    const basic = buildAdaptiveSprintPack(grade12, ['c12-b1', 'c12-b2'], 'week', 'basic');
    const advanced = buildAdaptiveSprintPack(grade12, ['c12-b1', 'c12-b2'], 'week', 'advanced');

    expect(basic.essayExercises.every((e) => e.level === 'NB' || e.level === 'TH')).toBe(true);
    expect(advanced.essayExercises.every((e) => e.level === 'VD' || e.level === 'VDC')).toBe(true);
    expect(basic.essayExercises.length + advanced.essayExercises.length).toBe(15);
  });

  it('works universally for lessons without a dedicated essay pack yet (e.g., Grade 12 Lesson 3)', () => {
    const catalog = buildFullCurriculumCatalog();
    const grade12 = catalog.find((g) => g.gradeCode === '12')!;
    const lesson3 = grade12.chapters[0].lessons[2];

    const counts = getLessonPracticeCounts(lesson3);
    expect(counts.hasRichBank).toBe(false);
    expect(counts.mcq).toBeGreaterThanOrEqual(1);

    const sprint = buildAdaptiveSprintPack(grade12, [lesson3.id], 'week', 'all');
    expect(sprint.mcqQuestions.length).toBeGreaterThanOrEqual(1);
    expect(sprint.essayExercises).toHaveLength(0);
  });
});
`
);

console.log('\n=== HOAN TAT STEP 23 (BO CUC 100% CHIEU NGANG + NGAN MUC LUC TRUOT + LUYEN TAP TRONG BAI + DAU TRUONG TU CHON) ===');