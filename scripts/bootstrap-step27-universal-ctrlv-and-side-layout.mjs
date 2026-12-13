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
// 1. EXPAND question-media-store.ts TO ALL LESSON & ESSAY SLOTS
// ============================================================================
writeFile(
    'src/modules/knowledge-tree/question-media-store.ts',
    String.raw`export type MediaSlotRole =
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
`
);

// ============================================================================
// 2. ADD PROMPT-ONLY vs SOLUTION-ONLY SVG CASES TO MathSvgVisuals.tsx
// ============================================================================
{
    const rel = 'src/components/math/MathSvgVisuals.tsx';
    let src = readClean(rel);

    if (!src.includes('function DerivativeGraph113OnlySvg')) {
        src = src.replace(
            'function DerivativeGraph113Svg() {',
            `function DerivativeGraph113OnlySvg() {
  const W = 480;
  const H = 250;
  const padL = 44;
  const padR = 26;
  const padT = 26;
  const padB = 34;
  const xMin = -0.6;
  const xMax = 9.0;
  const yMin = -2.6;
  const yMax = 2.8;
  const toX = (x: number) => padL + ((x - xMin) / (xMax - xMin)) * (W - padL - padR);
  const toY = (y: number) => padT + ((yMax - y) / (yMax - yMin)) * (H - padT - padB);
  const axisY = toY(0);
  const axisX = toX(0);

  const dCurve = [
    'M ' + toX(0).toFixed(1) + ' ' + toY(0).toFixed(1),
    'C ' + toX(0.45).toFixed(1) + ' ' + toY(-1.35).toFixed(1) + ', ' + toX(1.55).toFixed(1) + ' ' + toY(-1.35).toFixed(1) + ', ' + toX(2).toFixed(1) + ' ' + toY(0).toFixed(1),
    'C ' + toX(2.45).toFixed(1) + ' ' + toY(1.95).toFixed(1) + ', ' + toX(3.55).toFixed(1) + ' ' + toY(1.95).toFixed(1) + ', ' + toX(4).toFixed(1) + ' ' + toY(0).toFixed(1),
    'C ' + toX(4.45).toFixed(1) + ' ' + toY(-2.35).toFixed(1) + ', ' + toX(5.55).toFixed(1) + ' ' + toY(-2.35).toFixed(1) + ', ' + toX(6).toFixed(1) + ' ' + toY(0).toFixed(1),
    'C ' + toX(6.45).toFixed(1) + ' ' + toY(2.15).toFixed(1) + ', ' + toX(7.15).toFixed(1) + ' ' + toY(1.8).toFixed(1) + ', ' + toX(7.7).toFixed(1) + ' ' + toY(1.3).toFixed(1),
    'C ' + toX(8.1).toFixed(1) + ' ' + toY(1.0).toFixed(1) + ', ' + toX(8.45).toFixed(1) + ' ' + toY(1.85).toFixed(1) + ', ' + toX(8.75).toFixed(1) + ' ' + toY(2.65).toFixed(1),
  ].join(' ');

  return (
    <div className="space-y-1.5 rounded-xl border border-[#24324A] bg-[#08101C] p-3">
      <div className="text-[11px] font-semibold text-[#E6C24A]">
        Hình 1.13 · Đồ thị của đạo hàm bậc nhất y = f&#39;(x) (SGK Tr.14)
      </div>
      <svg viewBox={'0 0 ' + W + ' ' + H} className="mx-auto w-full max-w-[490px] select-none">
        <line x1={padL - 8} y1={axisY} x2={W - padR + 10} y2={axisY} stroke="#94A3B8" strokeWidth="1.4" />
        <polygon points={(W - padR + 13) + ',' + axisY + ' ' + (W - padR + 5) + ',' + (axisY - 4) + ' ' + (W - padR + 5) + ',' + (axisY + 4)} fill="#94A3B8" />
        <text x={W - padR + 14} y={axisY + 13} fill="#94A3B8" fontSize="11" fontStyle="italic">x</text>
        <line x1={axisX} y1={H - padB + 8} x2={axisX} y2={padT - 10} stroke="#94A3B8" strokeWidth="1.4" />
        <polygon points={axisX + ',' + (padT - 13) + ' ' + (axisX - 4) + ',' + (padT - 5) + ' ' + (axisX + 4) + ',' + (padT - 5)} fill="#94A3B8" />
        <text x={axisX + 8} y={padT - 4} fill="#94A3B8" fontSize="11" fontStyle="italic">y</text>
        <text x={axisX - 12} y={axisY + 13} fill="#94A3B8" fontSize="10">O</text>
        {[1, 2, 3, 4, 5, 6].map((tx) => (
          <g key={tx}>
            <line x1={toX(tx)} y1={axisY - 3} x2={toX(tx)} y2={axisY + 3} stroke="#94A3B8" strokeWidth="1.2" />
            <text x={toX(tx)} y={axisY + 15} textAnchor="middle" fill="#F1ECE1" fontSize="10.5" fontWeight="600">{tx}</text>
          </g>
        ))}
        <path d={dCurve} fill="none" stroke="#E6C24A" strokeWidth="2.6" strokeLinecap="round" />
        {[2, 4, 6].map((rx) => (
          <circle key={rx} cx={toX(rx)} cy={axisY} r="4" fill="#38BDF8" stroke="#08101C" strokeWidth="1.5" />
        ))}
        <text x={toX(3)} y={toY(1.95)} textAnchor="middle" fill="#38BDF8" fontSize="11.5" fontWeight="700">y = f&#39;(x)</text>
      </svg>
    </div>
  );
}

function DerivativeGraph113Svg() {`
        );
    }

    if (!src.includes("case 'g12-b1-h113-graph-only':")) {
        const splitCases = String.raw`    case 'g12-b1-h113-graph-only':
      return <DerivativeGraph113OnlySvg />;

    case 'g12-b1-h113-bbt-only':
      return (
        <VariationTableSvg
          config={{
            title: 'Bảng biến thiên suy ra của hàm số y = f(x) trên (0; +∞)',
            points: [
              { xLabel: '0', yTop: '' },
              { xLabel: '2', dyMark: '0', yBottom: 'CT' },
              { xLabel: '4', dyMark: '0', yTop: 'CĐ' },
              { xLabel: '6', dyMark: '0', yBottom: 'CT' },
              { xLabel: '+∞', yTop: '' },
            ],
            intervals: [
              { sign: '-', trend: 'down' },
              { sign: '+', trend: 'up' },
              { sign: '-', trend: 'down' },
              { sign: '+', trend: 'up' },
            ],
          }}
        />
      );

    case 'g12-b2-h117-box-only':
      return <OpenBoxH117Svg />;

    case 'g12-b2-h117-bbt-only':
      return (
        <VariationTableSvg
          config={{
            title: 'Bảng biến thiên thể tích V(x) = 27x - (1/4)x³ trên (0; 6√3)',
            points: [
              { xLabel: '0', yBottom: '0' },
              { xLabel: '6', dyMark: '0', yTop: '108' },
              { xLabel: '6√3', yBottom: '0' },
            ],
            intervals: [
              { sign: '+', trend: 'up' },
              { sign: '-', trend: 'down' },
            ],
          }}
        />
      );

    case 'g12-b4-h133-circuit-only':
      return <ParallelResistorH133Svg />;

    case 'g12-b4-125-graph-only':
      return (
        <FunctionPlotSvg
          config={{
            title: 'Bài 1.25 (Tr.32) · Đồ thị điện trở tương đương R(x) = 8x / (x + 8) (Ω, x > 0)',
            xMin: -3,
            xMax: 56,
            yMin: -0.8,
            yMax: 9.6,
            xLabel: 'x (Ω)',
            yLabel: 'R (Ω)',
            fn: (x) => (x >= 0 ? (8 * x) / (x + 8) : null),
            xTicks: [0, 8, 16, 24, 32, 40, 48],
            yTicks: [2, 4, 6, 8],
            horizontalAsymptote: { y: 8, label: 'TCN: R = 8 Ω (không bao giờ vượt quá)' },
            keyPoints: [
              { x: 8, y: 4, label: '(8 Ω; 4 Ω)', dx: 8, dy: 12, guide: true },
              { x: 24, y: 6, label: '(24 Ω; 6 Ω)', dx: 6, dy: 12, guide: true },
            ],
          }}
        />
      );

    default:`;

        src = src.replace('    default:', splitCases);
    }

    writeFile(rel, src);
}

