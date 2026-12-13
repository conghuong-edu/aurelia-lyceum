import { describe, expect, it } from 'vitest';
import {
  buildGrade12Week1Challenge,
  isShortAnswerCorrect,
} from '@/modules/knowledge-tree/grade12-week1-challenge';

describe('Step 21 — Grade 12 Week 1 Challenge (Full Essay 1.1-1.9 + TF + SA + MCQ)', () => {
  it('covers all 9 end-of-lesson exercises (Bài 1.1 through Bài 1.9) with hints, solutions, and SVGs', () => {
    const pack = buildGrade12Week1Challenge();
    expect(pack.essayExercises).toHaveLength(9);
    expect(pack.essayExercises.map((e) => e.code)).toEqual([
      'Bài 1.1',
      'Bài 1.2',
      'Bài 1.3',
      'Bài 1.4',
      'Bài 1.5',
      'Bài 1.6',
      'Bài 1.7',
      'Bài 1.8',
      'Bài 1.9',
    ]);

    for (const ex of pack.essayExercises) {
      expect(ex.promptLines.length).toBeGreaterThanOrEqual(2);
      expect(ex.hints.length).toBeGreaterThanOrEqual(2);
      expect(ex.solutionLines.length).toBeGreaterThanOrEqual(4);
      expect((ex.svgVisualIds ?? []).length).toBeGreaterThanOrEqual(1);
    }
  });

  it('flags real-world and freehand-graph exercises (1.5, 1.6, 1.9) with Ctrl+V reminders', () => {
    const pack = buildGrade12Week1Challenge();
    const flaggedCodes = pack.essayExercises
      .filter((e) => e.needsCtrlVImage)
      .map((e) => e.code);
    expect(flaggedCodes).toEqual(['Bài 1.5', 'Bài 1.6', 'Bài 1.9']);
  });

  it('includes 2 True/False questions (4 statements each) and 4 Short Answer questions with decimal grading', () => {
    const pack = buildGrade12Week1Challenge();
    expect(pack.trueFalseQuestions).toHaveLength(2);
    for (const tf of pack.trueFalseQuestions) {
      expect(tf.statements).toHaveLength(4);
    }
    expect(pack.shortAnswerQuestions).toHaveLength(4);

    expect(isShortAnswerCorrect('19,25', 19.25)).toBe(true);
    expect(isShortAnswerCorrect('19.25', 19.25)).toBe(true);
    expect(isShortAnswerCorrect('1,61', 1.61, 0.02)).toBe(true);
    expect(isShortAnswerCorrect('2.0', 1.61, 0.02)).toBe(false);
  });

  it('contains zero raw markdown double-asterisk tokens anywhere in the Week 1 pack', () => {
    const serialized = JSON.stringify(buildGrade12Week1Challenge());
    expect(serialized).not.toContain('**');
  });
});
