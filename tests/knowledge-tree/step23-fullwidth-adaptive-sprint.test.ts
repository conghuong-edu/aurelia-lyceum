import { describe, expect, it } from 'vitest';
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
    expect(getRichLessonPracticePack('c12-b6')).toBeNull();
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

  it('works universally for lessons without a dedicated essay pack yet (e.g., Grade 12 Chapter II Lesson 1)', () => {
    const catalog = buildFullCurriculumCatalog();
    const grade12 = catalog.find((g) => g.gradeCode === '12')!;
    const ch2Lesson1 = grade12.chapters[1].lessons[0];

    const counts = getLessonPracticeCounts(ch2Lesson1);
    expect(counts.hasRichBank).toBe(false);
    expect(counts.mcq).toBeGreaterThanOrEqual(1);

    const sprint = buildAdaptiveSprintPack(grade12, [ch2Lesson1.id], 'week', 'all');
    expect(sprint.mcqQuestions.length).toBeGreaterThanOrEqual(1);
    expect(sprint.essayExercises).toHaveLength(0);
  });
});