// ============================================================================
// 3. UPGRADE QuestionMediaStudio.tsx (QUICK TOGGLE + REUSABLE SIDE SLOT + SVG IN MCQ)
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
  const [lightbox, setLightbox] = useState<{ url: string; caption?: string } | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const uploadTargetRef = useRef<ArmedSlot | null>(null);
  const undoTimerRef = useRef<number | null>(null);
  const toastTimerRef = useRef<number | null>(null);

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
    toastTimerRef.current = window.setTimeout(() => setToastMsg(''), 3800);
  }, []);

  const persistStore = useCallback(
    (next: QuestionMediaStore) => {
      setStore(next);
      try {
        window.localStorage.setItem(QUESTION_MEDIA_STORAGE_KEY, JSON.stringify(next));
      } catch {
        showToast('Bộ nhớ trình duyệt sắp đầy — hãy xóa bớt ảnh không dùng.');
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
          showToast('Đã lưu ảnh (nén WebP) vào ' + target.displayLabel);
        }
      } catch {
        showToast('Không thể đọc hình ảnh vừa dán — hãy thử chụp lại màn hình.');
      }
    },
    [showToast]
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
        return next;
      });
    },
    []
  );

  const removeSlot = useCallback((slotKey: string, slotLabel: string) => {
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
  }, []);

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
        canEdit,
        editMode: canEdit && editMode,
        onToggleEditMode,
        store,
        armedSlot: canEdit && editMode ? armedSlot : null,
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
// QUICK INLINE ADMIN TOGGLE (SO ADMIN DOESN'T HAVE TO SCROLL UP TO TOP BAR)
// ============================================================================
export function MediaEditQuickToggle() {
  const { canEdit, editMode, onToggleEditMode } = useQuestionMedia();
  if (!canEdit || !onToggleEditMode) return null;

  return (
    <button
      type="button"
      onClick={onToggleEditMode}
      className={
        'inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-[11px] font-bold transition ' +
        (editMode
          ? 'border-emerald-400 bg-emerald-500/20 text-emerald-200'
          : 'border-[#E6C24A]/50 bg-[#0B1320] text-[#E6C24A] hover:border-[#E6C24A]')
      }
      title="Bật hoặc tắt chế độ dán hình Ctrl+V (0.3×–1×, xóa có Hoàn tác)"
    >
      <ImagePlus className="h-3.5 w-3.5" />
      <span>{editMode ? 'Đang bật gắn ảnh Ctrl+V' : 'Gắn ảnh Ctrl+V'}</span>
    </button>
  );
}

