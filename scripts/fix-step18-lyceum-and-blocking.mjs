import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();

function readClean(fullPath) {
    return fs.readFileSync(fullPath, 'utf8').replace(/\r\n/g, '\n');
}

function writeClean(fullPath, content) {
    fs.writeFileSync(fullPath, content.replace(/\r\n/g, '\n'), 'utf8');
    console.log('[FIX]', path.relative(ROOT, fullPath));
}

function walkTsx(dir, acc = []) {
    if (!fs.existsSync(dir)) return acc;
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
        const full = path.join(dir, entry.name);
        if (entry.isDirectory()) {
            walkTsx(full, acc);
        } else if (entry.isFile() && entry.name.endsWith('.tsx')) {
            acc.push(full);
        }
    }
    return acc;
}

// ============================================================================
// 1. AUTO-FIND THE EXACT COMPONENT RENDERING /lyceum/matrix & INJECT BUTTON
// ============================================================================
function injectKnowledgeTreeButton() {
    const files = [
        ...walkTsx(path.join(ROOT, 'src/app')),
        ...walkTsx(path.join(ROOT, 'src/components')),
    ];

    const matrixLinkRegex = /(<Link\b[^>]*href=["']\/lyceum\/matrix["'][^>]*>[\s\S]*?<\/Link>)/;
    let patchedCount = 0;

    for (const file of files) {
        let src = readClean(file);
        if (!matrixLinkRegex.test(src)) continue;
        if (src.includes('/lyceum/knowledge-tree')) {
            console.log('[OK] Da co nut Cay Tri thuc:', path.relative(ROOT, file));
            patchedCount++;
            continue;
        }

        const newButton = `
          <Link
            href="/lyceum/knowledge-tree"
            className="inline-flex items-center gap-2 rounded-xl border border-[#E6C24A]/65 bg-[#0B1320] px-4 py-2 text-xs font-bold text-[#E6C24A] transition hover:border-[#E6C24A] hover:bg-[#131D2E]"
          >
            <span>Cây Tri thức &amp; Lộ trình (Lớp 1 → ĐH)</span>
          </Link>`;

        src = src.replace(matrixLinkRegex, '$1' + newButton);
        writeClean(file, src);
        patchedCount++;
    }

    if (patchedCount === 0) {
        console.warn('[WARN] Khong tim thay <Link href="/lyceum/matrix"> trong src/');
    }
}

// ============================================================================
// 2. FIX NEXT 16 BLOCKING ROUTE (Date.now() BEFORE DYNAMIC OPT-IN)
// ============================================================================
function fixMythosTopBarSession() {
    const full = path.join(ROOT, 'src/components/ui/MythosTopBarSession.tsx');
    if (!fs.existsSync(full)) return;
    let src = readClean(full);
    if (src.includes('await connection()')) {
        console.log('[OK] MythosTopBarSession da goi connection()');
        return;
    }

    if (!src.includes("from 'next/server'")) {
        src = "import { connection } from 'next/server';\n" + src;
    }

    const fnRegex = /(export\s+(?:default\s+)?async\s+function\s+\w+\s*\([^)]*\)\s*\{)/;
    if (fnRegex.test(src)) {
        src = src.replace(fnRegex, '$1\n  await connection();');
        writeClean(full, src);
    }
}

function fixSupabaseServerCookies() {
    const full = path.join(ROOT, 'src/lib/supabase/server.ts');
    if (!fs.existsSync(full)) return;
    let src = readClean(full);
    if (src.includes('cookieStore.getAll(); // opt-in dynamic')) {
        console.log('[OK] supabase/server.ts da doc cookieStore.getAll() som');
        return;
    }

    const cookieInitRegex = /(const\s+(\w+)\s*=\s*await\s+cookies\(\)\s*;)/;
    if (cookieInitRegex.test(src)) {
        src = src.replace(cookieInitRegex, '$1\n  $2.getAll(); // opt-in dynamic before GoTrueClient Date.now()');
        writeClean(full, src);
    }
}

injectKnowledgeTreeButton();
fixMythosTopBarSession();
fixSupabaseServerCookies();

console.log('\n=== HOAN TAT VA NUT CAY TRI THUC & LOI BLOCKING ROUTE ===');