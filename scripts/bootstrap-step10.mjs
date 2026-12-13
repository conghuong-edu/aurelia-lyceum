import fs from 'node:fs';
import path from 'node:path';

function writeUtf8(relPath, content) {
    const abs = path.resolve(relPath);
    fs.mkdirSync(path.dirname(abs), { recursive: true });
    fs.writeFileSync(abs, content, 'utf8');
    console.log('[WRITE] ' + relPath);
}

// ============================================================================
// 1. DONG BO 1:1 KHOA TU DIEN VN/EN (TRANG THAI SACH TRUOC KHI DONG GOI)
// ============================================================================
function syncDictionaries() {
    const viPath = path.resolve('src/i18n/dictionaries/vi.json');
    const enPath = path.resolve('src/i18n/dictionaries/en.json');
    const vi = JSON.parse(fs.readFileSync(viPath, 'utf8'));
    const en = JSON.parse(fs.readFileSync(enPath, 'utf8'));

    const extraVi = {
        release10: {
            errorTitle: 'Hệ thống gặp sự cố tạm thời',
            errorDesc: 'Lỗi đã được ẩn dữ liệu cá nhân (NĐ 13) và ghi nhận để xử lý. Bạn có thể thử tải lại trang ngay.',
            retryBtn: 'Thử lại ngay',
            backHomeBtn: 'Về trang chủ',
            notFoundTitle: 'Không tìm thấy Đền đài hoặc Trang yêu cầu',
            notFoundDesc: 'Đường dẫn này không tồn tại hoặc đã được di chuyển trong Học viện Aurelia Lyceum.',
            enterRealmBtn: 'Vào Vương quốc 3D',
        },
    };
    const extraEn = {
        release10: {
            errorTitle: 'Temporary System Interruption',
            errorDesc: 'The error was scrubbed of personal data (Decree 13) and logged. You can retry immediately.',
            retryBtn: 'Try Again',
            backHomeBtn: 'Back to Home',
            notFoundTitle: 'Sanctuary or Page Not Found',
            notFoundDesc: 'This route does not exist or has been relocated inside Aurelia Lyceum.',
            enterRealmBtn: 'Enter 3D Realm',
        },
    };

    Object.assign(vi, extraVi);
    Object.assign(en, extraEn);

    function reconcile(a, b) {
        for (const key of Object.keys(a)) {
            if (typeof a[key] === 'object' && a[key] !== null && !Array.isArray(a[key])) {
                if (typeof b[key] !== 'object' || b[key] === null) b[key] = {};
                reconcile(a[key], b[key]);
            } else if (!(key in b)) {
                b[key] = a[key];
            }
        }
    }

    reconcile(vi, en);
    reconcile(en, vi);

    fs.writeFileSync(viPath, JSON.stringify(vi, null, 2) + '\n', 'utf8');
    fs.writeFileSync(enPath, JSON.stringify(en, null, 2) + '\n', 'utf8');
    console.log('[SYNC] src/i18n/dictionaries/vi.json <-> en.json (1:1 parity)');
}

syncDictionaries();