// ============================================================================
// UNIVERSAL STANDALONE MANAGED MEDIA BLOCK (FOR METHOD, EXAMPLE, ESSAY SIDE PANELS)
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
// CONTENT WRAPPER WITH SIDE-BY-SIDE OR CENTERED MEDIA (METHOD / PROMPT / EXPLANATION)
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

        {/* SLOT 1: PROMPT + SIDE FIGURE (SVG OR CTRL+V IMAGE) */}
        <QuestionTextWithMedia
          questionId={questionId}
          questionLabel={label}
          role="prompt"
          content={prompt}
          svgVisualId={promptSvgVisualId}
        />

        {/* ADMIN BAR FOR A, B, C, D IMAGES */}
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

      {/* CHECK BUTTON + SLOT 6: EXPLANATION */}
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
// 4. ADD promptSvgVisualId & promptSvgVisualIds TO DATA TYPES & LESSONS 1-4
// ============================================================================
{
    // 4a. PracticeItem type in learning-path-engine.ts
    const rel = 'src/modules/knowledge-tree/learning-path-engine.ts';
    let src = readClean(rel);
    if (!src.includes('promptSvgVisualId?: string;')) {
        src = src.replace(
            '  prompt: string;\n  options:',
            '  prompt: string;\n  promptSvgVisualId?: string;\n  options:'
        );
        writeFile(rel, src);
    }
}

{
    // 4b. EssayExerciseItem type + Week 1 prompt figures (Bài 1.1, 1.6, 1.8)
    const rel = 'src/modules/knowledge-tree/grade12-week1-challenge.ts';
    let src = readClean(rel);
    if (!src.includes('promptSvgVisualIds?: string[];')) {
        src = src.replace(
            '  svgVisualIds?: string[];',
            '  promptSvgVisualIds?: string[];\n  svgVisualIds?: string[];'
        );
    }
    if (!src.includes("promptSvgVisualIds: ['g12-b1-h111-112-bt11']")) {
        src = src.replace(
            "      svgVisualIds: ['g12-b1-h111-112-bt11'],",
            "      promptSvgVisualIds: ['g12-b1-h111-112-bt11'],\n      svgVisualIds: ['g12-b1-h111-112-bt11'],"
        );
        src = src.replace(
            "      svgVisualIds: ['g12-b1-h113-fprime'],",
            "      promptSvgVisualIds: ['g12-b1-h113-graph-only'],\n      svgVisualIds: ['g12-b1-h113-bbt-only'],"
        );
        src = src.replace(
            "      svgVisualIds: ['g12-b1-h14-abs'],",
            "      promptSvgVisualIds: ['g12-b1-h14-abs'],\n      svgVisualIds: ['g12-b1-h14-abs'],"
        );
    }
    writeFile(rel, src);
}

{
    // 4c. Week 2 prompt figure (Bài 1.14 Hình 1.17)
    const rel = 'src/modules/knowledge-tree/grade12-week2-challenge.ts';
    let src = readClean(rel);
    if (!src.includes("promptSvgVisualIds: ['g12-b2-h117-box-only']")) {
        src = src.replace(
            "      svgVisualIds: ['g12-b2-h117-box'],",
            "      promptSvgVisualIds: ['g12-b2-h117-box-only'],\n      svgVisualIds: ['g12-b2-h117-bbt-only'],"
        );
        writeFile(rel, src);
    }
}

{
    // 4d. Lesson 1 prompt SVGs for Practice items (Luyện tập 1 Hình 1.5, HĐ4 Hình 1.7)
    const rel = 'src/modules/knowledge-tree/grade12-ch1-lesson1.ts';
    let src = readClean(rel);
    if (!src.includes("promptSvgVisualId: 'g12-b1-h15-cubic'")) {
        src = src.replace(
            "      label: 'Luyện tập 1 (SGK Tr.6)',",
            "      label: 'Luyện tập 1 (SGK Tr.6)',\n      promptSvgVisualId: 'g12-b1-h15-cubic',"
        );
        src = src.replace(
            "      label: 'HĐ4 (SGK Tr.9)',",
            "      label: 'HĐ4 (SGK Tr.9)',\n      promptSvgVisualId: 'g12-b1-h17-extrema',"
        );
        writeFile(rel, src);
    }
}

{
    // 4e. Lesson 2 prompt SVG for HĐ1 Hình 1.15
    const rel = 'src/modules/knowledge-tree/grade12-ch1-lesson2.ts';
    let src = readClean(rel);
    if (!src.includes("promptSvgVisualId: 'g12-b2-h115-quad'")) {
        src = src.replace(
            "      label: 'HĐ1 (SGK Tr.15)',",
            "      label: 'HĐ1 (SGK Tr.15)',\n      promptSvgVisualId: 'g12-b2-h115-quad',"
        );
        writeFile(rel, src);
    }
}

