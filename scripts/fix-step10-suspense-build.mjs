import fs from 'node:fs';
import path from 'node:path';

function walkPages(dir, out = []) {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
        const full = path.join(dir, entry.name);
        if (entry.isDirectory()) {
            walkPages(full, out);
        } else if (entry.name === 'page.tsx') {
            out.push(full);
        }
    }
    return out;
}

function ensureSuspenseImport(src) {
    if (/\bSuspense\b/.test(src)) return src;
    if (/import\s+React\s+from\s+['"]react['"];?/.test(src)) {
        return src.replace(
            /import\s+React\s+from\s+['"]react['"];?/,
            "import React, { Suspense } from 'react';"
        );
    }
    if (/import\s+React,\s*\{([^}]*)\}\s+from\s+['"]react['"];?/.test(src)) {
        return src.replace(
            /import\s+React,\s*\{([^}]*)\}\s+from\s+['"]react['"];?/,
            "import React, { Suspense, $1 } from 'react';"
        );
    }
    if (/import\s*\{([^}]*)\}\s+from\s+['"]react['"];?/.test(src)) {
        return src.replace(
            /import\s*\{([^}]*)\}\s+from\s+['"]react['"];?/,
            "import { Suspense, $1 } from 'react';"
        );
    }
    return "import { Suspense } from 'react';\n" + src;
}

const pageFiles = walkPages(path.resolve('src/app'));
let patched = 0;

for (const file of pageFiles) {
    const rel = path.relative(process.cwd(), file);
    const src = fs.readFileSync(file, 'utf8');

    if (/^['"]use client['"]/.test(src.trim())) continue;
    if (src.includes('<Suspense')) continue;

    const match = src.match(/export\s+default\s+async\s+function\s+([A-Za-z0-9_]+)\s*\(/);
    if (!match || match.index === undefined) continue;

    const fnName = match[1];
    const openParenIdx = match.index + match[0].length - 1;

    let depth = 0;
    let closeParenIdx = -1;
    for (let i = openParenIdx; i < src.length; i += 1) {
        if (src[i] === '(') depth += 1;
        else if (src[i] === ')') {
            depth -= 1;
            if (depth === 0) {
                closeParenIdx = i;
                break;
            }
        }
    }
    if (closeParenIdx === -1) continue;

    const rawParams = src.slice(openParenIdx + 1, closeParenIdx).trim();
    const contentName = fnName + 'Content';

    let updated =
        src.slice(0, match.index) +
        'async function ' +
        contentName +
        '(' +
        src.slice(openParenIdx + 1);

    updated = ensureSuspenseImport(updated);

    const wrapper =
        rawParams.length === 0
            ? [
                '',
                `export default function ${fnName}() {`,
                '  return (',
                '    <Suspense fallback={<div className="py-8" />}>',
                `      <${contentName} />`,
                '    </Suspense>',
                '  );',
                '}',
                '',
            ].join('\n')
            : [
                '',
                `export default function ${fnName}(props: Parameters<typeof ${contentName}>[0]) {`,
                '  return (',
                '    <Suspense fallback={<div className="py-8" />}>',
                `      <${contentName} {...props} />`,
                '    </Suspense>',
                '  );',
                '}',
                '',
            ].join('\n');

    updated = updated.trimEnd() + '\n' + wrapper;
    fs.writeFileSync(file, updated, 'utf8');
    patched += 1;
    console.log('[WRAP SUSPENSE] ' + rel + ' (' + fnName + ')');
}

console.log(`\n=== HOAN TAT BOC <Suspense> CHO ${patched} TRANG DONG ===`);