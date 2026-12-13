'use client';

import Link from 'next/link';

import React, { useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Edit3,
  Compass,
  Lock,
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
  getRichChapterReviewPack,
  getRichLessonPracticePack,
} from '@/modules/knowledge-tree/adaptive-sprint-engine';
import {
  ROLE_PREVIEW_EVENT,
  ROLE_PREVIEW_STORAGE_KEY,
  type EffectivePreviewRole,
} from '@/modules/auth/role-view-config';
import {
  SECONDARY_GRADE_UNLOCK_COST,
  SESSION_SYNC_EVENT,
  SESSION_SYNC_REQUEST_EVENT,
  STUDENT_PROFILE_STORAGE_KEY,
  STUDENT_WALLET_EVENT,
  STUDENT_WALLET_STORAGE_KEY,
  awardStudyStars,
  canAccessGrade,
  createInitialStarWallet,
  formatGradeLabel,
  getNowTimestampMs,
  type StudentOnboardingProfile,
  type StudentStarWalletState,
} from '@/modules/student/student-profile-engine';
import { GreekAvatarIcon } from '@/components/student/GreekAvatarIcon';
import { StudentOnboardingModal } from '@/components/student/StudentOnboardingModal';
import { StudentProfileGradeModal } from '@/components/student/StudentProfileGradeModal';
import { StudentLoreGuideModal } from '@/components/student/StudentLoreGuideModal';
import { SpeechReaderBar } from '@/components/student/SpeechReaderBar';
import { ProctoredExamRoom } from '@/components/lyceum/ProctoredExamRoom';
import { getProctoredExamCatalogForGrade } from '@/modules/exam-room/proctored-exam-engine';
import { computeStudentIsolationFlags } from '@/modules/student/student-lore-and-guard';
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
import {
  ContentWithSideMedia,
  ManagedMediaSlot,
  MediaEditQuickToggle,
  QuestionMcqCard,
  QuestionMediaProvider,
} from '@/components/math/QuestionMediaStudio';

const TAXONOMY_STORAGE_KEY = 'aurelia_taxonomy_by_grade_v2';
const LEARNING_PATH_STORAGE_KEY = 'aurelia_knowledge_tree_paths_v10';

const CHAPTER_REVIEW_OPTION = '__chapter_review__';
type ActivePane = 'method' | 'examples' | 'video' | 'practice' | 'end_practice';

interface Props {
  isAdminEditor?: boolean;
  initialRole?: string;
  viewerName: string;
}