{
    // 4f. Lesson 3 prompt SVG for Bài 1.16 Hình 1.26 (both MCQ and Essay)
    const rel = 'src/modules/knowledge-tree/grade12-ch1-lesson3.ts';
    let src = readClean(rel);
    if (!src.includes("promptSvgVisualId: 'g12-b3-h126-116'")) {
        src = src.replace(
            "      label: 'Câu 1 · Bài 1.16 (Tr.25)',",
            "      label: 'Câu 1 · Bài 1.16 (Tr.25)',\n      promptSvgVisualId: 'g12-b3-h126-116',"
        );
    }
    if (!src.includes("promptSvgVisualIds: ['g12-b3-h126-116']")) {
        src = src.replace(
            "      svgVisualIds: ['g12-b3-h126-116'],",
            "      promptSvgVisualIds: ['g12-b3-h126-116'],\n      svgVisualIds: ['g12-b3-h126-116'],"
        );
    }
    writeFile(rel, src);
}

{
    // 4g. Lesson 4 prompt SVG for Hình 1.28 & Bài 1.25 Hình 1.33 circuit
    const rel = 'src/modules/knowledge-tree/grade12-ch1-lesson4.ts';
    let src = readClean(rel);
    if (!src.includes("promptSvgVisualId: 'g12-b4-h128-vd1'")) {
        src = src.replace(
            "      label: 'Chú ý tâm đối xứng (SGK Tr.27)',",
            "      label: 'Chú ý tâm đối xứng (SGK Tr.27)',\n      promptSvgVisualId: 'g12-b4-h128-vd1',"
        );
    }
    if (!src.includes("promptSvgVisualIds: ['g12-b4-h133-circuit-only']")) {
        src = src.replace(
            "      svgVisualIds: ['g12-b4-125-resistor'],",
            "      promptSvgVisualIds: ['g12-b4-h133-circuit-only'],\n      svgVisualIds: ['g12-b4-125-graph-only'],"
        );
    }
    writeFile(rel, src);
}

