'use client';

import { useCallback, useSyncExternalStore } from 'react';
import {
  HERO_BADGES_STORAGE_KEY,
  mergeBadgeId,
  parseStoredBadgeIds,
} from '@/modules/realm-engine';

const BADGE_EVENT = 'aurelia-hero-badges-updated';
const EMPTY_BADGES: string[] = [];

let cachedRaw: string | null = null;
let cachedList: string[] = EMPTY_BADGES;

function subscribeBadges(callback: () => void): () => void {
  if (typeof window === 'undefined') return () => {};
  const handler = () => callback();
  window.addEventListener('storage', handler);
  window.addEventListener(BADGE_EVENT, handler);
  return () => {
    window.removeEventListener('storage', handler);
    window.removeEventListener(BADGE_EVENT, handler);
  };
}

function getBadgesClientSnapshot(): string[] {
  if (typeof window === 'undefined') return EMPTY_BADGES;
  try {
    const raw = window.localStorage.getItem(HERO_BADGES_STORAGE_KEY);
    if (raw !== cachedRaw) {
      cachedRaw = raw;
      cachedList = parseStoredBadgeIds(raw);
    }
    return cachedList;
  } catch {
    return EMPTY_BADGES;
  }
}

function getBadgesServerSnapshot(): string[] {
  return EMPTY_BADGES;
}

export function useHeroBadges() {
  const unlockedBadgeIds = useSyncExternalStore(
    subscribeBadges,
    getBadgesClientSnapshot,
    getBadgesServerSnapshot
  );

  const unlockBadge = useCallback((badgeId: string) => {
    if (typeof window === 'undefined') return;
    try {
      const current = parseStoredBadgeIds(window.localStorage.getItem(HERO_BADGES_STORAGE_KEY));
      const next = mergeBadgeId(current, badgeId);
      const serialized = JSON.stringify(next);
      window.localStorage.setItem(HERO_BADGES_STORAGE_KEY, serialized);
      cachedRaw = serialized;
      cachedList = next;
      window.dispatchEvent(new Event(BADGE_EVENT));
    } catch {
      // Ignore storage quota errors in restricted browsing modes
    }
  }, []);

  return { unlockedBadgeIds, unlockBadge };
}
