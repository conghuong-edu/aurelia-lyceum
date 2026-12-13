import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();

function readClean(relPath) {
    return fs.readFileSync(path.join(ROOT, relPath), 'utf8').replace(/\r\n/g, '\n');
}

function writeClean(relPath, content) {
    fs.writeFileSync(path.join(ROOT, relPath), content.replace(/\r\n/g, '\n'), 'utf8');
    console.log('[PATCH]', relPath);
}

// ============================================================================
// 1. FALLBACK SYSTEM_GEMINI_API_KEY FOR TOC IMAGE OCR ROUTE
// ============================================================================
function patchTocOcrEnvKey() {
    const rel = 'src/app/api/olympus/parse-toc-image/route.ts';
    if (!fs.existsSync(path.join(ROOT, rel))) return;
    let src = readClean(rel);
    if (src.includes('process.env.SYSTEM_GEMINI_API_KEY')) {
        console.log('[OK] Da co SYSTEM_GEMINI_API_KEY:', rel);
        return;
    }
    if (src.includes('process.env.GEMINI_API_KEY ||')) {
        src = src.replace(
            'process.env.GEMINI_API_KEY ||',
            'process.env.SYSTEM_GEMINI_API_KEY || process.env.GEMINI_API_KEY ||'
        );
        writeClean(rel, src);
    }
}

// ============================================================================
// 2. FIX ESCAPES IN learning-path-engine.ts
// ============================================================================
function patchLearningPathEscapes() {
    const rel = 'src/modules/knowledge-tree/learning-path-engine.ts';
    if (!fs.existsSync(path.join(ROOT, rel))) return;
    let src = readClean(rel);
    const original = src;

    src = src.replace(
        /if \(lower\.includes\('đơn điệu'\)\) \{[\s\S]*?videoUrl: '',/,
        `if (lower.includes('đơn điệu')) {
    return {
      id,
      problemTypeTitle,
      theoryContent:
        "**Phương pháp 3 bước:**\\n1. Tìm tập xác định $D$ và tính đạo hàm $y'$.\\n2. Giải $y' = 0$ (hoặc tìm điểm không xác định của $y'$) để lập bảng biến thiên.\\n3. Kết luận khoảng đồng biến ($y' > 0$) và nghịch biến ($y' < 0$).",
      workedExample:
        "**Ví dụ:** Xét tính đơn điệu của $y = x^3 - 3x^2 + 1$.\\n- $y' = 3x^2 - 6x = 0 \\\\Leftrightarrow x = 0$ hoặc $x = 2$.\\n- Hàm số đồng biến trên $(-\\\\infty; 0)$ và $(2; +\\\\infty)$, nghịch biến trên $(0; 2)$.",
      videoUrl: '',`
    );

    src = src.replace(
        /parsed\.pathname\.replace\([^)]+\)/,
        "parsed.pathname.replace(/^\\/+/, '')"
    );

    if (src !== original) {
        writeClean(rel, src);
    } else {
        console.log('[OK] Cu phap chuan:', rel);
    }
}

// ============================================================================
// 3. FIX JSX EXPRESSION IN KnowledgeTreeHubClient.tsx
// ============================================================================
function patchKnowledgeTreeJsx() {
    const rel = 'src/components/lyceum/KnowledgeTreeHubClient.tsx';
    if (!fs.existsSync(path.join(ROOT, rel))) return;
    let src = readClean(rel);
    const original = src;

    src = src
        .replace(
            '**Xưởng Ma trận & Ngân hàng câu hỏi**',
            '<strong>Xưởng Ma trận &amp; Ngân hàng câu hỏi</strong>'
        )
        .replace(
            '**{activeMilestone.fullLabel}**',
            '<strong>{activeMilestone.fullLabel}</strong>'
        )
        .replace(/\$p\\+text\{--\}d\$/g, '<strong>p–d</strong>');

    if (src !== original) {
        writeClean(rel, src);
    } else {
        console.log('[OK] JSX chuan:', rel);
    }
}

