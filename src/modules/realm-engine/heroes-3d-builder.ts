import * as THREE from 'three';
import { MYTHOS_HEROES, type HeroId, type MythosHeroProfile } from './heroes-lore';
import type { ArchitectureZone, WorldCoords3D } from './types';

export type HeroPosture = 'working' | 'resting' | 'moving';

export const SANCTUARY_STATION_ANCHORS: Record<ArchitectureZone, [WorldCoords3D, WorldCoords3D]> = {
  lyceum: [
    { x: -3.2, y: 0, z: 6.4 },
    { x: 3.2, y: 0, z: 6.4 },
  ],
  alexandria: [
    { x: 12.8, y: 1, z: -7.4 },
    { x: 19.2, y: 1, z: -7.4 },
  ],
  atlantis: [
    { x: -19.2, y: 0.5, z: -8.2 },
    { x: -12.8, y: 0.5, z: -8.2 },
  ],
};

export interface HeroNode3D {
  heroId: HeroId;
  profile: MythosHeroProfile;
  group: THREE.Group;
  bodyGroup: THREE.Group;
  propGroup: THREE.Group;
  benchMesh: THREE.Mesh;
  haloMesh: THREE.Mesh;
  haloMat: THREE.MeshStandardMaterial;
  badgeBeacon: THREE.Mesh;
  baseY: number;
  phaseOffset: number;
  targetWorldPos: THREE.Vector3;
  posture: HeroPosture;
}

export function getHeroStationPosition(zone: ArchitectureZone, order: number): WorldCoords3D {
  const slots = SANCTUARY_STATION_ANCHORS[zone];
  const slot = slots[order % 2];
  // Slight deterministic offset if multiple heroes relocate to the same sanctuary
  const ringOffset = Math.floor((order - 1) / 2) * 0.55;
  return {
    x: slot.x + (order % 2 === 0 ? ringOffset : -ringOffset),
    y: slot.y,
    z: slot.z + (ringOffset > 0 ? 0.65 : 0),
  };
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
      const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 2.35, 8), goldMat);
      shaft.position.set(0.55, 1.35, 0.12);
      const tip = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.34, 6), accentMat);
      tip.position.set(0.55, 2.65, 0.12);

      const shield = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.46, 0.08, 18), goldMat);
      shield.rotation.x = Math.PI / 2;
      shield.position.set(-0.52, 1.32, 0.25);
      const boss = new THREE.Mesh(new THREE.OctahedronGeometry(0.14, 0), accentMat);
      boss.position.set(-0.52, 1.32, 0.33);

      const crest = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.055, 8, 18, Math.PI), goldMat);
      crest.position.set(0, 2.24, 0);
      crest.rotation.y = Math.PI / 2;

      prop.add(shaft, tip, shield, boss, crest);
      break;
    }

    case 'lyre_triangle': {
      const lyreFrame = new THREE.Mesh(new THREE.TorusGeometry(0.26, 0.035, 8, 20, Math.PI * 1.4), goldMat);
      lyreFrame.position.set(-0.5, 1.4, 0.22);
      lyreFrame.rotation.z = Math.PI * 0.8;
      const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.44, 6), goldMat);
      bar.rotation.z = Math.PI / 2;
      bar.position.set(-0.5, 1.64, 0.22);

      const tri = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.45, 3), accentMat);
      tri.position.set(0.55, 1.75, 0.15);

      prop.add(lyreFrame, bar, tri);
      break;
    }

    case 'compass_scroll': {
      const scrollBody = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.56, 12), glassMat);
      scrollBody.rotation.z = Math.PI / 3;
      scrollBody.position.set(-0.48, 1.35, 0.24);
      const capL = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.06, 12), goldMat);
      capL.rotation.z = Math.PI / 3;
      capL.position.set(-0.72, 1.21, 0.24);
      const capR = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.06, 12), goldMat);
      capR.rotation.z = Math.PI / 3;
      capR.position.set(-0.24, 1.49, 0.24);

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
      const orbGroup = new THREE.Group();
      orbGroup.position.set(0.58, 1.65, 0.18);
      const ringA = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.028, 8, 24), goldMat);
      const ringB = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.028, 8, 24), accentMat);
      ringB.rotation.y = Math.PI / 2;
      const earthCore = new THREE.Mesh(new THREE.SphereGeometry(0.14, 12, 12), accentMat);
      orbGroup.add(ringA, ringB, earthCore);

      const sun = new THREE.Mesh(new THREE.OctahedronGeometry(0.16, 0), goldMat);
      sun.position.set(-0.54, 1.78, 0.15);

      prop.add(orbGroup, sun);
      break;
    }

    case 'trident_wave': {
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

      const waveRing = new THREE.Mesh(new THREE.TorusGeometry(0.95, 0.04, 8, 28), accentMat);
      waveRing.rotation.x = Math.PI / 2;
      waveRing.position.y = 0.28;

      prop.add(shaft, crossbar, prongMid, prongL, prongR, waveRing);
      break;
    }

    case 'lever_sphere': {
      const cyl = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.56, 18), glassMat);
      cyl.position.set(0.58, 1.66, 0.18);
      const sph = new THREE.Mesh(new THREE.SphereGeometry(0.24, 14, 14), goldMat);
      sph.position.set(0.58, 1.66, 0.18);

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

  // Classical marble resting bench (visible behind hero when resting/idle)
  const benchMesh = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.34, 0.42), marbleMat);
  benchMesh.position.set(0, 0.4, -0.22);
  group.add(benchMesh);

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

  const propGroup = buildHeroProp(profile, goldMat, accentMat, glassMat);
  bodyGroup.add(propGroup);
  group.add(bodyGroup);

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
    benchMesh,
    haloMesh,
    haloMat,
    badgeBeacon,
    baseY: profile.worldPos.y,
    phaseOffset: profile.order * 1.05,
    targetWorldPos: new THREE.Vector3(profile.worldPos.x, profile.worldPos.y, profile.worldPos.z),
    posture: 'resting',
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

