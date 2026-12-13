import fs from 'node:fs';
import path from 'node:path';

const targetPath = path.resolve('src/app/(auth)/login/page.tsx');
fs.mkdirSync(path.dirname(targetPath), { recursive: true });

const content = [
    "import { Suspense } from 'react';",
    "import { redirect } from 'next/navigation';",
    "import { getServerSession } from '@/lib/auth/session';",
    "import { getDefaultHomeForRole, sanitizeNextPath } from '@/lib/auth/rbac';",
    "import { AuthForm } from '@/components/auth/AuthForm';",
    '',
    'async function LoginContent({',
    '  searchParams,',
    '}: {',
    '  searchParams: Promise<{ next?: string; error?: string }>;',
    '}) {',
    '  const params = await searchParams;',
    '  const session = await getServerSession();',
    '',
    '  if (!session.isGuest) {',
    '    redirect(sanitizeNextPath(params.next, getDefaultHomeForRole(session.role)));',
    '  }',
    '',
    "  const nextPath = sanitizeNextPath(params.next, '/realm');",
    '  return (',
    '    <div className="py-6">',
    '      <AuthForm nextPath={nextPath} initialError={params.error} />',
    '    </div>',
    '  );',
    '}',
    '',
    'export default function LoginPage({',
    '  searchParams,',
    '}: {',
    '  searchParams: Promise<{ next?: string; error?: string }>;',
    '}) {',
    '  return (',
    '    <Suspense fallback={<div className="py-6" />}>',
    '      <LoginContent searchParams={searchParams} />',
    '    </Suspense>',
    '  );',
    '}',
    '',
].join('\n');

fs.writeFileSync(targetPath, content, 'utf8');
console.log('[FIX LOGIN BLOCKING ROUTE] Da boc <Suspense> cho src/app/(auth)/login/page.tsx!');