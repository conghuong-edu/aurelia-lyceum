import fs from 'node:fs';
import path from 'node:path';

const targetPath = path.resolve('src/app/(realm)/realm/page.tsx');
fs.mkdirSync(path.dirname(targetPath), { recursive: true });

const content = [
    "import { Suspense } from 'react';",
    "import { createClient } from '@/lib/supabase/server';",
    "import { getServerSession } from '@/lib/auth/session';",
    "import { RealmShellClient, type RealmItem } from '@/components/zones/RealmShellClient';",
    '',
    'async function RealmContent() {',
    '  const session = await getServerSession();',
    '  const supabase = await createClient();',
    '',
    '  let query = supabase',
    "    .from('learning_realms')",
    "    .select('id, slug, mythos_title_vi, mythos_title_en, architecture_zone, is_demo_public')",
    "    .order('sort_order', { ascending: true });",
    '',
    '  if (session.isGuest) {',
    "    query = query.eq('is_demo_public', true);",
    '  }',
    '',
    '  const { data } = await query;',
    '  const realms: RealmItem[] = (data ?? []) as RealmItem[];',
    '',
    '  return <RealmShellClient realms={realms} isGuest={session.isGuest} />;',
    '}',
    '',
    'export default function RealmPage() {',
    '  return (',
    '    <Suspense fallback={<RealmShellClient realms={[]} isGuest={true} />}>',
    '      <RealmContent />',
    '    </Suspense>',
    '  );',
    '}',
    '',
].join('\n');

fs.writeFileSync(targetPath, content, 'utf8');
console.log('[FIX REALM BLOCKING ROUTE] Da boc <Suspense> cho src/app/(realm)/realm/page.tsx!');