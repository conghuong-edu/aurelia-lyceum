import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import {
  MYTHOS_HEROES,
  OVERVIEW_CAMERA_POSE,
  animateMythosHeroNode,
  buildAllMythosHeroesGroup,
  createHeroCameraGlide,
  createOverviewCameraGlide,
  disposeHeroGroup,
  getHeroById,
  stepCameraGlide,
} from '@/modules/realm-engine';

describe('Step 12 — Procedural 3D Heroes & Smooth Camera Glide', () => {
  it('builds all 6 Three.js hero groups at their sanctuary world coordinates', () => {
    const { root, nodes } = buildAllMythosHeroesGroup(['badge_athena_aegis']);
    expect(nodes).toHaveLength(6);
    expect(root.children).toHaveLength(6);

    for (const node of nodes) {
      expect(node.group.position.x).toBeCloseTo(node.profile.worldPos.x, 4);
      expect(node.group.position.y).toBeCloseTo(node.profile.worldPos.y, 4);
      expect(node.group.position.z).toBeCloseTo(node.profile.worldPos.z, 4);

      let meshCount = 0;
      node.group.traverse((obj) => {
        if (obj instanceof THREE.Mesh) {
          meshCount += 1;
          expect(obj.userData.heroId).toBe(node.heroId);
        }
      });
      expect(meshCount).toBeGreaterThanOrEqual(8);
    }

    disposeHeroGroup(root);
  });

  it('animates hero float, prop sway, and selection halo cleanly without NaN', () => {
    const { root, nodes } = buildAllMythosHeroesGroup([]);
    const archNode = nodes.find((n) => n.heroId === 'archimedes');
    expect(archNode).toBeDefined();
    if (!archNode) return;

    animateMythosHeroNode(archNode, 2.5, true, true);
    expect(Number.isFinite(archNode.bodyGroup.position.y)).toBe(true);
    expect(archNode.haloMat.emissiveIntensity).toBeGreaterThan(1.0);
    expect(archNode.haloMesh.scale.x).toBeGreaterThan(1.05);

    animateMythosHeroNode(archNode, 3.0, false, false);
    expect(archNode.haloMesh.scale.x).toBe(1.0);

    disposeHeroGroup(root);
  });

  it('glides camera position and OrbitControls target smoothly to a hero and stops automatically', () => {
    const hero = getHeroById('euclid');
    const glide = createHeroCameraGlide(hero);
    const camPos = new THREE.Vector3(0, 15, 26);
    const lookTarget = new THREE.Vector3(0, 1.5, -4);

    let steps = 0;
    while (glide.active && steps < 200) {
      stepCameraGlide(glide, camPos, lookTarget, 0.05);
      steps += 1;
    }

    expect(glide.active).toBe(false);
    expect(steps).toBeLessThan(200);
    expect(camPos.x).toBeCloseTo(hero.cameraFocusPos.x, 3);
    expect(camPos.y).toBeCloseTo(hero.cameraFocusPos.y, 3);
    expect(camPos.z).toBeCloseTo(hero.cameraFocusPos.z, 3);
    const heroCenter = new THREE.Vector3(hero.worldPos.x, hero.worldPos.y + 1.5, hero.worldPos.z);
    const focusPos = new THREE.Vector3(hero.cameraFocusPos.x, hero.cameraFocusPos.y, hero.cameraFocusPos.z);
    const forward = new THREE.Vector3().subVectors(heroCenter, focusPos).normalize();
    const right = new THREE.Vector3().crossVectors(forward, new THREE.Vector3(0, 1, 0)).normalize();
    const expectedLookAt = heroCenter.clone().addScaledVector(right, 1.35);

    expect(lookTarget.x).toBeCloseTo(expectedLookAt.x, 3);
    expect(lookTarget.y).toBeCloseTo(expectedLookAt.y, 3);
    expect(lookTarget.z).toBeCloseTo(expectedLookAt.z, 3);
  });

  it('supports returning smoothly to the 3-sanctuary overview pose', () => {
    const glide = createOverviewCameraGlide();
    const camPos = new THREE.Vector3(-22, 4, -3);
    const lookTarget = new THREE.Vector3(-19, 2, -8);

    for (let i = 0; i < 180 && glide.active; i += 1) {
      stepCameraGlide(glide, camPos, lookTarget, 0.05);
    }

    expect(glide.active).toBe(false);
    expect(camPos.x).toBeCloseTo(OVERVIEW_CAMERA_POSE.position.x, 2);
    expect(camPos.y).toBeCloseTo(OVERVIEW_CAMERA_POSE.position.y, 2);
    expect(camPos.z).toBeCloseTo(OVERVIEW_CAMERA_POSE.position.z, 2);
  });

  it('maps every MythosHeroProfile to a distinct propType', () => {
    const props = new Set(MYTHOS_HEROES.map((h) => h.propType));
    expect(props.size).toBe(6);
  });
});
