'use client';

/* eslint-disable @next/next/no-img-element */

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  CheckCircle2,
  CloudUpload,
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
  getDefaultLayoutForRole,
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
import { MathSvgVisual } from '@/components/math/MathSvgVisuals';

interface ArmedSlot {
  questionId: string;
  role: MediaSlotRole;
  slotKey: string;
  displayLabel: string;
}

interface QuestionMediaContextValue {
  canEdit: boolean;
  editMode: boolean;
  onToggleEditMode?: () => void;
  store: QuestionMediaStore;
  armedSlot: ArmedSlot | null;
  localUnsyncedCount: number;
  syncingCloud: boolean;
  syncLocalMediaToCloud: () => Promise<void>;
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

async function postMediaAction(payload: Record<string, unknown>): Promise<{
  ok: boolean;
  publicUrl?: string;
  error?: string;
}> {
  try {
    const res = await fetch('/api/lyceum/media', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const json = (await res.json().catch(() => ({}))) as {
      ok?: boolean;
      publicUrl?: string;
      error?: string;
    };
    if (!res.ok) return { ok: false, error: json.error || 'HTTP ' + res.status };
    return { ok: true, publicUrl: json.publicUrl };
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : 'Network error' };
  }
}

export function QuestionMediaProvider({
  canEdit = false,
  editMode,
  onToggleEditMode,
  children,
}: {
  canEdit?: boolean;
  editMode: boolean;
  onToggleEditMode?: () => void;
  children: React.ReactNode;
}) {
  const [store, setStore] = useState<QuestionMediaStore>(() => createEmptyMediaStore());
  const [armedSlot, setArmedSlot] = useState<ArmedSlot | null>(null);
  const [undoSnapshot, setUndoSnapshot] = useState<DeletedMediaSnapshot | null>(null);
  const [toastMsg, setToastMsg] = useState<string>('');
  const [syncingCloud, setSyncingCloud] = useState<boolean>(false);
  const [lightbox, setLightbox] = useState<{ url: string; caption?: string } | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const uploadTargetRef = useRef<ArmedSlot | null>(null);
  const undoTimerRef = useRef<number | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  // Hydrate from localStorage + merge shared Supabase Storage assets
  useEffect(() => {
    let active = true;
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

    void fetch('/api/lyceum/media')
      .then((res) => (res.ok ? res.json() : null))
      .then((remote: Partial<QuestionMediaStore> | null) => {
        if (!active || !remote) return;
        const remoteItems = remote.items ?? {};
        const remoteOptSizes = remote.optSizes ?? {};
        if (
          Object.keys(remoteItems).length === 0 &&
          Object.keys(remoteOptSizes).length === 0
        ) {
          return;
        }
        setStore((prev) => {
          const merged: QuestionMediaStore = {
            items: { ...prev.items, ...remoteItems },
            optSizes: { ...prev.optSizes, ...remoteOptSizes },
          };
          try {
            window.localStorage.setItem(QUESTION_MEDIA_STORAGE_KEY, JSON.stringify(merged));
          } catch {
            // Ignore quota
          }
          return merged;
        });
      })
      .catch(() => {
        // Offline / local fallback
      });

    return () => {
      active = false;
      window.clearTimeout(timer);
    };
  }, []);

  const showToast = useCallback((msg: string) => {
    setToastMsg(msg);
    if (toastTimerRef.current !== null) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToastMsg(''), 4200);
  }, []);

  const persistStore = useCallback(
    (next: QuestionMediaStore) => {
      setStore(next);
      try {
        window.localStorage.setItem(QUESTION_MEDIA_STORAGE_KEY, JSON.stringify(next));
      } catch {
        showToast('Bộ nhớ trình duyệt sắp đầy — hãy đồng bộ ảnh lên Supabase.');
      }
    },
    [showToast]
  );

  const localUnsyncedCount = useMemo(
    () =>
      Object.values(store.items).filter(
        (it) => typeof it.dataUrl === 'string' && it.dataUrl.startsWith('data:image/')
      ).length,
    [store.items]
  );

