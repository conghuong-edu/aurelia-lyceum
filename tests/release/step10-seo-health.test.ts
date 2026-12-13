import fs from 'node:fs';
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
    expect(getSiteUrl()).toMatch(/^https?:\/\//);
  });

  it('generates robots.txt blocking admin/private routes and linking sitemap.xml', () => {
    const r = robots();
    expect(r.sitemap).toMatch(/\/sitemap\.xml$/);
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
