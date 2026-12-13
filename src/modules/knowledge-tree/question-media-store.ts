export type MediaSlotRole =
  | 'prompt'
  | 'opt:0'
  | 'opt:1'
  | 'opt:2'
  | 'opt:3'
  | 'explanation'
  | 'method'
  | 'example-prompt'
  | 'example-solution'
  | 'essay-prompt'
  | 'essay-solution';

export type MediaScale = 0.3 | 0.5 | 0.75 | 1;
export type MediaLayout = 'center' | 'side';
export type OptionMediaSize = 'sm' | 'md' | 'lg';

export interface QuestionMediaItem {
  dataUrl: string;
  scale: MediaScale;
  layout: MediaLayout;
  updatedAt: number;
}

export interface QuestionMediaStore {
  items: Record<string, QuestionMediaItem>;
  optSizes: Record<string, OptionMediaSize>;
}

export interface DeletedMediaSnapshot {
  slotKey: string;
  slotLabel: string;
  item: QuestionMediaItem;
}

export const QUESTION_MEDIA_STORAGE_KEY = 'aurelia_question_media_v1';

export const MEDIA_SCALE_OPTIONS: Array<{ value: MediaScale; label: string }> = [
  { value: 0.3, label: '0.3×' },
  { value: 0.5, label: '0.5×' },
  { value: 0.75, label: '0.75×' },
  { value: 1, label: '1×' },
];

export const OPTION_SIZE_OPTIONS: Array<{
  value: OptionMediaSize;
  label: string;
  heightPx: number;
}> = [
  { value: 'sm', label: 'Nhỏ (100px)', heightPx: 100 },
  { value: 'md', label: 'Vừa (150px)', heightPx: 150 },
  { value: 'lg', label: 'Lớn (210px)', heightPx: 210 },
];

export function createEmptyMediaStore(): QuestionMediaStore {
  return { items: {}, optSizes: {} };
}

export function buildMediaSlotKey(questionId: string, role: MediaSlotRole): string {
  return questionId.trim() + '::' + role;
}

export function isOptionSlotRole(role: MediaSlotRole): boolean {
  return role === 'opt:0' || role === 'opt:1' || role === 'opt:2' || role === 'opt:3';
}

export function getDefaultLayoutForRole(role: MediaSlotRole): MediaLayout {
  if (
    role === 'prompt' ||
    role === 'method' ||
    role === 'example-prompt' ||
    role === 'essay-prompt'
  ) {
    return 'side';
  }
  return 'center';
}

export function getRoleDisplayLabel(role: MediaSlotRole): string {
  switch (role) {
    case 'prompt':
      return 'Đề bài';
    case 'opt:0':
      return 'Đáp án A';
    case 'opt:1':
      return 'Đáp án B';
    case 'opt:2':
      return 'Đáp án C';
    case 'opt:3':
      return 'Đáp án D';
    case 'explanation':
      return 'Lời giải';
    case 'method':
      return 'Phương pháp';
    case 'example-prompt':
      return 'Đề ví dụ';
    case 'example-solution':
      return 'Lời giải ví dụ';
    case 'essay-prompt':
      return 'Hình đề bài';
    case 'essay-solution':
      return 'Hình lời giải';
  }
}

export function getNextOptionSlotRole(role: MediaSlotRole): MediaSlotRole | null {
  if (role === 'opt:0') return 'opt:1';
  if (role === 'opt:1') return 'opt:2';
  if (role === 'opt:2') return 'opt:3';
  return null;
}

export function getOptionHeightPx(size: OptionMediaSize | undefined): number {
  if (size === 'sm') return 100;
  if (size === 'lg') return 210;
  return 150;
}

export function getScaleWidthClass(scale: MediaScale, layout: MediaLayout): string {
  if (layout === 'side') {
    if (scale === 0.3) return 'w-full md:w-[32%]';
    if (scale === 0.5) return 'w-full md:w-[46%]';
    return 'w-full md:w-[56%]';
  }
  if (scale === 0.3) return 'w-[60%] sm:w-[36%] md:w-[30%]';
  if (scale === 0.5) return 'w-[80%] sm:w-[60%] md:w-[50%]';
  if (scale === 0.75) return 'w-full sm:w-[82%] md:w-[75%]';
  return 'w-full';
}

export function normalizeScaleAndLayout(
  nextScale: MediaScale,
  nextLayout: MediaLayout
): { scale: MediaScale; layout: MediaLayout } {
  if (nextScale === 1 && nextLayout === 'side') {
    return { scale: 1, layout: 'center' };
  }
  return { scale: nextScale, layout: nextLayout };
}

export function upsertMediaItem(
  store: QuestionMediaStore,
  slotKey: string,
  dataUrl: string,
  nowMs: number,
  defaults?: { scale?: MediaScale; layout?: MediaLayout }
): QuestionMediaStore {
  const existing = store.items[slotKey];
  const scale = existing?.scale ?? defaults?.scale ?? 0.5;
  const layout = existing?.layout ?? defaults?.layout ?? 'center';
  const normalized = normalizeScaleAndLayout(scale, layout);
  return {
    ...store,
    items: {
      ...store.items,
      [slotKey]: {
        dataUrl,
        scale: normalized.scale,
        layout: normalized.layout,
        updatedAt: nowMs,
      },
    },
  };
}

export function updateMediaItemConfig(
  store: QuestionMediaStore,
  slotKey: string,
  patch: { scale?: MediaScale; layout?: MediaLayout }
): QuestionMediaStore {
  const existing = store.items[slotKey];
  if (!existing) return store;

  let nextScale = patch.scale ?? existing.scale;
  let nextLayout = patch.layout ?? existing.layout;

  if (patch.layout === 'side' && nextScale === 1) {
    nextScale = 0.5;
  } else if (patch.scale === 1 && nextLayout === 'side') {
    nextLayout = 'center';
  }

  return {
    ...store,
    items: {
      ...store.items,
      [slotKey]: {
        ...existing,
        scale: nextScale,
        layout: nextLayout,
      },
    },
  };
}

export function deleteMediaItem(
  store: QuestionMediaStore,
  slotKey: string,
  slotLabel: string
): { nextStore: QuestionMediaStore; snapshot: DeletedMediaSnapshot | null } {
  const existing = store.items[slotKey];
  if (!existing) {
    return { nextStore: store, snapshot: null };
  }
  const nextItems = { ...store.items };
  delete nextItems[slotKey];
  return {
    nextStore: {
      ...store,
      items: nextItems,
    },
    snapshot: {
      slotKey,
      slotLabel,
      item: existing,
    },
  };
}

export function restoreMediaItem(
  store: QuestionMediaStore,
  snapshot: DeletedMediaSnapshot
): QuestionMediaStore {
  return {
    ...store,
    items: {
      ...store.items,
      [snapshot.slotKey]: snapshot.item,
    },
  };
}

export function setQuestionOptionSize(
  store: QuestionMediaStore,
  questionId: string,
  size: OptionMediaSize
): QuestionMediaStore {
  return {
    ...store,
    optSizes: {
      ...store.optSizes,
      [questionId]: size,
    },
  };
}