// ============================================================================
// 4. JOURNAL TIME FILTER (WEEK / MONTH / YEAR) + LATEX SUMMARY ON LEFT LIST
// ============================================================================
function patchJournalClient() {
    const rel = 'src/components/zones/JournalShellClient.tsx';
    if (!fs.existsSync(path.join(ROOT, rel))) return;
    let src = readClean(rel);
    const original = src;

    if (!src.includes("type TimeFilter = 'all' | 'week' | 'month' | 'year';")) {
        src = src.replace(
            "import React, { useMemo, useState } from 'react';",
            "import React, { useEffect, useMemo, useState } from 'react';"
        );

        src = src.replace(
            'const PAGE_SIZE = 5;',
            "type TimeFilter = 'all' | 'week' | 'month' | 'year';\n\nconst PAGE_SIZE = 5;"
        );

        src = src.replace(
            "  const [selectedCat, setSelectedCat] = useState<string>('all');",
            [
                "  const [selectedCat, setSelectedCat] = useState<string>('all');",
                "  const [timeFilter, setTimeFilter] = useState<TimeFilter>('all');",
                '  const [nowMs, setNowMs] = useState<number | null>(null);',
                '',
                '  useEffect(() => {',
                '    const timer = window.setTimeout(() => setNowMs(Date.now()), 0);',
                '    return () => window.clearTimeout(timer);',
                '  }, []);',
            ].join('\n')
        );

        const oldFiltered = `  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return posts.filter((p) => {
      if (selectedCat !== 'all' && p.category !== selectedCat) return false;
      if (!q) return true;
      return (
        p.title_vi.toLowerCase().includes(q) ||
        p.title_en.toLowerCase().includes(q) ||
        p.summary_vi.toLowerCase().includes(q)
      );
    });
  }, [posts, search, selectedCat]);`;

        const newFiltered = `  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const maxDays =
      timeFilter === 'week'
        ? 7
        : timeFilter === 'month'
          ? 30
          : timeFilter === 'year'
            ? 365
            : null;

    return posts.filter((p) => {
      if (selectedCat !== 'all' && p.category !== selectedCat) return false;
      if (maxDays !== null && nowMs !== null) {
        if (!p.published_at) return false;
        const ts = Date.parse(p.published_at);
        if (Number.isNaN(ts)) return false;
        const diffMs = nowMs - ts;
        if (diffMs < -86_400_000 || diffMs > maxDays * 86_400_000) return false;
      }
      if (!q) return true;
      return (
        p.title_vi.toLowerCase().includes(q) ||
        p.title_en.toLowerCase().includes(q) ||
        p.summary_vi.toLowerCase().includes(q)
      );
    });
  }, [posts, search, selectedCat, timeFilter, nowMs]);`;

        if (src.includes(oldFiltered)) {
            src = src.replace(oldFiltered, newFiltered);
        } else {
            console.warn('[WARN] Khong khop khoi filtered useMemo trong', rel);
        }

        const catSelectRegex = /(<select\b[\s\S]*?value=\{selectedCat\}[\s\S]*?<\/select>)/;
        if (catSelectRegex.test(src)) {
            const timeSelectJsx = `
          <select
            aria-label={locale === 'vi' ? 'Lọc theo thời gian' : 'Filter by time'}
            value={timeFilter}
            onChange={(e) => {
              setTimeFilter(e.target.value as TimeFilter);
              setPage(1);
            }}
            className="rounded-lg border border-[#24324A] bg-[#0B1320] px-2.5 py-1.5 text-xs text-[#F1ECE1] focus:border-[#E6C24A] focus:outline-none"
          >
            <option value="all">{locale === 'vi' ? 'Mọi thời gian' : 'All time'}</option>
            <option value="week">{locale === 'vi' ? 'Tuần này (7 ngày)' : 'This week (7d)'}</option>
            <option value="month">{locale === 'vi' ? 'Tháng này (30 ngày)' : 'This month (30d)'}</option>
            <option value="year">{locale === 'vi' ? 'Năm nay (12 tháng)' : 'This year (12m)'}</option>
          </select>`;
            src = src.replace(catSelectRegex, '$1' + timeSelectJsx);
        } else {
            console.warn('[WARN] Khong tim thay <select value={selectedCat}> trong', rel);
        }
    }

    src = src.replace(
        /<p\b([^>]*)>\s*\{([^}]*summary_vi[^}]*)\}\s*<\/p>/g,
        (match, attrs, expr) => {
            if (match.includes('MathLatexView')) return match;
            return `<div${attrs}><MathLatexView content={${expr}} compact richMode={false} /></div>`;
        }
    );

    if (src !== original) {
        writeClean(rel, src);
    } else {
        console.log('[OK] JournalShellClient.tsx da cap nhat:', rel);
    }
}

// ============================================================================
// 5. COMPACT TOPBAR TO 1 ROW & REMOVE DUPLICATE OLYMPUS BUTTON
// ============================================================================
function patchMythosTopBar() {
    const rel = 'src/components/ui/MythosTopBar.tsx';
    if (!fs.existsSync(path.join(ROOT, rel))) return;
    let src = readClean(rel);
    const original = src;

    src = src.replace(
        /\s*<Link\s+href="\/olympus"\s+className="al-label hidden md:inline-flex[\s\S]*?<\/Link>\s*/,
        '\n              '
    );

    src = src.replace('max-w-[140px] truncate', 'max-w-[115px] truncate');

    if (src.includes('flex-wrap items-center justify-between') && !src.includes('xl:flex-nowrap')) {
        src = src.replace(
            'flex-wrap items-center justify-between',
            'flex-wrap xl:flex-nowrap items-center justify-between'
        );
    }

    if (src !== original) {
        writeClean(rel, src);
    } else {
        console.log('[OK] MythosTopBar.tsx da gon:', rel);
    }
}

patchTocOcrEnvKey();
patchLearningPathEscapes();
patchKnowledgeTreeJsx();
patchJournalClient();
patchMythosTopBar();

console.log('\n=== HOAN TAT STEP 18B (ALL FIXES + JOURNAL TIME FILTER + HEADER 1 ROW) ===');