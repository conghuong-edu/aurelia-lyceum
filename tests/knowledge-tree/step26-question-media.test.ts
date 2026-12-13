import { describe, expect, it } from 'vitest';
import {
  buildMediaSlotKey,
  createEmptyMediaStore,
  deleteMediaItem,
  getNextOptionSlotRole,
  getOptionHeightPx,
  getScaleWidthClass,
  restoreMediaItem,
  setQuestionOptionSize,
  updateMediaItemConfig,
  upsertMediaItem,
} from '@/modules/knowledge-tree/question-media-store';

describe('Step 26 — 6-Slot Question Media Paste Studio (Scale, Layout, Auto-Advance & Undo)', () => {
  it('generates canonical slot keys across all 6 question slots and auto-advances A -> B -> C -> D', () => {
    expect(buildMediaSlotKey('g12-b4-d1-p1', 'prompt')).toBe('g12-b4-d1-p1::prompt');
    expect(buildMediaSlotKey('g12-b4-d1-p1', 'opt:0')).toBe('g12-b4-d1-p1::opt:0');
    expect(buildMediaSlotKey('g12-b4-d1-p1', 'explanation')).toBe('g12-b4-d1-p1::explanation');

    expect(getNextOptionSlotRole('opt:0')).toBe('opt:1');
    expect(getNextOptionSlotRole('opt:1')).toBe('opt:2');
    expect(getNextOptionSlotRole('opt:2')).toBe('opt:3');
    expect(getNextOptionSlotRole('opt:3')).toBeNull();
    expect(getNextOptionSlotRole('prompt')).toBeNull();
  });

  it('normalizes scale (0.3x - 1x) with side/center layout cleanly without squeezing text', () => {
    let store = createEmptyMediaStore();
    const key = buildMediaSlotKey('q1', 'prompt');
    store = upsertMediaItem(store, key, 'data:image/webp;base64,AAA', 1000);

    // Switch to side-by-side at 0.3x
    store = updateMediaItemConfig(store, key, { scale: 0.3, layout: 'side' });
    expect(store.items[key].scale).toBe(0.3);
    expect(store.items[key].layout).toBe('side');
    expect(getScaleWidthClass(0.3, 'side')).toContain('32%');

    // Switching scale to 1x while in side layout automatically drops back to center full-width
    store = updateMediaItemConfig(store, key, { scale: 1 });
    expect(store.items[key].scale).toBe(1);
    expect(store.items[key].layout).toBe('center');

    // Switching back to side layout while at 1x automatically resets scale to balanced 0.5x
    store = updateMediaItemConfig(store, key, { layout: 'side' });
    expect(store.items[key].layout).toBe('side');
    expect(store.items[key].scale).toBe(0.5);
  });

  it('supports instant overwrite, 1-click delete, and full Undo restoration', () => {
    let store = createEmptyMediaStore();
    const key = buildMediaSlotKey('q1', 'opt:1');
    store = upsertMediaItem(store, key, 'data:image/webp;base64,OLD', 1000);
    store = updateMediaItemConfig(store, key, { scale: 0.75 });

    // Overwrite preserves configured scale
    store = upsertMediaItem(store, key, 'data:image/webp;base64,NEW', 2000);
    expect(store.items[key].dataUrl).toBe('data:image/webp;base64,NEW');
    expect(store.items[key].scale).toBe(0.75);

    // Delete & Undo restore
    const { nextStore, snapshot } = deleteMediaItem(store, key, 'Câu 1 · Đáp án B');
    expect(nextStore.items[key]).toBeUndefined();
    expect(snapshot?.item.dataUrl).toBe('data:image/webp;base64,NEW');

    const restored = restoreMediaItem(nextStore, snapshot!);
    expect(restored.items[key]?.dataUrl).toBe('data:image/webp;base64,NEW');
    expect(restored.items[key]?.scale).toBe(0.75);
  });

  it('synchronizes option image heights cleanly across A, B, C, D', () => {
    let store = createEmptyMediaStore();
    expect(getOptionHeightPx(store.optSizes['q1'])).toBe(150);

    store = setQuestionOptionSize(store, 'q1', 'sm');
    expect(getOptionHeightPx(store.optSizes['q1'])).toBe(100);

    store = setQuestionOptionSize(store, 'q1', 'lg');
    expect(getOptionHeightPx(store.optSizes['q1'])).toBe(210);
  });
});
