export interface VoiceDescriptor {
  name: string;
  lang: string;
  localService?: boolean;
  default?: boolean;
}

export const HERO_BADGES_STORAGE_KEY = 'aurelia_lyceum_hero_badges_v1';
export const SPEECH_RATES = [0.85, 1, 1.15, 1.3] as const;
export type SpeechRate = (typeof SPEECH_RATES)[number];

export function getTargetSpeechLang(locale: 'vi' | 'en'): string {
  return locale === 'vi' ? 'vi-VN' : 'en-US';
}

export function selectBestSpeechVoice<T extends VoiceDescriptor>(
  voices: readonly T[],
  locale: 'vi' | 'en'
): T | null {
  if (voices.length === 0) return null;
  const targetFull = getTargetSpeechLang(locale).toLowerCase();
  const targetPrefix = locale.toLowerCase();

  const exactLocal = voices.find(
    (v) => v.lang.toLowerCase() === targetFull && v.localService === true
  );
  if (exactLocal) return exactLocal;

  const exactAny = voices.find((v) => v.lang.toLowerCase() === targetFull);
  if (exactAny) return exactAny;

  const prefixLocal = voices.find(
    (v) => v.lang.toLowerCase().startsWith(targetPrefix) && v.localService === true
  );
  if (prefixLocal) return prefixLocal;

  const prefixAny = voices.find((v) => v.lang.toLowerCase().startsWith(targetPrefix));
  if (prefixAny) return prefixAny;

  return voices.find((v) => v.default) ?? voices[0] ?? null;
}

export function parseStoredBadgeIds(raw: string | null | undefined): string[] {
  if (!raw) return [];
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    const unique = new Set<string>();
    for (const item of parsed) {
      if (typeof item === 'string' && item.trim().length > 0) {
        unique.add(item.trim());
      }
    }
    return Array.from(unique).sort();
  } catch {
    return [];
  }
}

export function mergeBadgeId(existing: readonly string[], badgeId: string): string[] {
  const clean = badgeId.trim();
  if (!clean) return Array.from(new Set(existing)).sort();
  const set = new Set(existing);
  set.add(clean);
  return Array.from(set).sort();
}
