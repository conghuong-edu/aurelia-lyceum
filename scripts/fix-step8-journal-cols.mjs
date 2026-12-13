import fs from 'node:fs';
import path from 'node:path';

const targets = [
    'supabase/migrations/20261213_005_step8_journal_agora_olympus_ai.sql',
    'supabase/migrations/20261213_006_step8_polls_replies_billing_tax.sql',
    'src/app/api/journal/route.ts',
    'src/app/journal/page.tsx',
    'src/components/zones/JournalShellClient.tsx',
];

for (const rel of targets) {
    const abs = path.resolve(rel);
    if (!fs.existsSync(abs)) {
        console.log('[SKIP] Khong tim thay: ' + rel);
        continue;
    }
    const before = fs.readFileSync(abs, 'utf8');
    const after = before
        .replaceAll('content_vi', 'content_md_vi')
        .replaceAll('content_en', 'content_md_en');

    if (after !== before) {
        fs.writeFileSync(abs, after, 'utf8');
        console.log('[SYNC] ' + rel);
    } else {
        console.log('[OK] Da dung ten cot: ' + rel);
    }
}

console.log('\n=== DA DONG BO TEN COT content_md_vi / content_md_en CHO JOURNAL_POSTS ===');