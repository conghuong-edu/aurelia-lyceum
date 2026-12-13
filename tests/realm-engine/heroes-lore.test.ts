import { describe, expect, it } from 'vitest';
import {
  MYTHOS_HEROES,
  buildHeroNarrationScript,
  computeHeroBadgeSummary,
  evaluateHeroTrial,
  getHeroById,
  getHeroesByZone,
  stripLatexForSpeech,
} from '@/modules/realm-engine';

describe('Step 11 — Phase 2 Mythos Heroes Lore & Badge Engine', () => {
  it('defines exactly 6 heroes distributed evenly (2 per sanctuary)', () => {
    expect(MYTHOS_HEROES).toHaveLength(6);
    expect(getHeroesByZone('lyceum')).toHaveLength(2);
    expect(getHeroesByZone('alexandria')).toHaveLength(2);
    expect(getHeroesByZone('atlantis')).toHaveLength(2);

    const ids = new Set(MYTHOS_HEROES.map((h) => h.id));
    expect(ids).toEqual(
      new Set(['athena', 'pythagoras', 'euclid', 'eratosthenes', 'poseidon', 'archimedes'])
    );
  });

  it('provides 3 bilingual chapters and valid escaped KaTeX without broken backslashes', () => {
    for (const hero of MYTHOS_HEROES) {
      expect(hero.chapters).toHaveLength(3);
      expect(hero.chapters[0].kind).toBe('myth_battle');
      expect(hero.chapters[1].kind).toBe('ancient_math');
      expect(hero.chapters[1].formulaTex).toBeTruthy();
      expect(hero.chapters[2].kind).toBe('badge_trial');
      expect(hero.trial.optionsVi).toHaveLength(4);
      expect(hero.trial.optionsEn).toHaveLength(4);

      const combined = JSON.stringify(hero);
      expect(combined).not.toMatch(/(?<![\\a-zA-Z])(?:d?frac|sqrt)\{/);
    }
  });

  it('evaluates hero badge trials accurately', () => {
    const arch = getHeroById('archimedes');
    const ok = evaluateHeroTrial('archimedes', arch.trial.correctIndex);
    expect(ok.passed).toBe(true);
    expect(ok.badgeId).toBe('badge_archimedes_sphere');

    const wrong = evaluateHeroTrial('archimedes', (arch.trial.correctIndex + 1) % 4);
    expect(wrong.passed).toBe(false);
  });

  it('computes badge collection progress across all 6 heroes', () => {
    const empty = computeHeroBadgeSummary([]);
    expect(empty.unlockedCount).toBe(0);
    expect(empty.progressPercent).toBe(0);
    expect(empty.allUnlocked).toBe(false);

    const half = computeHeroBadgeSummary([
      'badge_athena_aegis',
      'badge_euclid_elements',
      'badge_archimedes_sphere',
    ]);
    expect(half.unlockedCount).toBe(3);
    expect(half.progressPercent).toBe(50);

    const all = computeHeroBadgeSummary(MYTHOS_HEROES.map((h) => h.badgeId));
    expect(all.allUnlocked).toBe(true);
    expect(all.progressPercent).toBe(100);
  });

  it('strips KaTeX markup into natural spoken text for Web Speech API (0 VND)', () => {
    const spokenVi = stripLatexForSpeech('Chu vi $C = \\frac{360}{7} \\approx 51$ và $\\sqrt{2}$.', 'vi');
    expect(spokenVi).toContain('phần');
    expect(spokenVi).toContain('xấp xỉ');
    expect(spokenVi).toContain('căn bậc hai của 2');
    expect(spokenVi).not.toContain('$');

    const scriptEn = buildHeroNarrationScript(getHeroById('pythagoras'), 2, 'en');
    expect(scriptEn).toContain('Pythagoras');
    expect(scriptEn).not.toContain('\\');
  });
});
