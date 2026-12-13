'use client';

import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import type { WeatherMode } from '@/i18n/AppProviders';
import { useAppContext } from '@/i18n/AppProviders';
import {
  animateMythosHeroNode,
  buildAllMythosHeroesGroup,
  createHeroCameraGlide,
  createOverviewCameraGlide,
  disposeHeroGroup,
  getHeroById,
  getWeatherPreset,
  setHeroDestinationZone,
  stepCameraGlide,
  type ArchitectureZone,
  type CameraGlideState,
  type ComputedRealmState,
  type HeroId,
  type HeroNode3D,
} from '@/modules/realm-engine';

interface Props {
  realms: ComputedRealmState[];
  selectedSlug: string;
  weather: WeatherMode;
  onSelectRealm: (slug: string) => void;
  selectedHeroId?: HeroId | null;
  unlockedBadgeIds?: string[];
  onSelectHero?: (heroId: HeroId) => void;
  cameraResetSeq?: number;
  heroZones?: Partial<Record<HeroId, ArchitectureZone>>;
}

interface SanctuaryNode3D {
  slug: string;
  group: THREE.Group;
  haloMesh: THREE.Mesh;
  haloMat: THREE.MeshStandardMaterial;
  rotator: THREE.Object3D;
  targetPos: THREE.Vector3;
}

function buildLyceumSanctuary(goldMat: THREE.Material, marbleMat: THREE.Material, aegeanMat: THREE.Material): {
  group: THREE.Group;
  rotator: THREE.Object3D;
} {
  const group = new THREE.Group();

  // Base marble plinth
  const base = new THREE.Mesh(new THREE.CylinderGeometry(4.4, 5.1, 1.1, 24), marbleMat);
  base.position.y = 0.55;
  group.add(base);

  const step = new THREE.Mesh(new THREE.CylinderGeometry(3.8, 4.1, 0.45, 24), marbleMat);
  step.position.y = 1.3;
  group.add(step);

  // 8 Doric columns in a circle
  const colGeo = new THREE.CylinderGeometry(0.24, 0.28, 3.6, 12);
  for (let i = 0; i < 8; i += 1) {
    const angle = (i / 8) * Math.PI * 2;
    const col = new THREE.Mesh(colGeo, marbleMat);
    col.position.set(Math.cos(angle) * 3.1, 3.3, Math.sin(angle) * 3.1);
    group.add(col);
  }

  // Entablature & classical dome ring
  const ringTop = new THREE.Mesh(new THREE.TorusGeometry(3.1, 0.28, 12, 32), marbleMat);
  ringTop.rotation.x = Math.PI / 2;
  ringTop.position.y = 5.2;
  group.add(ringTop);

  // Rotating golden astrolabe sphere in the courtyard
  const rotator = new THREE.Group();
  rotator.position.y = 3.5;
  const r1 = new THREE.Mesh(new THREE.TorusGeometry(1.35, 0.08, 12, 36), goldMat);
  const r2 = new THREE.Mesh(new THREE.TorusGeometry(1.0, 0.07, 12, 36), aegeanMat);
  r2.rotation.y = Math.PI / 2;
  const core = new THREE.Mesh(new THREE.OctahedronGeometry(0.45, 0), goldMat);
  rotator.add(r1, r2, core);
  group.add(rotator);

  return { group, rotator };
}

