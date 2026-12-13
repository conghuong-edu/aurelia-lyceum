import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();

function replaceExact(src, needle, replacement, label) {
    if (!src.includes(needle)) {
        throw new Error('Khong tim thay diem neo [' + label + ']');
    }
    return src.replace(needle, replacement);
}

// ============================================================================
// 1. WIRE UP 6 3D HEROES + RAYCASTER + CAMERA GLIDE IN AURELIAWORLD3D.TSX
// ============================================================================
function patchAureliaWorld3D() {
    const rel = 'src/components/realm/AureliaWorld3D.tsx';
    const full = path.join(ROOT, rel);
    let src = fs.readFileSync(full, 'utf8');

    if (src.includes('buildAllMythosHeroesGroup')) {
        console.log('[OK] Da noi day san:', rel);
        return;
    }

    // 1a. Imports
    src = replaceExact(
        src,
        "import { getWeatherPreset, type ComputedRealmState } from '@/modules/realm-engine';",
        [
            'import {',
            '  animateMythosHeroNode,',
            '  buildAllMythosHeroesGroup,',
            '  createHeroCameraGlide,',
            '  createOverviewCameraGlide,',
            '  disposeHeroGroup,',
            '  getHeroById,',
            '  getWeatherPreset,',
            '  stepCameraGlide,',
            '  type CameraGlideState,',
            '  type ComputedRealmState,',
            '  type HeroId,',
            '  type HeroNode3D,',
            "} from '@/modules/realm-engine';",
        ].join('\n'),
        'AureliaWorld3D:imports'
    );

    // 1b. Optional Props (backward-compatible)
    src = replaceExact(
        src,
        '  onSelectRealm: (slug: string) => void;\n}',
        [
            '  onSelectRealm: (slug: string) => void;',
            '  selectedHeroId?: HeroId | null;',
            '  unlockedBadgeIds?: string[];',
            '  onSelectHero?: (heroId: HeroId) => void;',
            '  cameraResetSeq?: number;',
            '}',
        ].join('\n'),
        'AureliaWorld3D:props'
    );

    // 1c. Destructure new props
    const fnRe =
        /export function AureliaWorld3D\(\{\s*realms,\s*selectedSlug,\s*weather,\s*onSelectRealm,?\s*\}: Props\)/;
    if (!fnRe.test(src)) {
        throw new Error('Khong khop chu ky export function AureliaWorld3D({...}: Props)');
    }
    src = src.replace(
        fnRe,
        [
            'export function AureliaWorld3D({',
            '  realms,',
            '  selectedSlug,',
            '  weather,',
            '  onSelectRealm,',
            '  selectedHeroId = null,',
            '  unlockedBadgeIds = [],',
            '  onSelectHero,',
            '  cameraResetSeq = 0,',
            '}: Props)',
        ].join('\n')
    );

    // 1d. Hero callback & selection refs (avoid rebuilding WebGL context)
    src = replaceExact(
        src,
        '  }, [onSelectRealm]);',
        [
            '  }, [onSelectRealm]);',
            '',
            '  const onSelectHeroRef = useRef(onSelectHero);',
            '  useEffect(() => {',
            '    onSelectHeroRef.current = onSelectHero;',
            '  }, [onSelectHero]);',
            '',
            '  const selectedHeroRef = useRef<HeroId | null>(selectedHeroId);',
            '  const unlockedBadgeSetRef = useRef<Set<string>>(new Set(unlockedBadgeIds));',
        ].join('\n'),
        'AureliaWorld3D:heroRefs'
    );

    // 1e. Extend sceneRefs typing
    src = replaceExact(
        src,
        '    desiredTarget: THREE.Vector3;\n  } | null>(null);',
        [
            '    desiredTarget: THREE.Vector3;',
            '    camera: THREE.PerspectiveCamera;',
            '    heroRoot: THREE.Group;',
            '    heroNodes: HeroNode3D[];',
            '    cameraGlide: CameraGlideState | null;',
            '  } | null>(null);',
        ].join('\n'),
        'AureliaWorld3D:sceneRefsType'
    );

    // 1f. Mount 6 procedural 3D heroes into scene + clickableRoots
    src = replaceExact(
        src,
        '    const desiredTarget = new THREE.Vector3(0, 1.5, 0);',
        [
            '    const { root: heroRoot, nodes: heroNodes } = buildAllMythosHeroesGroup(',
            '      Array.from(unlockedBadgeSetRef.current)',
            '    );',
            '    scene.add(heroRoot);',
            '    clickableRoots.push(heroRoot);',
            '',
            '    const desiredTarget = new THREE.Vector3(0, 1.5, 0);',
        ].join('\n'),
        'AureliaWorld3D:mountHeroes'
    );

    // 1g. Save heroRoot, heroNodes, camera, cameraGlide into sceneRefs.current
    src = replaceExact(
        src,
        '      desiredTarget,\n    };',
        [
            '      desiredTarget,',
            '      camera,',
            '      heroRoot,',
            '      heroNodes,',
            '      cameraGlide: null,',
            '    };',
            '',
            '    const handleControlsStart = () => {',
            '      if (sceneRefs.current) {',
            '        sceneRefs.current.cameraGlide = null;',
            '      }',
            '    };',
            "    controls.addEventListener('start', handleControlsStart);",
        ].join('\n'),
        'AureliaWorld3D:sceneRefsAssign'
    );

    // 1h. Intercept hero clicks via Raycaster before sanctuary clicks
    src = replaceExact(
        src,
        '      const hits = raycaster.intersectObjects(clickableRoots, true);',
        [
            '      const hits = raycaster.intersectObjects(clickableRoots, true);',
            '      const heroHit = hits.find((h) => typeof h.object?.userData?.heroId === \'string\');',
            '      if (heroHit) {',
            '        onSelectHeroRef.current?.(heroHit.object.userData.heroId as HeroId);',
            '        return;',
            '      }',
        ].join('\n'),
        'AureliaWorld3D:raycasterHeroHit'
    );

    // 1i. Animate 6 heroes + smooth frame-rate-independent camera glide
    src = replaceExact(
        src,
        '        refs.controls.target.lerp(refs.desiredTarget, 0.05);\n        refs.controls.update();',
        [
            '        const activeHero = selectedHeroRef.current;',
            '        const badgeSet = unlockedBadgeSetRef.current;',
            '        for (const hNode of refs.heroNodes) {',
            '          animateMythosHeroNode(',
            '            hNode,',
            '            tick * 4,',
            '            hNode.heroId === activeHero,',
            '            badgeSet.has(hNode.profile.badgeId)',
            '          );',
            '        }',
            '        if (refs.cameraGlide && refs.cameraGlide.active) {',
            '          stepCameraGlide(refs.cameraGlide, refs.camera.position, refs.controls.target, 0.016);',
            '          refs.desiredTarget.copy(refs.controls.target);',
            '        } else {',
            '          refs.controls.target.lerp(refs.desiredTarget, 0.05);',
            '        }',
            '        refs.controls.update();',
        ].join('\n'),
        'AureliaWorld3D:animateLoop'
    );

    // 1j. Cleanup GPU hero geometries/materials & OrbitControls listener
    src = replaceExact(
        src,
        '      controls.dispose();',
        [
            "      controls.removeEventListener('start', handleControlsStart);",
            '      disposeHeroGroup(heroRoot);',
            '      controls.dispose();',
        ].join('\n'),
        'AureliaWorld3D:cleanup'
    );

    // 1k. Trigger smooth camera glide when selectedHeroId / cameraResetSeq changes
    src = replaceExact(
        src,
        '  }, [weather, selectedSlug, realms]);',
        [
            '  }, [weather, selectedSlug, realms]);',
            '',
            '  useEffect(() => {',
            '    selectedHeroRef.current = selectedHeroId;',
            '    unlockedBadgeSetRef.current = new Set(unlockedBadgeIds);',
            '    const refs = sceneRefs.current;',
            '    if (!refs) return;',
            '    if (selectedHeroId) {',
            '      const hero = getHeroById(selectedHeroId);',
            '      refs.cameraGlide = createHeroCameraGlide(hero);',
            '    }',
            '  }, [selectedHeroId, unlockedBadgeIds]);',
            '',
            '  useEffect(() => {',
            '    if (!cameraResetSeq) return;',
            '    const refs = sceneRefs.current;',
            '    if (!refs) return;',
            '    refs.cameraGlide = createOverviewCameraGlide();',
            '  }, [cameraResetSeq]);',
        ].join('\n'),
        'AureliaWorld3D:heroGlideEffects'
    );

    fs.writeFileSync(full, src.replace(/\r\n/g, '\n'), 'utf8');
    console.log('[PATCH]', rel);
}