// ============================================================================
// 5. REBUILD WeeklyChallengeArena.tsx (SIDE-BY-SIDE FROM lg: + UNIFIED CTRL+V)
// ============================================================================
writeFile(
    'src/components/lyceum/WeeklyChallengeArena.tsx',
    String.raw`'use client';

import React, { useEffect, useState } from 'react';
import { Eye, EyeOff, Lightbulb, Sparkles, Trophy } from 'lucide-react';
import {
  isShortAnswerCorrect,
  type WeeklyChallengePack,
} from '@/modules/knowledge-tree/grade12-week1-challenge';
import { buildMediaSlotKey } from '@/modules/knowledge-tree/question-media-store';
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
  ManagedMediaSlot,
  MediaEditQuickToggle,
  QuestionMcqCard,
  QuestionTextWithMedia,
  useQuestionMedia,
} from '@/components/math/QuestionMediaStudio';

type ArenaTab = 'essay' | 'mcq' | 'tf' | 'sa';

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
  const { editMode, store } = useQuestionMedia();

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

  useEffect(() => {
    const timer = window.setTimeout(() => {
      try {
        const rawDrafts = window.localStorage.getItem(DRAFT_STORE_KEY);
        if (rawDrafts) setEssayDrafts(JSON.parse(rawDrafts) as Record<string, string>);
      } catch {
        // Ignore storage read errors
      }
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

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

  const safeEssayIdx = Math.min(selectedEssayIdx, Math.max(0, pack.essayExercises.length - 1));
  const currentEssay = pack.essayExercises[safeEssayIdx];
  const resolvedBadge =
    badgeText ??
    (pack.weekNumber > 0
      ? 'Lớp ' + pack.gradeCode + ' · Đấu trường Tuần'
      : 'Lớp ' + pack.gradeCode + ' · Đấu trường Tháng');

  // Prompt vs Solution SVG separation for the active essay
  const promptSvgIds = currentEssay?.promptSvgVisualIds ?? [];
  const solutionOnlySvgIds = (currentEssay?.svgVisualIds ?? []).filter(
    (id) => !promptSvgIds.includes(id)
  );
  const essayPromptImgExists = currentEssay
    ? Boolean(store.items[buildMediaSlotKey(currentEssay.id, 'essay-prompt')])
    : false;
  const showPromptRightCol = Boolean(
    currentEssay && (promptSvgIds.length > 0 || essayPromptImgExists || editMode)
  );
  const essaySolutionImgExists = currentEssay
    ? Boolean(store.items[buildMediaSlotKey(currentEssay.id, 'essay-solution')])
    : false;
  const showSolutionRightCol = Boolean(
    currentEssay && (solutionOnlySvgIds.length > 0 || essaySolutionImgExists || editMode)
  );

  return (
    <div className="space-y-3.5">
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

          <div className="flex shrink-0 flex-wrap items-center gap-2">
            <MediaEditQuickToggle />
            {onBackToLesson && (
              <button
                type="button"
                onClick={onBackToLesson}
                className="rounded-lg border border-[#2E4161] bg-[#0B1320] px-3 py-1.5 text-xs font-semibold text-[#E6C24A] hover:border-[#E6C24A]"
              >
                {backLabel}
              </button>
            )}
          </div>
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

      {/* TAB 1: TỰ LUẬN — ĐỀ BÀI & HÌNH CỦA ĐỀ ĐẶT KẾ BÊN NHAU NGAY TỪ MÀN HÌNH LAPTOP (lg:) */}
      {activeTab === 'essay' && currentEssay && (
        <div className="space-y-4 rounded-2xl border border-[#24324A] bg-[#131D2E] p-4 sm:p-5">
          {/* Quick Pill Selector */}
          <div className="flex flex-wrap items-center gap-1.5 border-b border-[#24324A] pb-3">
            {pack.essayExercises.map((ex, idx) => {
              const isCur = idx === safeEssayIdx;
              const hasImg = Boolean(store.items[buildMediaSlotKey(ex.id, 'essay-prompt')]);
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
                      title="Gợi ý dán ảnh minh họa Ctrl+V"
                      className="h-1.5 w-1.5 rounded-full bg-amber-400"
                    />
                  )}
                </button>
              );
            })}
          </div>

          {/* BLOCK A: ĐỀ BÀI (TRÁI) + HÌNH CỦA ĐỀ / CTRL+V (KẾ BÊN PHẢI TỪ lg:) */}
          <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-12">
            <div
              className={
                'space-y-2.5 rounded-xl border border-sky-400/30 bg-[#0B1320]/90 p-4 ' +
                (showPromptRightCol ? 'lg:col-span-7' : 'lg:col-span-12')
              }
            >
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

            {showPromptRightCol && (
              <div className="space-y-3 lg:col-span-5">
                {promptSvgIds.map((vid) => (
                  <MathSvgVisual key={vid} visualId={vid} />
                ))}
                <ManagedMediaSlot
                  ownerId={currentEssay.id}
                  ownerLabel={currentEssay.code}
                  role="essay-prompt"
                  highlightReminder={Boolean(currentEssay.needsCtrlVImage)}
                  hintText={
                    currentEssay.ctrlVPromptText ||
                    'Dán ảnh đề gốc hoặc hình minh họa (Ctrl + V) ngay kế bên đề bài (hỗ trợ 0.3×–1×, xóa có Hoàn tác).'
                  }
                />
              </div>
            )}
          </div>

          {/* BLOCK B: KHUNG NHÁP & NÚT ĐIỀU KHIỂN */}
          <div className="space-y-3">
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
                    ? 'Ẩn lời giải chi tiết'
                    : solutionOnlySvgIds.length > 0
                      ? 'Mở lời giải chi tiết & BBT / Đồ thị SVG'
                      : 'Mở lời giải chi tiết'}
                </span>
              </button>
            </div>

            {showHints[currentEssay.id] && (
              <div className="space-y-2 rounded-xl border border-sky-400/35 bg-sky-950/25 p-4">
                <div className="text-xs font-bold text-sky-300">Gợi ý hướng giải</div>
                <MythosFormattedMath lines={currentEssay.hints.map((h) => '- ' + h)} />
              </div>
            )}
          </div>

          {/* BLOCK C: LỜI GIẢI CHI TIẾT (2 CỘT SONG SONG TỪ lg:) */}
          {(showSolutions[currentEssay.id] || editMode) && (
            <div className="grid grid-cols-1 items-start gap-4 rounded-xl border border-emerald-400/35 bg-[#0B1320]/90 p-4 lg:grid-cols-12">
              <div
                className={
                  'space-y-3 ' + (showSolutionRightCol ? 'lg:col-span-7' : 'lg:col-span-12')
                }
              >
                <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-emerald-300">
                  <Sparkles className="h-3.5 w-3.5" />
                  <span>
                    {showSolutions[currentEssay.id]
                      ? 'Lời giải chi tiết (' + currentEssay.code + ')'
                      : 'Lời giải (' + currentEssay.code + ' — Chế độ Biên soạn Ctrl+V)'}
                  </span>
                </div>
                <MythosFormattedMath lines={currentEssay.solutionLines} />
              </div>

              {showSolutionRightCol && (
                <div className="space-y-3 lg:col-span-5">
                  {solutionOnlySvgIds.map((vid) => (
                    <MathSvgVisual key={vid} visualId={vid} />
                  ))}
                  <ManagedMediaSlot
                    ownerId={currentEssay.id}
                    ownerLabel={currentEssay.code}
                    role="essay-solution"
                    hintText="Dán ảnh lời giải viết tay hoặc Bảng biến thiên bổ sung (Ctrl + V)."
                  />
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* TAB 2: TRẮC NGHIỆM (6 KHE ẢNH CTRL+V) */}
      {activeTab === 'mcq' && (
        <div className="grid grid-cols-1 gap-4 rounded-2xl border border-[#24324A] bg-[#131D2E] p-4 sm:p-5 lg:grid-cols-2">
          {pack.mcqQuestions.map((q, idx) => {
            const canonicalId = q.id || pack.id + '-mcq-' + idx;
            const qKey = 'w-mcq-' + pack.id + '-' + canonicalId;
            return (
              <QuestionMcqCard
                key={qKey}
                questionId={canonicalId}
                label={q.label || 'Câu ' + (idx + 1)}
                prompt={q.prompt}
                promptSvgVisualId={q.promptSvgVisualId}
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

      {/* TAB 3: ĐÚNG / SAI (HÌNH KẾ BÊN ĐỀ TỪ lg:) */}
      {activeTab === 'tf' && (
        <div className="space-y-4 rounded-2xl border border-[#24324A] bg-[#131D2E] p-4 sm:p-5">
          {pack.trueFalseQuestions.map((tf) => {
            const isChecked = Boolean(tfChecked[tf.id]);
            const tfHasRight = Boolean(
              tf.svgVisualId ||
                store.items[buildMediaSlotKey(tf.id, 'prompt')] ||
                editMode
            );
            return (
              <div
                key={tf.id}
                className="grid grid-cols-1 items-start gap-4 rounded-xl border border-[#24324A] bg-[#0B1320]/90 p-4 text-xs lg:grid-cols-12"
              >
                <div className={'space-y-3 ' + (tfHasRight ? 'lg:col-span-7' : 'lg:col-span-12')}>
                  <div className="text-[11px] font-bold text-[#E6C24A]">{tf.label}</div>
                  <div className="text-[13px] text-white">
                    <MathLatexView content={tf.stem} compact richMode={false} />
                  </div>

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

                {tfHasRight && (
                  <div className="space-y-3 lg:col-span-5">
                    {tf.svgVisualId && <MathSvgVisual visualId={tf.svgVisualId} />}
                    <ManagedMediaSlot
                      ownerId={tf.id}
                      ownerLabel={tf.label}
                      role="prompt"
                      highlightReminder={Boolean(tf.needsCtrlVImage)}
                      hintText={tf.ctrlVPromptText}
                    />
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* TAB 4: TRẢ LỜI NGẮN */}
      {activeTab === 'sa' && (
        <div className="grid grid-cols-1 gap-4 rounded-2xl border border-[#24324A] bg-[#131D2E] p-4 sm:p-5 lg:grid-cols-2">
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
// 6. PATCH KnowledgeTreeHubClient.tsx (CTRL+V IN METHOD, EXAMPLES, PRACTICE + lg: SPLIT)
// ============================================================================
{
    const rel = 'src/components/lyceum/KnowledgeTreeHubClient.tsx';
    let src = readClean(rel);

    // 6a. Remove unused ImagePlus / useRef if we replace raw example paste handler
    src = src
        .replace("import React, { useEffect, useMemo, useRef, useState } from 'react';", "import React, { useEffect, useMemo, useState } from 'react';")
        .replace('  ImagePlus,\n', '');

    // 6b. Import unified studio helpers
    src = src.replace(
        `import {
  QuestionMcqCard,
  QuestionMediaProvider,
} from '@/components/math/QuestionMediaStudio';`,
        `import {
  ContentWithSideMedia,
  ManagedMediaSlot,
  MediaEditQuickToggle,
  QuestionMcqCard,
  QuestionMediaProvider,
} from '@/components/math/QuestionMediaStudio';`
    );

    // 6c. Bump storage key to v8 so newly attached promptSvgVisualId loads fresh
    src = src.replace('aurelia_knowledge_tree_paths_v7', 'aurelia_knowledge_tree_paths_v8');

    // 6d. Remove obsolete raw fileInputRef & handlePasteIllustration handlers
    src = src.replace('  const fileInputRef = useRef<HTMLInputElement | null>(null);\n\n', '');
    src = src.replace(
        /  const handleAttachIllustrationToExample =[\s\S]*?e\.target\.value = '';\n  \};\n\n/,
        ''
    );

    // 6e. Pass canEdit & onToggleEditMode to QuestionMediaProvider
    src = src.replace(
        '<QuestionMediaProvider editMode={editMode && isAdminEditor}>',
        '<QuestionMediaProvider canEdit={isAdminEditor} editMode={editMode} onToggleEditMode={() => setEditMode((v) => !v)}>'
    );

    // 6f. Add quick toggle inside Phương pháp header + wrap each MethodSectionBlock in ContentWithSideMedia
    src = src.replace(
        `                    {editMode && activeLesson.units.length > 1 && (
                      <button
                        type="button"
                        onClick={handleDeleteCurrentUnit}
                        className="inline-flex items-center gap-1 rounded-lg border border-rose-500/40 px-2.5 py-1 text-[11px] text-rose-300 hover:bg-rose-950/40"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        <span>Xóa dạng này</span>
                      </button>
                    )}`,
        `                    <div className="flex flex-wrap items-center gap-2">
                      <MediaEditQuickToggle />
                      {editMode && activeLesson.units.length > 1 && (
                        <button
                          type="button"
                          onClick={handleDeleteCurrentUnit}
                          className="inline-flex items-center gap-1 rounded-lg border border-rose-500/40 px-2.5 py-1 text-[11px] text-rose-300 hover:bg-rose-950/40"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          <span>Xóa dạng này</span>
                        </button>
                      )}
                    </div>`
    );

    src = src.replace(
        `                          <h3 className="text-sm font-bold text-[#E6C24A]">{sec.heading}</h3>
                          <MythosFormattedMath lines={sec.lines} />

                          {sec.calloutLines && sec.calloutLines.length > 0 && (
                            <div className="mt-2 space-y-2 rounded-xl border border-[#E6C24A]/35 bg-[#E6C24A]/8 p-3.5">
                              <div className="text-xs font-bold text-[#E6C24A]">
                                {sec.calloutTitle || 'Chú ý quan trọng'}
                              </div>
                              <MythosFormattedMath lines={sec.calloutLines} />
                            </div>
                          )}`,
        `                          <h3 className="text-sm font-bold text-[#E6C24A]">{sec.heading}</h3>
                          <ContentWithSideMedia
                            ownerId={activeUnit.id + '-sec-' + idx}
                            ownerLabel={sec.heading}
                            role="method"
                          >
                            <div className="space-y-3">
                              <MythosFormattedMath lines={sec.lines} />

                              {sec.calloutLines && sec.calloutLines.length > 0 && (
                                <div className="mt-2 space-y-2 rounded-xl border border-[#E6C24A]/35 bg-[#E6C24A]/8 p-3.5">
                                  <div className="text-xs font-bold text-[#E6C24A]">
                                    {sec.calloutTitle || 'Chú ý quan trọng'}
                                  </div>
                                  <MythosFormattedMath lines={sec.calloutLines} />
                                </div>
                              )}
                            </div>
                          </ContentWithSideMedia>`
    );

    // 6g. Upgrade Examples pane: remove old onPaste, add MediaEditQuickToggle, switch xl: -> lg:, use ManagedMediaSlot for prompt & solution
    src = src.replace(
        `                <div
                  className="space-y-4"
                  onPaste={(e) => handlePasteIllustration(e, currentExample.id)}
                >`,
        `                <div className="space-y-4">`
    );

    src = src.replace(
        `                    {editMode && (
                      <button
                        type="button"
                        onClick={handleAddExampleToUnit}
                        className="inline-flex items-center gap-1 rounded-lg bg-sky-400 px-2.5 py-1 text-[11px] font-bold text-[#0B1320]"
                      >
                        <Plus className="h-3.5 w-3.5" />
                        <span>Thêm Ví dụ</span>
                      </button>
                    )}`,
        `                    <div className="flex flex-wrap items-center gap-2">
                      <MediaEditQuickToggle />
                      {editMode && (
                        <button
                          type="button"
                          onClick={handleAddExampleToUnit}
                          className="inline-flex items-center gap-1 rounded-lg bg-sky-400 px-2.5 py-1 text-[11px] font-bold text-[#0B1320]"
                        >
                          <Plus className="h-3.5 w-3.5" />
                          <span>Thêm Ví dụ</span>
                        </button>
                      )}
                    </div>`
    );

    src = src.replace(
        /                    <div className="grid grid-cols-1 items-start gap-4 xl:grid-cols-12">[\s\S]*?                    <\/div>\n                  \)\}/,
        `                    <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-12">
                      {/* Left 58%: Prompt + Detailed Solution */}
                      <div className="space-y-3.5 lg:col-span-7">
                        <div className="space-y-2 rounded-xl border border-sky-400/30 bg-[#0B1320]/90 p-4">
                          <div className="text-xs font-bold uppercase tracking-wider text-sky-300">
                            {currentExample.label}
                          </div>
                          <h3 className="text-sm font-bold text-white">
                            <MathLatexView content={currentExample.title} compact richMode={false} />
                          </h3>
                          {currentExample.prompt && (
                            <div className="rounded-lg border border-[#24324A] bg-[#131D2E]/80 p-3 text-[13px] text-[#F1ECE1]">
                              <MathLatexView content={currentExample.prompt} compact richMode={false} />
                            </div>
                          )}
                        </div>

                        <div className="space-y-2.5 rounded-xl border border-[#24324A] bg-[#0B1320]/85 p-4">
                          <div className="text-xs font-bold uppercase tracking-wider text-[#E6C24A]">
                            Lời giải chi tiết
                          </div>
                          <MythosFormattedMath lines={currentExample.solutionLines} />
                        </div>
                      </div>

                      {/* Right 42% (Sticky from lg:): SVG Visual + Unified Ctrl+V Slots (0.3x-1x + Undo) */}
                      <div className="space-y-3.5 lg:sticky lg:top-4 lg:col-span-5">
                        {currentExample.svgVisualId && (
                          <MathSvgVisual visualId={currentExample.svgVisualId} />
                        )}

                        <ManagedMediaSlot
                          ownerId={currentExample.id}
                          ownerLabel={currentExample.label}
                          role="example-prompt"
                          highlightReminder={Boolean(currentExample.needsIllustration)}
                          hintText={
                            currentExample.illustrationHint ||
                            'Dán hình minh họa đề ví dụ (Ctrl + V) ngay kế bên — hỗ trợ chỉnh cỡ 0.3×–1× và xóa có Hoàn tác.'
                          }
                        />

                        <ManagedMediaSlot
                          ownerId={currentExample.id}
                          ownerLabel={currentExample.label}
                          role="example-solution"
                          hintText="Dán thêm hình BBT / lời giải minh họa (Ctrl + V) nếu cần."
                        />
                      </div>
                    </div>
                  )}`
    );

    // 6h. Add quick toggle inside Thử sức header + pass promptSvgVisualId to QuestionMcqCard + lg:grid-cols-2
    src = src.replace(
        `                  <div className="flex items-center gap-2 border-b border-[#24324A] pb-3 text-sm font-bold text-emerald-300">
                    <GreekLaurelIcon className="h-4 w-4" />
                    <span>Bài tập thử sức theo dạng ({activePractices.length} câu)</span>
                  </div>

                  <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">`,
        `                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#24324A] pb-3">
                    <div className="flex items-center gap-2 text-sm font-bold text-emerald-300">
                      <GreekLaurelIcon className="h-4 w-4" />
                      <span>Bài tập thử sức theo dạng ({activePractices.length} câu)</span>
                    </div>
                    <MediaEditQuickToggle />
                  </div>

                  <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">`
    );

    src = src.replace(
        '                          prompt={item.prompt}\n                          options={item.options}',
        '                          prompt={item.prompt}\n                          promptSvgVisualId={item.promptSvgVisualId}\n                          options={item.options}'
    );

    src = src.replace(
        '                      prompt={q.prompt}\n                      options={q.options}',
        '                      prompt={q.prompt}\n                      promptSvgVisualId={q.promptSvgVisualId}\n                      options={q.options}'
    );

    src = src.replace(
        '                              prompt={q.prompt}\n                              options={q.options}',
        '                              prompt={q.prompt}\n                              promptSvgVisualId={q.promptSvgVisualId}\n                              options={q.options}'
    );

    writeFile(rel, src);
}

