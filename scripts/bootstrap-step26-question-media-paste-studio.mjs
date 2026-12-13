import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();

function writeFile(relPath, content) {
    const fullPath = path.join(ROOT, relPath);
    fs.mkdirSync(path.dirname(fullPath), { recursive: true });
    fs.writeFileSync(fullPath, content.replace(/\r\n/g, '\n'), 'utf8');
    console.log('[WRITE]', relPath);
}

function readClean(relPath) {
    return fs.readFileSync(path.join(ROOT, relPath), 'utf8').replace(/\r\n/g, '\n');
}

// ============================================================================
// 1. PURE MEDIA STORE & SCALE / LAYOUT ENGINE (6 SLOTS + UNDO + AUTO-ADVANCE)
// ============================================================================
writeFile(
    'src/modules/knowledge-tree/question-media-store.ts',
    String.raw`export type MediaSlotRole =
  | 'prompt'
  | 'opt:0'
  | 'opt:1'
  | 'opt:2'
  | 'opt:3'
  | 'explanation';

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
    return 'w-full md:w-[58%]';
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
  // Full 1x width always stacks cleanly below text instead of squeezing text to 0px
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
`
);

// ============================================================================
// 2. QUESTION MEDIA CONTEXT + WEBP COMPRESSOR + 6-SLOT UI + LIGHTBOX + UNDO
// ============================================================================
writeFile(
    'src/components/math/QuestionMediaStudio.tsx',
    String.raw`'use client';

/* eslint-disable @next/next/no-img-element */

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react';
import {
  CheckCircle2,
  Columns2,
  ImagePlus,
  Maximize2,
  RotateCcw,
  Rows2,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import {
  MEDIA_SCALE_OPTIONS,
  OPTION_SIZE_OPTIONS,
  QUESTION_MEDIA_STORAGE_KEY,
  buildMediaSlotKey,
  createEmptyMediaStore,
  deleteMediaItem,
  getNextOptionSlotRole,
  getOptionHeightPx,
  getRoleDisplayLabel,
  getScaleWidthClass,
  isOptionSlotRole,
  restoreMediaItem,
  setQuestionOptionSize,
  updateMediaItemConfig,
  upsertMediaItem,
  type DeletedMediaSnapshot,
  type MediaLayout,
  type MediaScale,
  type MediaSlotRole,
  type OptionMediaSize,
  type QuestionMediaItem,
  type QuestionMediaStore,
} from '@/modules/knowledge-tree/question-media-store';
import { MathLatexView } from '@/components/math/MathLatexView';

interface ArmedSlot {
  questionId: string;
  role: MediaSlotRole;
  slotKey: string;
  displayLabel: string;
}

interface QuestionMediaContextValue {
  editMode: boolean;
  store: QuestionMediaStore;
  armedSlot: ArmedSlot | null;
  armSlot: (questionId: string, role: MediaSlotRole, questionLabel?: string) => void;
  disarmSlot: () => void;
  triggerFileUpload: (questionId: string, role: MediaSlotRole, questionLabel?: string) => void;
  updateConfig: (slotKey: string, patch: { scale?: MediaScale; layout?: MediaLayout }) => void;
  removeSlot: (slotKey: string, slotLabel: string) => void;
  setOptSize: (questionId: string, size: OptionMediaSize) => void;
  openLightbox: (url: string, caption?: string) => void;
}

const QuestionMediaContext = createContext<QuestionMediaContextValue | null>(null);

export function useQuestionMedia(): QuestionMediaContextValue {
  const ctx = useContext(QuestionMediaContext);
  if (!ctx) {
    throw new Error('useQuestionMedia must be used within QuestionMediaProvider');
  }
  return ctx;
}

async function compressBlobToWebP(blob: Blob, maxWidth: number): Promise<string> {
  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(blob);
    const img = new Image();
    img.onload = () => {
      try {
        const ratio = img.width > maxWidth ? maxWidth / img.width : 1;
        const targetW = Math.max(1, Math.round(img.width * ratio));
        const targetH = Math.max(1, Math.round(img.height * ratio));
        const canvas = document.createElement('canvas');
        canvas.width = targetW;
        canvas.height = targetH;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          URL.revokeObjectURL(objectUrl);
          reject(new Error('Canvas context unavailable'));
          return;
        }
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';
        ctx.drawImage(img, 0, 0, targetW, targetH);

        let dataUrl = canvas.toDataURL('image/webp', 0.82);
        if (!dataUrl.startsWith('data:image/webp')) {
          dataUrl = canvas.toDataURL('image/jpeg', 0.84);
        }
        URL.revokeObjectURL(objectUrl);
        resolve(dataUrl);
      } catch (err) {
        URL.revokeObjectURL(objectUrl);
        reject(err);
      }
    };
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === 'string') resolve(reader.result);
        else reject(new Error('Cannot read image file'));
      };
      reader.onerror = () => reject(new Error('FileReader error'));
      reader.readAsDataURL(blob);
    };
    img.src = objectUrl;
  });
}

export function QuestionMediaProvider({
  editMode,
  children,
}: {
  editMode: boolean;
  children: React.ReactNode;
}) {
  const [store, setStore] = useState<QuestionMediaStore>(() => createEmptyMediaStore());
  const [armedSlot, setArmedSlot] = useState<ArmedSlot | null>(null);
  const [undoSnapshot, setUndoSnapshot] = useState<DeletedMediaSnapshot | null>(null);
  const [toastMsg, setToastMsg] = useState<string>('');
  const [lightbox, setLightbox] = useState<{ url: string; caption?: string } | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const uploadTargetRef = useRef<ArmedSlot | null>(null);
  const undoTimerRef = useRef<number | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  // Safe async hydration from localStorage (compliant with Next.js 16 lint rules)
  useEffect(() => {
    const timer = window.setTimeout(() => {
      try {
        const raw = window.localStorage.getItem(QUESTION_MEDIA_STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw) as Partial<QuestionMediaStore>;
          setStore({
            items: parsed.items ?? {},
            optSizes: parsed.optSizes ?? {},
          });
        }
      } catch {
        // Ignore storage read errors
      }
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  const showToast = useCallback((msg: string) => {
    setToastMsg(msg);
    if (toastTimerRef.current !== null) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToastMsg(''), 3600);
  }, []);

  const persistStore = useCallback(
    (next: QuestionMediaStore) => {
      setStore(next);
      try {
        window.localStorage.setItem(QUESTION_MEDIA_STORAGE_KEY, JSON.stringify(next));
      } catch {
        showToast('Bộ nhớ trình duyệt sắp đầy — hãy xóa bớt ảnh không dùng hoặc nén nhỏ hơn.');
      }
    },
    [showToast]
  );

  const armSlot = useCallback(
    (questionId: string, role: MediaSlotRole, questionLabel?: string) => {
      const slotKey = buildMediaSlotKey(questionId, role);
      const roleText = getRoleDisplayLabel(role);
      const displayLabel = questionLabel ? questionLabel + ' · ' + roleText : roleText;
      setArmedSlot({ questionId, role, slotKey, displayLabel });
    },
    []
  );

  const disarmSlot = useCallback(() => {
    setArmedSlot(null);
  }, []);

  const ingestImageForTarget = useCallback(
    async (target: ArmedSlot, blob: Blob) => {
      const isOpt = isOptionSlotRole(target.role);
      const maxW = isOpt ? 520 : 960;
      try {
        const webpDataUrl = await compressBlobToWebP(blob, maxW);
        setStore((prev) => {
          const next = upsertMediaItem(prev, target.slotKey, webpDataUrl, Date.now(), {
            scale: 0.5,
            layout: 'center',
          });
          try {
            window.localStorage.setItem(QUESTION_MEDIA_STORAGE_KEY, JSON.stringify(next));
          } catch {
            // Quota warning handled below
          }
          return next;
        });

        // Rapid sequential paste: automatically arm B -> C -> D after pasting A/B/C
        const nextOptRole = getNextOptionSlotRole(target.role);
        if (nextOptRole) {
          const prefix = target.displayLabel.split(' · ')[0];
          const nextKey = buildMediaSlotKey(target.questionId, nextOptRole);
          const nextRoleLabel = getRoleDisplayLabel(nextOptRole);
          setArmedSlot({
            questionId: target.questionId,
            role: nextOptRole,
            slotKey: nextKey,
            displayLabel: prefix ? prefix + ' · ' + nextRoleLabel : nextRoleLabel,
          });
          showToast('Đã dán vào ' + target.displayLabel + ' → Tự chuyển chốt chờ sang ' + nextRoleLabel);
        } else {
          setArmedSlot(null);
          showToast('Đã lưu ảnh (nén WebP) vào ' + target.displayLabel);
        }
      } catch {
        showToast('Không thể đọc hình ảnh vừa dán — hãy thử chụp lại màn hình.');
      }
    },
    [showToast]
  );

  // Global Ctrl+V listener when a slot is armed in Admin edit mode
  useEffect(() => {
    if (!editMode || !armedSlot) return;

    const handlePaste = (e: ClipboardEvent) => {
      const items = e.clipboardData?.items;
      if (!items) return;
      for (const item of items) {
        if (item.type.startsWith('image/')) {
          const file = item.getAsFile();
          if (file) {
            e.preventDefault();
            void ingestImageForTarget(armedSlot, file);
          }
          break;
        }
      }
    };

    window.addEventListener('paste', handlePaste);
    return () => window.removeEventListener('paste', handlePaste);
  }, [editMode, armedSlot, ingestImageForTarget]);

  // Escape closes Lightbox or disarms active paste slot
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (lightbox) setLightbox(null);
        else if (armedSlot) setArmedSlot(null);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [lightbox, armedSlot]);

  const triggerFileUpload = useCallback(
    (questionId: string, role: MediaSlotRole, questionLabel?: string) => {
      const slotKey = buildMediaSlotKey(questionId, role);
      const roleText = getRoleDisplayLabel(role);
      uploadTargetRef.current = {
        questionId,
        role,
        slotKey,
        displayLabel: questionLabel ? questionLabel + ' · ' + roleText : roleText,
      };
      fileInputRef.current?.click();
    },
    []
  );

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    const target = uploadTargetRef.current;
    if (file && target) {
      void ingestImageForTarget(target, file);
    }
    e.target.value = '';
  };

  const updateConfig = useCallback(
    (slotKey: string, patch: { scale?: MediaScale; layout?: MediaLayout }) => {
      setStore((prev) => {
        const next = updateMediaItemConfig(prev, slotKey, patch);
        try {
          window.localStorage.setItem(QUESTION_MEDIA_STORAGE_KEY, JSON.stringify(next));
        } catch {
          // Ignore storage error
        }
        return next;
      });
    },
    []
  );

  const removeSlot = useCallback(
    (slotKey: string, slotLabel: string) => {
      setStore((prev) => {
        const { nextStore, snapshot } = deleteMediaItem(prev, slotKey, slotLabel);
        if (snapshot) {
          setUndoSnapshot(snapshot);
          if (undoTimerRef.current !== null) window.clearTimeout(undoTimerRef.current);
          undoTimerRef.current = window.setTimeout(() => setUndoSnapshot(null), 6500);
        }
        try {
          window.localStorage.setItem(QUESTION_MEDIA_STORAGE_KEY, JSON.stringify(nextStore));
        } catch {
          // Ignore storage error
        }
        return nextStore;
      });
    },
    []
  );

  const handleUndoDelete = () => {
    if (!undoSnapshot) return;
    const restored = restoreMediaItem(store, undoSnapshot);
    persistStore(restored);
    showToast('Đã khôi phục ảnh ở ' + undoSnapshot.slotLabel);
    setUndoSnapshot(null);
  };

  const setOptSize = useCallback((questionId: string, size: OptionMediaSize) => {
    setStore((prev) => {
      const next = setQuestionOptionSize(prev, questionId, size);
      try {
        window.localStorage.setItem(QUESTION_MEDIA_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // Ignore storage error
      }
      return next;
    });
  }, []);

  const openLightbox = useCallback((url: string, caption?: string) => {
    setLightbox({ url, caption });
  }, []);

  return (
    <QuestionMediaContext.Provider
      value={{
        editMode,
        store,
        armedSlot: editMode ? armedSlot : null,
        armSlot,
        disarmSlot,
        triggerFileUpload,
        updateConfig,
        removeSlot,
        setOptSize,
        openLightbox,
      }}
    >
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleFileChange}
        className="hidden"
      />

      {children}

      {/* Floating Armed Paste Indicator */}
      {editMode && armedSlot && (
        <div className="fixed bottom-4 left-1/2 z-40 flex -translate-x-1/2 flex-wrap items-center gap-2.5 rounded-2xl border border-[#E6C24A] bg-[#0B1320]/95 px-4 py-2.5 text-xs text-[#F1ECE1] shadow-2xl backdrop-blur">
          <span className="h-2.5 w-2.5 animate-pulse rounded-full bg-[#E6C24A]" />
          <span>
            Đang mở chốt <strong className="text-[#E6C24A]">Ctrl + V</strong> cho:{' '}
            <strong className="text-white">{armedSlot.displayLabel}</strong>
          </span>
          <button
            type="button"
            onClick={() => {
              uploadTargetRef.current = armedSlot;
              fileInputRef.current?.click();
            }}
            className="inline-flex items-center gap-1 rounded-lg border border-[#E6C24A]/50 bg-[#131D2E] px-2.5 py-1 text-[11px] font-semibold text-[#E6C24A] hover:bg-[#1A2740]"
          >
            <Upload className="h-3 w-3" />
            <span>Chọn file</span>
          </button>
          <button
            type="button"
            onClick={disarmSlot}
            className="rounded-lg border border-[#24324A] px-2 py-1 text-[11px] text-[#94A3B8] hover:text-white"
          >
            Hủy (Esc)
          </button>
        </div>
      )}

      {/* Floating Delete Undo Toast (6.5s) */}
      {undoSnapshot && (
        <div className="fixed right-4 bottom-4 z-40 flex items-center gap-3 rounded-xl border border-amber-400/60 bg-[#0B1320]/95 px-4 py-2.5 text-xs text-[#F1ECE1] shadow-2xl">
          <span>
            Đã xóa ảnh ở <strong className="text-amber-300">{undoSnapshot.slotLabel}</strong>
          </span>
          <button
            type="button"
            onClick={handleUndoDelete}
            className="inline-flex items-center gap-1 rounded-lg bg-[#E6C24A] px-2.5 py-1 text-[11px] font-bold text-[#0B1320] hover:brightness-105"
          >
            <RotateCcw className="h-3 w-3" />
            <span>Hoàn tác</span>
          </button>
          <button
            type="button"
            onClick={() => setUndoSnapshot(null)}
            className="text-[#94A3B8] hover:text-white"
            aria-label="Đóng"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {/* Compact Success / Notice Toast */}
      {toastMsg && !undoSnapshot && (
        <div className="fixed right-4 bottom-4 z-40 flex items-center gap-2 rounded-xl border border-emerald-400/50 bg-[#0B1320]/95 px-3.5 py-2 text-xs text-emerald-200 shadow-xl">
          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
          <span>{toastMsg}</span>
        </div>
      )}

      {/* Click-to-Zoom Fullscreen Lightbox */}
      {lightbox && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-xs"
          onClick={() => setLightbox(null)}
        >
          <div
            className="relative max-h-[92vh] max-w-[94vw] space-y-2 rounded-2xl border border-[#E6C24A]/40 bg-[#08101C] p-3 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-4 border-b border-[#24324A] pb-2 text-xs">
              <span className="font-semibold text-[#E6C24A]">
                {lightbox.caption || 'Xem ảnh phóng to'}
              </span>
              <button
                type="button"
                onClick={() => setLightbox(null)}
                className="rounded-lg border border-[#24324A] bg-[#131D2E] p-1 text-[#94A3B8] hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <img
              src={lightbox.url}
              alt={lightbox.caption || 'Zoomed figure'}
              className="mx-auto max-h-[82vh] max-w-[90vw] rounded-lg object-contain"
            />
          </div>
        </div>
      )}
    </QuestionMediaContext.Provider>
  );
}

// ============================================================================
// PROMPT / EXPLANATION TEXT + ATTACHED IMAGE (0.3x - 1x + SIDE/CENTER LAYOUT)
// ============================================================================
export function QuestionTextWithMedia({
  questionId,
  questionLabel,
  role,
  content,
  textClassName = 'text-[13px] text-white',
}: {
  questionId: string;
  questionLabel?: string;
  role: 'prompt' | 'explanation';
  content: string;
  textClassName?: string;
}) {
  const {
    editMode,
    store,
    armedSlot,
    armSlot,
    triggerFileUpload,
    updateConfig,
    removeSlot,
    openLightbox,
  } = useQuestionMedia();

  const slotKey = buildMediaSlotKey(questionId, role);
  const item: QuestionMediaItem | undefined = store.items[slotKey];
  const isArmed = armedSlot?.slotKey === slotKey;
  const roleLabel = getRoleDisplayLabel(role);
  const fullLabel = questionLabel ? questionLabel + ' · ' + roleLabel : roleLabel;

  const isSide = Boolean(item && item.layout === 'side' && item.scale !== 1);
  const widthCls = item ? getScaleWidthClass(item.scale, item.layout) : '';

  const mediaFigure = item ? (
    <div
      className={
        'space-y-1.5 ' +
        (isSide ? widthCls + ' shrink-0' : 'mx-auto ' + widthCls)
      }
    >
      <div
        className={
          'group relative overflow-hidden rounded-xl border bg-[#08101C] p-1.5 transition ' +
          (isArmed ? 'border-[#E6C24A] ring-2 ring-[#E6C24A]/40' : 'border-[#24324A]')
        }
      >
        <img
          src={item.dataUrl}
          alt={fullLabel}
          onClick={() => openLightbox(item.dataUrl, fullLabel)}
          className="mx-auto max-h-[420px] w-full cursor-zoom-in rounded-lg object-contain"
        />
        <button
          type="button"
          onClick={() => openLightbox(item.dataUrl, fullLabel)}
          title="Phóng to hình ảnh"
          className="absolute top-2.5 right-2.5 rounded-lg border border-[#24324A] bg-[#0B1320]/85 p-1 text-[#F1ECE1] opacity-80 transition hover:border-[#E6C24A] hover:text-[#E6C24A] group-hover:opacity-100"
        >
          <Maximize2 className="h-3.5 w-3.5" />
        </button>
      </div>

      {editMode && (
        <div className="flex flex-wrap items-center justify-between gap-1.5 rounded-lg border border-[#24324A] bg-[#0B1320] px-2 py-1 text-[10px]">
          <div className="flex flex-wrap items-center gap-1">
            {MEDIA_SCALE_OPTIONS.map((opt) => (
              <button
                key={opt.value}
                type="button"
                onClick={() => updateConfig(slotKey, { scale: opt.value })}
                className={
                  'rounded px-1.5 py-0.5 font-mono font-bold transition ' +
                  (item.scale === opt.value
                    ? 'bg-[#E6C24A] text-[#0B1320]'
                    : 'bg-[#131D2E] text-[#CBD5E1] hover:text-white')
                }
              >
                {opt.label}
              </button>
            ))}

            <button
              type="button"
              onClick={() =>
                updateConfig(slotKey, {
                  layout: item.layout === 'side' ? 'center' : 'side',
                })
              }
              title="Chuyển bố cục đặt bên phải chữ hoặc đặt giữa bên dưới"
              className={
                'inline-flex items-center gap-1 rounded px-1.5 py-0.5 font-semibold transition ' +
                (item.layout === 'side'
                  ? 'bg-sky-400/20 text-sky-300'
                  : 'bg-[#131D2E] text-[#CBD5E1] hover:text-white')
              }
            >
              {item.layout === 'side' ? (
                <Columns2 className="h-3 w-3" />
              ) : (
                <Rows2 className="h-3 w-3" />
              )}
              <span>{item.layout === 'side' ? 'Cạnh chữ' : 'Giữa'}</span>
            </button>
          </div>

          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => armSlot(questionId, role, questionLabel)}
              className={
                'rounded px-1.5 py-0.5 font-semibold ' +
                (isArmed
                  ? 'bg-[#E6C24A] text-[#0B1320]'
                  : 'bg-[#131D2E] text-[#E6C24A] hover:bg-[#1A2740]')
              }
            >
              {isArmed ? 'Ctrl+V đè...' : 'Dán đè'}
            </button>
            <button
              type="button"
              onClick={() => removeSlot(slotKey, fullLabel)}
              title="Xóa ảnh (có Hoàn tác)"
              className="inline-flex items-center gap-0.5 rounded bg-rose-950/60 px-1.5 py-0.5 font-semibold text-rose-300 hover:bg-rose-900/70"
            >
              <Trash2 className="h-3 w-3" />
              <span>Xóa</span>
            </button>
          </div>
        </div>
      )}
    </div>
  ) : editMode ? (
    <div className="flex flex-wrap items-center gap-1.5 pt-1">
      <button
        type="button"
        onClick={() => armSlot(questionId, role, questionLabel)}
        className={
          'inline-flex items-center gap-1 rounded-lg border px-2 py-1 text-[11px] font-semibold transition ' +
          (isArmed
            ? 'border-[#E6C24A] bg-[#E6C24A] text-[#0B1320]'
            : 'border-dashed border-[#E6C24A]/55 bg-[#0B1320] text-[#E6C24A] hover:border-[#E6C24A]')
        }
      >
        <ImagePlus className="h-3.5 w-3.5" />
        <span>
          {isArmed ? 'Đang chờ Ctrl + V (' + roleLabel + ')...' : '+ Ảnh ' + roleLabel + ' (Ctrl + V)'}
        </span>
      </button>
      <button
        type="button"
        onClick={() => triggerFileUpload(questionId, role, questionLabel)}
        className="inline-flex items-center gap-1 rounded-lg border border-[#24324A] bg-[#131D2E] px-2 py-1 text-[11px] text-[#94A3B8] hover:border-[#E6C24A] hover:text-white"
      >
        <Upload className="h-3 w-3" />
        <span>File</span>
      </button>
    </div>
  ) : null;

  return (
    <div className={isSide ? 'flex flex-col gap-3 md:flex-row md:items-start' : 'space-y-2.5'}>
      <div className={'min-w-0 flex-1 ' + textClassName}>
        <MathLatexView content={content} compact richMode={false} />
        {!item && mediaFigure}
      </div>
      {item && mediaFigure}
    </div>
  );
}

// ============================================================================
// UNIFIED MCQ CARD WITH 6-SLOT CTRL+V IMAGE STUDIO (PROMPT + A/B/C/D + EXPLANATION)
// ============================================================================
export function QuestionMcqCard({
  questionId,
  label,
  prompt,
  options,
  correctIndex,
  explanation,
  picked,
  checked,
  onPick,
  onCheck,
  checkButtonLabel = 'Kiểm tra đáp án',
}: {
  questionId: string;
  label: string;
  prompt: string;
  options: [string, string, string, string];
  correctIndex: 0 | 1 | 2 | 3;
  explanation: string;
  picked: number | undefined;
  checked: boolean | undefined;
  onPick: (idx: number) => void;
  onCheck: () => void;
  checkButtonLabel?: string;
}) {
  const {
    editMode,
    store,
    armedSlot,
    armSlot,
    triggerFileUpload,
    removeSlot,
    setOptSize,
    openLightbox,
  } = useQuestionMedia();

  const optRoles: MediaSlotRole[] = ['opt:0', 'opt:1', 'opt:2', 'opt:3'];
  const currentOptSize: OptionMediaSize = store.optSizes[questionId] ?? 'md';
  const optHeightPx = getOptionHeightPx(currentOptSize);
  const hasAnyOptionImage = optRoles.some((r) => Boolean(store.items[buildMediaSlotKey(questionId, r)]));

  return (
    <div className="flex flex-col justify-between space-y-3 rounded-xl border border-[#24324A] bg-[#0B1320]/90 p-4 text-xs">
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="text-[11px] font-bold text-[#E6C24A]">{label}</div>
          {editMode && (
            <span className="rounded border border-[#E6C24A]/35 bg-[#131D2E] px-2 py-0.5 font-mono text-[10px] text-[#94A3B8]">
              6 khe ảnh Ctrl+V · ID: {questionId}
            </span>
          )}
        </div>

        {/* SLOT 1: PROMPT TEXT + IMAGE */}
        <QuestionTextWithMedia
          questionId={questionId}
          questionLabel={label}
          role="prompt"
          content={prompt}
        />

        {/* ADMIN BAR FOR SYNCHRONIZED OPTION IMAGES (A, B, C, D) */}
        {editMode && (
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-dashed border-[#2E4161] bg-[#131D2E]/80 px-2.5 py-1.5 text-[11px]">
            <div className="flex flex-wrap items-center gap-1">
              <span className="mr-1 font-semibold text-[#94A3B8]">Dán ảnh đáp án:</span>
              {optRoles.map((role, idx) => {
                const slotKey = buildMediaSlotKey(questionId, role);
                const letter = String.fromCharCode(65 + idx);
                const hasImg = Boolean(store.items[slotKey]);
                const isArmed = armedSlot?.slotKey === slotKey;
                return (
                  <button
                    key={role}
                    type="button"
                    onClick={() => armSlot(questionId, role, label)}
                    className={
                      'rounded-md border px-2 py-0.5 font-bold transition ' +
                      (isArmed
                        ? 'border-[#E6C24A] bg-[#E6C24A] text-[#0B1320]'
                        : hasImg
                          ? 'border-emerald-400/50 bg-emerald-950/40 text-emerald-300'
                          : 'border-[#24324A] bg-[#0B1320] text-[#CBD5E1] hover:border-[#E6C24A]')
                    }
                    title={'Nhấn để mở chốt Ctrl+V cho Đáp án ' + letter}
                  >
                    {isArmed ? 'Ctrl+V ' + letter : (hasImg ? 'Đổi ' : '+ ') + letter}
                  </button>
                );
              })}
            </div>

            {(hasAnyOptionImage || editMode) && (
              <div className="flex items-center gap-1">
                <span className="text-[10px] text-[#94A3B8]">Cỡ ảnh A–D:</span>
                {OPTION_SIZE_OPTIONS.map((sz) => (
                  <button
                    key={sz.value}
                    type="button"
                    onClick={() => setOptSize(questionId, sz.value)}
                    className={
                      'rounded px-1.5 py-0.5 text-[10px] font-semibold transition ' +
                      (currentOptSize === sz.value
                        ? 'bg-sky-400 text-[#0B1320]'
                        : 'bg-[#0B1320] text-[#94A3B8] hover:text-white')
                    }
                  >
                    {sz.value === 'sm' ? 'Nhỏ' : sz.value === 'md' ? 'Vừa' : 'Lớn'}
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

        {/* SLOTS 2-5: OPTIONS A, B, C, D */}
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          {options.map((opt, oIdx) => {
            const role = optRoles[oIdx];
            const slotKey = buildMediaSlotKey(questionId, role);
            const optItem = store.items[slotKey];
            const isArmed = armedSlot?.slotKey === slotKey;
            const letter = String.fromCharCode(65 + oIdx);
            const fullOptLabel = label + ' · Đáp án ' + letter;

            return (
              <div
                key={oIdx}
                className={
                  'flex flex-col overflow-hidden rounded-lg border transition ' +
                  (isArmed
                    ? 'border-[#E6C24A] bg-[#E6C24A]/10 ring-2 ring-[#E6C24A]/40'
                    : picked === oIdx
                      ? 'border-[#E6C24A] bg-[#E6C24A]/15 text-white'
                      : 'border-[#24324A] bg-[#131D2E] text-[#F1ECE1]/90 hover:border-[#E6C24A]/50')
                }
              >
                <button
                  type="button"
                  onClick={() => onPick(oIdx)}
                  className="flex-1 px-3 py-2 text-left"
                >
                  <span className="mr-1.5 font-bold text-[#E6C24A]">{letter}.</span>
                  <span className="inline-block align-middle">
                    <MathLatexView content={opt} compact richMode={false} />
                  </span>
                </button>

                {optItem && (
                  <div className="relative border-t border-[#24324A]/70 bg-[#08101C] p-1.5">
                    <img
                      src={optItem.dataUrl}
                      alt={fullOptLabel}
                      onClick={() => openLightbox(optItem.dataUrl, fullOptLabel)}
                      style={{ height: optHeightPx + 'px' }}
                      className="mx-auto w-full cursor-zoom-in rounded object-contain"
                    />
                    <button
                      type="button"
                      onClick={() => openLightbox(optItem.dataUrl, fullOptLabel)}
                      title="Phóng to ảnh đáp án"
                      className="absolute top-2 right-2 rounded border border-[#24324A] bg-[#0B1320]/85 p-1 text-[#CBD5E1] hover:border-[#E6C24A] hover:text-[#E6C24A]"
                    >
                      <Maximize2 className="h-3 w-3" />
                    </button>
                  </div>
                )}

                {editMode && optItem && (
                  <div className="flex items-center justify-end gap-1.5 border-t border-[#24324A] bg-[#0B1320] px-2 py-1 text-[10px]">
                    <button
                      type="button"
                      onClick={() => armSlot(questionId, role, label)}
                      className="font-semibold text-[#E6C24A] hover:underline"
                    >
                      Dán đè
                    </button>
                    <button
                      type="button"
                      onClick={() => triggerFileUpload(questionId, role, label)}
                      className="text-[#94A3B8] hover:text-white"
                    >
                      Đổi file
                    </button>
                    <button
                      type="button"
                      onClick={() => removeSlot(slotKey, fullOptLabel)}
                      className="font-semibold text-rose-300 hover:underline"
                    >
                      Xóa
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* CHECK BUTTON + SLOT 6: EXPLANATION TEXT & IMAGE */}
      <div className="space-y-2 pt-1">
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            disabled={picked === undefined}
            onClick={onCheck}
            className="rounded-lg bg-[#E6C24A] px-3.5 py-1.5 text-xs font-bold text-[#0B1320] disabled:opacity-50"
          >
            {checkButtonLabel}
          </button>
          {checked && (
            <span
              className={
                'font-semibold ' +
                (picked === correctIndex ? 'text-emerald-300' : 'text-rose-300')
              }
            >
              {picked === correctIndex
                ? 'Chính xác!'
                : 'Chưa đúng — xem lời giải bên dưới'}
            </span>
          )}
        </div>

        {(checked || editMode) && (
          <div
            className={
              'space-y-1.5 rounded-lg border p-3 text-xs ' +
              (checked
                ? picked === correctIndex
                  ? 'border-emerald-400/50 bg-emerald-950/35 text-emerald-100'
                  : 'border-rose-400/50 bg-rose-950/35 text-rose-100'
                : 'border-dashed border-[#E6C24A]/40 bg-[#131D2E]/80 text-[#F1ECE1]')
            }
          >
            <div className="text-[10px] font-bold uppercase tracking-wider text-[#E6C24A]">
              {checked ? 'Lời giải chi tiết' : 'Lời giải (Chế độ Biên soạn — gắn ảnh Ctrl+V)'}
            </div>
            <QuestionTextWithMedia
              questionId={questionId}
              questionLabel={label}
              role="explanation"
              content={explanation}
              textClassName="text-xs text-[#F1ECE1]/95"
            />
          </div>
        )}
      </div>
    </div>
  );
}
`
);

