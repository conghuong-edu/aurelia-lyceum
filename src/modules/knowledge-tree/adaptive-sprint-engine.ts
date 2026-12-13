import type {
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
import { buildGrade12Lesson3PracticePack } from './grade12-ch1-lesson3';
import { buildGrade12Lesson4PracticePack } from './grade12-ch1-lesson4';
import { buildGrade12Lesson5PracticePack } from './grade12-ch1-lesson5';
import { buildGrade12Chapter1ReviewPack } from './grade12-ch1-review';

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
  if (lessonId === 'c12-b3') {
    return buildGrade12Lesson3PracticePack();
  }
  if (lessonId === 'c12-b4') {
    return buildGrade12Lesson4PracticePack();
  }
  if (lessonId === 'c12-b5') {
    return buildGrade12Lesson5PracticePack();
  }
  return null;
}

export function getRichChapterReviewPack(chapterId: string): WeeklyChallengePack | null {
  if (chapterId === 'c12-ch1') {
    return buildGrade12Chapter1ReviewPack();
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