// ============================================================================
// 2. TOI UU SEO SONG NGU VN/EN, METADATA, JSON-LD, ROBOTS, SITEMAP & MANIFEST
// ============================================================================
writeUtf8(
    'src/lib/seo/metadata.ts',
    `import type { Metadata } from 'next';

export function getSiteUrl(): string {
  const raw =
    process.env.NEXT_PUBLIC_SITE_URL ||
    process.env.VERCEL_PROJECT_PRODUCTION_URL ||
    'https://aurelia-lyceum.vercel.app';
  const normalized = raw.startsWith('http://') || raw.startsWith('https://') ? raw : 'https://' + raw;
  return normalized.replace(/\\/+$/, '');
}

export function buildRootMetadata(): Metadata {
  const siteUrl = getSiteUrl();
  const titleDefault = 'Aurelia Lyceum — Học viện Tri thức Ánh kim | 3D Math & Assessment';
  const description =
    'Nền tảng Giáo dục Toán học 3D Thần thoại Hy Lạp, Khảo thí Ma trận hai chiều, Chỉ số p-d, Parser LaTeX ex_test.sty (0đ) và Kiến trúc AI 8 Tầng song ngữ VN/EN.';

  return {
    metadataBase: new URL(siteUrl),
    title: {
      default: titleDefault,
      template: '%s | Aurelia Lyceum',
    },
    description,
    applicationName: 'Aurelia Lyceum',
    keywords: [
      'Aurelia Lyceum',
      'Toán học 3D',
      'Ma trận đề thi Toán',
      'LaTeX ex_test',
      'Kiểm định p-d',
      'Học viện Lyceum',
      'Thư viện Alexandria',
      'Quần đảo Atlantis',
      'EdTech Vietnam',
      'Socratic Math AI',
    ],
    authors: [{ name: 'Aurelia Lyceum Academic Team' }],
    alternates: {
      canonical: '/',
      languages: {
        'vi-VN': '/?lang=vi',
        'en-US': '/?lang=en',
      },
    },
    openGraph: {
      type: 'website',
      url: siteUrl,
      siteName: 'Aurelia Lyceum',
      title: titleDefault,
      description,
      locale: 'vi_VN',
      alternateLocale: ['en_US'],
    },
    twitter: {
      card: 'summary_large_image',
      title: titleDefault,
      description,
    },
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
      },
    },
  };
}

export function buildJsonLdSchema(): Record<string, unknown> {
  const siteUrl = getSiteUrl();
  return {
    '@context': 'https://schema.org',
    '@type': 'EducationalOrganization',
    name: 'Aurelia Lyceum',
    alternateName: 'Học viện Tri thức Ánh kim',
    url: siteUrl,
    inLanguage: ['vi', 'en'],
    description:
      'Bilingual 3D ancient Greek mathematics academy, dual-taxonomy exam matrix engine, and 8-layer Socratic AI platform.',
    areaServed: 'VN',
  };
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
`
);

writeUtf8(
    'src/app/robots.ts',
    `import type { MetadataRoute } from 'next';
import { getSiteUrl } from '@/lib/seo/metadata';

export default function robots(): MetadataRoute.Robots {
  const siteUrl = getSiteUrl();
  return {
    rules: [
      {
        userAgent: '*',
        allow: ['/', '/realm', '/journal', '/agora', '/billing', '/legal'],
        disallow: ['/olympus', '/lyceum', '/api/', '/auth/'],
      },
    ],
    sitemap: siteUrl + '/sitemap.xml',
  };
}
`
);

writeUtf8(
    'src/app/sitemap.ts',
    `import type { MetadataRoute } from 'next';
import { getSiteUrl } from '@/lib/seo/metadata';

export default function sitemap(): MetadataRoute.Sitemap {
  const siteUrl = getSiteUrl();
  const lastModified = new Date();

  const publicRoutes: Array<{ path: string; priority: number; changeFrequency: 'daily' | 'weekly' | 'monthly' }> = [
    { path: '/', priority: 1.0, changeFrequency: 'daily' },
    { path: '/realm', priority: 0.9, changeFrequency: 'daily' },
    { path: '/journal', priority: 0.85, changeFrequency: 'daily' },
    { path: '/agora', priority: 0.8, changeFrequency: 'daily' },
    { path: '/billing', priority: 0.7, changeFrequency: 'weekly' },
    { path: '/legal', priority: 0.5, changeFrequency: 'monthly' },
  ];

  return publicRoutes.map((item) => ({
    url: siteUrl + item.path,
    lastModified,
    changeFrequency: item.changeFrequency,
    priority: item.priority,
    alternates: {
      languages: {
        vi: siteUrl + item.path + '?lang=vi',
        en: siteUrl + item.path + '?lang=en',
      },
    },
  }));
}
`
);

writeUtf8(
    'src/app/manifest.ts',
    `import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'Aurelia Lyceum — Học viện Tri thức Ánh kim',
    short_name: 'Aurelia Lyceum',
    description:
      'Nền tảng Giáo dục Toán học 3D Thần thoại Hy Lạp, Khảo thí Ma trận hai chiều & AI 8 Tầng.',
    start_url: '/realm',
    display: 'standalone',
    background_color: '#0B1320',
    theme_color: '#E6C24A',
    lang: 'vi',
  };
}
`
);

