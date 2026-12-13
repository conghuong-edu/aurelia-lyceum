import { describe, expect, it } from 'vitest';
import { buildFullCurriculumCatalog } from '@/modules/knowledge-tree/learning-path-engine';
import { getRichChapterReviewPack } from '@/modules/knowledge-tree/adaptive-sprint-engine';
import { isShortAnswerCorrect } from '@/modules/knowledge-tree/grade12-week1-challenge';

describe('Step 29 — Complete Grade 12 End-of-Chapter I Review (Bài 1.30 -> 1.46)', () => {
  it('contains all 10 textbook MCQ items (1.30 -> 1.39) with verified answers and SVG figures', () => {
    const pack = getRichChapterReviewPack('c12-ch1');
    expect(pack).not.toBeNull();
    expect(pack!.mcqQuestions).toHaveLength(10);
    expect(pack!.mcqQuestions.map((q) => q.id)).toEqual([
      'c1-rev-130',
      'c1-rev-131',
      'c1-rev-132',
      'c1-rev-133',
      'c1-rev-134',
      'c1-rev-135',
      'c1-rev-136',
      'c1-rev-137',
      'c1-rev-138',
      'c1-rev-139',
    ]);

    // Verify exact answer keys for 1.30 -> 1.39 (B, A, D, C, B, B, D, D, B, D)
    expect(pack!.mcqQuestions.map((q) => q.correctIndex)).toEqual([
      1, 0, 3, 2, 1, 1, 3, 3, 1, 3,
    ]);

    // Verify SVG figures attached directly beside prompts of 1.37, 1.38, 1.39
    expect(pack!.mcqQuestions[7].promptSvgVisualId).toBe('g12-c1-bbt-137');
    expect(pack!.mcqQuestions[8].promptSvgVisualId).toBe('g12-c1-h137-138');
    expect(pack!.mcqQuestions[9].promptSvgVisualId).toBe('g12-c1-h138-139');
  });

  it('contains all 7 textbook Essay exercises (1.40 -> 1.46) with prompt/solution SVG split', () => {
    const pack = getRichChapterReviewPack('c12-ch1')!;
    expect(pack.essayExercises.map((e) => e.code)).toEqual([
      'Bài 1.40',
      'Bài 1.41',
      'Bài 1.42',
      'Bài 1.43',
      'Bài 1.44',
      'Bài 1.45',
      'Bài 1.46',
    ]);

    const b144 = pack.essayExercises.find((e) => e.code === 'Bài 1.44');
    const b146 = pack.essayExercises.find((e) => e.code === 'Bài 1.46');
    expect(b144?.promptSvgVisualIds).toEqual(['g12-c1-h139-lens-only']);
    expect(b144?.svgVisualIds).toEqual(['g12-c1-144-bbt']);
    expect(b146?.promptSvgVisualIds).toEqual(['g12-c1-h140-cable-only']);
    expect(b146?.svgVisualIds).toEqual(['g12-c1-146-cost']);
  });

  it('wires Chapter I challenge into the full catalog and grades short answers accurately', () => {
    const catalog = buildFullCurriculumCatalog();
    const ch1 = catalog.find((g) => g.gradeCode === '12')!.chapters[0];
    expect(ch1.chapterChallenge.questions).toHaveLength(10);

    expect(isShortAnswerCorrect('1,25', 1.25, 0.01)).toBe(true);
    expect(isShortAnswerCorrect('12', 12, 0.01)).toBe(true);
    expect(isShortAnswerCorrect('2047', 2047, 0.5)).toBe(true);
    expect(isShortAnswerCorrect('460', 460, 0.01)).toBe(true);
  });

  it('contains zero raw markdown double-asterisk tokens anywhere in Chapter I review', () => {
    const serialized = JSON.stringify(getRichChapterReviewPack('c12-ch1'));
    expect(serialized).not.toContain('**');
  });
});
