import { describe, expect, it } from 'vitest';
import { resolvePostLoginRedirect } from '@/lib/auth/rbac';
import {
  buildGrade12Chapter1ChallengeSpec,
  buildGrade12Lesson1Units,
  buildGrade12Lesson5Units,
} from '@/modules/knowledge-tree/learning-path-engine';

describe('Step 35 — Smart Role Redirect & Grade 12 Chapter 1 Supabase Payload', () => {
  it('routes each role to its smart default home when no explicit next path is passed', () => {
    expect(resolvePostLoginRedirect('admin')).toBe('/olympus');
    expect(resolvePostLoginRedirect('teacher')).toBe('/lyceum');
    expect(resolvePostLoginRedirect('student')).toBe('/lyceum/knowledge-tree');
    expect(resolvePostLoginRedirect('guest')).toBe('/');
  });

  it('prevents non-admins from redirecting into /olympus or /admin via next param', () => {
    expect(resolvePostLoginRedirect('student', '/olympus')).toBe('/lyceum/knowledge-tree');
    expect(resolvePostLoginRedirect('student', '/admin')).toBe('/lyceum/knowledge-tree');
    expect(resolvePostLoginRedirect('teacher', '/olympus')).toBe('/lyceum');
    expect(resolvePostLoginRedirect('admin', '/olympus/taxonomy-studio')).toBe(
      '/olympus/taxonomy-studio'
    );
  });

  it('allows valid shared routes as explicit next target for students and teachers', () => {
    expect(resolvePostLoginRedirect('student', '/agora')).toBe('/agora');
    expect(resolvePostLoginRedirect('student', '/lyceum/knowledge-tree')).toBe(
      '/lyceum/knowledge-tree'
    );
    expect(resolvePostLoginRedirect('teacher', '/journal')).toBe('/journal');
  });

  it('serializes Grade 12 Chapter 1 units and review challenge cleanly for Supabase JSONB', () => {
    const payload = JSON.stringify({
      l1: buildGrade12Lesson1Units(),
      l5: buildGrade12Lesson5Units(),
      ch1: buildGrade12Chapter1ChallengeSpec(),
    });
    expect(payload.length).toBeGreaterThan(2000);
  });
});
