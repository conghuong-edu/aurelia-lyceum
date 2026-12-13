import type { MetadataRoute } from 'next';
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
