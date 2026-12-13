import type { Metadata } from 'next';
import { Suspense } from 'react';
import './globals.css';
import 'katex/dist/katex.min.css';
import { AppProviders } from '@/i18n/AppProviders';
import { MythosTopBar } from '@/components/ui/MythosTopBar';
import { MythosTopBarSession } from '@/components/ui/MythosTopBarSession';
import { MythosFooter } from '@/components/ui/MythosFooter';
import { BackToTopButton } from '@/components/ui/BackToTopButton';
import { IcedCoffeeSupportWidget } from '@/components/ui/IcedCoffeeSupportWidget';
import { buildJsonLdSchema, buildRootMetadata } from '@/lib/seo/metadata';

export const metadata: Metadata = buildRootMetadata();

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const jsonLd = buildJsonLdSchema();

  return (
    <html lang="vi">
      <body className="antialiased">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        <AppProviders>
          <div className="flex min-h-screen flex-col">
            <Suspense fallback={<MythosTopBar role="guest" displayName={null} />}>
              <MythosTopBarSession />
            </Suspense>
            <main className="mx-auto w-full max-w-[1680px] flex-1 px-3 py-3 sm:px-5">
              {children}
            </main>
            <MythosFooter />
          </div>
          <BackToTopButton />
          <IcedCoffeeSupportWidget />
        </AppProviders>
      </body>
    </html>
  );
}