export function KnowledgeTreeHubClient({ isAdminEditor = false, initialRole, viewerName }: Props) {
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
  const [previewRole, setPreviewRole] = useState<EffectivePreviewRole>('admin');

  useEffect(() => {
    if (!isAdminEditor) return;
    const sync = () => {
      try {
        const saved = window.localStorage.getItem(ROLE_PREVIEW_STORAGE_KEY);
        if (saved === 'student' || saved === 'teacher' || saved === 'admin') {
          setPreviewRole(saved);
        }
      } catch {
        // Ignore storage errors
      }
    };
    const timer = window.setTimeout(sync, 0);
    const handler = (e: Event) => {
      const next = (e as CustomEvent<EffectivePreviewRole>).detail;
      if (next === 'student' || next === 'teacher' || next === 'admin') {
        setPreviewRole(next);
        if (next !== 'admin') setEditMode(false);
      }
    };
    window.addEventListener(ROLE_PREVIEW_EVENT, handler);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener(ROLE_PREVIEW_EVENT, handler);
    };
  }, [isAdminEditor]);

  const resolvedInitialRole = initialRole || (isAdminEditor ? 'admin' : 'guest');
  const [sessionActualRole, setSessionActualRole] = useState<string>(resolvedInitialRole);
  const [sessionEffectiveRole, setSessionEffectiveRole] = useState<string>(resolvedInitialRole);
  const [loreGuideOpen, setLoreGuideOpen] = useState<boolean>(false);
  const [examRoomOpen, setExamRoomOpen] = useState<boolean>(false);
  const [studentHydrated, setStudentHydrated] = useState<boolean>(false);
  const [studentProfile, setStudentProfile] = useState<StudentOnboardingProfile | null>(null);
  const [studentWallet, setStudentWallet] = useState<StudentStarWalletState>(() =>
    createInitialStarWallet(30, 0)
  );
  const [studentNowMs, setStudentNowMs] = useState<number>(0);
  const [profileModalState, setProfileModalState] = useState<{
    open: boolean;
    tab: 'profile' | 'unlock';
    highlightGradeCode: string | null;
  }>({ open: false, tab: 'profile', highlightGradeCode: null });

  const { effectiveAdminEditor, isStudentMode, isGuestMode } = computeStudentIsolationFlags({
    propIsAdminEditor: isAdminEditor,
    sessionActualRole,
    sessionEffectiveRole,
    previewRole,
  });

  useEffect(() => {
    const hydrateStudent = () => {
      const now = getNowTimestampMs();
      setStudentNowMs(now);
      try {
        const rawProf = window.localStorage.getItem(STUDENT_PROFILE_STORAGE_KEY);
        if (rawProf) {
          const parsedProf = JSON.parse(rawProf) as StudentOnboardingProfile;
          if (parsedProf && parsedProf.primaryGrade) {
            setStudentProfile(parsedProf);
          }
        }
        const rawWal = window.localStorage.getItem(STUDENT_WALLET_STORAGE_KEY);
        if (rawWal) {
          const parsedWal = JSON.parse(rawWal) as StudentStarWalletState;
          if (parsedWal && typeof parsedWal.balance === 'number') {
            setStudentWallet(parsedWal);
          } else {
            setStudentWallet(createInitialStarWallet(30, now));
          }
        } else {
          setStudentWallet(createInitialStarWallet(30, now));
        }
      } catch {
        setStudentWallet(createInitialStarWallet(30, now));
      }
      setStudentHydrated(true);
    };

    const timer = window.setTimeout(hydrateStudent, 0);

    const onSessionSync = (e: Event) => {
      const detail = (
        e as CustomEvent<{
          actualRole: string;
          effectiveRole: string;
          creditsBalance: number;
        }>
      ).detail;
      if (!detail) return;
      setSessionActualRole(detail.actualRole);
      setSessionEffectiveRole(detail.effectiveRole);
      if (detail.actualRole !== 'admin') {
        setEditMode(false);
      }
      if (typeof detail.creditsBalance === 'number' && detail.creditsBalance > 0) {
        setStudentWallet((prev) => {
          const saved = window.localStorage.getItem(STUDENT_WALLET_STORAGE_KEY);
          if (saved) return prev;
          return createInitialStarWallet(detail.creditsBalance, getNowTimestampMs());
        });
      }
    };

    window.addEventListener(SESSION_SYNC_EVENT, onSessionSync);
    window.dispatchEvent(new Event(SESSION_SYNC_REQUEST_EVENT));

    return () => {
      window.clearTimeout(timer);
      window.removeEventListener(SESSION_SYNC_EVENT, onSessionSync);
    };
  }, []);

  const persistStudentState = (
    nextProfile: StudentOnboardingProfile,
    nextWallet: StudentStarWalletState,
    notice?: string
  ) => {
    setStudentProfile(nextProfile);
    setStudentWallet(nextWallet);
    setStudentNowMs(getNowTimestampMs());
    try {
      window.localStorage.setItem(STUDENT_PROFILE_STORAGE_KEY, JSON.stringify(nextProfile));
      window.localStorage.setItem(STUDENT_WALLET_STORAGE_KEY, JSON.stringify(nextWallet));
      window.dispatchEvent(new CustomEvent(STUDENT_WALLET_EVENT, { detail: nextWallet.balance }));
    } catch {
      // Ignore storage errors
    }
    if (notice) setStatusNotice(notice);
  };

  const applyGradeSelectionDirect = (gradeCode: string) => {
    setSelectedGradeCode(gradeCode);
    setActivePeriod(null);
    setChapterChallengeOpen(false);
    setExamRoomOpen(false);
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

  // Auto-snap Student into their primaryGrade if current selectedGradeCode is locked
  useEffect(() => {
    if (!isStudentMode || !studentProfile) return;
    if (canAccessGrade(studentProfile, selectedGradeCode)) return;
    const timer = window.setTimeout(() => {
      const target = studentProfile.primaryGrade;
      setSelectedGradeCode(target);
      const found = catalog.find((g) => g.gradeCode === target);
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
      }
    }, 0);
    return () => window.clearTimeout(timer);
  }, [isStudentMode, studentProfile, selectedGradeCode, catalog]);

  const handleAwardPracticeStar = (eventId: string, label: string) => {
    if (!isStudentMode || !studentProfile) return;
    const now = getNowTimestampMs();
    const { nextWallet, granted, capped } = awardStudyStars(
      studentWallet,
      eventId,
      3,
      'Đúng câu Thử sức: ' + label,
      now
    );
    const nextProfile: StudentOnboardingProfile = {
      ...studentProfile,
      completedPracticeCount: studentProfile.completedPracticeCount + 1,
    };
    if (granted > 0) {
      persistStudentState(
        nextProfile,
        nextWallet,
        'Chính xác! Bạn nhận được +' + granted + ' ★ vào Ví Sao (Tổng: ' + nextWallet.balance + ' ★).'
      );
    } else if (capped) {
      persistStudentState(
        nextProfile,
        studentWallet,
        'Chính xác! Bạn đã đạt trần thưởng 30 ★ hôm nay — tiếp tục luyện tập nhé.'
      );
    }
  };
  const [activePeriod, setActivePeriod] = useState<ChallengePeriodCode | null>(null);
  const [chapterChallengeOpen, setChapterChallengeOpen] = useState<boolean>(false);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, number>>({});
  const [checkedAnswers, setCheckedAnswers] = useState<Record<string, boolean>>({});
  const [newUnitTitle, setNewUnitTitle] = useState<string>('');
  const [statusNotice, setStatusNotice] = useState<string>('');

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

  const activeChapterRichPack = useMemo(
    () => (activeChapter ? getRichChapterReviewPack(activeChapter.id) : null),
    [activeChapter]
  );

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
    if (isStudentMode && studentProfile && !canAccessGrade(studentProfile, gradeCode)) {
      setDrawerOpen(false);
      setStudentNowMs(getNowTimestampMs());
      setProfileModalState({
        open: true,
        tab: 'unlock',
        highlightGradeCode: gradeCode,
      });
      return;
    }
    applyGradeSelectionDirect(gradeCode);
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
    const newId = 'unit-' + getNowTimestampMs().toString(36);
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

  const handleAddExampleToUnit = () => {
    if (!activeUnit) return;
    const nextIdx = activeExamples.length + 1;
    const newEx: WorkedExampleItem = {
      id: activeUnit.id + '-ex-' + getNowTimestampMs().toString(36),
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
    <QuestionMediaProvider canEdit={effectiveAdminEditor} editMode={editMode && effectiveAdminEditor} onToggleEditMode={() => setEditMode((v) => !v)}>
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
                  const locked = Boolean(
                    isStudentMode && studentProfile && !canAccessGrade(studentProfile, gCode)
                  );
                  const baseLabel = found ? found.label : gCode;
                  return (
                    <option key={gCode} value={gCode}>
                      {locked ? '🔒 ' + baseLabel + ' (' + SECONDARY_GRADE_UNLOCK_COST + '★)' : baseLabel}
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
                  {ch.code}. {ch.title}{ch.id === 'c12-ch1' ? ' (Đã mở đủ)' : ' — Sắp cập nhật'}
                </option>
              ))}
            </select>
          )}

          <ChevronRight className="hidden h-3.5 w-3.5 shrink-0 text-[#64748B] sm:inline" />

          {activeChapter && activeLesson && (
            <select
              aria-label="Chọn Bài học"
              value={
                activePeriod
                  ? ''
                  : chapterChallengeOpen
                    ? CHAPTER_REVIEW_OPTION
                    : activeLesson.id
              }
              onChange={(e) => {
                const val = e.target.value;
                if (!val) return;
                if (val === CHAPTER_REVIEW_OPTION) {
                  setActivePeriod(null);
                  setChapterChallengeOpen(true);
                  setUnitMenuOpen(false);
                  return;
                }
                const found = activeChapter.lessons.find((l) => l.id === val);
                if (found) handleSelectLesson(activeChapter.id, found);
              }}
              className={
                'max-w-[360px] flex-1 truncate rounded-lg border px-2.5 py-1.5 text-xs font-semibold focus:border-[#E6C24A] focus:outline-none ' +
                (activePeriod
                  ? 'border-[#24324A] bg-[#0B1320]/70 text-[#94A3B8] hover:text-white'
                  : chapterChallengeOpen
                    ? 'border-amber-400/70 bg-amber-950/35 text-amber-200'
                    : 'border-[#24324A] bg-[#0B1320] text-[#F1ECE1]')
              }
            >
              {activePeriod && (
                <option value="">— Chọn Bài học để thoát Đấu trường —</option>
              )}
              {activeChapter.lessons.map((ls) => (
                <option key={ls.id} value={ls.id}>
                  {ls.code}. {ls.title}
                </option>
              ))}
              <option value={CHAPTER_REVIEW_OPTION}>
                ★ Ôn tập &amp; Bài tập cuối {activeChapter.code}
                {activeChapterRichPack
                  ? ' (' +
                    activeChapterRichPack.mcqQuestions.length +
                    'TN · ' +
                    activeChapterRichPack.essayExercises.length +
                    'TL)'
                  : ''}
              </option>
            </select>
          )}
        </div>

        {/* Right: Student Profile Pill + Periodic Arena Dropdown + Admin Editor Toggle */}
        <div className="flex shrink-0 items-center gap-2">
          {(isStudentMode || isGuestMode) && (
            <button
              type="button"
              onClick={() => setLoreGuideOpen(true)}
              className="inline-flex items-center gap-1 rounded-lg border border-sky-400/45 bg-sky-950/35 px-2.5 py-1.5 text-xs font-semibold text-sky-200 transition hover:border-sky-300 hover:bg-sky-900/40"
              title="Đọc Biên niên sử Thần thoại Hy Lạp & Hướng dẫn 4 bước học tập"
            >
              <Compass className="h-3.5 w-3.5 text-sky-300" />
              <span className="hidden md:inline">Cốt truyện</span>
            </button>
          )}
          {isStudentMode && studentProfile && (
            <button
              type="button"
              onClick={() => {
                setStudentNowMs(getNowTimestampMs());
                setProfileModalState({ open: true, tab: 'profile', highlightGradeCode: null });
              }}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#E6C24A]/50 bg-[#0B1320] px-2.5 py-1.5 text-xs font-semibold text-[#F1ECE1] transition hover:border-[#E6C24A]"
              title="Hồ sơ học sinh · Đổi lớp (Ân hạn 48h) · Mở khóa khối phụ bằng Ví Sao"
            >
              <GreekAvatarIcon avatarId={studentProfile.avatarId} className="h-4 w-4 text-[#E6C24A]" />
              <span className="hidden max-w-[100px] truncate sm:inline">
                {studentProfile.nickname}
              </span>
              <span className="rounded bg-[#E6C24A]/20 px-1.5 py-0.5 font-mono text-[10px] font-bold text-[#E6C24A]">
                {formatGradeLabel(studentProfile.primaryGrade)}
              </span>
            </button>
          )}
          <div className="relative">
            <button
              type="button"
              onClick={() => setArenaMenuOpen((o) => !o)}
              className={
                'inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-bold transition ' +
                (activePeriod
                  ? 'border-[#E6C24A] bg-[#E6C24A] text-[#0B1320]'
                  : 'border-[#E6C24A]/55 bg-[#0B1320] text-[#E6C24A] hover:bg-[#1A2740]')
              }
            >
              <Trophy className="h-3.5 w-3.5" />
              <span>
                {activeMilestone ? 'Đấu trường: ' + activeMilestone.shortLabel : 'Đấu trường Định kỳ'}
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

          {effectiveAdminEditor && (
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
                        const locked = Boolean(
                          isStudentMode && studentProfile && !canAccessGrade(studentProfile, gCode)
                        );
                        return (
                          <button
                            key={gCode}
                            type="button"
                            onClick={() => handleSelectGrade(gCode)}
                            className={
                              'inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[11px] font-semibold transition ' +
                              (active
                                ? 'border-[#E6C24A] bg-[#E6C24A] text-[#0B1320]'
                                : locked
                                  ? 'border-[#24324A] bg-[#0B1320] text-[#64748B] hover:border-[#E6C24A]/60 hover:text-[#E6C24A]'
                                  : 'border-[#24324A] bg-[#131D2E] text-[#F1ECE1]/85 hover:border-[#E6C24A]/50')
                            }
                          >
                            {locked && <Lock className="h-2.5 w-2.5 shrink-0 text-[#E6C24A]" />}
                            <span>{gCode === 'uni' ? 'Đại học' : 'L' + gCode}</span>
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
                            <span>Bài tập &amp; Thử thách cuối {ch.code}</span>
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
        ) : chapterChallengeOpen && activeChapter && activeChapterRichPack ? (
          <WeeklyChallengeArena
            key={activeChapterRichPack.id}
            pack={activeChapterRichPack}
            initialTab="mcq"
            onBackToLesson={() => setChapterChallengeOpen(false)}
            backLabel="Quay lại Bài học"
            badgeText={activeGrade.label + ' · Bài tập cuối ' + activeChapter.code}
          />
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
                const canonicalId = q.id || activeChapter.id + '-ch-' + qIdx;
                const qKey = 'ch-chal-' + activeChapter.id + '-' + qIdx;
                return (
                  <QuestionMcqCard
                    key={qKey}
                    questionId={canonicalId}
                    label={q.label || 'Câu ' + (qIdx + 1)}
                    prompt={q.prompt}
                    options={q.options}
                    correctIndex={q.correctIndex}
                    explanation={q.explanation}
                    picked={selectedAnswers[qKey]}
                    checked={checkedAnswers[qKey]}
                    onPick={(idx) =>
                      setSelectedAnswers((prev) => ({ ...prev, [qKey]: idx }))
                    }
                    onCheck={() =>
                      setCheckedAnswers((prev) => ({ ...prev, [qKey]: true }))
                    }
                    checkButtonLabel="Chấm câu này"
                  />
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
                    <div className="flex flex-wrap items-center gap-2">
                      <MediaEditQuickToggle />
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
                          <ContentWithSideMedia
                            ownerId={activeUnit.id + '-sec-' + idx}
                            ownerLabel={sec.heading}
                            role="method"
                          >
                            <div className="space-y-3">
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
                          </ContentWithSideMedia>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* PANE 2: VÍ DỤ MINH HỌA — 2 CỘT SONG SONG TOÀN MÀN HÌNH */}
              {activePane === 'examples' && currentExample && (
                <div className="space-y-4">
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

                    <div className="flex flex-wrap items-center gap-2">
                      <MediaEditQuickToggle />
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
                    <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-12">
                      {/* Left 58%: Prompt + Detailed Solution */}
                      <div className="space-y-3.5 lg:col-span-7">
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

                      {/* Right 42% (Sticky from lg:): SVG Visual + Unified Ctrl+V Slots (0.3x-1x + Undo) */}
                      <div className="space-y-3.5 lg:sticky lg:top-4 lg:col-span-5">
                        {currentExample.svgVisualId && (
                          <MathSvgVisual visualId={currentExample.svgVisualId} />
                        )}

                        <ManagedMediaSlot
                          ownerId={currentExample.id}
                          ownerLabel={currentExample.label}
                          role="example-prompt"
                          highlightReminder={Boolean(currentExample.needsIllustration)}
                          hintText={
                            currentExample.illustrationHint ||
                            'Dán hình minh họa đề ví dụ (Ctrl + V) ngay kế bên — hỗ trợ chỉnh cỡ 0.3×–1× và xóa có Hoàn tác.'
                          }
                        />

                        <ManagedMediaSlot
                          ownerId={currentExample.id}
                          ownerLabel={currentExample.label}
                          role="example-solution"
                          hintText="Dán thêm hình BBT / lời giải minh họa (Ctrl + V) nếu cần."
                        />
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
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#24324A] pb-3">
                    <div className="flex items-center gap-2 text-sm font-bold text-emerald-300">
                      <GreekLaurelIcon className="h-4 w-4" />
                      <span>Bài tập thử sức theo dạng ({activePractices.length} câu)</span>
                    </div>
                    <MediaEditQuickToggle />
                  </div>

                  <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                    {activePractices.map((item, pIdx) => {
                      const canonicalId = item.id || activeUnit.id + '-p' + pIdx;
                      const qKey = 'prac-' + activeUnit.id + '-' + (item.id ?? pIdx);
                      return (
                        <QuestionMcqCard
                          key={qKey}
                          questionId={canonicalId}
                          label={item.label || 'Câu ' + (pIdx + 1)}
                          prompt={item.prompt}
                          promptSvgVisualId={item.promptSvgVisualId}
                          options={item.options}
                          correctIndex={item.correctIndex}
                          explanation={item.explanation}
                          picked={selectedAnswers[qKey]}
                          checked={checkedAnswers[qKey]}
                          onPick={(oIdx) =>
                            setSelectedAnswers((prev) => ({ ...prev, [qKey]: oIdx }))
                          }
                          onCheck={() => {
                            setCheckedAnswers((prev) => ({ ...prev, [qKey]: true }));
                            if (selectedAnswers[qKey] === item.correctIndex) {
                              handleAwardPracticeStar(
                                canonicalId,
                                item.label || 'Câu ' + (pIdx + 1)
                              );
                            }
                          }}
                          checkButtonLabel="Kiểm tra đáp án"
                        />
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
                          const canonicalId = q.id || activeLesson.id + '-end-' + qIdx;
                          const qKey = 'ls-end-' + activeLesson.id + '-' + qIdx;
                          return (
                            <QuestionMcqCard
                              key={qKey}
                              questionId={canonicalId}
                              label={q.label || 'Câu ' + (qIdx + 1)}
                              prompt={q.prompt}
                              promptSvgVisualId={q.promptSvgVisualId}
                              options={q.options}
                              correctIndex={q.correctIndex}
                              explanation={q.explanation}
                              picked={selectedAnswers[qKey]}
                              checked={checkedAnswers[qKey]}
                              onPick={(idx) =>
                                setSelectedAnswers((prev) => ({ ...prev, [qKey]: idx }))
                              }
                              onCheck={() =>
                                setCheckedAnswers((prev) => ({ ...prev, [qKey]: true }))
                              }
                              checkButtonLabel="Chấm câu này"
                            />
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

      {/* Greek Mythology Lore & 4-Step Student Guide Modal */}
      {loreGuideOpen && <StudentLoreGuideModal onClose={() => setLoreGuideOpen(false)} />}

      {/* 15-Second Student Onboarding Modal (Auto-shows for new Students or Admin Student Preview) */}
      {isStudentMode && studentHydrated && !studentProfile && (
        <StudentOnboardingModal
          defaultName={viewerName}
          onComplete={(createdProfile) => {
            const now = getNowTimestampMs();
            const startWallet =
              studentWallet.balance > 0 ? studentWallet : createInitialStarWallet(30, now);
            persistStudentState(
              createdProfile,
              startWallet,
              'Chào mừng ' +
                createdProfile.nickname +
                '! Đã mở sẵn ' +
                formatGradeLabel(createdProfile.primaryGrade) +
                ' và tặng +' +
                startWallet.balance +
                ' ★ khởi đầu.'
            );
            applyGradeSelectionDirect(createdProfile.primaryGrade);
          }}
        />
      )}

      {/* Student Profile, 48h Grace Period & Star-Unlock Secondary Grades Modal */}
      {isStudentMode && studentProfile && profileModalState.open && (
        <StudentProfileGradeModal
          profile={studentProfile}
          wallet={studentWallet}
          nowMs={studentNowMs || getNowTimestampMs()}
          initialTab={profileModalState.tab}
          highlightGradeCode={profileModalState.highlightGradeCode}
          onClose={() =>
            setProfileModalState({ open: false, tab: 'profile', highlightGradeCode: null })
          }
          onUpdateProfileAndWallet={(nextProfile, nextWallet, notice) =>
            persistStudentState(nextProfile, nextWallet, notice)
          }
          onSwitchToGrade={(gradeCode) => applyGradeSelectionDirect(gradeCode)}
          onResetProfile={() => {
            try {
              window.localStorage.removeItem(STUDENT_PROFILE_STORAGE_KEY);
            } catch {
              // Ignore storage error
            }
            setStudentProfile(null);
            setProfileModalState({ open: false, tab: 'profile', highlightGradeCode: null });
          }}
        />
      )}
    </div>
    </QuestionMediaProvider>
  );
}