// ============================================================================
// 2. WIRE UP HERO ROSTER BAR & 3-CHAPTER STORY PANEL IN REALMSHELLCLIENT.TSX
// ============================================================================
function patchRealmShellClient() {
    const rel = 'src/components/zones/RealmShellClient.tsx';
    const full = path.join(ROOT, rel);
    let src = fs.readFileSync(full, 'utf8');

    if (src.includes('HeroStoryPanel')) {
        console.log('[OK] Da noi day san:', rel);
        return;
    }

    // 2a. Imports from realm-engine
    src = replaceExact(
        src,
        '  computeRealmUnlockChain,',
        [
            '  computeRealmUnlockChain,',
            '  getHeroById,',
            '  normalizeZone,',
            '  type HeroId,',
        ].join('\n'),
        'RealmShellClient:realmEngineImports'
    );

    // 2b. Component & hook imports
    src = replaceExact(
        src,
        "import { SanctuaryLoopPanel } from '@/components/realm/SanctuaryLoopPanel';",
        [
            "import { SanctuaryLoopPanel } from '@/components/realm/SanctuaryLoopPanel';",
            "import { HeroRosterBar } from '@/components/realm/HeroRosterBar';",
            "import { HeroStoryPanel } from '@/components/realm/HeroStoryPanel';",
            "import { useHeroBadges } from '@/hooks/useHeroBadges';",
        ].join('\n'),
        'RealmShellClient:heroComponentImports'
    );

    // 2c. State & handlers
    src = replaceExact(
        src,
        '  const [loopExpanded, setLoopExpanded] = useState(false);',
        [
            '  const [loopExpanded, setLoopExpanded] = useState(false);',
            '  const [selectedHeroId, setSelectedHeroId] = useState<HeroId | null>(null);',
            '  const [cameraResetSeq, setCameraResetSeq] = useState<number>(0);',
            '  const { unlockedBadgeIds, unlockBadge } = useHeroBadges();',
            '',
            '  const activeHero = useMemo(',
            '    () => (selectedHeroId ? getHeroById(selectedHeroId) : null),',
            '    [selectedHeroId]',
            '  );',
            '',
            '  const handleSelectHero = (heroId: HeroId) => {',
            '    setSelectedHeroId(heroId);',
            '    setLoopOpen(false);',
            '    const hero = getHeroById(heroId);',
            '    const matchRealm = realms.find((r) => normalizeZone(r.architecture_zone) === hero.zone);',
            '    if (matchRealm) {',
            '      setSelectedSlug(matchRealm.slug);',
            '    }',
            '  };',
            '',
            '  const handleResetHeroCamera = () => {',
            '    setSelectedHeroId(null);',
            '    setCameraResetSeq((n) => n + 1);',
            '  };',
        ].join('\n'),
        'RealmShellClient:heroState'
    );

    // 2d. Pass hero props ONLY to <AureliaWorld3D />
    src = replaceExact(
        src,
        [
            '            <AureliaWorld3D',
            '              realms={computedRealms}',
            "              selectedSlug={activeRealmState?.realm.slug ?? ''}",
            '              weather={weather}',
            '              onSelectRealm={handleSelectRealm}',
            '            />',
        ].join('\n'),
        [
            '            <AureliaWorld3D',
            '              realms={computedRealms}',
            "              selectedSlug={activeRealmState?.realm.slug ?? ''}",
            '              weather={weather}',
            '              onSelectRealm={handleSelectRealm}',
            '              selectedHeroId={selectedHeroId}',
            '              unlockedBadgeIds={unlockedBadgeIds}',
            '              onSelectHero={handleSelectHero}',
            '              cameraResetSeq={cameraResetSeq}',
            '            />',
        ].join('\n'),
        'RealmShellClient:AureliaWorld3DProps'
    );

    // 2e. Mount HeroRosterBar & HeroStoryPanel inside the stage container
    src = replaceExact(
        src,
        '          {/* Minimal Floating Top HUD inside Stage (Zero clutter) */}',
        [
            '          {/* Phase 2: 6 Mythos Heroes Roster & 3-Chapter Story Panel */}',
            '          <div className="pointer-events-auto absolute right-3 bottom-12 left-3 z-20 max-w-2xl">',
            '            <HeroRosterBar',
            '              selectedHeroId={selectedHeroId}',
            '              unlockedBadgeIds={unlockedBadgeIds}',
            '              onSelectHero={handleSelectHero}',
            '              onResetCamera={handleResetHeroCamera}',
            '            />',
            '          </div>',
            '          {activeHero && (',
            '            <div className="pointer-events-auto absolute top-16 right-3 z-30 w-[calc(100%-1.5rem)] max-w-xl">',
            '              <HeroStoryPanel',
            '                hero={activeHero}',
            '                unlockedBadgeIds={unlockedBadgeIds}',
            '                onUnlockBadge={unlockBadge}',
            '                onSelectHero={handleSelectHero}',
            '                onResetCamera={handleResetHeroCamera}',
            '                onClose={() => setSelectedHeroId(null)}',
            '              />',
            '            </div>',
            '          )}',
            '',
            '          {/* Minimal Floating Top HUD inside Stage (Zero clutter) */}',
        ].join('\n'),
        'RealmShellClient:mountHeroPanels'
    );

    fs.writeFileSync(full, src.replace(/\r\n/g, '\n'), 'utf8');
    console.log('[PATCH]', rel);
}

patchAureliaWorld3D();
patchRealmShellClient();

console.log('\n=== HOAN TAT BOOTSTRAP STEP 14 (WIREUP PHASE 2 INTO /REALM) ===');