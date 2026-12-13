import { describe, expect, it } from 'vitest';
import {
  buildMediaSlotKey,
  getDefaultLayoutForRole,
  getRoleDisplayLabel,
} from '@/modules/knowledge-tree/question-media-store';
import { buildGrade12Lesson1Units } from '@/modules/knowledge-tree/grade12-ch1-lesson1';
import { buildGrade12Week1Challenge } from '@/modules/knowledge-tree/grade12-week1-challenge';
import { buildGrade12Week2Challenge } from '@/modules/knowledge-tree/grade12-week2-challenge';
import { buildGrade12Lesson3PracticePack } from '@/modules/knowledge-tree/grade12-ch1-lesson3';
import { buildGrade12Lesson4PracticePack } from '@/modules/knowledge-tree/grade12-ch1-lesson4';

describe('Step 27 — Universal Ctrl+V Media Slots & Prompt-Beside-Figure Layout', () => {
  it('supports Ctrl+V media slots across Method, Examples, Practices, and Essays with side-by-side prompt default', () => {
    expect(buildMediaSlotKey('c12-b1-d1-sec-0', 'method')).toBe('c12-b1-d1-sec-0::method');
    expect(buildMediaSlotKey('g12-b1-d1-ex1', 'example-prompt')).toBe('g12-b1-d1-ex1::example-prompt');
    expect(buildMediaSlotKey('essay-1-1', 'essay-prompt')).toBe('essay-1-1::essay-prompt');
    expect(buildMediaSlotKey('essay-1-1', 'essay-solution')).toBe('essay-1-1::essay-solution');

    expect(getDefaultLayoutForRole('method')).toBe('side');
    expect(getDefaultLayoutForRole('prompt')).toBe('side');
    expect(getDefaultLayoutForRole('example-prompt')).toBe('side');
    expect(getDefaultLayoutForRole('essay-prompt')).toBe('side');
    expect(getDefaultLayoutForRole('explanation')).toBe('center');
    expect(getRoleDisplayLabel('method')).toBe('Phương pháp');
  });

  it('attaches prompt SVG figures directly beside graph-reading practice questions and essay prompts', () => {
    const lesson1Units = buildGrade12Lesson1Units();
    expect(lesson1Units[0].practices[0].promptSvgVisualId).toBe('g12-b1-h15-cubic');
    expect(lesson1Units[2].practices[0].promptSvgVisualId).toBe('g12-b1-h17-extrema');

    const w1 = buildGrade12Week1Challenge();
    const b11 = w1.essayExercises.find((e) => e.code === 'Bài 1.1');
    const b16 = w1.essayExercises.find((e) => e.code === 'Bài 1.6');
    expect(b11?.promptSvgVisualIds).toEqual(['g12-b1-h111-112-bt11']);
    expect(b16?.promptSvgVisualIds).toEqual(['g12-b1-h113-graph-only']);
    expect(b16?.svgVisualIds).toEqual(['g12-b1-h113-bbt-only']);

    const w2 = buildGrade12Week2Challenge();
    const b114 = w2.essayExercises.find((e) => e.code === 'Bài 1.14');
    expect(b114?.promptSvgVisualIds).toEqual(['g12-b2-h117-box-only']);
    expect(b114?.svgVisualIds).toEqual(['g12-b2-h117-bbt-only']);

    const b3 = buildGrade12Lesson3PracticePack();
    expect(b3.essayExercises[0].promptSvgVisualIds).toEqual(['g12-b3-h126-116']);

    const b4 = buildGrade12Lesson4PracticePack();
    const b125 = b4.essayExercises.find((e) => e.code === 'Bài 1.25');
    expect(b125?.promptSvgVisualIds).toEqual(['g12-b4-h133-circuit-only']);
    expect(b125?.svgVisualIds).toEqual(['g12-b4-125-graph-only']);
  });
});
