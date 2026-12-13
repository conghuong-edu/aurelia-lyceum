import { describe, expect, it } from 'vitest';
import {
  buildFullCurriculumCatalog,
  buildGrade12Lesson4Challenge,
  buildGrade12Lesson4Units,
} from '@/modules/knowledge-tree/learning-path-engine';
import {
  buildAdaptiveSprintPack,
  getRichLessonPracticePack,
} from '@/modules/knowledge-tree/adaptive-sprint-engine';
import { isShortAnswerCorrect } from '@/modules/knowledge-tree/grade12-week1-challenge';

describe('Step 25 — Grade 12 Lesson 4 (Curve Sketching, Pages 26-32) & Sprint Merge', () => {
  it('wires 4 structured problem types and 5-question challenge into Grade 12 Lesson 4', () => {
    const units = buildGrade12Lesson4Units();
    expect(units).toHaveLength(4);
    expect(units[0].examples.length).toBeGreaterThanOrEqual(3);
    expect(units[2].examples.length).toBeGreaterThanOrEqual(3);
    expect(units[3].examples.length).toBeGreaterThanOrEqual(3);

    const catalog = buildFullCurriculumCatalog();
    const grade12 = catalog.find((g) => g.gradeCode === '12')!;
    const lesson4 = grade12.chapters[0].lessons[3];
    expect(lesson4.id).toBe('c12-b4');
    expect(lesson4.units).toHaveLength(4);
    expect(lesson4.lessonChallenge.questions).toHaveLength(5);
  });

  it('packs all 5 end-of-lesson exercises (Bài 1.21 -> 1.25) with 4 formats and accurate short-answer checks', () => {
    const pack = getRichLessonPracticePack('c12-b4');
    expect(pack).not.toBeNull();
    expect(pack!.essayExercises.map((e) => e.code)).toEqual([
      'Bài 1.21',
      'Bài 1.22',
      'Bài 1.23',
      'Bài 1.24',
      'Bài 1.25',
    ]);
    expect(pack!.trueFalseQuestions).toHaveLength(2);
    expect(pack!.shortAnswerQuestions).toHaveLength(4);

    expect(isShortAnswerCorrect('4,47', 4.47, 0.02)).toBe(true);
    expect(isShortAnswerCorrect('-7', -7, 0.01)).toBe(true);
    expect(isShortAnswerCorrect('35,6', 35.6, 0.02)).toBe(true);
    expect(isShortAnswerCorrect('24', 24, 0.01)).toBe(true);
  });

  it('merges Lessons 1 through 4 into a single deduplicated Adaptive Sprint', () => {
    const catalog = buildFullCurriculumCatalog();
    const grade12 = catalog.find((g) => g.gradeCode === '12')!;

    const combined = buildAdaptiveSprintPack(
      grade12,
      ['c12-b1', 'c12-b2', 'c12-b3', 'c12-b4'],
      'month',
      'all'
    );
    expect(combined.essayExercises).toHaveLength(25);
    expect(combined.mcqQuestions).toHaveLength(20);
    expect(combined.trueFalseQuestions).toHaveLength(8);
    expect(combined.shortAnswerQuestions).toHaveLength(16);
  });

  it('contains zero raw markdown double-asterisk tokens anywhere in Lesson 4', () => {
    const serialized = JSON.stringify({
      units: buildGrade12Lesson4Units(),
      challenge: buildGrade12Lesson4Challenge(),
      pack: getRichLessonPracticePack('c12-b4'),
    });
    expect(serialized).not.toContain('**');
  });
});
