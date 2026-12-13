import { describe, expect, it } from 'vitest';
import {
  PERIODIC_MILESTONES,
  buildFullCurriculumCatalog,
  toYouTubeEmbedUrl,
} from '@/modules/knowledge-tree/learning-path-engine';

describe('Step 18 — Knowledge Tree (Grades 1..12 + University) & Learning Paths', () => {
  it('builds complete catalog spanning Grades 1 to 12 plus University', () => {
    const catalog = buildFullCurriculumCatalog();
    expect(catalog.length).toBe(13);
    expect(catalog[0].gradeCode).toBe('1');
    expect(catalog[11].gradeCode).toBe('12');
    expect(catalog[12].gradeCode).toBe('uni');
    expect(catalog[11].chapters.length).toBe(6);
    expect(catalog[10].chapters.length).toBe(9);
  });

  it('includes all periodic challenge milestones (week, month, GHK1..CN)', () => {
    const codes = PERIODIC_MILESTONES.map((m) => m.code);
    expect(codes).toEqual(['week', 'month', 'ghk1', 'chk1', 'ghk2', 'chk2', 'cn']);
  });

  it('converts YouTube watch, short, and share URLs into safe embed URLs', () => {
    expect(toYouTubeEmbedUrl('https://www.youtube.com/watch?v=dQw4w9WgXcQ')).toBe(
      'https://www.youtube.com/embed/dQw4w9WgXcQ'
    );
    expect(toYouTubeEmbedUrl('https://youtu.be/dQw4w9WgXcQ')).toBe(
      'https://www.youtube.com/embed/dQw4w9WgXcQ'
    );
    expect(toYouTubeEmbedUrl('https://example.com/video.mp4')).toBeNull();
  });
});
