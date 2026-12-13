import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();

function writeFile(relPath, content) {
    const fullPath = path.join(ROOT, relPath);
    fs.mkdirSync(path.dirname(fullPath), { recursive: true });
    fs.writeFileSync(fullPath, content.replace(/\r\n/g, '\n'), 'utf8');
    console.log('[WRITE]', relPath);
}

// ============================================================================
// 1. SRC/MODULES/REALM-ENGINE/HEROES-3D-BUILDER.TS (6 PROCEDURAL THREE.JS HEROES)
// ============================================================================
writeFile(
    'src/modules/realm-engine/heroes-3d-builder.ts',
    `import * as THREE from 'three';
import { MYTHOS_HEROES, type HeroId, type MythosHeroProfile } from './heroes-lore';

export interface HeroNode3D {
  heroId: HeroId;
  profile: MythosHeroProfile;
  group: THREE.Group;
  bodyGroup: THREE.Group;
  propGroup: THREE.Group;
  haloMesh: THREE.Mesh;
  haloMat: THREE.MeshStandardMaterial;
  badgeBeacon: THREE.Mesh;
  baseY: number;
  phaseOffset: number;
}

function tagHeroIdRecursive(obj: THREE.Object3D, heroId: HeroId): void {
  obj.userData.heroId = heroId;
  for (const child of obj.children) {
    tagHeroIdRecursive(child, heroId);
  }
}

function buildHeroProp(
  profile: MythosHeroProfile,
  goldMat: THREE.Material,
  accentMat: THREE.Material,
  glassMat: THREE.Material
): THREE.Group {
  const prop = new THREE.Group();

  switch (profile.propType) {
    case 'aegis_spear': {
      // Spear in right hand
      const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 2.35, 8), goldMat);
      shaft.position.set(0.55, 1.35, 0.12);
      const tip = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.34, 6), accentMat);
      tip.position.set(0.55, 2.65, 0.12);

      // Aegis shield on left side
      const shield = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.46, 0.08, 18), goldMat);
      shield.rotation.x = Math.PI / 2;
      shield.position.set(-0.52, 1.32, 0.25);
      const boss = new THREE.Mesh(new THREE.OctahedronGeometry(0.14, 0), accentMat);
      boss.position.set(-0.52, 1.32, 0.33);

      // Corinthian crest above head
      const crest = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.055, 8, 18, Math.PI), goldMat);
      crest.position.set(0, 2.24, 0);
      crest.rotation.y = Math.PI / 2;

      prop.add(shaft, tip, shield, boss, crest);
      break;
    }

    case 'lyre_triangle': {
      // Golden lyre held on left
      const lyreFrame = new THREE.Mesh(new THREE.TorusGeometry(0.26, 0.035, 8, 20, Math.PI * 1.4), goldMat);
      lyreFrame.position.set(-0.5, 1.4, 0.22);
      lyreFrame.rotation.z = Math.PI * 0.8;
      const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.44, 6), goldMat);
      bar.rotation.z = Math.PI / 2;
      bar.position.set(-0.5, 1.64, 0.22);

      // Floating golden right-triangle emblem above right side
      const tri = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.45, 3), accentMat);
      tri.position.set(0.55, 1.75, 0.15);

      prop.add(lyreFrame, bar, tri);
      break;
    }

    case 'compass_scroll': {
      // Scroll of Elements
      const scrollBody = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.56, 12), glassMat);
      scrollBody.rotation.z = Math.PI / 3;
      scrollBody.position.set(-0.48, 1.35, 0.24);
      const capL = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.06, 12), goldMat);
      capL.rotation.z = Math.PI / 3;
      capL.position.set(-0.72, 1.21, 0.24);
      const capR = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.06, 12), goldMat);
      capR.rotation.z = Math.PI / 3;
      capR.position.set(-0.24, 1.49, 0.24);

      // Geometric dividers (compass A-frame)
      const leg1 = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.012, 0.72, 6), goldMat);
      leg1.position.set(0.46, 1.56, 0.16);
      leg1.rotation.z = 0.24;
      const leg2 = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.012, 0.72, 6), goldMat);
      leg2.position.set(0.64, 1.56, 0.16);
      leg2.rotation.z = -0.24;
      const pivot = new THREE.Mesh(new THREE.SphereGeometry(0.06, 10, 10), accentMat);
      pivot.position.set(0.55, 1.9, 0.16);

      prop.add(scrollBody, capL, capR, leg1, leg2, pivot);
      break;
    }

    case 'armillary_sun': {
      // Armillary sphere hovering on right
      const orbGroup = new THREE.Group();
      orbGroup.position.set(0.58, 1.65, 0.18);
      const ringA = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.028, 8, 24), goldMat);
      const ringB = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.028, 8, 24), accentMat);
      ringB.rotation.y = Math.PI / 2;
      const earthCore = new THREE.Mesh(new THREE.SphereGeometry(0.14, 12, 12), accentMat);
      orbGroup.add(ringA, ringB, earthCore);

      // Solstice sun disc on left
      const sun = new THREE.Mesh(new THREE.OctahedronGeometry(0.16, 0), goldMat);
      sun.position.set(-0.54, 1.78, 0.15);

      prop.add(orbGroup, sun);
      break;
    }

    case 'trident_wave': {
      // Trident shaft + 3 prongs
      const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.038, 2.3, 8), goldMat);
      shaft.position.set(0.56, 1.35, 0.12);
      const crossbar = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.06, 0.06), goldMat);
      crossbar.position.set(0.56, 2.46, 0.12);
      const prongMid = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.42, 6), accentMat);
      prongMid.position.set(0.56, 2.74, 0.12);
      const prongL = new THREE.Mesh(new THREE.ConeGeometry(0.045, 0.34, 6), accentMat);
      prongL.position.set(0.36, 2.66, 0.12);
      const prongR = new THREE.Mesh(new THREE.ConeGeometry(0.045, 0.34, 6), accentMat);
      prongR.position.set(0.76, 2.66, 0.12);

      // Concentric wave torus around feet
      const waveRing = new THREE.Mesh(new THREE.TorusGeometry(0.95, 0.04, 8, 28), accentMat);
      waveRing.rotation.x = Math.PI / 2;
      waveRing.position.y = 0.28;

      prop.add(shaft, crossbar, prongMid, prongL, prongR, waveRing);
      break;
    }

    case 'lever_sphere': {
      // Sphere circumscribed in translucent cylinder (Archimedes tomb emblem)
      const cyl = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.56, 18), glassMat);
      cyl.position.set(0.58, 1.66, 0.18);
      const sph = new THREE.Mesh(new THREE.SphereGeometry(0.24, 14, 14), goldMat);
      sph.position.set(0.58, 1.66, 0.18);

      // Lever beam + fulcrum on left
      const fulcrum = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.24, 3), accentMat);
      fulcrum.position.set(-0.56, 1.24, 0.2);
      const beam = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.05, 0.06), goldMat);
      beam.position.set(-0.56, 1.4, 0.2);
      beam.rotation.z = 0.18;

      prop.add(cyl, sph, fulcrum, beam);
      break;
    }
  }

  return prop;
}

export function buildMythosHeroNode(
  profile: MythosHeroProfile,
  isBadgeUnlocked = false
): HeroNode3D {
  const group = new THREE.Group();
  group.name = 'hero_' + profile.id;
  group.position.set(profile.worldPos.x, profile.worldPos.y, profile.worldPos.z);

  const marbleMat = new THREE.MeshStandardMaterial({
    color: '#E5DFD3',
    roughness: 0.6,
    metalness: 0.12,
  });
  const robeMat = new THREE.MeshStandardMaterial({
    color: profile.robeColor,
    roughness: 0.55,
    metalness: 0.2,
  });
  const goldMat = new THREE.MeshStandardMaterial({
    color: '#E6C24A',
    roughness: 0.3,
    metalness: 0.78,
    emissive: '#3D2E08',
    emissiveIntensity: 0.35,
  });
  const accentMat = new THREE.MeshStandardMaterial({
    color: profile.accentColor,
    roughness: 0.28,
    metalness: 0.65,
    emissive: profile.accentColor,
    emissiveIntensity: 0.35,
  });
  const skinMat = new THREE.MeshStandardMaterial({
    color: '#F1DEC8',
    roughness: 0.65,
    metalness: 0.05,
  });
  const glassMat = new THREE.MeshStandardMaterial({
    color: '#93C5FD',
    roughness: 0.15,
    metalness: 0.1,
    transparent: true,
    opacity: 0.38,
  });

  // Pedestal base
  const plinth = new THREE.Mesh(new THREE.CylinderGeometry(0.78, 0.92, 0.24, 20), marbleMat);
  plinth.position.y = 0.12;
  group.add(plinth);

  // Interactive halo ring around pedestal
  const haloMat = new THREE.MeshStandardMaterial({
    color: profile.accentColor,
    emissive: profile.accentColor,
    emissiveIntensity: isBadgeUnlocked ? 0.9 : 0.35,
    roughness: 0.25,
    metalness: 0.7,
  });
  const haloMesh = new THREE.Mesh(new THREE.TorusGeometry(0.96, 0.05, 10, 32), haloMat);
  haloMesh.rotation.x = Math.PI / 2;
  haloMesh.position.y = 0.26;
  group.add(haloMesh);

  // Stylized classical figure body
  const bodyGroup = new THREE.Group();
  const skirt = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.44, 1.05, 14), robeMat);
  skirt.position.y = 0.76;
  const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.26, 0.62, 14), robeMat);
  torso.position.y = 1.48;
  const sash = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.045, 8, 18), goldMat);
  sash.position.y = 1.46;
  sash.rotation.x = Math.PI / 3;
  const shoulders = new THREE.Mesh(new THREE.BoxGeometry(0.78, 0.18, 0.3), robeMat);
  shoulders.position.y = 1.72;
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.23, 14, 14), skinMat);
  head.position.y = 2.02;
  const laurel = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.03, 8, 18), goldMat);
  laurel.rotation.x = Math.PI / 2;
  laurel.position.y = 2.13;

  bodyGroup.add(skirt, torso, sash, shoulders, head, laurel);

  // Hero signature prop group
  const propGroup = buildHeroProp(profile, goldMat, accentMat, glassMat);
  bodyGroup.add(propGroup);
  group.add(bodyGroup);

  // Overhead floating beacon diamond (turns bright gold when badge unlocked)
  const beaconMat = new THREE.MeshStandardMaterial({
    color: isBadgeUnlocked ? '#E6C24A' : profile.accentColor,
    emissive: isBadgeUnlocked ? '#E6C24A' : profile.accentColor,
    emissiveIntensity: isBadgeUnlocked ? 1.1 : 0.4,
    roughness: 0.2,
    metalness: 0.8,
  });
  const badgeBeacon = new THREE.Mesh(new THREE.OctahedronGeometry(0.15, 0), beaconMat);
  badgeBeacon.position.y = 2.95;
  group.add(badgeBeacon);

  tagHeroIdRecursive(group, profile.id);

  return {
    heroId: profile.id,
    profile,
    group,
    bodyGroup,
    propGroup,
    haloMesh,
    haloMat,
    badgeBeacon,
    baseY: profile.worldPos.y,
    phaseOffset: profile.order * 1.05,
  };
}

export function buildAllMythosHeroesGroup(unlockedBadgeIds: string[] = []): {
  root: THREE.Group;
  nodes: HeroNode3D[];
} {
  const unlockedSet = new Set(unlockedBadgeIds);
  const root = new THREE.Group();
  root.name = 'aurelia_mythos_heroes';
  const nodes: HeroNode3D[] = [];

  for (const profile of MYTHOS_HEROES) {
    const node = buildMythosHeroNode(profile, unlockedSet.has(profile.badgeId));
    root.add(node.group);
    nodes.push(node);
  }

  return { root, nodes };
}

export function animateMythosHeroNode(
  node: HeroNode3D,
  elapsedSec: number,
  isSelected: boolean,
  isBadgeUnlocked: boolean
): void {
  const wave = Math.sin(elapsedSec * 1.9 + node.phaseOffset);
  node.bodyGroup.position.y = wave * 0.06;
  node.propGroup.rotation.y = Math.sin(elapsedSec * 0.9 + node.phaseOffset) * 0.14;

  node.badgeBeacon.position.y = 2.95 + Math.cos(elapsedSec * 2.4 + node.phaseOffset) * 0.1;
  node.badgeBeacon.rotation.y = elapsedSec * (isSelected ? 2.2 : 1.1);

  const haloScale = isSelected ? 1.16 + 0.06 * Math.sin(elapsedSec * 4) : 1.0;
  node.haloMesh.scale.set(haloScale, haloScale, 1);
  node.haloMat.emissiveIntensity = isSelected ? 1.35 : isBadgeUnlocked ? 0.85 : 0.32;
}

export function disposeHeroGroup(root: THREE.Object3D): void {
  root.traverse((obj) => {
    if (obj instanceof THREE.Mesh) {
      obj.geometry.dispose();
      if (Array.isArray(obj.material)) {
        for (const m of obj.material) m.dispose();
      } else {
        obj.material.dispose();
      }
    }
  });
}
`
);