  const syncLocalMediaToCloud = useCallback(async () => {
    if (!canEdit || syncingCloud) return;
    const entries = Object.entries(store.items).filter(
      ([, it]) => typeof it.dataUrl === 'string' && it.dataUrl.startsWith('data:image/')
    );
    if (entries.length === 0) {
      showToast('Tất cả ảnh đã được lưu trên Supabase Storage.');
      return;
    }

    setSyncingCloud(true);
    let uploaded = 0;
    try {
      for (const [slotKey, item] of entries) {
        const res = await postMediaAction({
          action: 'upsert_image',
          slotKey,
          dataUrl: item.dataUrl,
          scale: item.scale,
          layout: item.layout,
          label: slotKey,
        });
        if (res.ok && res.publicUrl) {
          uploaded += 1;
          const nextUrl = res.publicUrl;
          setStore((prev) => {
            const cur = prev.items[slotKey];
            if (!cur) return prev;
            const next: QuestionMediaStore = {
              ...prev,
              items: {
                ...prev.items,
                [slotKey]: { ...cur, dataUrl: nextUrl },
              },
            };
            try {
              window.localStorage.setItem(QUESTION_MEDIA_STORAGE_KEY, JSON.stringify(next));
            } catch {
              // Ignore quota
            }
            return next;
          });
        }
      }
      showToast('Đã đẩy ' + uploaded + '/' + entries.length + ' ảnh lên Supabase Storage (lyceum-media).');
    } finally {
      setSyncingCloud(false);
    }
  }, [canEdit, showToast, store.items, syncingCloud]);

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
      const defaultLayout = getDefaultLayoutForRole(target.role);
      try {
        const webpDataUrl = await compressBlobToWebP(blob, maxW);
        setStore((prev) => {
          const next = upsertMediaItem(prev, target.slotKey, webpDataUrl, Date.now(), {
            scale: 0.5,
            layout: defaultLayout,
          });
          try {
            window.localStorage.setItem(QUESTION_MEDIA_STORAGE_KEY, JSON.stringify(next));
          } catch {
            // Ignore quota warning
          }
          return next;
        });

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
          showToast('Đã dán vào ' + target.displayLabel + ' → Tự chuyển chốt sang ' + nextRoleLabel);
        } else {
          setArmedSlot(null);
          showToast('Đã dán ảnh vào ' + target.displayLabel + ' — đang đồng bộ lên Supabase...');
        }

