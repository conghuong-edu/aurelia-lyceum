import { describe, expect, it } from 'vitest';
import {
  getTargetSpeechLang,
  mergeBadgeId,
  parseStoredBadgeIds,
  selectBestSpeechVoice,
} from '@/modules/realm-engine';

describe('Step 13 — Web Speech API Utils & Hero Badge Storage', () => {
  it('selects the closest local voice for vi and en locales with graceful fallback', () => {
    const voices = [
      { name: 'Remote EN', lang: 'en-US', localService: false },
      { name: 'Local EN', lang: 'en-US', localService: true },
      { name: 'Google Vietnamese', lang: 'vi-VN', localService: false },
      { name: 'Microsoft An', lang: 'vi-VN', localService: true },
      { name: 'French', lang: 'fr-FR', localService: true, default: true },
    ];

    expect(getTargetSpeechLang('vi')).toBe('vi-VN');
    expect(getTargetSpeechLang('en')).toBe('en-US');
    expect(selectBestSpeechVoice(voices, 'vi')?.name).toBe('Microsoft An');
    expect(selectBestSpeechVoice(voices, 'en')?.name).toBe('Local EN');

    // Fallback when target language is missing
    const onlyFr = [{ name: 'French', lang: 'fr-FR', localService: true, default: true }];
    expect(selectBestSpeechVoice(onlyFr, 'vi')?.name).toBe('French');
    expect(selectBestSpeechVoice([], 'vi')).toBeNull();
  });

  it('parses, deduplicates, and merges persisted badge IDs safely', () => {
    expect(parseStoredBadgeIds(null)).toEqual([]);
    expect(parseStoredBadgeIds('{corrupt-json')).toEqual([]);
    expect(
      parseStoredBadgeIds('["badge_b", "badge_a", "badge_a", 123, ""]')
    ).toEqual(['badge_a', 'badge_b']);

    const merged = mergeBadgeId(['badge_a'], 'badge_c');
    expect(merged).toEqual(['badge_a', 'badge_c']);
    expect(mergeBadgeId(merged, 'badge_a')).toEqual(['badge_a', 'badge_c']);
  });
});