// ============================================================================
// 2. SRC/MODULES/REALM-ENGINE/CAMERA-GLIDE.TS (SMOOTH FRAME-RATE-INDEPENDENT GLIDE)
// ============================================================================
writeFile(
    'src/modules/realm-engine/camera-glide.ts',
    `import * as THREE from 'three';
import type { MythosHeroProfile } from './heroes-lore';
import type { WorldCoords3D } from './types';

export interface CameraGlideState {
  active: boolean;
  targetPosition: THREE.Vector3;
  targetLookAt: THREE.Vector3;
  speed: number;
  epsilon: number;
}

export const OVERVIEW_CAMERA_POSE: { position: WorldCoords3D; lookAt: WorldCoords3D } = {
  position: { x: 0, y: 15, z: 26 },
  lookAt: { x: 0, y: 1.5, z: -4 },
};

export function createCameraGlide(
  position: WorldCoords3D,
  lookAt: WorldCoords3D,
  speed = 4.2
): CameraGlideState {
  return {
    active: true,
    targetPosition: new THREE.Vector3(position.x, position.y, position.z),
    targetLookAt: new THREE.Vector3(lookAt.x, lookAt.y, lookAt.z),
    speed,
    epsilon: 0.05,
  };
}

export function createHeroCameraGlide(hero: MythosHeroProfile): CameraGlideState {
  return createCameraGlide(hero.cameraFocusPos, hero.cameraLookAt, 4.5);
}

export function createOverviewCameraGlide(): CameraGlideState {
  return createCameraGlide(OVERVIEW_CAMERA_POSE.position, OVERVIEW_CAMERA_POSE.lookAt, 3.6);
}

export function stepCameraGlide(
  glide: CameraGlideState,
  cameraPosition: THREE.Vector3,
  controlsTarget: THREE.Vector3,
  deltaSec: number
): boolean {
  if (!glide.active) return false;

  const safeDelta = Math.max(0.001, Math.min(0.1, deltaSec));
  const alpha = 1 - Math.exp(-glide.speed * safeDelta);

  cameraPosition.lerp(glide.targetPosition, alpha);
  controlsTarget.lerp(glide.targetLookAt, alpha);

  const posDist = cameraPosition.distanceTo(glide.targetPosition);
  const lookDist = controlsTarget.distanceTo(glide.targetLookAt);

  if (posDist <= glide.epsilon && lookDist <= glide.epsilon) {
    cameraPosition.copy(glide.targetPosition);
    controlsTarget.copy(glide.targetLookAt);
    glide.active = false;
    return false;
  }

  return true;
}
`
);