// ============================================================================
// 3. GIAM SAT LOI SAN XUAT (ERROR BOUNDARIES, 404, TELEMETRY & /API/HEALTH)
// ============================================================================
writeUtf8(
    'src/lib/monitoring/client-error.ts',
    `import { redactPiiNd13 } from '@/modules/ai-orchestrator';

export interface ClientErrorPayload {
  message: string;
  digest?: string;
  pathname?: string;
  timestamp: string;
}

export function sanitizeClientErrorPayload(input: {
  message: string;
  digest?: string;
  pathname?: string;
}): ClientErrorPayload {
  const scrubbedMessage = redactPiiNd13(input.message.slice(0, 500)).text;
  const scrubbedPath = (input.pathname || '/').slice(0, 200);
  return {
    message: scrubbedMessage,
    digest: input.digest?.slice(0, 80),
    pathname: scrubbedPath,
    timestamp: new Date().toISOString(),
  };
}
`
);

writeUtf8(
    'src/app/api/telemetry/client-error/route.ts',
    `import { NextResponse } from 'next/server';
import { z } from 'zod';
import { sanitizeClientErrorPayload } from '@/lib/monitoring/client-error';

const errSchema = z.object({
  message: z.string().min(1).max(1000),
  digest: z.string().max(120).optional(),
  pathname: z.string().max(300).optional(),
});

export async function POST(request: Request) {
  const json = await request.json().catch(() => null);
  const parsed = errSchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ accepted: false }, { status: 400 });
  }

  const safe = sanitizeClientErrorPayload(parsed.data);
  console.error('[AURELIA_PROD_ERROR]', JSON.stringify(safe));

  return NextResponse.json({ accepted: true, digest: safe.digest ?? null }, { status: 202 });
}
`
);

writeUtf8(
    'src/app/api/health/route.ts',
    `import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

export async function GET(request: Request) {
  const startedAt = Date.now();
  const hasSupabaseEnv = Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  );

  let dbConnected = false;
  let dbError: string | null = null;

  if (hasSupabaseEnv) {
    try {
      const supabase = await createClient();
      const { error } = await supabase
        .from('learning_realms')
        .select('id', { count: 'exact', head: true });
      if (error) {
        dbError = error.message;
      } else {
        dbConnected = true;
      }
    } catch (err) {
      dbError = err instanceof Error ? err.message : 'Unknown database probe error';
    }
  }

  const latencyMs = Math.max(1, Date.now() - startedAt);
  const url = new URL(request.url);
  const healthy = hasSupabaseEnv && dbConnected;

  return NextResponse.json(
    {
      status: healthy ? 'ok' : 'degraded',
      service: 'aurelia-lyceum',
      version: '1.0.0',
      envConfigured: hasSupabaseEnv,
      dbConnected,
      dbError: healthy ? null : dbError,
      latencyMs,
      probePath: url.pathname,
      timestamp: new Date().toISOString(),
    },
    { status: healthy ? 200 : 503 }
  );
}
`
);

writeUtf8(
    'src/app/error.tsx',
    `'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import { AlertTriangle, Home, RefreshCw } from 'lucide-react';
import { useAppContext } from '@/i18n/AppProviders';

export default function AppError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const { t } = useAppContext();

  useEffect(() => {
    void fetch('/api/telemetry/client-error', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        message: error.message || 'Unhandled client render error',
        digest: error.digest,
        pathname: typeof window !== 'undefined' ? window.location.pathname : '/',
      }),
    }).catch(() => undefined);
  }, [error]);

  return (
    <div className="mx-auto my-12 max-w-lg rounded-xl border border-[#2E4161] bg-[#131D2E] p-6 text-center shadow-2xl space-y-4">
      <AlertTriangle className="mx-auto h-10 w-10 text-[#E6C24A]" />
      <h1 className="al-heading text-[#E6C24A]">{t('release10.errorTitle')}</h1>
      <p className="al-body text-[#C7D4E6]">{t('release10.errorDesc')}</p>
      {error.digest && (
        <p className="al-label font-mono text-[#B8C7DC]">Digest: {error.digest}</p>
      )}
      <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
        <button
          type="button"
          onClick={() => reset()}
          className="al-label inline-flex items-center gap-1.5 rounded-lg bg-[#E6C24A] px-4 py-2 font-bold text-[#0B1320] hover:bg-[#F3D35E]"
        >
          <RefreshCw className="h-4 w-4" />
          {t('release10.retryBtn')}
        </button>
        <Link
          href="/"
          className="al-label inline-flex items-center gap-1.5 rounded-lg border border-[#33486B] bg-[#0B1320] px-4 py-2 text-[#F1ECE1] hover:border-[#E6C24A]"
        >
          <Home className="h-4 w-4 text-[#E6C24A]" />
          {t('release10.backHomeBtn')}
        </Link>
      </div>
    </div>
  );
}
`
);

