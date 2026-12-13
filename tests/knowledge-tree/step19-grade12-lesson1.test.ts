import { describe, expect, it } from 'vitest';
import {
  buildFullCurriculumCatalog,
  buildGrade12Lesson1Challenge,
  buildGrade12Lesson1Units,
} from '@/modules/knowledge-tree/learning-path-engine';

describe('Step 19-20 — Complete Grade 12 Lesson 1 (6 Problem Types, SVG Visuals & 5-Q Challenge)', () => {
  it('provides all 6 problem types spanning SGK pages 5-14 with SVG visual IDs', () => {
    const units = buildGrade12Lesson1Units();
    expect(units).toHaveLength(6);
    expect(units[2].examples.length).toBeGreaterThanOrEqual(4);
    expect(units[3].examples.length).toBeGreaterThanOrEqual(4);
    expect(units[4].examples.length).toBeGreaterThanOrEqual(1);
    expect(units[5].examples.length).toBeGreaterThanOrEqual(3);

    const visualIds = units.flatMap((u) => u.examples.map((ex) => ex.svgVisualId).filter(Boolean));
    expect(visualIds).toContain('g12-b1-h18-quartic');
    expect(visualIds).toContain('g12-b1-h19-cubic');
    expect(visualIds).toContain('g12-b1-h110-xcubed');
    expect(visualIds).toContain('g12-b1-bbt-vd6');
    expect(visualIds).toContain('g12-b1-bbt-vd7');
    expect(visualIds).toContain('g12-b1-h113-fprime');
    expect(visualIds).toContain('g12-b1-vd2-projectile');
    expect(visualIds).toContain('g12-b1-b15-population');
    expect(visualIds).toContain('g12-b1-b19-logistic');
  });

  it('contains zero raw markdown double-asterisk tokens across all 6 units and challenge', () => {
    const serialized = JSON.stringify({
      units: buildGrade12Lesson1Units(),
      challenge: buildGrade12Lesson1Challenge(),
    });
    expect(serialized).not.toContain('**');
  });

  it('wires all 6 units and 5-question challenge into the full curriculum catalog', () => {
    const catalog = buildFullCurriculumCatalog();
    const grade12 = catalog.find((g) => g.gradeCode === '12');
    const lesson1 = grade12?.chapters[0]?.lessons[0];
    expect(lesson1?.id).toBe('c12-b1');
    expect(lesson1?.units).toHaveLength(6);
    expect(lesson1?.lessonChallenge.questions).toHaveLength(5);
  });
});