function buildAlexandriaSanctuary(goldMat: THREE.Material, marbleMat: THREE.Material, aegeanMat: THREE.Material): {
  group: THREE.Group;
  rotator: THREE.Object3D;
} {
  const group = new THREE.Group();

  // Island pedestal
  const base = new THREE.Mesh(new THREE.BoxGeometry(7.2, 1.2, 7.2), marbleMat);
  base.position.y = 0.6;
  group.add(base);

  // Stepped lighthouse body
  const tier1 = new THREE.Mesh(new THREE.BoxGeometry(3.4, 3.2, 3.4), marbleMat);
  tier1.position.y = 2.8;
  group.add(tier1);

  const tier2 = new THREE.Mesh(new THREE.CylinderGeometry(1.35, 1.65, 2.8, 8), marbleMat);
  tier2.position.y = 5.8;
  group.add(tier2);

  const lanternRoof = new THREE.Mesh(new THREE.ConeGeometry(1.5, 1.4, 8), goldMat);
  lanternRoof.position.y = 8.4;
  group.add(lanternRoof);

  // Rotating beacon flame crystal
  const rotator = new THREE.Group();
  rotator.position.y = 7.5;
  const flame = new THREE.Mesh(new THREE.OctahedronGeometry(0.62, 0), goldMat);
  const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.9, 2.4, 12), aegeanMat);
  beam.rotation.z = Math.PI / 2;
  beam.position.x = 1.3;
  rotator.add(flame, beam);
  group.add(rotator);

  return { group, rotator };
}

function buildAtlantisSanctuary(goldMat: THREE.Material, marbleMat: THREE.Material, aegeanMat: THREE.Material): {
  group: THREE.Group;
  rotator: THREE.Object3D;
} {
  const group = new THREE.Group();

  // Concentric rings of Atlantis
  const outerRing = new THREE.Mesh(new THREE.TorusGeometry(4.6, 0.42, 12, 40), marbleMat);
  outerRing.rotation.x = Math.PI / 2;
  outerRing.position.y = 0.5;
  group.add(outerRing);

  const innerRing = new THREE.Mesh(new THREE.TorusGeometry(2.8, 0.35, 12, 32), aegeanMat);
  innerRing.rotation.x = Math.PI / 2;
  innerRing.position.y = 0.9;
  group.add(innerRing);

  const centerBase = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 1.9, 1.6, 6), marbleMat);
  centerBase.position.y = 0.8;
  group.add(centerBase);

  // Levitating geometric polyhedron
  const rotator = new THREE.Group();
  rotator.position.y = 4.2;
  const icosa = new THREE.Mesh(new THREE.IcosahedronGeometry(1.2, 0), aegeanMat);
  const wire = new THREE.Mesh(new THREE.TorusGeometry(1.85, 0.07, 10, 36), goldMat);
  wire.rotation.x = Math.PI / 3;
  rotator.add(icosa, wire);
  group.add(rotator);

  return { group, rotator };
}

