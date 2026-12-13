import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();

function readClean(relPath) {
    return fs.readFileSync(path.join(ROOT, relPath), 'utf8').replace(/\r\n/g, '\n');
}

function writeClean(relPath, content) {
    fs.writeFileSync(path.join(ROOT, relPath), content.replace(/\r\n/g, '\n'), 'utf8');
    console.log('[FIX]', relPath);
}

// 1. Fix duplicate imports & weather variable in RealmShellClient.tsx
{
    const rel = 'src/components/zones/RealmShellClient.tsx';
    let src = readClean(rel);

    src = src.replace(
        /MYTHOS_HEROES,\n\s*type ArchitectureZone,\n\s*MYTHOS_HEROES,\n\s*type ArchitectureZone,/g,
        'MYTHOS_HEROES,\n  type ArchitectureZone,'
    );

    const hasWeatherMode = /\b(const|let|var)\s+[^=\n]*\bweatherMode\b/.test(src);
    if (!hasWeatherMode && src.includes('isEveningGatheringMode(weatherMode)')) {
        const ctxMatch = src.match(/const\s*\{([\s\S]*?)\}\s*=\s*useAppContext\(\)/);
        if (ctxMatch) {
            const fields = ctxMatch[1];
            if (!/\bweather\b/.test(fields)) {
                const cleaned = fields.trim().replace(/,\s*$/, '');
                src = src.replace(ctxMatch[0], `const { ${cleaned}, weather } = useAppContext()`);
            }
            src = src.replace('isEveningGatheringMode(weatherMode)', 'isEveningGatheringMode(weather)');
        } else {
            src = src.replace('isEveningGatheringMode(weatherMode)', "isEveningGatheringMode('')");
        }
    }

    writeClean(rel, src);
}

// 2. Fix /olympus/taxonomy-studio/page.tsx to match rbac.ts (canAccessZone) & Next 16 Suspense
{
    const refPath = fs.existsSync(path.join(ROOT, 'src/app/(olympus)/olympus/latex-studio/page.tsx'))
        ? 'src/app/(olympus)/olympus/latex-studio/page.tsx'
        : 'src/app/(olympus)/olympus/page.tsx';
    const refSrc = readClean(refPath);

    const sessionVar = refSrc.match(/const\s+(\w+)\s*=\s*await\s+getServerSession\(\)/)?.[1] ?? 'session';
    const callMatch = refSrc.match(/canAccessZone\([^)]+\)/);
    const checkCall = callMatch ? callMatch[0] : `canAccessZone(${sessionVar}.role, 'olympus')`;

    const pageContent = `import React, { Suspense } from 'react';
import { redirect } from 'next/navigation';
import { getServerSession } from '@/lib/auth/session';
import { canAccessZone } from '@/lib/auth/rbac';
import { TaxonomyStudioClient } from '@/components/olympus/TaxonomyStudioClient';

async function TaxonomyStudioGate() {
  const ${sessionVar} = await getServerSession();
  if (!${checkCall}) {
    redirect('/login?next=%2Folympus%2Ftaxonomy-studio');
  }
  return <TaxonomyStudioClient />;
}

export default function TaxonomyStudioPage() {
  return (
    <Suspense fallback={<div className="p-6 text-xs text-[#94A3B8]">Đang tải Cây Tri thức...</div>}>
      <TaxonomyStudioGate />
    </Suspense>
  );
}
`;
    writeClean('src/app/(olympus)/olympus/taxonomy-studio/page.tsx', pageContent);
}

// 3. Fix regex escapes in grade12-toc-seed.ts
{
    const rel = 'src/modules/taxonomy-engine/grade12-toc-seed.ts';
    let src = readClean(rel);
    src = src
        .replace(
            'const chMatch = line.match(/^(CHƯƠNGs+[IVXLC0-9]+)[.:]?s*(.+)$/i);',
            'const chMatch = line.match(/^(CHƯƠNG\\s+[IVXLC0-9]+)[.:]?\\s*(.+)$/i);'
        )
        .replace(
            'const lessonMatch = line.match(/^(Bàis+d+)[.:]?s*(.+?)(?:s+d{1,3})?$/i);',
            'const lessonMatch = line.match(/^(Bài\\s+\\d+)[.:]?\\s*(.+?)(?:\\s+\\d{1,3})?$/i);'
        );
    writeClean(rel, src);
}

// 4. Make isEveningGatheringMode pure (avoid SSR/client hydration mismatch on new Date())
{
    const rel = 'src/modules/realm-engine/six-realms-plan.ts';
    let src = readClean(rel);
    src = src.replace(
        /export function isEveningGatheringMode[\s\S]*$/,
        `export function isEveningGatheringMode(weatherMode: string): boolean {
  const normalized = weatherMode.toLowerCase();
  return (
    normalized.includes('night') ||
    normalized.includes('dusk') ||
    normalized.includes('sunset') ||
    normalized.includes('twilight') ||
    normalized.includes('star') ||
    normalized.includes('evening') ||
    normalized.includes('dem')
  );
}
`
    );
    writeClean(rel, src);
}

// 5. Avoid synchronous setState-in-effect lint error in TaxonomyStudioClient.tsx
{
    const rel = 'src/components/olympus/TaxonomyStudioClient.tsx';
    let src = readClean(rel);
    const oldEffect = `  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as GradeTaxonomyTree;
        if (parsed && Array.isArray(parsed.chapters) && parsed.chapters.length > 0) {
          setTree(parsed);
          setSelectedGrade(parsed.grade || 12);
        }
      }
    } catch {
      // Ignore storage errors
    }
  }, []);`;

    const newEffect = `  useEffect(() => {
    const timer = window.setTimeout(() => {
      try {
        const raw = window.localStorage.getItem(STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw) as GradeTaxonomyTree;
          if (parsed && Array.isArray(parsed.chapters) && parsed.chapters.length > 0) {
            setTree(parsed);
            setSelectedGrade(parsed.grade || 12);
          }
        }
      } catch {
        // Ignore storage errors
      }
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);`;

    if (src.includes(oldEffect)) {
        src = src.replace(oldEffect, newEffect);
        writeClean(rel, src);
    }
}

console.log('\n=== HOAN TAT VA LOI STEP 17 ===');