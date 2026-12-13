import { describe, expect, it } from 'vitest';
import {
  animateMythosHeroNode,
  buildAllMythosHeroesGroup,
  createHeroCameraGlide,
  disposeHeroGroup,
  getHeroById,
  setHeroDestinationZone,
} from '@/modules/realm-engine';

describe('Step 15 — Agent Postures (Stand/Sit/Move) & Rule-of-Thirds Framing', () => {
  it('switches hero posture between resting (seated) and working (standing)', () => {
    const { root, nodes } = buildAllMythosHeroesGroup([]);
    const poseidon = nodes.find((n) => n.heroId === 'poseidon');
    expect(poseidon).toBeDefined();
    if (!poseidon) return;

    // Idle -> seated on bench
    animateMythosHeroNode(poseidon, 1.0, false, false);
    expect(poseidon.posture).toBe('resting');
    expect(poseidon.benchMesh.visible).toBe(true);
    expect(poseidon.bodyGroup.position.y).toBeLessThan(0);

    // Selected -> standing tall & working
    animateMythosHeroNode(poseidon, 1.5, true, false);
    expect(poseidon.posture).toBe('working');
    expect(poseidon.benchMesh.visible).toBe(false);
    expect(poseidon.bodyGroup.position.y).toBeGreaterThanOrEqual(-0.02);

    disposeHeroGroup(root);
  });

  it('relocates an agent smoothly between sanctuaries', () => {
    const { root, nodes } = buildAllMythosHeroesGroup([]);
    const athena = nodes.find((n) => n.heroId === 'athena');
    expect(athena).toBeDefined();
    if (!athena) return;

    const dest = setHeroDestinationZone(athena, 'atlantis');
    expect(dest.x).toBeLessThan(-10);

    animateMythosHeroNode(athena, 2.0, true, false);
    expect(athena.posture).toBe('moving');
    expect(athena.benchMesh.visible).toBe(false);

    disposeHeroGroup(root);
  });

  it('applies Rule-of-Thirds camera lookAt offset so the 3D hero is not covered by right drawer', () => {
    const hero = getHeroById('poseidon');
    const glide = createHeroCameraGlide(hero);
    const dx = Math.abs(glide.targetLookAt.x - hero.worldPos.x);
    const dz = Math.abs(glide.targetLookAt.z - hero.worldPos.z);
    expect(dx + dz).toBeGreaterThan(0.5);
  });
});
