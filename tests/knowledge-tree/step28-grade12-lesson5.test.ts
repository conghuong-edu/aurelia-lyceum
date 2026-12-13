import { describe, expect, it } from 'vitest';
import {
  buildFullCurriculumCatalog,
  buildGrade12Lesson5Challenge,
  buildGrade12Lesson5Units,
} from '@/modules/knowledge-tree/learning-path-engine';
import {
  buildAdaptiveSprintPack,
  getRichLessonPracticePack,
} from '@/modules/knowledge-tree/adaptive-sprint-engine';
import { isShortAnswerCorrect } from '@/modules/knowledge-tree/grade12-week1-challenge';

describe('Step 28 — Grade 12 Lesson 5 (Real-World Applications, Pages 33-41) & Full Chapter I', () => {
  it('wires 4 structured problem types and 5-question challenge into Grade 12 Lesson 5', () => {
    const units = buildGrade12Lesson5Units();
    expect(units).toHaveLength(4);
    expect(units[0].examples.length).toBeGreaterThanOrEqual(3);
    expect(units[1].examples.length).toBeGreaterThanOrEqual(3);
    expect(units[2].examples.length).toBeGreaterThanOrEqual(2);
    expect(units[3].examples.length).toBeGreaterThanOrEqual(2);

    const catalog = buildFullCurriculumCatalog();
    const grade12 = catalog.find((g) => g.gradeCode === '12')!;
    const lesson5 = grade12.chapters[0].lessons[4];
    expect(lesson5.id).toBe('c12-b5');
    expect(lesson5.units).toHaveLength(4);
    expect(lesson5.lessonChallenge.questions).toHaveLength(5);
  });

  it('packs all 4 end-of-lesson exercises (Bài 1.26 -> 1.29) with 4 formats and exact decimal checks', () => {
    const pack = getRichLessonPracticePack('c12-b5');
    expect(pack).not.toBeNull();
    expect(pack!.essayExercises.map((e) => e.code)).toEqual([
      'Bài 1.26',
      'Bài 1.27',
      'Bài 1.28',
      'Bài 1.29',
    ]);
    expect(pack!.trueFalseQuestions).toHaveLength(2);
    expect(pack!.shortAnswerQuestions).toHaveLength(4);

    expect(isShortAnswerCorrect('23', 23, 0.01)).toBe(true);
    expect(isShortAnswerCorrect('2,5', 2.5, 0.01)).toBe(true);
    expect(isShortAnswerCorrect('810', 810, 0.01)).toBe(true);
    expect(isShortAnswerCorrect('47,5', 47.5, 0.01)).toBe(true);
  });

  it('merges all 5 lessons of Chapter I into one complete deduplicated Adaptive Sprint', () => {
    const catalog = buildFullCurriculumCatalog();
    const grade12 = catalog.find((g) => g.gradeCode === '12')!;

    const fullChapter1 = buildAdaptiveSprintPack(
      grade12,
      ['c12-b1', 'c12-b2', 'c12-b3', 'c12-b4', 'c12-b5'],
      'month',
      'all'
    );
    expect(fullChapter1.essayExercises).toHaveLength(29);
    expect(fullChapter1.mcqQuestions).toHaveLength(25);
    expect(fullChapter1.trueFalseQuestions).toHaveLength(10);
    expect(fullChapter1.shortAnswerQuestions).toHaveLength(20);
  });

  it('contains zero raw markdown double-asterisk tokens anywhere in Lesson 5', () => {
    const serialized = JSON.stringify({
      units: buildGrade12Lesson5Units(),
      challenge: buildGrade12Lesson5Challenge(),
      pack: getRichLessonPracticePack('c12-b5'),
    });
    expect(serialized).not.toContain('**');
  });
});