// ============================================================================
// 3. UPGRADE WeeklyChallengeArena.tsx TO USE 6-SLOT STUDIO ON MCQ / TF / SA
// ============================================================================
writeFile(
    'src/components/lyceum/WeeklyChallengeArena.tsx',
    String.raw`'use client';

/* eslint-disable @next/next/no-img-element */

import React, { useEffect, useRef, useState } from 'react';
import {
  CheckCircle2,
  Eye,
  EyeOff,
  ImagePlus,
  Lightbulb,
  Sparkles,
  Trophy,
} from 'lucide-react';
import {
  isShortAnswerCorrect,
  type WeeklyChallengePack,
} from '@/modules/knowledge-tree/grade12-week1-challenge';
import { MathLatexView } from '@/components/math/MathLatexView';
import { MythosFormattedMath } from '@/components/math/MythosFormattedMath';
import {
  GreekLaurelIcon,
  GreekScrollIcon,
  GreekTempleIcon,
  GreekTorchIcon,
  MathSvgVisual,
} from '@/components/math/MathSvgVisuals';
import {
  QuestionMcqCard,
  QuestionTextWithMedia,
  useQuestionMedia,
} from '@/components/math/QuestionMediaStudio';

type ArenaTab = 'essay' | 'mcq' | 'tf' | 'sa';

const IMAGE_STORE_KEY = 'aurelia_weekly_challenge_images_v1';
const DRAFT_STORE_KEY = 'aurelia_weekly_challenge_drafts_v1';

interface Props {
  pack: WeeklyChallengePack;
  initialTab?: ArenaTab;
  onBackToLesson?: () => void;
  backLabel?: string;
  badgeText?: string;
  compactHeader?: boolean;
}

export function WeeklyChallengeArena({
  pack,
  initialTab = 'essay',
  onBackToLesson,
  backLabel = 'Quay lại Bài học',
  badgeText,
  compactHeader = false,
}: Props) {
  const { editMode } = useQuestionMedia();

  const defaultTab: ArenaTab =
    initialTab === 'essay' && pack.essayExercises.length === 0 ? 'mcq' : initialTab;

  const [activeTab, setActiveTab] = useState<ArenaTab>(defaultTab);
  const [selectedEssayIdx, setSelectedEssayIdx] = useState<number>(0);

  const [mcqSelected, setMcqSelected] = useState<Record<string, number>>({});
  const [mcqChecked, setMcqChecked] = useState<Record<string, boolean>>({});
  const [tfAnswers, setTfAnswers] = useState<Record<string, boolean>>({});
  const [tfChecked, setTfChecked] = useState<Record<string, boolean>>({});
  const [saInputs, setSaInputs] = useState<Record<string, string>>({});
  const [saChecked, setSaChecked] = useState<Record<string, boolean>>({});

  const [showHints, setShowHints] = useState<Record<string, boolean>>({});
  const [showSolutions, setShowSolutions] = useState<Record<string, boolean>>({});
  const [essayDrafts, setEssayDrafts] = useState<Record<string, string>>({});
  const [attachedImages, setAttachedImages] = useState<Record<string, string>>({});
  const [pasteNotice, setPasteNotice] = useState<string>('');

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const activeAttachTargetRef = useRef<string>('');

  useEffect(() => {
    const timer = window.setTimeout(() => {
      try {
        const rawImgs = window.localStorage.getItem(IMAGE_STORE_KEY);
        if (rawImgs) setAttachedImages(JSON.parse(rawImgs) as Record<string, string>);
        const rawDrafts = window.localStorage.getItem(DRAFT_STORE_KEY);
        if (rawDrafts) setEssayDrafts(JSON.parse(rawDrafts) as Record<string, string>);
      } catch {
        // Ignore storage read errors
      }
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  const saveImageForKey = (key: string, dataUrl: string) => {
    setAttachedImages((prev) => {
      const next = { ...prev, [key]: dataUrl };
      try {
        window.localStorage.setItem(IMAGE_STORE_KEY, JSON.stringify(next));
      } catch {
        // Ignore storage quota errors
      }
      return next;
    });
    setPasteNotice('Đã lưu ảnh đính kèm (Ctrl + V) ngay kế bên bài tập.');
  };

  const removeImageForKey = (key: string) => {
    setAttachedImages((prev) => {
      const next = { ...prev };
      delete next[key];
      try {
        window.localStorage.setItem(IMAGE_STORE_KEY, JSON.stringify(next));
      } catch {
        // Ignore storage errors
      }
      return next;
    });
  };

  const saveDraftForKey = (key: string, value: string) => {
    setEssayDrafts((prev) => {
      const next = { ...prev, [key]: value };
      try {
        window.localStorage.setItem(DRAFT_STORE_KEY, JSON.stringify(next));
      } catch {
        // Ignore storage errors
      }
      return next;
    });
  };

  const handlePasteIntoKey = (
    e: React.ClipboardEvent<HTMLElement>,
    targetKey: string
  ) => {
    const items = e.clipboardData?.items;
    if (!items) return;
    for (const item of items) {
      if (item.type.startsWith('image/')) {
        const file = item.getAsFile();
        if (file) {
          e.preventDefault();
          const reader = new FileReader();
          reader.onload = () => {
            if (typeof reader.result === 'string') {
              saveImageForKey(targetKey, reader.result);
            }
          };
          reader.readAsDataURL(file);
        }
        break;
      }
    }
  };

  const handleFileSelected = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    const targetKey = activeAttachTargetRef.current;
    if (!file || !targetKey) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        saveImageForKey(targetKey, reader.result);
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const safeEssayIdx = Math.min(selectedEssayIdx, Math.max(0, pack.essayExercises.length - 1));
  const currentEssay = pack.essayExercises[safeEssayIdx];
  const resolvedBadge =
    badgeText ??
    (pack.weekNumber > 0
      ? 'Lớp ' + pack.gradeCode + ' · Đấu trường Tuần'
      : 'Lớp ' + pack.gradeCode + ' · Đấu trường Tháng');

  return (
    <div className="space-y-3.5">
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleFileSelected}
        className="hidden"
      />

      {/* Arena Header & 4-Format Selector */}
      <div
        className={
          compactHeader
            ? 'space-y-3 border-b border-[#24324A] pb-3.5'
            : 'space-y-3 rounded-2xl border border-[#E6C24A]/45 bg-[#131D2E] p-4'
        }
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1 rounded bg-[#E6C24A]/20 px-2 py-0.5 text-[11px] font-bold text-[#E6C24A]">
                <Trophy className="h-3 w-3" />
                <span>{resolvedBadge}</span>
              </span>
              <span className="rounded border border-[#24324A] bg-[#0B1320] px-2 py-0.5 font-mono text-[11px] text-[#94A3B8]">
                {pack.durationMinutes} phút · {pack.linkedLessonLabel}
              </span>
            </div>
            <h2 className="mt-1 text-base font-bold text-white sm:text-lg">{pack.title}</h2>
            <p className="mt-0.5 text-xs text-[#94A3B8]">{pack.subtitle}</p>
          </div>

          {onBackToLesson && (
            <button
              type="button"
              onClick={onBackToLesson}
              className="shrink-0 rounded-lg border border-[#2E4161] bg-[#0B1320] px-3 py-1.5 text-xs font-semibold text-[#E6C24A] hover:border-[#E6C24A]"
            >
              {backLabel}
            </button>
          )}
        </div>

        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          <button
            type="button"
            disabled={pack.essayExercises.length === 0}
            onClick={() => setActiveTab('essay')}
            className={
              'flex items-center justify-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold transition disabled:opacity-40 ' +
              (activeTab === 'essay'
                ? 'border-[#E6C24A] bg-[#E6C24A] text-[#0B1320]'
                : 'border-[#24324A] bg-[#0B1320]/80 text-[#F1ECE1] hover:border-[#E6C24A]/60')
            }
          >
            <GreekScrollIcon className="h-4 w-4 shrink-0" />
            <span>Tự luận ({pack.essayExercises.length})</span>
          </button>

          <button
            type="button"
            disabled={pack.mcqQuestions.length === 0}
            onClick={() => setActiveTab('mcq')}
            className={
              'flex items-center justify-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold transition disabled:opacity-40 ' +
              (activeTab === 'mcq'
                ? 'border-[#E6C24A] bg-[#E6C24A] text-[#0B1320]'
                : 'border-[#24324A] bg-[#0B1320]/80 text-[#F1ECE1] hover:border-[#E6C24A]/60')
            }
          >
            <GreekLaurelIcon className="h-4 w-4 shrink-0" />
            <span>Trắc nghiệm ({pack.mcqQuestions.length})</span>
          </button>

          <button
            type="button"
            disabled={pack.trueFalseQuestions.length === 0}
            onClick={() => setActiveTab('tf')}
            className={
              'flex items-center justify-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold transition disabled:opacity-40 ' +
              (activeTab === 'tf'
                ? 'border-[#E6C24A] bg-[#E6C24A] text-[#0B1320]'
                : 'border-[#24324A] bg-[#0B1320]/80 text-[#F1ECE1] hover:border-[#E6C24A]/60')
            }
          >
            <GreekTempleIcon className="h-4 w-4 shrink-0" />
            <span>Đúng / Sai ({pack.trueFalseQuestions.length})</span>
          </button>

          <button
            type="button"
            disabled={pack.shortAnswerQuestions.length === 0}
            onClick={() => setActiveTab('sa')}
            className={
              'flex items-center justify-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold transition disabled:opacity-40 ' +
              (activeTab === 'sa'
                ? 'border-[#E6C24A] bg-[#E6C24A] text-[#0B1320]'
                : 'border-[#24324A] bg-[#0B1320]/80 text-[#F1ECE1] hover:border-[#E6C24A]/60')
            }
          >
            <GreekTorchIcon className="h-4 w-4 shrink-0" />
            <span>Trả lời ngắn ({pack.shortAnswerQuestions.length})</span>
          </button>
        </div>
      </div>

      {pasteNotice && (
        <div className="flex items-center justify-between gap-2 rounded-xl border border-emerald-500/40 bg-emerald-950/30 px-3.5 py-2 text-xs text-emerald-200">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
            <span>{pasteNotice}</span>
          </div>
          <button
            type="button"
            onClick={() => setPasteNotice('')}
            className="text-[11px] text-emerald-300/80 hover:text-white"
          >
            Đóng
          </button>
        </div>
      )}

      {/* TAB 1: TỰ LUẬN */}
      {activeTab === 'essay' && currentEssay && (
        <div
          className="space-y-4 rounded-2xl border border-[#24324A] bg-[#131D2E] p-4 sm:p-5"
          onPaste={(e) => handlePasteIntoKey(e, currentEssay.id)}
        >
          <div className="flex flex-wrap items-center gap-1.5 border-b border-[#24324A] pb-3">
            {pack.essayExercises.map((ex, idx) => {
              const isCur = idx === safeEssayIdx;
              const hasImg = Boolean(attachedImages[ex.id]);
              return (
                <button
                  key={ex.id}
                  type="button"
                  onClick={() => setSelectedEssayIdx(idx)}
                  className={
                    'inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-semibold transition ' +
                    (isCur
                      ? 'border-[#E6C24A] bg-[#E6C24A] text-[#0B1320]'
                      : 'border-[#24324A] bg-[#0B1320] text-[#F1ECE1]/85 hover:border-[#E6C24A]/60')
                  }
                >
                  <span>{ex.code}</span>
                  <span className="text-[10px] opacity-75">{ex.level}</span>
                  {ex.needsCtrlVImage && !hasImg && (
                    <span
                      title="Gợi ý dán hình Ctrl+V"
                      className="h-1.5 w-1.5 rounded-full bg-amber-400"
                    />
                  )}
                </button>
              );
            })}
          </div>

          <div className="grid grid-cols-1 items-start gap-4 xl:grid-cols-12">
            <div className="space-y-3.5 xl:col-span-7">
              <div className="space-y-2.5 rounded-xl border border-sky-400/30 bg-[#0B1320]/90 p-4">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded bg-sky-400/20 px-2 py-0.5 font-mono text-[11px] font-bold text-sky-300">
                    {currentEssay.code} · {currentEssay.sourceRef}
                  </span>
                  <span className="rounded border border-[#24324A] bg-[#131D2E] px-2 py-0.5 font-mono text-[10px] text-[#E6C24A]">
                    Mức độ: {currentEssay.level}
                  </span>
                </div>
                <h3 className="text-sm font-bold text-white">{currentEssay.title}</h3>
                <MythosFormattedMath lines={currentEssay.promptLines} />
              </div>

              <div className="space-y-1.5 rounded-xl border border-[#24324A] bg-[#0B1320]/80 p-3.5 text-xs">
                <div className="font-semibold text-[#94A3B8]">
                  Khung nháp lời giải tự luận của bạn (tự lưu cục bộ):
                </div>
                <textarea
                  rows={3}
                  value={essayDrafts[currentEssay.id] || ''}
                  onChange={(e) => saveDraftForKey(currentEssay.id, e.target.value)}
                  placeholder="Gõ tóm tắt các bước giải, điểm tới hạn hoặc kết quả của bạn trước khi mở lời giải..."
                  className="w-full rounded-lg border border-[#24324A] bg-[#131D2E] p-2.5 text-xs text-[#F1ECE1] placeholder:text-[#64748B] focus:border-[#E6C24A] focus:outline-none"
                />
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    setShowHints((prev) => ({
                      ...prev,
                      [currentEssay.id]: !prev[currentEssay.id],
                    }))
                  }
                  className="inline-flex items-center gap-1.5 rounded-lg border border-sky-400/50 bg-[#0B1320] px-3.5 py-2 text-xs font-semibold text-sky-300 hover:bg-sky-950/40"
                >
                  <Lightbulb className="h-3.5 w-3.5" />
                  <span>
                    {showHints[currentEssay.id] ? 'Ẩn gợi ý tư duy' : 'Xem gợi ý tư duy'}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() =>
                    setShowSolutions((prev) => ({
                      ...prev,
                      [currentEssay.id]: !prev[currentEssay.id],
                    }))
                  }
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#E6C24A] px-4 py-2 text-xs font-bold text-[#0B1320] hover:brightness-105"
                >
                  {showSolutions[currentEssay.id] ? (
                    <EyeOff className="h-3.5 w-3.5" />
                  ) : (
                    <Eye className="h-3.5 w-3.5" />
                  )}
                  <span>
                    {showSolutions[currentEssay.id]
                      ? 'Ẩn lời giải & Hình SVG'
                      : 'Mở lời giải chi tiết & BBT / Đồ thị SVG'}
                  </span>
                </button>
              </div>

              {showHints[currentEssay.id] && (
                <div className="space-y-2 rounded-xl border border-sky-400/35 bg-sky-950/25 p-4">
                  <div className="text-xs font-bold text-sky-300">Gợi ý hướng giải</div>
                  <MythosFormattedMath lines={currentEssay.hints.map((h) => '- ' + h)} />
                </div>
              )}

              {showSolutions[currentEssay.id] && (
                <div className="space-y-3 rounded-xl border border-emerald-400/35 bg-[#0B1320]/90 p-4">
                  <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-emerald-300">
                    <Sparkles className="h-3.5 w-3.5" />
                    <span>Lời giải chi tiết ({currentEssay.code})</span>
                  </div>
                  <MythosFormattedMath lines={currentEssay.solutionLines} />
                </div>
              )}
            </div>

            <div className="space-y-3.5 xl:sticky xl:top-4 xl:col-span-5">
              {showSolutions[currentEssay.id] && (currentEssay.svgVisualIds ?? []).length > 0 && (
                <div className="space-y-3">
                  {(currentEssay.svgVisualIds ?? []).map((vid) => (
                    <MathSvgVisual key={vid} visualId={vid} />
                  ))}
                </div>
              )}

              {!showSolutions[currentEssay.id] && (currentEssay.svgVisualIds ?? []).length > 0 && (
                <div className="rounded-xl border border-[#24324A] bg-[#0B1320]/75 p-4 text-xs text-[#94A3B8]">
                  Hệ thống đã chuẩn bị sẵn{' '}
                  <strong className="text-[#E6C24A]">
                    {(currentEssay.svgVisualIds ?? []).length} hình vẽ SVG / Bảng biến thiên
                  </strong>{' '}
                  cho {currentEssay.code}. Bấm nút{' '}
                  <strong className="text-white">Mở lời giải chi tiết &amp; BBT / Đồ thị SVG</strong>{' '}
                  bên trái để đối chiếu song song ngay tại cột này.
                </div>
              )}

              <div
                className={
                  'space-y-2.5 rounded-xl border border-dashed p-4 text-xs ' +
                  (currentEssay.needsCtrlVImage && !attachedImages[currentEssay.id]
                    ? 'border-[#E6C24A]/70 bg-[#E6C24A]/8'
                    : 'border-[#2E4161] bg-[#0B1320]/70')
                }
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 font-semibold text-[#E6C24A]">
                    <ImagePlus className="h-4 w-4 shrink-0" />
                    <span>Hình minh họa / Đề gốc (Ctrl + V)</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      activeAttachTargetRef.current = currentEssay.id;
                      fileInputRef.current?.click();
                    }}
                    className="rounded-lg border border-[#E6C24A]/50 bg-[#131D2E] px-2.5 py-1 text-[11px] font-semibold text-[#E6C24A] hover:bg-[#1A2740]"
                  >
                    Chọn ảnh
                  </button>
                </div>

                {attachedImages[currentEssay.id] ? (
                  <div className="space-y-2">
                    <div className="overflow-hidden rounded-lg border border-[#24324A] bg-[#08101C] p-1.5">
                      <img
                        src={attachedImages[currentEssay.id]}
                        alt={currentEssay.code}
                        className="mx-auto max-h-64 rounded object-contain"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() => removeImageForKey(currentEssay.id)}
                      className="text-[11px] text-rose-300 hover:underline"
                    >
                      Gỡ ảnh đính kèm
                    </button>
                  </div>
                ) : (
                  <p className="text-[11px] leading-relaxed text-[#CBD5E1]">
                    {currentEssay.ctrlVPromptText ||
                      'Chụp ảnh đề gốc SGK hoặc bài làm viết tay (Win + Shift + S) rồi bấm vào khung này và nhấn Ctrl + V để đối chiếu trực tiếp.'}
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: TRẮC NGHIỆM (6-SLOT CTRL+V MEDIA STUDIO) */}
      {activeTab === 'mcq' && (
        <div className="grid grid-cols-1 gap-4 rounded-2xl border border-[#24324A] bg-[#131D2E] p-4 sm:p-5 xl:grid-cols-2">
          {pack.mcqQuestions.map((q, idx) => {
            const canonicalId = q.id || pack.id + '-mcq-' + idx;
            const qKey = 'w-mcq-' + pack.id + '-' + canonicalId;
            return (
              <QuestionMcqCard
                key={qKey}
                questionId={canonicalId}
                label={q.label || 'Câu ' + (idx + 1)}
                prompt={q.prompt}
                options={q.options}
                correctIndex={q.correctIndex}
                explanation={q.explanation}
                picked={mcqSelected[qKey]}
                checked={mcqChecked[qKey]}
                onPick={(oIdx) =>
                  setMcqSelected((prev) => ({ ...prev, [qKey]: oIdx }))
                }
                onCheck={() =>
                  setMcqChecked((prev) => ({ ...prev, [qKey]: true }))
                }
                checkButtonLabel="Chấm câu này"
              />
            );
          })}
        </div>
      )}

      {/* TAB 3: ĐÚNG / SAI */}
      {activeTab === 'tf' && (
        <div className="space-y-4 rounded-2xl border border-[#24324A] bg-[#131D2E] p-4 sm:p-5">
          {pack.trueFalseQuestions.map((tf) => {
            const isChecked = Boolean(tfChecked[tf.id]);
            return (
              <div
                key={tf.id}
                onPaste={(e) => handlePasteIntoKey(e, tf.id)}
                className="grid grid-cols-1 items-start gap-4 rounded-xl border border-[#24324A] bg-[#0B1320]/90 p-4 text-xs xl:grid-cols-12"
              >
                <div className="space-y-3 xl:col-span-7">
                  <div className="text-[11px] font-bold text-[#E6C24A]">{tf.label}</div>
                  <QuestionTextWithMedia
                    questionId={tf.id}
                    questionLabel={tf.label}
                    role="prompt"
                    content={tf.stem}
                  />

                  <div className="space-y-2">
                    {tf.statements.map((st) => {
                      const sKey = tf.id + ':' + st.key;
                      const chosen = tfAnswers[sKey];
                      const correct = chosen === st.isTrue;
                      return (
                        <div
                          key={sKey}
                          className="space-y-2 rounded-lg border border-[#24324A] bg-[#131D2E] p-3"
                        >
                          <div className="flex flex-wrap items-start justify-between gap-3">
                            <div className="min-w-0 flex-1 text-[#F1ECE1]">
                              <span className="mr-1.5 font-bold text-[#E6C24A]">{st.key})</span>
                              <span className="inline-block align-top">
                                <MathLatexView content={st.text} compact richMode={false} />
                              </span>
                            </div>
                            <div className="flex shrink-0 items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() =>
                                  setTfAnswers((prev) => ({ ...prev, [sKey]: true }))
                                }
                                className={
                                  'rounded-md border px-2.5 py-1 text-[11px] font-bold ' +
                                  (chosen === true
                                    ? 'border-emerald-400 bg-emerald-500/25 text-emerald-200'
                                    : 'border-[#24324A] bg-[#0B1320] text-[#94A3B8]')
                                }
                              >
                                Đúng
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  setTfAnswers((prev) => ({ ...prev, [sKey]: false }))
                                }
                                className={
                                  'rounded-md border px-2.5 py-1 text-[11px] font-bold ' +
                                  (chosen === false
                                    ? 'border-rose-400 bg-rose-500/25 text-rose-200'
                                    : 'border-[#24324A] bg-[#0B1320] text-[#94A3B8]')
                                }
                              >
                                Sai
                              </button>
                            </div>
                          </div>

                          {isChecked && (
                            <div
                              className={
                                'rounded border px-2.5 py-1.5 text-[11px] ' +
                                (correct
                                  ? 'border-emerald-400/40 bg-emerald-950/30 text-emerald-200'
                                  : 'border-rose-400/40 bg-rose-950/30 text-rose-200')
                              }
                            >
                              <span className="mr-1.5 font-bold">
                                Đáp án: {st.isTrue ? 'ĐÚNG' : 'SAI'} ·
                              </span>
                              <span className="inline-block align-middle">
                                <MathLatexView content={st.explanation} compact richMode={false} />
                              </span>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      setTfChecked((prev) => ({ ...prev, [tf.id]: true }))
                    }
                    className="rounded-lg bg-[#E6C24A] px-4 py-1.5 text-xs font-bold text-[#0B1320]"
                  >
                    Chấm 4 mệnh đề Đúng / Sai
                  </button>
                </div>

                <div className="space-y-3 xl:col-span-5">
                  {tf.svgVisualId && <MathSvgVisual visualId={tf.svgVisualId} />}
                  {tf.needsCtrlVImage && (
                    <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-dashed border-[#E6C24A]/50 bg-[#E6C24A]/8 px-3 py-2 text-[11px] text-[#F1ECE1]/90">
                      <span>{tf.ctrlVPromptText}</span>
                      <button
                        type="button"
                        onClick={() => {
                          activeAttachTargetRef.current = tf.id;
                          fileInputRef.current?.click();
                        }}
                        className="rounded border border-[#E6C24A]/60 bg-[#131D2E] px-2 py-0.5 font-semibold text-[#E6C24A]"
                      >
                        Chọn ảnh
                      </button>
                    </div>
                  )}
                  {attachedImages[tf.id] && (
                    <div className="overflow-hidden rounded-lg border border-[#24324A] bg-[#08101C] p-2">
                      <img
                        src={attachedImages[tf.id]}
                        alt={tf.label}
                        className="mx-auto max-h-56 rounded object-contain"
                      />
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* TAB 4: TRẢ LỜI NGẮN (HỖ TRỢ ẢNH ĐỀ & LỜI GIẢI CTRL+V) */}
      {activeTab === 'sa' && (
        <div className="grid grid-cols-1 gap-4 rounded-2xl border border-[#24324A] bg-[#131D2E] p-4 sm:p-5 xl:grid-cols-2">
          {pack.shortAnswerQuestions.map((sa) => {
            const val = saInputs[sa.id] || '';
            const checked = Boolean(saChecked[sa.id]);
            const ok = isShortAnswerCorrect(val, sa.expectedValue, sa.tolerance);
            return (
              <div
                key={sa.id}
                className="flex flex-col justify-between space-y-3 rounded-xl border border-[#24324A] bg-[#0B1320]/90 p-4 text-xs"
              >
                <div className="space-y-2">
                  <div className="text-[11px] font-bold text-[#E6C24A]">{sa.label}</div>
                  <QuestionTextWithMedia
                    questionId={sa.id}
                    questionLabel={sa.label}
                    role="prompt"
                    content={sa.prompt}
                  />
                </div>

                <div className="space-y-2.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <input
                      type="text"
                      value={val}
                      onChange={(e) =>
                        setSaInputs((prev) => ({ ...prev, [sa.id]: e.target.value }))
                      }
                      placeholder="Nhập đáp số (vd: 19,25 hoặc -1)..."
                      className="w-52 rounded-lg border border-[#24324A] bg-[#131D2E] px-3 py-1.5 text-xs text-[#F1ECE1] focus:border-[#E6C24A] focus:outline-none"
                    />
                    {sa.unit && <span className="text-[#94A3B8]">{sa.unit}</span>}
                    <button
                      type="button"
                      disabled={!val.trim()}
                      onClick={() =>
                        setSaChecked((prev) => ({ ...prev, [sa.id]: true }))
                      }
                      className="rounded-lg bg-[#E6C24A] px-3.5 py-1.5 text-xs font-bold text-[#0B1320] disabled:opacity-50"
                    >
                      Kiểm tra
                    </button>
                  </div>

                  {(checked || editMode) && (
                    <div
                      className={
                        'space-y-1.5 rounded-lg border p-3 text-xs ' +
                        (checked
                          ? ok
                            ? 'border-emerald-400/50 bg-emerald-950/35 text-emerald-200'
                            : 'border-rose-400/50 bg-rose-950/35 text-rose-200'
                          : 'border-dashed border-[#E6C24A]/40 bg-[#131D2E]/80 text-[#F1ECE1]')
                      }
                    >
                      <div className="font-bold">
                        {checked
                          ? ok
                            ? 'Chính xác! Đáp số: ' + sa.displayAnswer
                            : 'Chưa khớp — Đáp số chuẩn: ' + sa.displayAnswer
                          : 'Lời giải & Đáp số chuẩn: ' + sa.displayAnswer}
                      </div>
                      <QuestionTextWithMedia
                        questionId={sa.id}
                        questionLabel={sa.label}
                        role="explanation"
                        content={sa.explanation}
                        textClassName="text-xs text-[#F1ECE1]/95"
                      />
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
`
);

