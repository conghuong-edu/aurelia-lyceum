import { describe, expect, it } from 'vitest';
import {
  buildFullCurriculumCatalog,
  buildGrade12Lesson3Challenge,
  buildGrade12Lesson3Units,
} from '@/modules/knowledge-tree/learning-path-engine';
import {
  buildAdaptiveSprintPack,
  getRichLessonPracticePack,
} from '@/modules/knowledge-tree/adaptive-sprint-engine';
import { isShortAnswerCorrect } from '@/modules/knowledge-tree/grade12-week1-challenge';

describe('Step 24 — Grade 12 Lesson 3 (Asymptotes, Pages 20-25) & Adaptive Sprint Integration', () => {
  it('wires 4 structured problem types and 5-question challenge into Grade 12 Lesson 3', () => {
    const units = buildGrade12Lesson3Units();
    expect(units).toHaveLength(4);
    expect(units[0].examples.length).toBeGreaterThanOrEqual(4);
    expect(units[2].examples.length).toBeGreaterThanOrEqual(4);

    const catalog = buildFullCurriculumCatalog();
    const grade12 = catalog.find((g) => g.gradeCode === '12')!;
    const lesson3 = grade12.chapters[0].lessons[2];
    expect(lesson3.id).toBe('c12-b3');
    expect(lesson3.units).toHaveLength(4);
    expect(lesson3.lessonChallenge.questions).toHaveLength(5);
  });

  it('packs all 5 end-of-lesson exercises (Bài 1.16 -> 1.20) with 4 formats and accurate short-answer grading', () => {
    const pack = getRichLessonPracticePack('c12-b3');
    expect(pack).not.toBeNull();
    expect(pack!.essayExercises.map((e) => e.code)).toEqual([
      'Bài 1.16',
      'Bài 1.17',
      'Bài 1.18',
      'Bài 1.19',
      'Bài 1.20',
    ]);
    expect(pack!.trueFalseQuestions).toHaveLength(2);
    expect(pack!.shortAnswerQuestions).toHaveLength(4);

    expect(isShortAnswerCorrect('3', 3, 0.01)).toBe(true);
    expect(isShortAnswerCorrect('-1', -1, 0.01)).toBe(true);
    expect(isShortAnswerCorrect('5', 5, 0.01)).toBe(true);
    expect(isShortAnswerCorrect('2,5', 2.5, 0.01)).toBe(true);
  });

  it('seamlessly combines Lessons 1, 2, and 3 into a single deduplicated Adaptive Sprint', () => {
    const catalog = buildFullCurriculumCatalog();
    const grade12 = catalog.find((g) => g.gradeCode === '12')!;

    const combined = buildAdaptiveSprintPack(
      grade12,
      ['c12-b1', 'c12-b2', 'c12-b3'],
      'month',
      'all'
    );
    expect(combined.essayExercises).toHaveLength(20);
    expect(combined.mcqQuestions).toHaveLength(15);
    expect(combined.trueFalseQuestions).toHaveLength(6);
    expect(combined.shortAnswerQuestions).toHaveLength(12);
  });

  it('contains zero raw markdown double-asterisk tokens anywhere in Lesson 3', () => {
    const serialized = JSON.stringify({
      units: buildGrade12Lesson3Units(),
      challenge: buildGrade12Lesson3Challenge(),
      pack: getRichLessonPracticePack('c12-b3'),
    });
    expect(serialized).not.toContain('**');
  });
});