export function AureliaWorld3D({
  realms,
  selectedSlug,
  weather,
  onSelectRealm,
  selectedHeroId = null,
  unlockedBadgeIds = [],
  onSelectHero,
  cameraResetSeq = 0,
  heroZones,
}: Props) {
  const { t } = useAppContext();
  const mountRef = useRef<HTMLDivElement>(null);
  const [webglError, setWebglError] = useState(false);

  const onSelectRef = useRef(onSelectRealm);
  useEffect(() => {
    onSelectRef.current = onSelectRealm;
  }, [onSelectRealm]);

  const onSelectHeroRef = useRef(onSelectHero);
  useEffect(() => {
    onSelectHeroRef.current = onSelectHero;
  }, [onSelectHero]);

  const selectedHeroRef = useRef<HeroId | null>(selectedHeroId);
  const unlockedBadgeSetRef = useRef<Set<string>>(new Set(unlockedBadgeIds));

  const sceneRefs = useRef<{
    scene: THREE.Scene;
    sunLight: THREE.DirectionalLight;
    ambientLight: THREE.AmbientLight;
    waterMat: THREE.MeshStandardMaterial;
    particleMat: THREE.PointsMaterial;
    particleDriftY: number;
    controls: OrbitControls;
    nodes: Map<string, SanctuaryNode3D>;
    desiredTarget: THREE.Vector3;
    camera: THREE.PerspectiveCamera;
    heroRoot: THREE.Group;
    heroNodes: HeroNode3D[];
    cameraGlide: CameraGlideState | null;
  } | null>(null);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    } catch {
      window.requestAnimationFrame(() => setWebglError(true));
      return;
    }

    const width = container.clientWidth || 800;
    const height = container.clientHeight || 460;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const preset = getWeatherPreset(weather);
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(preset.skyHex);
    scene.fog = new THREE.FogExp2(preset.fogHex, preset.fogDensity);

    const camera = new THREE.PerspectiveCamera(46, width / height, 0.5, 220);
    camera.position.set(0, 19, 34);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.06;
    controls.maxPolarAngle = Math.PI / 2.15;
    controls.minDistance = 12;
    controls.maxDistance = 62;

    const ambientLight = new THREE.AmbientLight(preset.ambientHex, preset.ambientIntensity);
    scene.add(ambientLight);

    const sunLight = new THREE.DirectionalLight(preset.sunHex, preset.sunIntensity);
    sunLight.position.set(...preset.sunPosition);
    scene.add(sunLight);

    // Aegean sea plane
    const waterGeo = new THREE.PlaneGeometry(240, 240, 24, 24);
    const waterMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(preset.waterHex),
      roughness: 0.35,
      metalness: 0.45,
    });
    const water = new THREE.Mesh(waterGeo, waterMat);
    water.rotation.x = -Math.PI / 2;
    water.position.y = -0.25;
    scene.add(water);

    // Atmospheric particles (deterministic seed — no Math.random)
    const maxParticles = 280;
    const positions = new Float32Array(maxParticles * 3);
    let seed = 1337;
    const nextRand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };
    for (let i = 0; i < maxParticles; i += 1) {
      positions[i * 3] = (nextRand() - 0.5) * 90;
      positions[i * 3 + 1] = nextRand() * 28 + 1;
      positions[i * 3 + 2] = (nextRand() - 0.5) * 90;
    }
    const particleGeo = new THREE.BufferGeometry();
    particleGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const particleMat = new THREE.PointsMaterial({
      color: new THREE.Color(preset.particleHex),
      size: 0.34,
      transparent: true,
      opacity: 0.78,
    });
    const particles = new THREE.Points(particleGeo, particleMat);
    scene.add(particles);

    // Shared classical materials
    const goldMat = new THREE.MeshStandardMaterial({
      color: 0xe6c24a,
      roughness: 0.28,
      metalness: 0.78,
      emissive: 0x3b2c08,
    });
    const marbleMat = new THREE.MeshStandardMaterial({
      color: 0xd8d3c8,
      roughness: 0.62,
      metalness: 0.08,
    });
    const aegeanMat = new THREE.MeshStandardMaterial({
      color: 0x2685a6,
      roughness: 0.3,
      metalness: 0.55,
      emissive: 0x0b2a38,
    });

    const nodes = new Map<string, SanctuaryNode3D>();
    const clickableRoots: THREE.Object3D[] = [];

    for (const item of realms) {
      const built =
        item.zone === 'alexandria'
          ? buildAlexandriaSanctuary(goldMat, marbleMat, aegeanMat)
          : item.zone === 'atlantis'
            ? buildAtlantisSanctuary(goldMat, marbleMat, aegeanMat)
            : buildLyceumSanctuary(goldMat, marbleMat, aegeanMat);

      const haloMat = new THREE.MeshStandardMaterial({
        color: item.isUnlocked ? 0xe6c24a : 0x475569,
        emissive: item.isMastered ? 0x10b981 : item.isUnlocked ? 0x4d3a08 : 0x0f172a,
        roughness: 0.4,
        metalness: 0.5,
      });
      const haloMesh = new THREE.Mesh(new THREE.TorusGeometry(5.6, 0.14, 10, 48), haloMat);
      haloMesh.rotation.x = Math.PI / 2;
      haloMesh.position.y = 0.08;
      built.group.add(haloMesh);

      const pos = new THREE.Vector3(item.coords3d.x, item.coords3d.y, item.coords3d.z);
      built.group.position.copy(pos);
      built.group.traverse((child) => {
        child.userData.realmSlug = item.realm.slug;
      });
      scene.add(built.group);
      clickableRoots.push(built.group);

      nodes.set(item.realm.slug, {
        slug: item.realm.slug,
        group: built.group,
        haloMesh,
        haloMat,
        rotator: built.rotator,
        targetPos: pos.clone(),
      });
    }

    // Golden sea route lines connecting sanctuaries
    if (realms.length >= 2) {
      const routePts = realms.map(
        (r) => new THREE.Vector3(r.coords3d.x, 0.12, r.coords3d.z)
      );
      const lineGeo = new THREE.BufferGeometry().setFromPoints(routePts);
      const lineMat = new THREE.LineBasicMaterial({ color: 0xe6c24a, transparent: true, opacity: 0.5 });
      scene.add(new THREE.Line(lineGeo, lineMat));
    }

    const { root: heroRoot, nodes: heroNodes } = buildAllMythosHeroesGroup(
      Array.from(unlockedBadgeSetRef.current)
    );
    scene.add(heroRoot);
    clickableRoots.push(heroRoot);

    const desiredTarget = new THREE.Vector3(0, 1.5, 0);
    const activeNode = nodes.get(selectedSlug);
    if (activeNode) {
      desiredTarget.set(activeNode.targetPos.x, 2, activeNode.targetPos.z);
      controls.target.copy(desiredTarget);
    }

    sceneRefs.current = {
      scene,
      sunLight,
      ambientLight,
      waterMat,
      particleMat,
      particleDriftY: preset.particleDriftY,
      controls,
      nodes,
      desiredTarget,
      camera,
      heroRoot,
      heroNodes,
      cameraGlide: null,
    };

    const handleControlsStart = () => {
      if (sceneRefs.current) {
        sceneRefs.current.cameraGlide = null;
      }
    };
    controls.addEventListener('start', handleControlsStart);

    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();

    const handleClick = (ev: MouseEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((ev.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((ev.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(clickableRoots, true);
      const heroHit = hits.find((h) => typeof h.object?.userData?.heroId === 'string');
      if (heroHit) {
        onSelectHeroRef.current?.(heroHit.object.userData.heroId as HeroId);
        return;
      }
      if (hits.length > 0) {
        const slug = hits[0].object.userData.realmSlug as string | undefined;
        if (slug) onSelectRef.current(slug);
      }
    };

    renderer.domElement.addEventListener('click', handleClick);

    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth || 800;
      const h = container.clientHeight || 460;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', handleResize);
    const ro = new ResizeObserver(() => handleResize());
    ro.observe(container);

    let frameId = 0;
    let tick = 0;
    const animate = () => {
      frameId = window.requestAnimationFrame(animate);
      tick += 0.012;

      const refs = sceneRefs.current;
      if (refs) {
        refs.nodes.forEach((node) => {
          node.rotator.rotation.y += 0.012;
          node.rotator.position.y += Math.sin(tick * 2) * 0.0025;
        });

        const posAttr = particleGeo.getAttribute('position') as THREE.BufferAttribute;
        for (let i = 0; i < maxParticles; i += 1) {
          let py = posAttr.getY(i) + refs.particleDriftY;
          if (py > 29) py = 1;
          if (py < 0.8) py = 28;
          posAttr.setY(i, py);
        }
        posAttr.needsUpdate = true;

        const activeHero = selectedHeroRef.current;
        const badgeSet = unlockedBadgeSetRef.current;
        for (const hNode of refs.heroNodes) {
          animateMythosHeroNode(
            hNode,
            tick * 4,
            hNode.heroId === activeHero,
            badgeSet.has(hNode.profile.badgeId)
          );
        }
        if (refs.cameraGlide && refs.cameraGlide.active) {
          stepCameraGlide(refs.cameraGlide, refs.camera.position, refs.controls.target, 0.016);
          refs.desiredTarget.copy(refs.controls.target);
        } else {
          refs.controls.target.lerp(refs.desiredTarget, 0.05);
        }
        refs.controls.update();
      }

      renderer.render(scene, camera);
    };
    animate();

    return () => {
      window.cancelAnimationFrame(frameId);
      ro.disconnect();
      window.removeEventListener('resize', handleResize);
      renderer.domElement.removeEventListener('click', handleClick);
      controls.removeEventListener('start', handleControlsStart);
      disposeHeroGroup(heroRoot);
      controls.dispose();
      renderer.dispose();
      sceneRefs.current = null;
    };
    // Rebuild scene only when realm topology changes
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [realms.map((r) => r.realm.slug).join('|')]);

  // Smooth weather & selection updates without recreating WebGL context
  useEffect(() => {
    const refs = sceneRefs.current;
    if (!refs) return;

    const preset = getWeatherPreset(weather);
    refs.scene.background = new THREE.Color(preset.skyHex);
    refs.scene.fog = new THREE.FogExp2(preset.fogHex, preset.fogDensity);
    refs.sunLight.color.set(preset.sunHex);
    refs.sunLight.intensity = preset.sunIntensity;
    refs.sunLight.position.set(...preset.sunPosition);
    refs.ambientLight.color.set(preset.ambientHex);
    refs.ambientLight.intensity = preset.ambientIntensity;
    refs.waterMat.color.set(preset.waterHex);
    refs.particleMat.color.set(preset.particleHex);
    refs.particleDriftY = preset.particleDriftY;

    for (const item of realms) {
      const node = refs.nodes.get(item.realm.slug);
      if (!node) continue;
      const isSelected = item.realm.slug === selectedSlug;
      node.haloMat.color.set(
        isSelected ? 0xf3d35e : item.isMastered ? 0x10b981 : item.isUnlocked ? 0xe6c24a : 0x475569
      );
      node.haloMat.emissive.set(
        isSelected ? 0x7c5e0c : item.isMastered ? 0x065f46 : item.isUnlocked ? 0x3b2c08 : 0x0f172a
      );
      node.haloMesh.scale.setScalar(isSelected ? 1.08 : 1.0);
    }

    const activeNode = refs.nodes.get(selectedSlug);
    if (activeNode) {
      refs.desiredTarget.set(activeNode.targetPos.x, 2, activeNode.targetPos.z);
    }
  }, [weather, selectedSlug, realms]);

  useEffect(() => {
    selectedHeroRef.current = selectedHeroId;
    unlockedBadgeSetRef.current = new Set(unlockedBadgeIds);
    const refs = sceneRefs.current;
    if (!refs) return;
    if (selectedHeroId) {
      const hero = getHeroById(selectedHeroId);
      refs.cameraGlide = createHeroCameraGlide(hero);
    }
  }, [selectedHeroId, unlockedBadgeIds]);

  useEffect(() => {
    if (!cameraResetSeq) return;
    const refs = sceneRefs.current;
    if (!refs) return;
    refs.cameraGlide = createOverviewCameraGlide();
  }, [cameraResetSeq]);

  if (webglError) {
    return (
      <div className="flex h-full w-full items-center justify-center bg-[#0B1320] p-6 text-center">
        <p className="al-body text-[#E6C24A]">{t('realm3d.webglFallback')}</p>
      </div>
    );
  }

  return (
    <div className="relative h-full w-full overflow-hidden bg-[#0B1320]">
      <div ref={mountRef} className="h-full w-full cursor-grab active:cursor-grabbing" />
      <div className="pointer-events-none absolute right-3 bottom-3 left-3 flex flex-wrap items-center justify-between gap-2">
        <span className="al-label rounded-md border border-[#2E4161] bg-[#0B1320]/85 px-3 py-1 text-[#F1ECE1]">
          {t('realm3d.canvasHint')}
        </span>
      </div>
    </div>
  );
}