writeUtf8(
    'src/app/global-error.tsx',
    `'use client';

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="vi">
      <body className="flex min-h-screen items-center justify-center bg-[#0B1320] p-6 text-[#F1ECE1]">
        <div className="w-full max-w-md rounded-xl border border-[#2E4161] bg-[#131D2E] p-6 text-center space-y-4">
          <h1 className="text-xl font-bold text-[#E6C24A]">Aurelia Lyceum — Recovery Mode</h1>
          <p className="text-sm text-[#C7D4E6]">
            Hệ thống vừa gặp lỗi ngoài dự kiến. Vui lòng thử tải lại ứng dụng.
          </p>
          {error.digest && (
            <p className="font-mono text-xs text-[#B8C7DC]">Digest: {error.digest}</p>
          )}
          <button
            type="button"
            onClick={() => reset()}
            className="rounded-lg bg-[#E6C24A] px-5 py-2 text-sm font-bold text-[#0B1320] hover:bg-[#F3D35E]"
          >
            Tải lại / Reload
          </button>
        </div>
      </body>
    </html>
  );
}
`
);

writeUtf8(
    'src/app/not-found.tsx',
    `import Link from 'next/link';
import { Compass, Home } from 'lucide-react';

export default function NotFoundPage() {
  return (
    <div className="mx-auto my-14 max-w-lg rounded-xl border border-[#2E4161] bg-[#131D2E] p-8 text-center shadow-2xl space-y-4">
      <div className="font-mono text-4xl font-bold text-[#E6C24A]">404</div>
      <h1 className="al-heading text-[#F1ECE1]">Không tìm thấy Đền đài hoặc Trang yêu cầu</h1>
      <p className="al-body text-[#C7D4E6]">
        Đường dẫn này không tồn tại hoặc đã được di chuyển trong Học viện Aurelia Lyceum.
      </p>
      <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
        <Link
          href="/realm"
          className="al-label inline-flex items-center gap-1.5 rounded-lg bg-[#E6C24A] px-4 py-2 font-bold text-[#0B1320] hover:bg-[#F3D35E]"
        >
          <Compass className="h-4 w-4" />
          Vào Vương quốc 3D
        </Link>
        <Link
          href="/"
          className="al-label inline-flex items-center gap-1.5 rounded-lg border border-[#33486B] bg-[#0B1320] px-4 py-2 text-[#F1ECE1] hover:border-[#E6C24A]"
        >
          <Home className="h-4 w-4 text-[#E6C24A]" />
          Về trang chủ
        </Link>
      </div>
    </div>
  );
}
`
);