export function setHeroDestinationZone(node: HeroNode3D, zone: ArchitectureZone): WorldCoords3D {
  const dest = getHeroStationPosition(zone, node.profile.order);
  node.targetWorldPos.set(dest.x, dest.y, dest.z);
  return dest;
}

/**
 * Animates hero posture:
 * - working (selected): stands tall, glowing halo, active prop motion
 * - resting (idle): sits calmly on the marble bench (lowered center of mass)
 * - moving (relocating between sanctuaries): glides smoothly along an arc
 */
export function animateMythosHeroNode(
  node: HeroNode3D,
  elapsedSec: number,
  isSelected: boolean,
  isBadgeUnlocked: boolean
): void {
  const distToTarget = node.group.position.distanceTo(node.targetWorldPos);
  const isMoving = distToTarget > 0.08;

  if (isMoving) {
    node.posture = 'moving';
    node.group.position.lerp(node.targetWorldPos, 0.06);
    node.bodyGroup.position.y = 0.14 + Math.abs(Math.sin(elapsedSec * 6)) * 0.12;
    node.bodyGroup.scale.y = 1.0;
    node.benchMesh.visible = false;
  } else if (isSelected) {
    node.posture = 'working';
    const wave = Math.sin(elapsedSec * 2.2 + node.phaseOffset);
    node.bodyGroup.position.y = 0.04 + wave * 0.05;
    node.bodyGroup.scale.y = 1.0;
    node.benchMesh.visible = false;
  } else {
    // Resting / seated on marble bench
    node.posture = 'resting';
    node.bodyGroup.position.y = -0.28 + Math.sin(elapsedSec * 1.1 + node.phaseOffset) * 0.015;
    node.bodyGroup.scale.y = 0.86;
    node.benchMesh.visible = true;
  }

  node.propGroup.rotation.y = isSelected
    ? Math.sin(elapsedSec * 1.6 + node.phaseOffset) * 0.24
    : Math.sin(elapsedSec * 0.6 + node.phaseOffset) * 0.06;

  node.badgeBeacon.position.y =
    (node.posture === 'resting' ? 2.55 : 2.95) + Math.cos(elapsedSec * 2.4 + node.phaseOffset) * 0.08;
  node.badgeBeacon.rotation.y = elapsedSec * (isSelected ? 2.4 : 0.9);

  const haloScale = isSelected || isMoving ? 1.16 + 0.06 * Math.sin(elapsedSec * 4) : 1.0;
  node.haloMesh.scale.set(haloScale, haloScale, 1);
  node.haloMat.emissiveIntensity = isSelected || isMoving ? 1.35 : isBadgeUnlocked ? 0.85 : 0.28;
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