// ============================================================================
// 3. EXPORT FROM SRC/MODULES/REALM-ENGINE/INDEX.TS (IDEMPOTENT)
// ============================================================================
const realmIndexPath = path.join(ROOT, 'src/modules/realm-engine/index.ts');
if (fs.existsSync(realmIndexPath)) {
    let idxSrc = fs.readFileSync(realmIndexPath, 'utf8');
    let changed = false;
    if (!idxSrc.includes('./heroes-3d-builder')) {
        idxSrc = idxSrc.trimEnd() + "\nexport * from './heroes-3d-builder';\n";
        changed = true;
    }
    if (!idxSrc.includes('./camera-glide')) {
        idxSrc = idxSrc.trimEnd() + "\nexport * from './camera-glide';\n";
        changed = true;
    }
    if (changed) {
        fs.writeFileSync(realmIndexPath, idxSrc, 'utf8');
        console.log('[PATCH] src/modules/realm-engine/index.ts');
    } else {
        console.log('[OK] src/modules/realm-engine/index.ts already updated');
    }
}

// ============================================================================
// 4. VITEST SUITE FOR STEP 12 (3D HEROES + CAMERA GLIDE)
// ============================================================================
writeFile(
    'tests/realm-engine/heroes-3d.test.ts',
    `import * as THREE from 'three';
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
    expect(lookTarget.x).toBeCloseTo(hero.cameraLookAt.x, 3);
    expect(lookTarget.z).toBeCloseTo(hero.cameraLookAt.z, 3);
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
`
);

console.log('\n=== HOAN TAT BOOTSTRAP STEP 12 (6 PROCEDURAL 3D HEROES & CAMERA GLIDE) ===');