// ============================================================================
// 4. CAU HINH VERCEL (BAO MAT + REGION SINGAPORE + CRON KEEP-ALIVE) & CI/CD
// ============================================================================
writeUtf8(
    'vercel.json',
    JSON.stringify(
        {
            $schema: 'https://openapi.vercel.sh/vercel.json',
            regions: ['sin1'],
            headers: [
                {
                    source: '/(.*)',
                    headers: [
                        { key: 'X-Content-Type-Options', value: 'nosniff' },
                        { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
                        { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
                        {
                            key: 'Permissions-Policy',
                            value: 'camera=(), microphone=(), geolocation=()',
                        },
                    ],
                },
            ],
            crons: [
                {
                    path: '/api/health',
                    schedule: '0 0 */3 * *',
                },
            ],
        },
        null,
        2
    ) + '\n'
);

writeUtf8(
    '.github/workflows/ci-cd.yml',
    `name: Aurelia Lyceum Release Gate (dev -> main)

on:
  push:
    branches: [dev, main]
  pull_request:
    branches: [dev, main]

jobs:
  verify-and-build:
    runs-on: ubuntu-latest
    steps:
      - name: Checkout repository
        uses: actions/checkout@v4

      - name: Setup Node.js 22
        uses: actions/setup-node@v4
        with:
          node-version: '22'
          cache: 'npm'

      - name: Install dependencies
        run: npm ci

      - name: Gate 1 - TypeScript Strict Check
        run: npm run check:static

      - name: Gate 2 - ESLint Check
        run: npm run check:lint

      - name: Gate 3 - Vitest Full Suite
        run: npm run test:unit

      - name: Gate 4 - Production Readiness Audit
        run: npm run check:prod

      - name: Gate 5 - Next.js Production Build
        env:
          NEXT_PUBLIC_SUPABASE_URL: \${{ secrets.NEXT_PUBLIC_SUPABASE_URL || 'https://placeholder.supabase.co' }}
          NEXT_PUBLIC_SUPABASE_ANON_KEY: \${{ secrets.NEXT_PUBLIC_SUPABASE_ANON_KEY || 'placeholder-anon-key' }}
          NEXT_PUBLIC_SITE_URL: \${{ secrets.NEXT_PUBLIC_SITE_URL || 'https://aurelia-lyceum.vercel.app' }}
        run: npm run build
`
);

// ============================================================================
// 5. SCRIPT KIEM TOAN SAN XUAT & KIEM THU TAI THUC TE
// ============================================================================
writeUtf8(
    'scripts/audit-production-readiness.mjs',
    `import fs from 'node:fs';
import path from 'node:path';

let failures = 0;

function check(condition, okMsg, failMsg) {
  if (condition) {
    console.log('[PASS] ' + okMsg);
  } else {
    console.error('[FAIL] ' + failMsg);
    failures += 1;
  }
}

// 1. Kiem tra du cac route & tep phat hanh bat buoc
const requiredFiles = [
  'src/app/page.tsx',
  'src/app/(auth)/login/page.tsx',
  'src/app/(realm)/realm/page.tsx',
  'src/app/(lyceum)/lyceum/page.tsx',
  'src/app/(lyceum)/lyceum/ingest/page.tsx',
  'src/app/(lyceum)/lyceum/matrix/page.tsx',
  'src/app/(olympus)/olympus/page.tsx',
  'src/app/journal/page.tsx',
  'src/app/agora/page.tsx',
  'src/app/billing/page.tsx',
  'src/app/legal/page.tsx',
  'src/app/robots.ts',
  'src/app/sitemap.ts',
  'src/app/manifest.ts',
  'src/app/error.tsx',
  'src/app/global-error.tsx',
  'src/app/not-found.tsx',
  'src/app/api/health/route.ts',
  'src/app/api/telemetry/client-error/route.ts',
  'vercel.json',
  '.github/workflows/ci-cd.yml',
];

for (const rel of requiredFiles) {
  check(
    fs.existsSync(path.resolve(rel)),
    'Route/Asset ready: ' + rel,
    'Missing required release file: ' + rel
  );
}

// 2. Kiem tra doi xung 1:1 tu dien VN <-> EN
function flattenKeys(obj, prefix = '') {
  const out = [];
  for (const [k, v] of Object.entries(obj)) {
    const full = prefix ? prefix + '.' + k : k;
    if (typeof v === 'object' && v !== null && !Array.isArray(v)) {
      out.push(...flattenKeys(v, full));
    } else {
      out.push(full);
    }
  }
  return out.sort();
}

const viDict = JSON.parse(fs.readFileSync(path.resolve('src/i18n/dictionaries/vi.json'), 'utf8'));
const enDict = JSON.parse(fs.readFileSync(path.resolve('src/i18n/dictionaries/en.json'), 'utf8'));
const viKeys = flattenKeys(viDict);
const enKeys = flattenKeys(enDict);
const missingInEn = viKeys.filter((k) => !enKeys.includes(k));
const missingInVi = enKeys.filter((k) => !viKeys.includes(k));

check(
  missingInEn.length === 0 && missingInVi.length === 0,
  'i18n parity 1:1 (' + viKeys.length + ' keys VN/EN)',
  'i18n mismatch: missingInEn=' + missingInEn.join(',') + ' missingInVi=' + missingInVi.join(',')
);

// 3. Quet chong lot khoa bi mat & chong loi tuong phan nut vang trong src/
function walkSrc(dir, out = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      walkSrc(full, out);
    } else if (/\\.(ts|tsx|css)$/.test(entry.name) && !entry.name.endsWith('.d.ts')) {
      out.push(full);
    }
  }
  return out;
}

const srcFiles = walkSrc(path.resolve('src'));
const secretLeaks = [];
const badContrast = [];

for (const file of srcFiles) {
  const txt = fs.readFileSync(file, 'utf8');
  const rel = path.relative(process.cwd(), file);
  if (/AIzaSy[0-9A-Za-z_-]{20,}/.test(txt) || /sk-proj-[0-9A-Za-z_-]{20,}/.test(txt)) {
    secretLeaks.push(rel);
  }
  if (/bg-\\[#E6C24A\\][^"'\\n]*text-(?:white|\\[#F1ECE1\\]|\\[#F8FAFC\\])/.test(txt)) {
    badContrast.push(rel);
  }
}

check(
  secretLeaks.length === 0,
  'Zero hardcoded API secrets inside src/ (' + srcFiles.length + ' files scanned)',
  'Hardcoded secret detected in: ' + secretLeaks.join(', ')
);

check(
  badContrast.length === 0,
  'Gold CTA contrast audit clean across all src/ components',
  'Light text on gold background detected in: ' + badContrast.join(', ')
);

if (failures > 0) {
  console.error('\\n[AUDIT FAILED] ' + failures + ' issue(s) need attention.');
  process.exit(1);
}

console.log('\\n=== [AUDIT PASS] AURELIA LYCEUM DAT CHUAN PHAT HANH CONG KHAI ===');
`
);

writeUtf8(
    'scripts/smoke-load-test.mjs',
    `const baseUrl = (process.env.LOAD_TEST_URL || 'http://localhost:3000').replace(/\\/+$/, '');
const concurrency = Number(process.env.LOAD_TEST_CONCURRENCY || 6);
const rounds = Number(process.env.LOAD_TEST_ROUNDS || 3);

const endpoints = [
  '/',
  '/realm',
  '/journal',
  '/agora',
  '/billing',
  '/legal',
  '/login',
  '/robots.txt',
  '/sitemap.xml',
  '/manifest.webmanifest',
  '/api/health',
];

async function hitOnce(path) {
  const t0 = performance.now();
  try {
    const res = await fetch(baseUrl + path, { redirect: 'follow' });
    await res.text();
    const ms = Math.round(performance.now() - t0);
    return { path, status: res.status, ok: res.status >= 200 && res.status < 400, ms };
  } catch (err) {
    const ms = Math.round(performance.now() - t0);
    return {
      path,
      status: 0,
      ok: false,
      ms,
      error: err instanceof Error ? err.message : 'network error',
    };
  }
}

function percentile(sorted, p) {
  if (sorted.length === 0) return 0;
  const idx = Math.min(sorted.length - 1, Math.floor((p / 100) * sorted.length));
  return sorted[idx];
}

async function main() {
  console.log('=== AURELIA LYCEUM SMOKE & LOAD TEST ===');
  console.log('Target: ' + baseUrl + ' | Concurrency: ' + concurrency + ' | Rounds: ' + rounds);

  const tasks = [];
  for (let r = 0; r < rounds; r += 1) {
    for (const ep of endpoints) tasks.push(ep);
  }

  const results = [];
  let cursor = 0;

  async function worker() {
    while (cursor < tasks.length) {
      const idx = cursor;
      cursor += 1;
      const out = await hitOnce(tasks[idx]);
      results.push(out);
    }
  }

  await Promise.all(Array.from({ length: concurrency }, () => worker()));

  const latencies = results.map((r) => r.ms).sort((a, b) => a - b);
  const failed = results.filter((r) => !r.ok);

  console.log('\\nTotal requests : ' + results.length);
  console.log('Passed (2xx/3xx): ' + (results.length - failed.length));
  console.log('Failed          : ' + failed.length);
  console.log('Latency p50     : ' + percentile(latencies, 50) + ' ms');
  console.log('Latency p95     : ' + percentile(latencies, 95) + ' ms');
  console.log('Latency max     : ' + (latencies[latencies.length - 1] ?? 0) + ' ms');

  if (failed.length > 0) {
    console.error('\\nFailed samples:');
    for (const f of failed.slice(0, 10)) {
      console.error(' - ' + f.path + ' -> status ' + f.status + ' (' + (f.error || 'bad status') + ')');
    }
    process.exit(1);
  }

  console.log('\\n=== [LOAD TEST PASS] HE THONG CHIU TAI MUOT MA ===');
}

main();
`
);

// ============================================================================
// 6. CAP NHAT PACKAGE.JSON THEM LENH CHECK:PROD & TEST:LOAD
// ============================================================================
const pkgPath = path.resolve('package.json');
const pkg = JSON.parse(fs.readFileSync(pkgPath, 'utf8'));
pkg.scripts = {
    ...pkg.scripts,
    'check:prod': 'node scripts/audit-production-readiness.mjs',
    'test:load': 'node scripts/smoke-load-test.mjs',
};
fs.writeFileSync(pkgPath, JSON.stringify(pkg, null, 2) + '\n', 'utf8');
console.log('[UPDATE] package.json (+ check:prod, test:load)');

// ============================================================================
// 7. BO 6 CA KIEM THU VITEST CHO BUOC 10 (TONG 61/61 CA VITEST)
// ============================================================================
writeUtf8(
    'tests/release/step10-seo-health.test.ts',
    `import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { buildJsonLdSchema, buildRootMetadata, getSiteUrl } from '@/lib/seo/metadata';
import { sanitizeClientErrorPayload } from '@/lib/monitoring/client-error';
import robots from '@/app/robots';
import sitemap from '@/app/sitemap';
import manifest from '@/app/manifest';

function flattenKeys(obj: Record<string, unknown>, prefix = ''): string[] {
  const out: string[] = [];
  for (const [k, v] of Object.entries(obj)) {
    const full = prefix ? prefix + '.' + k : k;
    if (typeof v === 'object' && v !== null && !Array.isArray(v)) {
      out.push(...flattenKeys(v as Record<string, unknown>, full));
    } else {
      out.push(full);
    }
  }
  return out.sort();
}

describe('Aurelia Lyceum — Step 10: Bilingual SEO, Monitoring & Release Audit', () => {
  it('builds bilingual root metadata and EducationalOrganization JSON-LD schema', () => {
    const meta = buildRootMetadata();
    expect(meta.applicationName).toBe('Aurelia Lyceum');
    expect(meta.alternates?.languages).toHaveProperty('vi-VN');
    expect(meta.alternates?.languages).toHaveProperty('en-US');

    const ld = buildJsonLdSchema();
    expect(ld['@type']).toBe('EducationalOrganization');
    expect(ld.name).toBe('Aurelia Lyceum');
    expect(getSiteUrl()).toMatch(/^https?:\\/\\//);
  });

  it('generates robots.txt blocking admin/private routes and linking sitemap.xml', () => {
    const r = robots();
    expect(r.sitemap).toMatch(/\\/sitemap\\.xml$/);
    const rules = Array.isArray(r.rules) ? r.rules[0] : r.rules;
    expect(rules.disallow).toContain('/olympus');
    expect(rules.disallow).toContain('/lyceum');
    expect(rules.disallow).toContain('/api/');
  });

  it('generates bilingual sitemap covering all public routes', () => {
    const entries = sitemap();
    const urls = entries.map((e) => e.url);
    expect(urls.some((u) => u.endsWith('/realm'))).toBe(true);
    expect(urls.some((u) => u.endsWith('/journal'))).toBe(true);
    expect(urls.some((u) => u.endsWith('/agora'))).toBe(true);
    expect(urls.some((u) => u.endsWith('/billing'))).toBe(true);
    expect(urls.some((u) => u.endsWith('/legal'))).toBe(true);
  });

  it('generates PWA manifest matching Aurelia Lyceum dark-marble & gold palette', () => {
    const m = manifest();
    expect(m.background_color).toBe('#0B1320');
    expect(m.theme_color).toBe('#E6C24A');
    expect(m.start_url).toBe('/realm');
  });

  it('scrubs PII (Decree 13) from client error monitoring payloads', () => {
    const safe = sanitizeClientErrorPayload({
      message: 'Failed for user 0908500875 / test@example.com / 079079012345',
      digest: 'abc-123',
      pathname: '/realm',
    });
    expect(safe.message).not.toContain('0908500875');
    expect(safe.message).not.toContain('test@example.com');
    expect(safe.message).not.toContain('079079012345');
    expect(safe.digest).toBe('abc-123');
  });

  it('maintains strict 1:1 i18n dictionary key parity between vi.json and en.json', () => {
    const vi = JSON.parse(
      fs.readFileSync(path.resolve('src/i18n/dictionaries/vi.json'), 'utf8')
    ) as Record<string, unknown>;
    const en = JSON.parse(
      fs.readFileSync(path.resolve('src/i18n/dictionaries/en.json'), 'utf8')
    ) as Record<string, unknown>;
    expect(flattenKeys(vi)).toEqual(flattenKeys(en));
  });
});
`
);

console.log('\n=== HOAN TAT SINH BO TEP BUOC 10 (SEO VN/EN + GIAM SAT LOI + LOAD TEST + CI/CD) ===');