// ============================================================================
// 4. PATCH KnowledgeTreeHubClient.tsx (WRAP PROVIDER + USE QuestionMcqCard)
// ============================================================================
{
    const rel = 'src/components/lyceum/KnowledgeTreeHubClient.tsx';
    let src = readClean(rel);

    if (!src.includes('QuestionMediaProvider')) {
        src = src.replace(
            "import { AdaptiveSprintPanel } from '@/components/lyceum/AdaptiveSprintPanel';",
            "import { AdaptiveSprintPanel } from '@/components/lyceum/AdaptiveSprintPanel';\nimport {\n  QuestionMcqCard,\n  QuestionMediaProvider,\n} from '@/components/math/QuestionMediaStudio';"
        );

        // Wrap root div inside QuestionMediaProvider
        src = src.replace(
            '  return (\n    <div className="w-full space-y-3 py-2 text-[#F1ECE1]">',
            '  return (\n    <QuestionMediaProvider editMode={editMode && isAdminEditor}>\n    <div className="w-full space-y-3 py-2 text-[#F1ECE1]">'
        );

        src = src.replace(
            '      </main>\n    </div>\n  );\n}',
            '      </main>\n    </div>\n    </QuestionMediaProvider>\n  );\n}'
        );

        // Upgrade Chapter Challenge MCQ loop to QuestionMcqCard
        src = src.replace(
            /\{activeChapter\.chapterChallenge\.questions\.map\(\(q, qIdx\) => \{[\s\S]*?^\s{14}\}\)\}/m,
            `{activeChapter.chapterChallenge.questions.map((q, qIdx) => {
                const canonicalId = q.id || activeChapter.id + '-ch-' + qIdx;
                const qKey = 'ch-chal-' + activeChapter.id + '-' + qIdx;
                return (
                  <QuestionMcqCard
                    key={qKey}
                    questionId={canonicalId}
                    label={q.label || 'Câu ' + (qIdx + 1)}
                    prompt={q.prompt}
                    options={q.options}
                    correctIndex={q.correctIndex}
                    explanation={q.explanation}
                    picked={selectedAnswers[qKey]}
                    checked={checkedAnswers[qKey]}
                    onPick={(idx) =>
                      setSelectedAnswers((prev) => ({ ...prev, [qKey]: idx }))
                    }
                    onCheck={() =>
                      setCheckedAnswers((prev) => ({ ...prev, [qKey]: true }))
                    }
                    checkButtonLabel="Chấm câu này"
                  />
                );
              })}`
        );

        // Upgrade Pane 4 (Practice) MCQ loop to QuestionMcqCard
        src = src.replace(
            /\{activePractices\.map\(\(item, pIdx\) => \{[\s\S]*?^\s{20}\}\)\}/m,
            `{activePractices.map((item, pIdx) => {
                      const canonicalId = item.id || activeUnit.id + '-p' + pIdx;
                      const qKey = 'prac-' + activeUnit.id + '-' + (item.id ?? pIdx);
                      return (
                        <QuestionMcqCard
                          key={qKey}
                          questionId={canonicalId}
                          label={item.label || 'Câu ' + (pIdx + 1)}
                          prompt={item.prompt}
                          options={item.options}
                          correctIndex={item.correctIndex}
                          explanation={item.explanation}
                          picked={selectedAnswers[qKey]}
                          checked={checkedAnswers[qKey]}
                          onPick={(oIdx) =>
                            setSelectedAnswers((prev) => ({ ...prev, [qKey]: oIdx }))
                          }
                          onCheck={() =>
                            setCheckedAnswers((prev) => ({ ...prev, [qKey]: true }))
                          }
                          checkButtonLabel="Kiểm tra đáp án"
                        />
                      );
                    })}`
        );

        // Upgrade Pane 5 fallback (Lesson Challenge) MCQ loop to QuestionMcqCard
        src = src.replace(
            /\{activeLesson\.lessonChallenge\.questions\.map\(\(q, qIdx\) => \{[\s\S]*?^\s{24}\}\)\}/m,
            `{activeLesson.lessonChallenge.questions.map((q, qIdx) => {
                          const canonicalId = q.id || activeLesson.id + '-end-' + qIdx;
                          const qKey = 'ls-end-' + activeLesson.id + '-' + qIdx;
                          return (
                            <QuestionMcqCard
                              key={qKey}
                              questionId={canonicalId}
                              label={q.label || 'Câu ' + (qIdx + 1)}
                              prompt={q.prompt}
                              options={q.options}
                              correctIndex={q.correctIndex}
                              explanation={q.explanation}
                              picked={selectedAnswers[qKey]}
                              checked={checkedAnswers[qKey]}
                              onPick={(idx) =>
                                setSelectedAnswers((prev) => ({ ...prev, [qKey]: idx }))
                              }
                              onCheck={() =>
                                setCheckedAnswers((prev) => ({ ...prev, [qKey]: true }))
                              }
                              checkButtonLabel="Chấm câu này"
                            />
                          );
                        })}`
        );

        writeFile(rel, src);
    } else {
        console.log('[OK] KnowledgeTreeHubClient.tsx da gan QuestionMediaProvider');
    }
}

// ============================================================================
// 5. VITEST UNIT TESTS FOR STEP 26 (6 SLOTS, SCALE/LAYOUT, UNDO, AUTO-ADVANCE)
// ============================================================================
writeFile(
    'tests/knowledge-tree/step26-question-media.test.ts',
    String.raw`import { describe, expect, it } from 'vitest';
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
`
);

console.log('\n=== HOAN TAT STEP 26 (HE THONG DAN ANH CTRL+V 6 VI TRI + 0.3x-1x + WEBP + UNDO + LIGHTBOX) ===');