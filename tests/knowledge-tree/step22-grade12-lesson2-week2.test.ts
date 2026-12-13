import { describe, expect, it } from 'vitest';
import {
  buildFullCurriculumCatalog,
  buildGrade12Lesson2Challenge,
  buildGrade12Lesson2Units,
} from '@/modules/knowledge-tree/learning-path-engine';
import { buildGrade12Week2Challenge } from '@/modules/knowledge-tree/grade12-week2-challenge';
import { isShortAnswerCorrect } from '@/modules/knowledge-tree/grade12-week1-challenge';
import {
  buildGrade12WeeklyRegistry,
  filterWeeklyChallenges,
} from '@/modules/knowledge-tree/weekly-challenge-registry';

describe('Step 22 — Grade 12 Lesson 2 (GTLN-GTNN), Week 2 Challenge & Weekly Filter', () => {
  it('wires 4 structured problem types and 5-question challenge into Grade 12 Lesson 2', () => {
    const units = buildGrade12Lesson2Units();
    expect(units).toHaveLength(4);
    expect(units[2].examples.length).toBeGreaterThanOrEqual(4);

    const catalog = buildFullCurriculumCatalog();
    const grade12 = catalog.find((g) => g.gradeCode === '12');
    const lesson2 = grade12?.chapters[0]?.lessons[1];
    expect(lesson2?.id).toBe('c12-b2');
    expect(lesson2?.units).toHaveLength(4);
    expect(lesson2?.lessonChallenge.questions).toHaveLength(5);
  });

  it('packs all 6 end-of-lesson exercises (Bài 1.10 -> 1.15) into Week 2 with 4 formats', () => {
    const pack = buildGrade12Week2Challenge();
    expect(pack.weekNumber).toBe(2);
    expect(pack.essayExercises.map((e) => e.code)).toEqual([
      'Bài 1.10',
      'Bài 1.11',
      'Bài 1.12',
      'Bài 1.13',
      'Bài 1.14',
      'Bài 1.15',
    ]);
    expect(pack.trueFalseQuestions).toHaveLength(2);
    expect(pack.shortAnswerQuestions).toHaveLength(4);

    expect(isShortAnswerCorrect('4,63', 4.63, 0.02)).toBe(true);
    expect(isShortAnswerCorrect('14.83', 14.83, 0.03)).toBe(true);
    expect(isShortAnswerCorrect('108', 108, 0.01)).toBe(true);
  });

  it('filters weekly challenges cleanly by semester, chapter, and search query', () => {
    const registry = buildGrade12WeeklyRegistry();
    expect(registry).toHaveLength(2);

    const byKeyword = filterWeeklyChallenges(registry, {
      semesterOrChapter: 'all',
      query: 'hình trụ',
    });
    expect(byKeyword).toHaveLength(1);
    expect(byKeyword[0].weekNumber).toBe(2);

    const byHk2 = filterWeeklyChallenges(registry, {
      semesterOrChapter: 'HK2',
      query: '',
    });
    expect(byHk2).toHaveLength(0);
  });

  it('contains zero raw markdown double-asterisk tokens across Lesson 2 and Week 2', () => {
    const serialized = JSON.stringify({
      units: buildGrade12Lesson2Units(),
      lessonChallenge: buildGrade12Lesson2Challenge(),
      week2: buildGrade12Week2Challenge(),
    });
    expect(serialized).not.toContain('**');
  });
});
