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
// 1. UPGRADE CAMERA-GLIDE.TS (RULE-OF-THIRDS OFFSET SO 3D HERO STAYS ON LEFT)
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

/**
 * Rule-of-Thirds offset: shifts camera lookAt slightly to the right of the hero
 * so the 3D hero is framed cleanly on the left 55% while the right drawer is open.
 */
export function createHeroCameraGlide(
  hero: MythosHeroProfile,
  currentWorldPos?: WorldCoords3D
): CameraGlideState {
  const basePos = currentWorldPos ?? hero.worldPos;
  const dx = hero.cameraFocusPos.x - hero.worldPos.x;
  const dy = hero.cameraFocusPos.y - hero.worldPos.y;
  const dz = hero.cameraFocusPos.z - hero.worldPos.z;

  const camPos = new THREE.Vector3(basePos.x + dx, basePos.y + dy, basePos.z + dz);
  const heroCenter = new THREE.Vector3(basePos.x, basePos.y + 1.5, basePos.z);

  const forward = new THREE.Vector3().subVectors(heroCenter, camPos).normalize();
  const right = new THREE.Vector3().crossVectors(forward, new THREE.Vector3(0, 1, 0)).normalize();

  // Shift lookAt to the right by 1.35 units -> hero appears cleanly on the left side
  const shiftedLookAt = heroCenter.clone().addScaledVector(right, 1.35);

  return createCameraGlide(
    { x: camPos.x, y: camPos.y, z: camPos.z },
    { x: shiftedLookAt.x, y: shiftedLookAt.y, z: shiftedLookAt.z },
    4.6
  );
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
// 2. UPGRADE HEROES-3D-BUILDER.TS (STAND WHEN WORKING, SIT WHEN IDLE, MOVE BETWEEN TEMPLES)
// ============================================================================
writeFile(
    'src/modules/realm-engine/heroes-3d-builder.ts',
    `import * as THREE from 'three';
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
`
);

// ============================================================================
// 3. COMPACT INTERACTIVE MINI-SIMULATION CARD (OCEAN/TRIDENT & MATH LABS)
// ============================================================================
writeFile(
    'src/components/realm/HeroSimulationCard.tsx',
    `'use client';

import React, { useMemo, useState } from 'react';
import { ChevronDown, ChevronUp, Sparkles, Waves } from 'lucide-react';
import { useAppContext } from '@/i18n/AppProviders';
import type { MythosHeroProfile } from '@/modules/realm-engine';

interface HeroSimulationCardProps {
  hero: MythosHeroProfile;
}

export function HeroSimulationCard({ hero }: HeroSimulationCardProps) {
  const { locale, t } = useAppContext();
  const [collapsed, setCollapsed] = useState(false);

  // Interactive parameters (shared cleanly per hero archetype)
  const [amp, setAmp] = useState(1.8);
  const [omega, setOmega] = useState(2.0);
  const [legA, setLegA] = useState(3);
  const [legB, setLegB] = useState(4);
  const [radiusR, setRadiusR] = useState(3);

  const wavePath = useMemo(() => {
    const pts: string[] = [];
    for (let x = 0; x <= 220; x += 4) {
      const rad = (x / 220) * Math.PI * 2 * omega;
      const y = 42 - Math.sin(rad) * amp * 13;
      pts.push((x === 0 ? 'M' : 'L') + x.toFixed(1) + ',' + y.toFixed(1));
    }
    return pts.join(' ');
  }, [amp, omega]);

  const hypotenuse = useMemo(() => Math.sqrt(legA * legA + legB * legB), [legA, legB]);
  const sphereVol = useMemo(() => (4 / 3) * Math.PI * Math.pow(radiusR, 3), [radiusR]);
  const cylVol = useMemo(() => 2 * Math.PI * Math.pow(radiusR, 3), [radiusR]);

  const title =
    hero.id === 'poseidon'
      ? locale === 'vi'
        ? 'Mô phỏng Đại dương & Siêu Đinh ba'
        : 'Ocean Wave & Trident Lab'
      : hero.id === 'pythagoras'
        ? locale === 'vi'
          ? 'Mô phỏng Tam giác Hòa âm'
          : 'Pythagorean Harmony Lab'
        : hero.id === 'archimedes'
          ? locale === 'vi'
            ? 'Mô phỏng Khối cầu – Hình trụ'
            : 'Sphere-in-Cylinder Lab'
          : locale === 'vi'
            ? 'Phòng thí nghiệm ' + hero.nameVi
            : hero.nameEn + ' Micro-Lab';

  return (
    <div className="w-72 max-w-[88vw] overflow-hidden rounded-xl border border-[#E6C24A]/45 bg-[#0B1320]/92 text-[#F1ECE1] shadow-xl backdrop-blur-md">
      <button
        type="button"
        onClick={() => setCollapsed((c) => !c)}
        className="flex w-full items-center justify-between gap-2 border-b border-[#24324A] bg-[#131D2E]/90 px-3 py-2 text-left"
      >
        <span className="flex items-center gap-1.5 text-xs font-semibold text-[#E6C24A]">
          {hero.id === 'poseidon' ? (
            <Waves className="h-3.5 w-3.5 text-sky-400" />
          ) : (
            <Sparkles className="h-3.5 w-3.5" />
          )}
          <span className="truncate">{title}</span>
        </span>
        {collapsed ? (
          <ChevronUp className="h-3.5 w-3.5 text-[#94A3B8]" />
        ) : (
          <ChevronDown className="h-3.5 w-3.5 text-[#94A3B8]" />
        )}
      </button>

      {!collapsed && (
        <div className="space-y-2.5 p-3 text-xs">
          {hero.id === 'poseidon' && (
            <>
              <svg viewBox="0 0 220 84" className="h-20 w-full rounded-lg border border-sky-500/30 bg-[#071426]">
                <line x1="0" y1="42" x2="220" y2="42" stroke="#1E3A5F" strokeDasharray="3 3" />
                <path d={wavePath} fill="none" stroke="#38BDF8" strokeWidth="2.4" />
                {/* Stylized glowing trident icon on wave crest */}
                <line x1="196" y1="14" x2="196" y2="68" stroke="#E6C24A" strokeWidth="2" />
                <path d="M188,24 L188,16 L196,12 L204,16 L204,24" fill="none" stroke="#E6C24A" strokeWidth="1.8" />
              </svg>
              <div className="space-y-1.5">
                <label className="flex items-center justify-between text-[11px] text-[#94A3B8]">
                  <span>A = {amp.toFixed(1)}</span>
                  <input
                    type="range"
                    min="0.6"
                    max="2.5"
                    step="0.1"
                    value={amp}
                    onChange={(e) => setAmp(Number(e.target.value))}
                    className="w-36 accent-[#E6C24A]"
                  />
                </label>
                <label className="flex items-center justify-between text-[11px] text-[#94A3B8]">
                  <span>ω = {omega.toFixed(1)} · T = {(2 / omega).toFixed(2)}π</span>
                  <input
                    type="range"
                    min="0.5"
                    max="4"
                    step="0.5"
                    value={omega}
                    onChange={(e) => setOmega(Number(e.target.value))}
                    className="w-28 accent-sky-400"
                  />
                </label>
              </div>
            </>
          )}

          {hero.id === 'pythagoras' && (
            <>
              <svg viewBox="0 0 220 84" className="h-20 w-full rounded-lg border border-[#24324A] bg-[#0B1320]">
                <polygon
                  points={\`36,72 \${36 + legA * 14},72 36,\${72 - legB * 7}\`}
                  fill="rgba(230,194,74,0.16)"
                  stroke="#E6C24A"
                  strokeWidth="2"
                />
                <text x="128" y="28" fill="#F1ECE1" fontSize="11">
                  c = {hypotenuse.toFixed(2)}
                </text>
              </svg>
              <div className="grid grid-cols-2 gap-2 text-[11px] text-[#94A3B8]">
                <label className="flex flex-col gap-1">
                  <span>a = {legA}</span>
                  <input type="range" min="2" max="9" value={legA} onChange={(e) => setLegA(Number(e.target.value))} className="accent-[#E6C24A]" />
                </label>
                <label className="flex flex-col gap-1">
                  <span>b = {legB}</span>
                  <input type="range" min="2" max="9" value={legB} onChange={(e) => setLegB(Number(e.target.value))} className="accent-[#E6C24A]" />
                </label>
              </div>
            </>
          )}

          {hero.id === 'archimedes' && (
            <>
              <div className="flex items-center justify-between rounded-lg border border-[#24324A] bg-[#131D2E]/80 px-3 py-2 text-[11px]">
                <div>
                  <div className="text-[#94A3B8]">V cầu = {sphereVol.toFixed(1)}</div>
                  <div className="text-[#94A3B8]">V trụ = {cylVol.toFixed(1)}</div>
                </div>
                <span className="rounded-md bg-[#E6C24A]/20 px-2 py-1 font-mono font-bold text-[#E6C24A]">
                  Tỉ số = 2/3
                </span>
              </div>
              <label className="flex items-center justify-between text-[11px] text-[#94A3B8]">
                <span>R = {radiusR}</span>
                <input
                  type="range"
                  min="1"
                  max="6"
                  step="1"
                  value={radiusR}
                  onChange={(e) => setRadiusR(Number(e.target.value))}
                  className="w-40 accent-[#E6C24A]"
                />
              </label>
            </>
          )}

          {hero.id !== 'poseidon' && hero.id !== 'pythagoras' && hero.id !== 'archimedes' && (
            <p className="rounded-lg border border-[#24324A] bg-[#131D2E]/70 p-2.5 text-[11px] leading-relaxed text-[#F1ECE1]/90">
              {t('mythosHeroes.simHint')}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
`
);

// ============================================================================
// 4. COMPACT DROPDOWN SELECTOR ON TOP HUD (REPLACES DUPLICATE BOTTOM ROSTER)
// ============================================================================
writeFile(
    'src/components/realm/HeroDropdownHud.tsx',
    `'use client';

import React, { useMemo, useState } from 'react';
import { Award, CheckCircle2, ChevronDown, Compass, Navigation } from 'lucide-react';
import { useAppContext } from '@/i18n/AppProviders';
import {
  MYTHOS_HEROES,
  computeHeroBadgeSummary,
  type ArchitectureZone,
  type HeroId,
} from '@/modules/realm-engine';

interface HeroDropdownHudProps {
  selectedHeroId: HeroId | null;
  unlockedBadgeIds: string[];
  heroZones: Record<HeroId, ArchitectureZone>;
  onSelectHero: (heroId: HeroId) => void;
  onMoveHeroZone: (heroId: HeroId, zone: ArchitectureZone) => void;
  onResetCamera: () => void;
}

const ZONES: { id: ArchitectureZone; labelVi: string; labelEn: string }[] = [
  { id: 'lyceum', labelVi: 'Lyceum', labelEn: 'Lyceum' },
  { id: 'alexandria', labelVi: 'Alexandria', labelEn: 'Alexandria' },
  { id: 'atlantis', labelVi: 'Atlantis', labelEn: 'Atlantis' },
];

export function HeroDropdownHud({
  selectedHeroId,
  unlockedBadgeIds,
  heroZones,
  onSelectHero,
  onMoveHeroZone,
  onResetCamera,
}: HeroDropdownHudProps) {
  const { locale, t } = useAppContext();
  const [open, setOpen] = useState(false);

  const summary = useMemo(
    () => computeHeroBadgeSummary(unlockedBadgeIds),
    [unlockedBadgeIds]
  );

  const currentHero = useMemo(
    () => MYTHOS_HEROES.find((h) => h.id === selectedHeroId) ?? null,
    [selectedHeroId]
  );

  return (
    <div className="relative">
      <div className="flex items-center gap-1.5">
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          className="inline-flex items-center gap-2 rounded-lg border border-[#E6C24A]/50 bg-[#0B1320]/90 px-3 py-1.5 text-xs font-semibold text-[#F1ECE1] shadow-md backdrop-blur-md transition hover:border-[#E6C24A]"
        >
          <Award className="h-3.5 w-3.5 text-[#E6C24A]" />
          <span>
            {currentHero
              ? locale === 'vi'
                ? currentHero.nameVi
                : currentHero.nameEn
              : t('mythosHeroes.dropdownLabel')}
          </span>
          <span className="rounded bg-[#131D2E] px-1.5 py-0.5 font-mono text-[10px] text-emerald-300">
            {summary.unlockedCount}/{summary.totalHeroes}
          </span>
          <ChevronDown className="h-3.5 w-3.5 text-[#E6C24A]" />
        </button>

        {selectedHeroId && (
          <button
            type="button"
            onClick={() => {
              setOpen(false);
              onResetCamera();
            }}
            title={t('mythosHeroes.resetCameraBtn')}
            className="inline-flex items-center gap-1 rounded-lg border border-[#24324A] bg-[#0B1320]/90 px-2.5 py-1.5 text-xs text-[#E6C24A] shadow-md backdrop-blur-md hover:border-[#E6C24A]"
          >
            <Compass className="h-3.5 w-3.5" />
          </button>
        )}
      </div>

      {open && (
        <div className="al-scrollbar absolute left-0 mt-2 max-h-[65vh] w-80 max-w-[90vw] overflow-y-auto rounded-xl border border-[#E6C24A]/40 bg-[#0B1320]/96 p-2 text-[#F1ECE1] shadow-2xl backdrop-blur-md">
          <div className="mb-1.5 flex items-center justify-between px-2 py-1 text-[11px] text-[#94A3B8]">
            <span>{t('mythosHeroes.rosterTitle')}</span>
            <span className="text-[#E6C24A]">{t('mythosHeroes.agentStatusLegend')}</span>
          </div>

          <div className="space-y-1">
            {MYTHOS_HEROES.map((hero) => {
              const active = selectedHeroId === hero.id;
              const unlocked = unlockedBadgeIds.includes(hero.badgeId);
              const currentZone = heroZones[hero.id] ?? hero.zone;

              return (
                <div
                  key={hero.id}
                  className={
                    'rounded-lg border p-2 transition ' +
                    (active
                      ? 'border-[#E6C24A] bg-[#131D2E]'
                      : 'border-[#24324A]/80 bg-[#131D2E]/45 hover:border-[#E6C24A]/50')
                  }
                >
                  <div className="flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        onSelectHero(hero.id);
                        setOpen(false);
                      }}
                      className="flex min-w-0 flex-1 items-center gap-2 text-left"
                    >
                      <span
                        className="h-2.5 w-2.5 shrink-0 rounded-full"
                        style={{ backgroundColor: hero.accentColor }}
                      />
                      <span className="truncate text-xs font-semibold text-[#F1ECE1]">
                        {locale === 'vi' ? hero.nameVi : hero.nameEn}
                      </span>
                      {unlocked && <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-400" />}
                    </button>

                    <span
                      className={
                        'rounded px-1.5 py-0.5 text-[10px] font-medium ' +
                        (active
                          ? 'bg-[#E6C24A]/20 text-[#E6C24A]'
                          : 'bg-[#0B1320] text-[#94A3B8]')
                      }
                    >
                      {active ? t('mythosHeroes.statusWorking') : t('mythosHeroes.statusResting')}
                    </span>
                  </div>

                  {/* Quick temple relocation pills */}
                  <div className="mt-1.5 flex items-center gap-1 pl-4">
                    <Navigation className="h-3 w-3 text-[#94A3B8]" />
                    {ZONES.map((z) => (
                      <button
                        key={z.id}
                        type="button"
                        onClick={() => onMoveHeroZone(hero.id, z.id)}
                        className={
                          'rounded px-1.5 py-0.5 text-[10px] transition ' +
                          (currentZone === z.id
                            ? 'bg-[#E6C24A] font-semibold text-[#0B1320]'
                            : 'bg-[#0B1320] text-[#94A3B8] hover:text-[#F1ECE1]')
                        }
                      >
                        {locale === 'vi' ? z.labelVi : z.labelEn}
                      </button>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
`
);

// ============================================================================
// 5. SLIM RIGHT-DOCKED STORY DRAWER (NO DUPLICATE 6-HERO STRIP)
// ============================================================================
writeFile(
    'src/components/realm/HeroStoryPanel.tsx',
    `'use client';

import React, { useMemo, useState } from 'react';
import {
  Award,
  BookOpen,
  CheckCircle2,
  Pause,
  Play,
  Sparkles,
  Square,
  Volume2,
  X,
} from 'lucide-react';
import { useAppContext } from '@/i18n/AppProviders';
import {
  SPEECH_RATES,
  buildHeroNarrationScript,
  evaluateHeroTrial,
  type MythosHeroProfile,
  type SpeechRate,
} from '@/modules/realm-engine';
import { MathLatexView } from '@/components/math/MathLatexView';
import { useWebSpeechNarration } from '@/hooks/useWebSpeechNarration';

interface HeroStoryPanelProps {
  hero: MythosHeroProfile;
  unlockedBadgeIds: string[];
  onUnlockBadge: (badgeId: string) => void;
  onClose: () => void;
}

function HeroStoryPanelBody({
  hero,
  unlockedBadgeIds,
  onUnlockBadge,
  onClose,
}: HeroStoryPanelProps) {
  const { locale, t } = useAppContext();
  const [chapterIndex, setChapterIndex] = useState<1 | 2 | 3>(1);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [trialResult, setTrialResult] = useState<'idle' | 'passed' | 'wrong'>('idle');

  const { supported, status, rate, setRate, speak, pause, resume, stop } =
    useWebSpeechNarration();

  const isUnlocked = unlockedBadgeIds.includes(hero.badgeId);
  const activeChapter = useMemo(
    () => hero.chapters.find((c) => c.index === chapterIndex) ?? hero.chapters[0],
    [hero.chapters, chapterIndex]
  );

  const handleSwitchChapter = (nextIdx: 1 | 2 | 3) => {
    stop();
    setChapterIndex(nextIdx);
  };

  const handleClose = () => {
    stop();
    onClose();
  };

  const handleListen = () => {
    const script = buildHeroNarrationScript(hero, chapterIndex, locale);
    speak(script, locale, rate);
  };

  const handleChangeRate = (nextRate: SpeechRate) => {
    setRate(nextRate);
    if (status === 'speaking') {
      const script = buildHeroNarrationScript(hero, chapterIndex, locale);
      speak(script, locale, nextRate);
    }
  };

  const handleSubmitTrial = () => {
    if (selectedOption === null) return;
    const evaluation = evaluateHeroTrial(hero.id, selectedOption);
    if (evaluation.passed) {
      setTrialResult('passed');
      onUnlockBadge(evaluation.badgeId);
    } else {
      setTrialResult('wrong');
    }
  };

  const heroName = locale === 'vi' ? hero.nameVi : hero.nameEn;
  const heroEpithet = locale === 'vi' ? hero.epithetVi : hero.epithetEn;
  const heroEra = locale === 'vi' ? hero.eraLabelVi : hero.eraLabelEn;
  const badgeTitle = locale === 'vi' ? hero.badgeTitleVi : hero.badgeTitleEn;
  const chapterTitle = locale === 'vi' ? activeChapter.titleVi : activeChapter.titleEn;
  const chapterBody = locale === 'vi' ? activeChapter.bodyVi : activeChapter.bodyEn;
  const trialPrompt = locale === 'vi' ? hero.trial.promptVi : hero.trial.promptEn;
  const trialOptions = locale === 'vi' ? hero.trial.optionsVi : hero.trial.optionsEn;
  const trialExplain = locale === 'vi' ? hero.trial.explanationVi : hero.trial.explanationEn;

  return (
    <aside className="flex h-full w-full flex-col overflow-hidden border-l border-[#E6C24A]/35 bg-[#0F172A]/94 text-[#F1ECE1] shadow-2xl backdrop-blur-md">
      {/* Slim Header */}
      <div className="flex items-start justify-between gap-2 border-b border-[#24324A] bg-[#0B1320]/90 px-3.5 py-3">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <span
              className="h-2.5 w-2.5 shrink-0 rounded-full"
              style={{ backgroundColor: hero.accentColor }}
            />
            <h2 className="truncate text-sm font-bold text-[#E6C24A]">{heroName}</h2>
            <span className="rounded bg-[#E6C24A]/15 px-1.5 py-0.5 text-[10px] font-medium text-[#E6C24A]">
              {t('mythosHeroes.statusWorking')}
            </span>
          </div>
          <p className="mt-0.5 truncate text-[11px] text-[#94A3B8]">
            {heroEpithet} · {heroEra}
          </p>
        </div>

        <button
          type="button"
          onClick={handleClose}
          aria-label={t('mythosHeroes.closeStoryBtn')}
          className="rounded-lg border border-[#24324A] bg-[#131D2E] p-1 text-[#F1ECE1]/80 hover:border-[#E6C24A] hover:text-[#E6C24A]"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* 3-Chapter Tabs */}
      <div className="grid grid-cols-3 gap-1 border-b border-[#24324A] bg-[#131D2E]/80 px-3 py-2">
        {(
          [
            { idx: 1 as const, label: t('mythosHeroes.chapter1Tab') },
            { idx: 2 as const, label: t('mythosHeroes.chapter2Tab') },
            { idx: 3 as const, label: t('mythosHeroes.chapter3Tab') },
          ] as const
        ).map((tab) => (
          <button
            key={tab.idx}
            type="button"
            onClick={() => handleSwitchChapter(tab.idx)}
            className={
              'rounded-md px-2 py-1 text-[11px] font-semibold transition ' +
              (chapterIndex === tab.idx
                ? 'bg-[#E6C24A] text-[#0B1320]'
                : 'border border-[#24324A] bg-[#0B1320]/70 text-[#F1ECE1]/80 hover:border-[#E6C24A]/50')
            }
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Compact Web Speech Bar (0 VND) */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#24324A] bg-[#0B1320]/70 px-3 py-1.5">
        {supported ? (
          <>
            <div className="flex items-center gap-1.5">
              {status === 'idle' && (
                <button
                  type="button"
                  onClick={handleListen}
                  className="inline-flex items-center gap-1 rounded bg-[#E6C24A] px-2 py-1 text-[11px] font-semibold text-[#0B1320]"
                >
                  <Volume2 className="h-3 w-3" />
                  <span>{t('mythosHeroes.listenBtn')}</span>
                </button>
              )}
              {status === 'speaking' && (
                <button
                  type="button"
                  onClick={pause}
                  className="inline-flex items-center gap-1 rounded border border-[#E6C24A] px-2 py-1 text-[11px] font-semibold text-[#E6C24A]"
                >
                  <Pause className="h-3 w-3" />
                  <span>{t('mythosHeroes.pauseBtn')}</span>
                </button>
              )}
              {status === 'paused' && (
                <button
                  type="button"
                  onClick={resume}
                  className="inline-flex items-center gap-1 rounded bg-[#E6C24A] px-2 py-1 text-[11px] font-semibold text-[#0B1320]"
                >
                  <Play className="h-3 w-3" />
                  <span>{t('mythosHeroes.resumeBtn')}</span>
                </button>
              )}
              {status !== 'idle' && (
                <button
                  type="button"
                  onClick={stop}
                  className="inline-flex items-center gap-1 rounded border border-[#24324A] px-1.5 py-1 text-[11px] text-[#F1ECE1]/80"
                >
                  <Square className="h-3 w-3" />
                </button>
              )}
            </div>
            <div className="flex items-center gap-1 text-[10px] text-[#94A3B8]">
              {SPEECH_RATES.map((sp) => (
                <button
                  key={sp}
                  type="button"
                  onClick={() => handleChangeRate(sp)}
                  className={
                    'rounded px-1 py-0.5 font-mono ' +
                    (rate === sp ? 'bg-[#E6C24A]/20 text-[#E6C24A]' : 'hover:text-[#F1ECE1]')
                  }
                >
                  {sp}x
                </button>
              ))}
            </div>
          </>
        ) : (
          <p className="text-[11px] text-[#94A3B8]">{t('mythosHeroes.speechUnsupported')}</p>
        )}
      </div>

      {/* Scrollable Body */}
      <div className="al-scrollbar flex-1 space-y-3 overflow-y-auto px-3.5 py-3">
        <div className="flex items-center justify-between gap-2">
          <h3 className="flex items-center gap-1.5 text-xs font-semibold text-[#E6C24A]">
            <BookOpen className="h-3.5 w-3.5 shrink-0" />
            <span>{chapterTitle}</span>
          </h3>
          <span
            className={
              'inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold ' +
              (isUnlocked
                ? 'bg-emerald-500/20 text-emerald-300'
                : 'bg-[#0B1320] text-[#94A3B8]')
            }
          >
            <Award className="h-3 w-3" />
            <span>{isUnlocked ? t('mythosHeroes.badgeUnlocked') : badgeTitle}</span>
          </span>
        </div>

        <div className="rounded-xl border border-[#24324A] bg-[#0B1320]/70 p-3 text-xs leading-relaxed text-[#F1ECE1]/95">
          <MathLatexView content={chapterBody} compact />
        </div>

        {activeChapter.formulaTex && (
          <div className="rounded-xl border border-[#E6C24A]/35 bg-[#0B1320] px-3 py-2 text-xs">
            <MathLatexView content={activeChapter.formulaTex} compact />
          </div>
        )}

        {chapterIndex === 3 && (
          <div className="space-y-2.5 rounded-xl border border-[#24324A] bg-[#0B1320]/85 p-3">
            <div className="text-xs font-medium text-[#F1ECE1]">
              <MathLatexView content={trialPrompt} compact />
            </div>

            <div className="grid grid-cols-1 gap-1.5">
              {trialOptions.map((opt, idx) => {
                const picked = selectedOption === idx;
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => {
                      setSelectedOption(idx);
                      if (trialResult !== 'idle') setTrialResult('idle');
                    }}
                    className={
                      'rounded-lg border px-2.5 py-1.5 text-left text-xs transition ' +
                      (picked
                        ? 'border-[#E6C24A] bg-[#E6C24A]/15 text-[#F1ECE1]'
                        : 'border-[#24324A] bg-[#131D2E] text-[#F1ECE1]/90 hover:border-[#E6C24A]/60')
                    }
                  >
                    <span className="mr-1.5 font-bold text-[#E6C24A]">
                      {String.fromCharCode(65 + idx)}.
                    </span>
                    <span className="inline-block align-middle">
                      <MathLatexView content={opt} compact richMode={false} />
                    </span>
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              disabled={selectedOption === null}
              onClick={handleSubmitTrial}
              className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-[#E6C24A] px-3 py-2 text-xs font-bold text-[#0B1320] disabled:opacity-50"
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span>{t('mythosHeroes.submitTrialBtn')}</span>
            </button>

            {trialResult === 'wrong' && (
              <p className="rounded-lg border border-rose-500/40 bg-rose-950/35 px-2.5 py-1.5 text-[11px] text-rose-200">
                {t('mythosHeroes.trialWrong')}
              </p>
            )}

            {(trialResult === 'passed' || isUnlocked) && (
              <div className="space-y-1 rounded-lg border border-emerald-400/50 bg-emerald-950/35 px-2.5 py-2 text-[11px] text-emerald-200">
                <div className="flex items-center gap-1.5 font-semibold text-emerald-300">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  <span>
                    {trialResult === 'passed' ? t('mythosHeroes.trialPassed') : badgeTitle}
                  </span>
                </div>
                <MathLatexView content={trialExplain} compact richMode={false} />
              </div>
            )}
          </div>
        )}
      </div>
    </aside>
  );
}

export function HeroStoryPanel(props: HeroStoryPanelProps) {
  return <HeroStoryPanelBody key={props.hero.id} {...props} />;
}
`
);

// ============================================================================
// 6. PATCH AURELIAWORLD3D.TSX TO SUPPORT HERO ZONE RELOCATION + RULE-OF-THIRDS
// ============================================================================
function patchAureliaWorld3D() {
    const rel = 'src/components/realm/AureliaWorld3D.tsx';
    const full = path.join(ROOT, rel);
    let src = fs.readFileSync(full, 'utf8').replace(/\r\n/g, '\n');

    if (src.includes('setHeroDestinationZone')) {
        console.log('[OK] Already patched:', rel);
        return;
    }

    src = src.replace(
        '  stepCameraGlide,',
        '  setHeroDestinationZone,\n  stepCameraGlide,\n  type ArchitectureZone,'
    );

    src = src.replace(
        '  cameraResetSeq?: number;',
        '  cameraResetSeq?: number;\n  heroZones?: Partial<Record<HeroId, ArchitectureZone>>;'
    );

    src = src.replace(
        '  cameraResetSeq = 0,',
        '  cameraResetSeq = 0,\n  heroZones,'
    );

    src = src.replace(
        `    if (selectedHeroId) {
      const hero = getHeroById(selectedHeroId);
      refs.cameraGlide = createHeroCameraGlide(hero);
    }
  }, [selectedHeroId, unlockedBadgeIds]);`,
        `    if (heroZones) {
      for (const hNode of refs.heroNodes) {
        const z = heroZones[hNode.heroId];
        if (z) {
          setHeroDestinationZone(hNode, z);
        }
      }
    }
    if (selectedHeroId) {
      const hero = getHeroById(selectedHeroId);
      const node = refs.heroNodes.find((n) => n.heroId === selectedHeroId);
      const destPos = node
        ? { x: node.targetWorldPos.x, y: node.targetWorldPos.y, z: node.targetWorldPos.z }
        : hero.worldPos;
      refs.cameraGlide = createHeroCameraGlide(hero, destPos);
    }
  }, [selectedHeroId, unlockedBadgeIds, heroZones]);`
    );

    fs.writeFileSync(full, src.replace(/\r\n/g, '\n'), 'utf8');
    console.log('[PATCH]', rel);
}

// ============================================================================
// 7. PATCH REALMSHELLCLIENT.TSX (DROPDOWN HUD, SLIM RIGHT DRAWER, MINI-SIM, AUTO-COLLAPSE RAIL)
// ============================================================================
function patchRealmShellClient() {
    const rel = 'src/components/zones/RealmShellClient.tsx';
    const full = path.join(ROOT, rel);
    let src = fs.readFileSync(full, 'utf8').replace(/\r\n/g, '\n');

    if (src.includes('HeroDropdownHud')) {
        console.log('[OK] Already patched:', rel);
        return;
    }

    src = src.replace(
        '  type HeroId,',
        '  MYTHOS_HEROES,\n  type ArchitectureZone,\n  type HeroId,'
    );

    src = src.replace(
        "import { HeroRosterBar } from '@/components/realm/HeroRosterBar';",
        "import { HeroDropdownHud } from '@/components/realm/HeroDropdownHud';\nimport { HeroSimulationCard } from '@/components/realm/HeroSimulationCard';"
    );

    src = src.replace(
        '  const [cameraResetSeq, setCameraResetSeq] = useState<number>(0);',
        [
            '  const [cameraResetSeq, setCameraResetSeq] = useState<number>(0);',
            '  const [heroZones, setHeroZones] = useState<Record<HeroId, ArchitectureZone>>(() =>',
            '    Object.fromEntries(MYTHOS_HEROES.map((h) => [h.id, h.zone])) as Record<HeroId, ArchitectureZone>',
            '  );',
        ].join('\n')
    );

    src = src.replace(
        `  const handleSelectHero = (heroId: HeroId) => {
    setSelectedHeroId(heroId);
    setLoopOpen(false);
    const hero = getHeroById(heroId);
    const matchRealm = realms.find((r) => normalizeZone(r.architecture_zone) === hero.zone);
    if (matchRealm) {
      setSelectedSlug(matchRealm.slug);
    }
  };`,
        `  const handleSelectHero = (heroId: HeroId) => {
    setSelectedHeroId(heroId);
    setLoopOpen(false);
    setRailOpen(false);
    const zone = heroZones[heroId] ?? getHeroById(heroId).zone;
    const matchRealm = realms.find((r) => normalizeZone(r.architecture_zone) === zone);
    if (matchRealm) {
      setSelectedSlug(matchRealm.slug);
    }
  };

  const handleMoveHeroZone = (heroId: HeroId, zone: ArchitectureZone) => {
    setHeroZones((prev) => ({ ...prev, [heroId]: zone }));
    const matchRealm = realms.find((r) => normalizeZone(r.architecture_zone) === zone);
    if (matchRealm) {
      setSelectedSlug(matchRealm.slug);
    }
  };`
    );

    src = src.replace(
        '              cameraResetSeq={cameraResetSeq}\n            />',
        '              cameraResetSeq={cameraResetSeq}\n              heroZones={heroZones}\n            />'
    );

    // Replace old bottom HeroRosterBar + floating HeroStoryPanel with clean Dropdown + Slim Right Drawer + Mini-Sim
    const oldMountBlock = `          {/* Phase 2: 6 Mythos Heroes Roster & 3-Chapter Story Panel */}
          <div className="pointer-events-auto absolute right-3 bottom-12 left-3 z-20 max-w-2xl">
            <HeroRosterBar
              selectedHeroId={selectedHeroId}
              unlockedBadgeIds={unlockedBadgeIds}
              onSelectHero={handleSelectHero}
              onResetCamera={handleResetHeroCamera}
            />
          </div>
          {activeHero && (
            <div className="pointer-events-auto absolute top-16 right-3 z-30 w-[calc(100%-1.5rem)] max-w-xl">
              <HeroStoryPanel
                hero={activeHero}
                unlockedBadgeIds={unlockedBadgeIds}
                onUnlockBadge={unlockBadge}
                onSelectHero={handleSelectHero}
                onResetCamera={handleResetHeroCamera}
                onClose={() => setSelectedHeroId(null)}
              />
            </div>
          )}`;

    const newMountBlock = `          {/* Step 15: Clean Dropdown HUD (no duplicate bar) + Compact Mini-Sim + Slim Right Drawer */}
          <div className="pointer-events-auto absolute top-14 left-3 z-30">
            <HeroDropdownHud
              selectedHeroId={selectedHeroId}
              unlockedBadgeIds={unlockedBadgeIds}
              heroZones={heroZones}
              onSelectHero={handleSelectHero}
              onMoveHeroZone={handleMoveHeroZone}
              onResetCamera={handleResetHeroCamera}
            />
          </div>
          {activeHero && (
            <div className="pointer-events-auto absolute bottom-12 left-3 z-20">
              <HeroSimulationCard key={activeHero.id} hero={activeHero} />
            </div>
          )}
          {activeHero && (
            <div className="pointer-events-auto absolute top-0 right-0 bottom-0 z-30 w-[370px] max-w-[92vw]">
              <HeroStoryPanel
                hero={activeHero}
                unlockedBadgeIds={unlockedBadgeIds}
                onUnlockBadge={unlockBadge}
                onClose={() => setSelectedHeroId(null)}
              />
            </div>
          )}`;

    if (!src.includes(oldMountBlock)) {
        throw new Error('Khong tim thay block mount cu trong RealmShellClient.tsx');
    }
    src = src.replace(oldMountBlock, newMountBlock);

    fs.writeFileSync(full, src.replace(/\r\n/g, '\n'), 'utf8');
    console.log('[PATCH]', rel);
}

// ============================================================================
// 8. UPDATE I18N KEYS (1:1 PARITY)
// ============================================================================
function patchI18n(relPath, extra) {
    const full = path.join(ROOT, relPath);
    if (!fs.existsSync(full)) return;
    const json = JSON.parse(fs.readFileSync(full, 'utf8'));
    json.mythosHeroes = { ...(json.mythosHeroes ?? {}), ...extra };
    fs.writeFileSync(full, JSON.stringify(json, null, 2) + '\n', 'utf8');
    console.log('[PATCH]', relPath);
}

patchI18n('src/i18n/dictionaries/vi.json', {
    dropdownLabel: 'Huyền thoại & Agent',
    agentStatusLegend: 'Đứng: Làm việc · Ngồi: Nghỉ',
    statusWorking: 'Đang làm việc',
    statusResting: 'Đang ngồi nghỉ',
    simHint: 'Mở Chương II & III bên phải để khám phá công thức gốc và mở Huy hiệu.',
});

patchI18n('src/i18n/dictionaries/en.json', {
    dropdownLabel: 'Legends & Agents',
    agentStatusLegend: 'Standing: Active · Seated: Idle',
    statusWorking: 'Active',
    statusResting: 'Resting',
    simHint: 'Open Chapters II & III on the right to explore the core theorem and unlock this Badge.',
});

// ============================================================================
// 9. VITEST SUITE FOR STEP 15 (STAND/SIT POSTURE, TEMPLE RELOCATION, RULE-OF-THIRDS)
// ============================================================================
writeFile(
    'tests/realm-engine/step15-agents-ux.test.ts',
    `import { describe, expect, it } from 'vitest';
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
`
);

patchAureliaWorld3D();
patchRealmShellClient();

console.log('\n=== HOAN TAT BOOTSTRAP STEP 15 (CLEAN /REALM UX, AGENT POSTURES & MINI-SIM) ===');