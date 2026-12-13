import fs from 'node:fs';
import path from 'node:path';

function walkFiles(dir, out = []) {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
        const full = path.join(dir, entry.name);
        if (entry.isDirectory()) {
            walkFiles(full, out);
        } else if (/\.(tsx|ts|css)$/.test(entry.name) && !entry.name.endsWith('.d.ts')) {
            out.push(full);
        }
    }
    return out;
}

const files = walkFiles(path.resolve('src'));
let changedCount = 0;

for (const file of files) {
    const before = fs.readFileSync(file, 'utf8');
    let after = before
        // Dong bo moi ma vang cu/lech sac sang #E6C24A (chinh) va #F3D35E (hover)
        .replaceAll('#D4AF37', '#E6C24A')
        .replaceAll('#d4af37', '#E6C24A')
        .replaceAll('#e1be4d', '#F3D35E')
        .replaceAll('#E1BE4D', '#F3D35E')
        // Neu nut dang co nen vang #E6C24A ma chu bi thiet lap thanh mau sang (#F1ECE1 / #F8FAFC / text-white), ep ve text-[#0B1320]
        .replace(
            /(bg-\[#E6C24A\][^"']*)(text-(?:white|\[#F1ECE1\]|\[#F8FAFC\]))/g,
            '$1text-[#0B1320]'
        );

    if (after !== before) {
        fs.writeFileSync(file, after, 'utf8');
        changedCount += 1;
        console.log('[FIX CONTRAST] ' + path.relative(process.cwd(), file));
    }
}

console.log(`\n=== HOAN TAT QUET VA CHUAN HOA MAU VANG (${changedCount} TEP) ===`);