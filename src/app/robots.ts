import type { MetadataRoute } from 'next';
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
