import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();

function writeFile(relPath, content) {
    const fullPath = path.join(ROOT, relPath);
    fs.mkdirSync(path.dirname(fullPath), { recursive: true });
    fs.writeFileSync(fullPath, content.replace(/\r\n/g, '\n'), 'utf8');
    console.log('[WRITE]', relPath);
}

function readClean(relPath) {
    const fullPath = path.join(ROOT, relPath);
    return fs.readFileSync(fullPath, 'utf8').replace(/\r\n/g, '\n');
}

// ============================================================================
// 1. CUSTOM BRAND FAVICON (src/app/icon.svg) — REPLACES DEFAULT 'N' ICON
// ============================================================================
writeFile(
    'src/app/icon.svg',
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" fill="none">
  <rect width="64" height="64" rx="14" fill="#0B1320"/>
  <rect x="3" y="3" width="58" height="58" rx="11" stroke="#E6C24A" stroke-opacity="0.45" stroke-width="1.5"/>
  <circle cx="32" cy="32" r="20" stroke="#38A3C7" stroke-width="1.5" stroke-dasharray="3 3"/>
  <path d="M32 13L47 45H17L32 13Z" stroke="#E6C24A" stroke-width="2.2" fill="#131D2E" fill-opacity="0.7"/>
  <text x="32" y="38" text-anchor="middle" fill="#F8FAFC" font-family="Georgia, serif" font-weight="700" font-size="16">AL</text>
</svg>
`
);

// ============================================================================
// 2. PATCH HOME PAGE (/) TO HANDLE LEFTOVER ?code= OAUTH QUERY SAFELY
// ============================================================================
function patchHomePageCodeRedirect() {
    const rel = 'src/app/page.tsx';
    const full = path.join(ROOT, rel);
    if (!fs.existsSync(full)) return;
    let src = readClean(rel);
    if (src.includes('/auth/callback?code=')) {
        console.log('[OK] Already patched:', rel);
        return;
    }

    if (!src.includes("import { redirect } from 'next/navigation';")) {
        src = "import { redirect } from 'next/navigation';\n" + src;
    }

    const fnMatch = src.match(/export default async function \w+\([^)]*\)\s*\{/);
    if (!fnMatch) {
        console.log('[SKIP] Home page signature not async:', rel);
        return;
    }

    const sig = fnMatch[0];
    const hasSearchParams = sig.includes('searchParams');
    const updatedSig = hasSearchParams
        ? sig
        : 'export default async function HomePage({ searchParams }: { searchParams?: Promise<{ code?: string; next?: string }> }) {';

    src = src.replace(sig, updatedSig);
    const guardCode = [
        '  const sp = searchParams ? await searchParams : undefined;',
        '  if (sp?.code) {',
        '    const nextTarget = encodeURIComponent(sp.next && sp.next.startsWith("/") ? sp.next : "/realm");',
        '    redirect(`/auth/callback?code=${encodeURIComponent(sp.code)}&next=${nextTarget}`);',
        '  }',
    ].join('\n');

    src = src.replace(updatedSig, updatedSig + '\n' + guardCode);
    fs.writeFileSync(full, src, 'utf8');
    console.log('[PATCH]', rel);
}

// ============================================================================
// 3. PATCH MYTHOSTOPBAR.TSX TO SHOW DISPLAY NAME ON ALL SCREENS + OLYMPUS LINK
// ============================================================================
function patchMythosTopBar() {
    const rel = 'src/components/ui/MythosTopBar.tsx';
    const full = path.join(ROOT, rel);
    if (!fs.existsSync(full)) return;
    let src = readClean(rel);
    if (src.includes('max-w-[140px] truncate')) {
        console.log('[OK] Already patched:', rel);
        return;
    }

    src = src.replace(
        `<span className="al-label hidden xl:inline text-[#F1ECE1]">
                {displayName} · <span className="text-[#E6C24A]">{t('ui.role_' + role)}</span>
              </span>`,
        `<Link
                href="/olympus"
                className="al-label hidden md:inline-flex items-center rounded-md border border-[#E6C24A]/45 bg-[#0B1320] px-2 py-1 text-[11px] font-semibold text-[#E6C24A] hover:border-[#E6C24A]"
              >
                Olympus
              </Link>
              <span className="al-label max-w-[140px] truncate text-xs text-[#F1ECE1]" title={displayName || ''}>
                {displayName}
              </span>`
    );

    fs.writeFileSync(full, src, 'utf8');
    console.log('[PATCH]', rel);
}

// ============================================================================
// 4. SIX REALM ZONES DEFINITION (5 MATH BRANCHES + 1 EVENING STAR-GAZING SYMPOSIUM)
// ============================================================================
writeFile(
    'src/modules/realm-engine/six-realms-plan.ts',
    `export interface SixRealmZoneSpec {
  id: string;
  order: 1 | 2 | 3 | 4 | 5 | 6;
  branchVi: string;
  branchEn: string;
  nameVi: string;
  nameEn: string;
  landmarkVi: string;
  landmarkEn: string;
  accentHex: string;
  eveningGathering: boolean;
}

export const SIX_REALM_ZONES: SixRealmZoneSpec[] = [
  {
    id: 'samos-number-theory',
    order: 1,
    branchVi: 'Số học',
    branchEn: 'Number Theory',
    nameVi: 'Đảo Samos — Vườn Hòa âm',
    nameEn: 'Samos Isle — Harmony Grove',
    landmarkVi: 'Sàng số nguyên tố & Cung âm thanh',
    landmarkEn: 'Prime Sieve & Harmonic Arc',
    accentHex: '#F59E0B',
    eveningGathering: false,
  },
  {
    id: 'baghdad-algebra',
    order: 2,
    branchVi: 'Đại số',
    branchEn: 'Algebra',
    nameVi: 'Lầu Baghdad — Ngôi nhà Trí tuệ',
    nameEn: 'Baghdad Dome — House of Wisdom',
    landmarkVi: 'Vòm cân phương trình & Tỉ lệ ánh kim',
    landmarkEn: 'Equation Balance Dome & Golden Ratio',
    accentHex: '#EAB308',
    eveningGathering: false,
  },
  {
    id: 'atlantis-geometry',
    order: 3,
    branchVi: 'Hình học',
    branchEn: 'Geometry',
    nameVi: 'Quần đảo Atlantis — Vòng thành Hình học',
    nameEn: 'Atlantis Ring — Geometry Citadel',
    landmarkVi: 'Ba vòng kênh đồng tâm & Khối đa diện',
    landmarkEn: 'Concentric Canals & Polyhedra',
    accentHex: '#38BDF8',
    eveningGathering: false,
  },
  {
    id: 'lyceum-calculus',
    order: 4,
    branchVi: 'Giải tích',
    branchEn: 'Calculus',
    nameVi: 'Học viện Lyceum — Sân tròn Giải tích',
    nameEn: 'Lyceum Court — Calculus Rotunda',
    landmarkVi: 'Hỗn thiên nghi cực trị & Đường cong',
    landmarkEn: 'Extremum Armillary & Curves',
    accentHex: '#E6C24A',
    eveningGathering: false,
  },
  {
    id: 'alexandria-combinatorics',
    order: 5,
    branchVi: 'Tổ hợp & Xác suất',
    branchEn: 'Combinatorics & Probability',
    nameVi: 'Thư viện Alexandria — Hải đăng Tổ hợp',
    nameEn: 'Alexandria Pharos — Combinatorics Beacon',
    landmarkVi: 'Hải đăng mạng đồ thị & Không gian mẫu',
    landmarkEn: 'Graph Lighthouse & Sample Space',
    accentHex: '#2DD4BF',
    eveningGathering: false,
  },
  {
    id: 'aurelia-star-symposium',
    order: 6,
    branchVi: 'Toán Vui & Giao lưu',
    branchEn: 'Math Symposium & Stars',
    nameVi: 'Quảng trường Ánh sao — Toán Vui',
    nameEn: 'Starlight Plaza — Math Symposium',
    landmarkVi: 'Đài thiên văn đêm — Tụ họp Agent ngắm sao',
    landmarkEn: 'Night Observatory — Evening Agent Gathering',
    accentHex: '#C084FC',
    eveningGathering: true,
  },
];

export function isEveningGatheringMode(weatherMode: string): boolean {
  const normalized = weatherMode.toLowerCase();
  if (normalized.includes('night') || normalized.includes('dusk') || normalized.includes('star') || normalized.includes('dem')) {
    return true;
  }
  const hour = new Date().getHours();
  return hour >= 18 || hour < 5;
}
`
);

patchHomePageCodeRedirect();
patchMythosTopBar();

console.log('\n=== HOAN TAT BOOTSTRAP STEP 16 (AUTH SYNC, FAVICON AL & 6 REALM ZONES PLAN) ===');