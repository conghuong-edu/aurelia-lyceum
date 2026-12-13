import fs from 'node:fs';
import path from 'node:path';

const dropAndAddCheck = [
    'ALTER TABLE public.journal_posts DROP CONSTRAINT IF EXISTS journal_posts_category_check;',
    'ALTER TABLE public.journal_posts',
    '  ADD CONSTRAINT journal_posts_category_check CHECK (char_length(btrim(category)) >= 2);',
].join('\n');

// 1. Cap nhat file 005
const sql005Path = path.resolve(
    'supabase/migrations/20261213_005_step8_journal_agora_olympus_ai.sql'
);
if (fs.existsSync(sql005Path)) {
    let src = fs.readFileSync(sql005Path, 'utf8');
    if (!src.includes('DROP CONSTRAINT IF EXISTS journal_posts_category_check')) {
        src = src.replace(
            'ALTER TABLE public.journal_posts ENABLE ROW LEVEL SECURITY;',
            dropAndAddCheck + '\n\nALTER TABLE public.journal_posts ENABLE ROW LEVEL SECURITY;'
        );
    }
    if (!src.includes('ALTER COLUMN author_id DROP NOT NULL')) {
        src = src.replace(
            'ALTER TABLE public.forum_threads ENABLE ROW LEVEL SECURITY;',
            'ALTER TABLE public.forum_threads ALTER COLUMN author_id DROP NOT NULL;\n\nALTER TABLE public.forum_threads ENABLE ROW LEVEL SECURITY;'
        );
    }
    fs.writeFileSync(sql005Path, src, 'utf8');
    console.log('[UPDATE] 20261213_005_step8_journal_agora_olympus_ai.sql');
}

// 2. Cap nhat file 006 (phong truong hop chay doc lap)
const sql006Path = path.resolve(
    'supabase/migrations/20261213_006_step8_polls_replies_billing_tax.sql'
);
if (fs.existsSync(sql006Path)) {
    let src = fs.readFileSync(sql006Path, 'utf8');
    if (!src.includes('DROP CONSTRAINT IF EXISTS journal_posts_category_check')) {
        src = src.replace(
            'INSERT INTO public.journal_posts',
            dropAndAddCheck + '\n\nINSERT INTO public.journal_posts'
        );
    }
    fs.writeFileSync(sql006Path, src, 'utf8');
    console.log('[UPDATE] 20261213_006_step8_polls_replies_billing_tax.sql');
}

console.log('\n=== DA MO RANG BUOC journal_posts_category_check AN TOAN ===');