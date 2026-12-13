import fs from 'node:fs';
import path from 'node:path';

function writeUtf8(relPath, content) {
    const abs = path.resolve(relPath);
    fs.mkdirSync(path.dirname(abs), { recursive: true });
    fs.writeFileSync(abs, content, 'utf8');
    console.log('[WRITE] ' + relPath);
}

writeUtf8(
    'src/components/ui/MythosTopBarSession.tsx',
    `import { getServerSession } from '@/lib/auth/session';
import { MythosTopBar } from './MythosTopBar';

export async function MythosTopBarSession() {
  const session = await getServerSession();
  const displayLabel = session.profile
    ? session.profile.is_under_16 && session.profile.alias_code
      ? session.profile.alias_code
      : session.profile.display_name
    : null;

  return <MythosTopBar role={session.role} displayName={displayLabel} />;
}
`
);

writeUtf8(
    'src/app/layout.tsx',
    `import type { Metadata } from 'next';
import { Suspense } from 'react';
import './globals.css';
import 'katex/dist/katex.min.css';
import { AppProviders } from '@/i18n/AppProviders';
import { MythosTopBar } from '@/components/ui/MythosTopBar';
import { MythosTopBarSession } from '@/components/ui/MythosTopBarSession';
import { MythosFooter } from '@/components/ui/MythosFooter';
import { BackToTopButton } from '@/components/ui/BackToTopButton';
import { IcedCoffeeSupportWidget } from '@/components/ui/IcedCoffeeSupportWidget';

export const metadata: Metadata = {
  title: 'Aurelia Lyceum — Học viện Tri thức Ánh kim',
  description: 'Nền tảng Giáo dục Toán học 3D Thần thoại Hy Lạp, Khảo thí Ma trận & AI 8 tầng.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="vi">
      <body className="antialiased">
        <AppProviders>
          <div className="flex min-h-screen flex-col">
            <Suspense fallback={<MythosTopBar role="guest" displayName={null} />}>
              <MythosTopBarSession />
            </Suspense>
            <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6">{children}</main>
            <MythosFooter />
          </div>
          <BackToTopButton />
          <IcedCoffeeSupportWidget />
        </AppProviders>
      </body>
    </html>
  );
}
`
);

console.log('\n=== DA SUA LOI BLOCKING ROUTE NEXT.JS 16 ===');