        if (canEdit) {
          const cloudRes = await postMediaAction({
            action: 'upsert_image',
            slotKey: target.slotKey,
            dataUrl: webpDataUrl,
            scale: 0.5,
            layout: defaultLayout,
            label: target.displayLabel,
          });
          if (cloudRes.ok && cloudRes.publicUrl) {
            const remoteUrl = cloudRes.publicUrl;
            setStore((prev) => {
              const cur = prev.items[target.slotKey];
              if (!cur) return prev;
              const next: QuestionMediaStore = {
                ...prev,
                items: {
                  ...prev.items,
                  [target.slotKey]: { ...cur, dataUrl: remoteUrl },
                },
              };
              try {
                window.localStorage.setItem(QUESTION_MEDIA_STORAGE_KEY, JSON.stringify(next));
              } catch {
                // Ignore quota
              }
              return next;
            });
            showToast('Đã lưu ảnh lên Supabase Storage: ' + target.displayLabel);
          }
        }
      } catch {
        showToast('Không thể đọc hình ảnh vừa dán — hãy thử chụp lại màn hình.');
      }
    },
    [canEdit, showToast]
  );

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
        const updated = next.items[slotKey];
        if (canEdit && updated) {
          void postMediaAction({
            action: 'update_config',
            slotKey,
            scale: updated.scale,
            layout: updated.layout,
          });
        }
        return next;
      });
    },
    [canEdit]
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
      if (canEdit) {
        void postMediaAction({ action: 'delete_image', slotKey });
      }
    },
    [canEdit]
  );

  const handleUndoDelete = () => {
    if (!undoSnapshot) return;
    const restored = restoreMediaItem(store, undoSnapshot);
    persistStore(restored);
    if (canEdit) {
      void postMediaAction({
        action: 'upsert_image',
        slotKey: undoSnapshot.slotKey,
        dataUrl: undoSnapshot.item.dataUrl,
        scale: undoSnapshot.item.scale,
        layout: undoSnapshot.item.layout,
        label: undoSnapshot.slotLabel,
      });
    }
    showToast('Đã khôi phục ảnh ở ' + undoSnapshot.slotLabel);
    setUndoSnapshot(null);
  };

  const setOptSize = useCallback(
    (questionId: string, size: OptionMediaSize) => {
      setStore((prev) => {
        const next = setQuestionOptionSize(prev, questionId, size);
        try {
          window.localStorage.setItem(QUESTION_MEDIA_STORAGE_KEY, JSON.stringify(next));
        } catch {
          // Ignore storage error
        }
        return next;
      });
      if (canEdit) {
        void postMediaAction({ action: 'set_opt_size', questionId, size });
      }
    },
    [canEdit]
  );

  const openLightbox = useCallback((url: string, caption?: string) => {
    setLightbox({ url, caption });
  }, []);

  return (
    <QuestionMediaContext.Provider
      value={{
        canEdit,
        editMode: canEdit && editMode,
        onToggleEditMode,
        store,
        armedSlot: canEdit && editMode ? armedSlot : null,
        localUnsyncedCount,
        syncingCloud,
        syncLocalMediaToCloud,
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

      {/* Floating Armed Paste Bar */}
      {canEdit && editMode && armedSlot && (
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

      {/* Floating Undo Toast */}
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

      {/* Success Toast */}
      {toastMsg && !undoSnapshot && (
        <div className="fixed right-4 bottom-4 z-40 flex items-center gap-2 rounded-xl border border-emerald-400/50 bg-[#0B1320]/95 px-3.5 py-2 text-xs text-emerald-200 shadow-xl">
          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
          <span>{toastMsg}</span>
        </div>
      )}

      {/* Fullscreen Lightbox */}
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
// QUICK INLINE ADMIN TOGGLE + 1-CLICK SUPABASE SYNC BUTTON
// ============================================================================
export function MediaEditQuickToggle() {
  const {
    canEdit,
    editMode,
    onToggleEditMode,
    localUnsyncedCount,
    syncingCloud,
    syncLocalMediaToCloud,
  } = useQuestionMedia();
  if (!canEdit || !onToggleEditMode) return null;

  return (
    <div className="inline-flex flex-wrap items-center gap-1.5">
      <button
        type="button"
        onClick={onToggleEditMode}
        className={
          'inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-[11px] font-bold transition ' +
          (editMode
            ? 'border-emerald-400 bg-emerald-500/20 text-emerald-200'
            : 'border-[#E6C24A]/50 bg-[#0B1320] text-[#E6C24A] hover:border-[#E6C24A]')
        }
        title="Bật hoặc tắt chế độ dán hình Ctrl+V (tự đồng bộ lên Supabase Storage)"
      >
        <ImagePlus className="h-3.5 w-3.5" />
        <span>{editMode ? 'Đang bật gắn ảnh Ctrl+V' : 'Gắn ảnh Ctrl+V'}</span>
      </button>

      {localUnsyncedCount > 0 && (
        <button
          type="button"
          disabled={syncingCloud}
          onClick={() => void syncLocalMediaToCloud()}
          className="inline-flex items-center gap-1.5 rounded-lg border border-sky-400/60 bg-sky-500/20 px-2.5 py-1 text-[11px] font-bold text-sky-200 hover:bg-sky-500/30 disabled:opacity-50"
          title="Đẩy các ảnh đã dán trước đó từ trình duyệt lên Supabase Storage"
        >
          <CloudUpload className="h-3.5 w-3.5" />
          <span>
            {syncingCloud
              ? 'Đang đẩy lên Supabase...'
              : 'Lưu ' + localUnsyncedCount + ' ảnh lên Supabase'}
          </span>
        </button>
      )}
    </div>
  );
}

// ============================================================================
// UNIVERSAL STANDALONE MANAGED MEDIA BLOCK
// ============================================================================
export function ManagedMediaSlot({
  ownerId,
  ownerLabel,
  role,
  hintText,
  highlightReminder = false,
  allowLayoutToggle = false,
}: {
  ownerId: string;
  ownerLabel: string;
  role: MediaSlotRole;
  hintText?: string;
  highlightReminder?: boolean;
  allowLayoutToggle?: boolean;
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

  const slotKey = buildMediaSlotKey(ownerId, role);
  const item = store.items[slotKey];
  const isArmed = armedSlot?.slotKey === slotKey;
  const roleLabel = getRoleDisplayLabel(role);
  const fullLabel = ownerLabel + ' · ' + roleLabel;

  if (!item && !editMode) {
    return null;
  }

  const widthCls = item
    ? item.scale === 0.3
      ? 'w-[55%] sm:w-[45%]'
      : item.scale === 0.5
        ? 'w-[75%] sm:w-[68%]'
        : item.scale === 0.75
          ? 'w-[88%]'
          : 'w-full'
    : 'w-full';

  if (item) {
    return (
      <div className="space-y-1.5">
        <div className={'mx-auto ' + widthCls}>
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
              className="mx-auto max-h-[380px] w-full cursor-zoom-in rounded-lg object-contain"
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
              {allowLayoutToggle && (
                <button
                  type="button"
                  onClick={() =>
                    updateConfig(slotKey, {
                      layout: item.layout === 'side' ? 'center' : 'side',
                    })
                  }
                  className={
                    'inline-flex items-center gap-1 rounded px-1.5 py-0.5 font-semibold transition ' +
                    (item.layout === 'side'
                      ? 'bg-sky-400/20 text-sky-300'
                      : 'bg-[#131D2E] text-[#CBD5E1]')
                  }
                >
                  {item.layout === 'side' ? (
                    <Columns2 className="h-3 w-3" />
                  ) : (
                    <Rows2 className="h-3 w-3" />
                  )}
                  <span>{item.layout === 'side' ? 'Kế bên' : 'Giữa'}</span>
                </button>
              )}
            </div>

            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => armSlot(ownerId, role, ownerLabel)}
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
                className="inline-flex items-center gap-0.5 rounded bg-rose-950/60 px-1.5 py-0.5 font-semibold text-rose-300 hover:bg-rose-900/70"
              >
                <Trash2 className="h-3 w-3" />
                <span>Xóa</span>
              </button>
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <div
      className={
        'space-y-2 rounded-xl border border-dashed p-3 text-xs ' +
        (isArmed
          ? 'border-[#E6C24A] bg-[#E6C24A]/15 ring-2 ring-[#E6C24A]/40'
          : highlightReminder
            ? 'border-[#E6C24A]/65 bg-[#E6C24A]/8'
            : 'border-[#2E4161] bg-[#0B1320]/65')
      }
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => armSlot(ownerId, role, ownerLabel)}
          className={
            'inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-[11px] font-bold transition ' +
            (isArmed
              ? 'border-[#E6C24A] bg-[#E6C24A] text-[#0B1320]'
              : 'border-[#E6C24A]/55 bg-[#131D2E] text-[#E6C24A] hover:border-[#E6C24A]')
          }
        >
          <ImagePlus className="h-3.5 w-3.5" />
          <span>
            {isArmed ? 'Đang chờ Ctrl + V (' + roleLabel + ')...' : '+ Dán ' + roleLabel + ' (Ctrl + V)'}
          </span>
        </button>

        <button
          type="button"
          onClick={() => triggerFileUpload(ownerId, role, ownerLabel)}
          className="inline-flex items-center gap-1 rounded-lg border border-[#24324A] bg-[#131D2E] px-2 py-1 text-[11px] text-[#94A3B8] hover:border-[#E6C24A] hover:text-white"
        >
          <Upload className="h-3 w-3" />
          <span>Chọn file</span>
        </button>
      </div>

      {hintText && <p className="text-[11px] leading-relaxed text-[#94A3B8]">{hintText}</p>}
    </div>
  );
}

// ============================================================================
// CONTENT WRAPPER WITH SIDE-BY-SIDE OR CENTERED MEDIA
// ============================================================================
export function ContentWithSideMedia({
  ownerId,
  ownerLabel,
  role,
  children,
  svgVisualId,
}: {
  ownerId: string;
  ownerLabel: string;
  role: MediaSlotRole;
  children: React.ReactNode;
  svgVisualId?: string;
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

  const slotKey = buildMediaSlotKey(ownerId, role);
  const item: QuestionMediaItem | undefined = store.items[slotKey];
  const isArmed = armedSlot?.slotKey === slotKey;
  const roleLabel = getRoleDisplayLabel(role);
  const fullLabel = ownerLabel ? ownerLabel + ' · ' + roleLabel : roleLabel;

  const hasSideSvg = Boolean(svgVisualId && !item);
  const isSideImage = Boolean(item && item.layout === 'side' && item.scale !== 1);
  const isSideRow = isSideImage || hasSideSvg;
  const widthCls = item ? getScaleWidthClass(item.scale, item.layout) : '';

  const mediaFigure = item ? (
    <div
      className={
        'space-y-1.5 ' + (isSideImage ? widthCls + ' shrink-0' : 'mx-auto ' + widthCls)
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
              title="Đặt hình kế bên chữ hoặc đặt giữa phía dưới"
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
              <span>{item.layout === 'side' ? 'Kế bên' : 'Giữa'}</span>
            </button>
          </div>

          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => armSlot(ownerId, role, ownerLabel)}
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
    <div className="flex flex-wrap items-center gap-1.5 pt-1.5">
      <button
        type="button"
        onClick={() => armSlot(ownerId, role, ownerLabel)}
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
        onClick={() => triggerFileUpload(ownerId, role, ownerLabel)}
        className="inline-flex items-center gap-1 rounded-lg border border-[#24324A] bg-[#131D2E] px-2 py-1 text-[11px] text-[#94A3B8] hover:border-[#E6C24A] hover:text-white"
      >
        <Upload className="h-3 w-3" />
        <span>File</span>
      </button>
    </div>
  ) : null;

  return (
    <div className={isSideRow ? 'flex flex-col gap-3 md:flex-row md:items-start' : 'space-y-2.5'}>
      <div className="min-w-0 flex-1">
        {children}
        {!item && mediaFigure}
      </div>
      {item && mediaFigure}
      {!item && svgVisualId && (
        <div className="w-full shrink-0 md:w-[44%]">
          <MathSvgVisual visualId={svgVisualId} />
        </div>
      )}
    </div>
  );
}

export function QuestionTextWithMedia({
  questionId,
  questionLabel,
  role,
  content,
  textClassName = 'text-[13px] text-white',
  svgVisualId,
}: {
  questionId: string;
  questionLabel?: string;
  role: 'prompt' | 'explanation';
  content: string;
  textClassName?: string;
  svgVisualId?: string;
}) {
  return (
    <ContentWithSideMedia
      ownerId={questionId}
      ownerLabel={questionLabel || questionId}
      role={role}
      svgVisualId={svgVisualId}
    >
      <div className={textClassName}>
        <MathLatexView content={content} compact richMode={false} />
      </div>
    </ContentWithSideMedia>
  );
}

// ============================================================================
// UNIFIED MCQ CARD (6 CTRL+V SLOTS + OPTIONAL PROMPT SVG BESIDE QUESTION)
// ============================================================================
export function QuestionMcqCard({
  questionId,
  label,
  prompt,
  promptSvgVisualId,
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
  promptSvgVisualId?: string;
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

  return (
    <div className="flex flex-col justify-between space-y-3 rounded-xl border border-[#24324A] bg-[#0B1320]/90 p-4 text-xs">
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="text-[11px] font-bold text-[#E6C24A]">{label}</div>
          {editMode && (
            <span className="rounded border border-[#E6C24A]/35 bg-[#131D2E] px-2 py-0.5 font-mono text-[10px] text-[#94A3B8]">
              6 khe ảnh Ctrl+V · {questionId}
            </span>
          )}
        </div>

        <QuestionTextWithMedia
          questionId={questionId}
          questionLabel={label}
          role="prompt"
          content={prompt}
          svgVisualId={promptSvgVisualId}
        />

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
                  >
                    {isArmed ? 'Ctrl+V ' + letter : (hasImg ? 'Đổi ' : '+ ') + letter}
                  </button>
                );
              })}
            </div>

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
          </div>
        )}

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
