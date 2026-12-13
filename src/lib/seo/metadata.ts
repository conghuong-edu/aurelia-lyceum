import type { Metadata } from 'next';

export function getSiteUrl(): string {
  const raw =
    process.env.NEXT_PUBLIC_SITE_URL ||
    process.env.VERCEL_PROJECT_PRODUCTION_URL ||
    'https://aurelia-lyceum.vercel.app';
  const normalized = raw.startsWith('http://') || raw.startsWith('https://') ? raw : 'https://' + raw;
  return normalized.replace(/\/+$/, '');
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
