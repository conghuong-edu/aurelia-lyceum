import { describe, expect, it } from 'vitest';
import { WEATHER_MODES } from '@/i18n/AppProviders';
import {
  computeRealmUnlockChain,
  evaluateQuestionSet,
  getSanctuaryPack,
  getWeatherPreset,
  mergeStepCompletion,
  type RealmRecord,
} from '@/modules/realm-engine';

const SAMPLE_REALMS: RealmRecord[] = [
  {
    id: 'r1',
    slug: 'lyceum-courtyard',
    mythos_title_vi: 'Lyceum',
    mythos_title_en: 'Lyceum',
    architecture_zone: 'lyceum',
    unlock_rule: { min_mastery_score: 70 },
    sort_order: 1,
    is_demo_public: true,
  },
  {
    id: 'r2',
    slug: 'alexandria-lighthouse',
    mythos_title_vi: 'Alexandria',
    mythos_title_en: 'Alexandria',
    architecture_zone: 'alexandria',
    unlock_rule: { min_mastery_score: 70 },
    sort_order: 2,
    is_demo_public: true,
  },
  {
    id: 'r3',
    slug: 'atlantis-rings',
    mythos_title_vi: 'Atlantis',
    mythos_title_en: 'Atlantis',
    architecture_zone: 'atlantis',
    unlock_rule: { min_mastery_score: 70 },
    sort_order: 3,
    is_demo_public: true,
  },
];

describe('Aurelia Lyceum — 3D Realm Engine, 5 Weather Presets & 4-Step Mastery Loop', () => {
  it('provides complete lighting and atmosphere presets for all 5 ancient weather modes', () => {
    expect(WEATHER_MODES).toHaveLength(5);
    for (const mode of WEATHER_MODES) {
      const p = getWeatherPreset(mode);
      expect(p.mode).toBe(mode);
      expect(p.skyHex).toMatch(/^#[0-9A-F]{6}$/i);
      expect(p.sunIntensity).toBeGreaterThan(0);
      expect(p.particleCount).toBeGreaterThan(50);
    }
  });

  it('unlocks only the first sanctuary by default when no progress exists', () => {
    const chain = computeRealmUnlockChain(SAMPLE_REALMS, {});
    expect(chain[0].isUnlocked).toBe(true);
    expect(chain[0].isMastered).toBe(false);
    expect(chain[1].isUnlocked).toBe(false);
    expect(chain[2].isUnlocked).toBe(false);
  });

  it('keeps sanctuary 2 locked if sanctuary 1 scores 69% (below 70% threshold)', () => {
    const chain = computeRealmUnlockChain(SAMPLE_REALMS, {
      r1: { realmId: 'r1', masteryScore: 69, completedSteps: [1, 2, 3, 4], isUnlocked: true },
    });
    expect(chain[0].isMastered).toBe(false);
    expect(chain[1].isUnlocked).toBe(false);
  });

  it('unlocks sanctuary 2 immediately when sanctuary 1 completes step 4 with >= 70%', () => {
    const chain = computeRealmUnlockChain(SAMPLE_REALMS, {
      r1: { realmId: 'r1', masteryScore: 70, completedSteps: [1, 2, 3, 4], isUnlocked: true },
    });
    expect(chain[0].isMastered).toBe(true);
    expect(chain[1].isUnlocked).toBe(true);
    expect(chain[2].isUnlocked).toBe(false);
  });

  it('requires step 4 completion to master a sanctuary even if score is high', () => {
    const chain = computeRealmUnlockChain(SAMPLE_REALMS, {
      r1: { realmId: 'r1', masteryScore: 80, completedSteps: [1, 2, 3], isUnlocked: true },
    });
    expect(chain[0].isMastered).toBe(false);
    expect(chain[1].isUnlocked).toBe(false);
  });

  it('scores diagnostic and mastery test sets accurately', () => {
    const pack = getSanctuaryPack('lyceum');
    const answers: Record<string, number> = {};
    pack.masteryTest.forEach((q, idx) => {
      answers[q.id] = idx < 2 ? q.correctIndex : (q.correctIndex + 1) % 4;
    });
    const res = evaluateQuestionSet(pack.masteryTest, answers);
    expect(res.total).toBe(3);
    expect(res.correctCount).toBe(2);
    expect(res.scorePercent).toBe(67);
  });

  it('merges completed steps deterministically without duplicates', () => {
    expect(mergeStepCompletion([1, 2], 2)).toEqual([1, 2]);
    expect(mergeStepCompletion([3, 1], 2)).toEqual([1, 2, 3]);
    expect(mergeStepCompletion([1, 2, 3], 4)).toEqual([1, 2, 3, 4]);
  });
});