// ============================================================================
// 7. VITEST UNIT TESTS FOR STEP 27 (UNIVERSAL SLOTS + PROMPT/SOLUTION SPLIT)
// ============================================================================
writeFile(
    'tests/knowledge-tree/step27-universal-ctrlv-layout.test.ts',
    String.raw`import { describe, expect, it } from 'vitest';
import {
  buildMediaSlotKey,
  getDefaultLayoutForRole,
  getRoleDisplayLabel,
} from '@/modules/knowledge-tree/question-media-store';
import { buildGrade12Lesson1Units } from '@/modules/knowledge-tree/grade12-ch1-lesson1';
import { buildGrade12Week1Challenge } from '@/modules/knowledge-tree/grade12-week1-challenge';
import { buildGrade12Week2Challenge } from '@/modules/knowledge-tree/grade12-week2-challenge';
import { buildGrade12Lesson3PracticePack } from '@/modules/knowledge-tree/grade12-ch1-lesson3';
import { buildGrade12Lesson4PracticePack } from '@/modules/knowledge-tree/grade12-ch1-lesson4';

describe('Step 27 — Universal Ctrl+V Media Slots & Prompt-Beside-Figure Layout', () => {
  it('supports Ctrl+V media slots across Method, Examples, Practices, and Essays with side-by-side prompt default', () => {
    expect(buildMediaSlotKey('c12-b1-d1-sec-0', 'method')).toBe('c12-b1-d1-sec-0::method');
    expect(buildMediaSlotKey('g12-b1-d1-ex1', 'example-prompt')).toBe('g12-b1-d1-ex1::example-prompt');
    expect(buildMediaSlotKey('essay-1-1', 'essay-prompt')).toBe('essay-1-1::essay-prompt');
    expect(buildMediaSlotKey('essay-1-1', 'essay-solution')).toBe('essay-1-1::essay-solution');

    expect(getDefaultLayoutForRole('method')).toBe('side');
    expect(getDefaultLayoutForRole('prompt')).toBe('side');
    expect(getDefaultLayoutForRole('example-prompt')).toBe('side');
    expect(getDefaultLayoutForRole('essay-prompt')).toBe('side');
    expect(getDefaultLayoutForRole('explanation')).toBe('center');
    expect(getRoleDisplayLabel('method')).toBe('Phương pháp');
  });

  it('attaches prompt SVG figures directly beside graph-reading practice questions and essay prompts', () => {
    const lesson1Units = buildGrade12Lesson1Units();
    expect(lesson1Units[0].practices[0].promptSvgVisualId).toBe('g12-b1-h15-cubic');
    expect(lesson1Units[2].practices[0].promptSvgVisualId).toBe('g12-b1-h17-extrema');

    const w1 = buildGrade12Week1Challenge();
    const b11 = w1.essayExercises.find((e) => e.code === 'Bài 1.1');
    const b16 = w1.essayExercises.find((e) => e.code === 'Bài 1.6');
    expect(b11?.promptSvgVisualIds).toEqual(['g12-b1-h111-112-bt11']);
    expect(b16?.promptSvgVisualIds).toEqual(['g12-b1-h113-graph-only']);
    expect(b16?.svgVisualIds).toEqual(['g12-b1-h113-bbt-only']);

    const w2 = buildGrade12Week2Challenge();
    const b114 = w2.essayExercises.find((e) => e.code === 'Bài 1.14');
    expect(b114?.promptSvgVisualIds).toEqual(['g12-b2-h117-box-only']);
    expect(b114?.svgVisualIds).toEqual(['g12-b2-h117-bbt-only']);

    const b3 = buildGrade12Lesson3PracticePack();
    expect(b3.essayExercises[0].promptSvgVisualIds).toEqual(['g12-b3-h126-116']);

    const b4 = buildGrade12Lesson4PracticePack();
    const b125 = b4.essayExercises.find((e) => e.code === 'Bài 1.25');
    expect(b125?.promptSvgVisualIds).toEqual(['g12-b4-h133-circuit-only']);
    expect(b125?.svgVisualIds).toEqual(['g12-b4-125-graph-only']);
  });
});
`
);

console.log('\n=== HOAN TAT STEP 27 (CTRL+V TRON VEN PHUONG PHAP/VI DU/THU SUC/TU LUAN + HINH KE BEN DE TU lg:) ===');