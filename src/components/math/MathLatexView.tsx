'use client';

import React, { useMemo, useState } from 'react';
import type { QuestionAssetDraft } from '@/modules/latex-engine/types';
import { sanitizeSvgMarkup } from '@/modules/latex-engine/freeze-assets';
import {
  renderRichMathHtml,
  transpileAureliaLatex,
  type AureliaRenderBlock,
  type CustomMacroEntry,
} from '@/modules/latex-engine';
import { LuadrawHybridCard } from '@/components/math/LuadrawHybridCard';
import { useAppContext } from '@/i18n/AppProviders';

interface Props {
  content: string;
  assets?: QuestionAssetDraft[];
  compact?: boolean;
  customMacros?: Record<string, string> | CustomMacroEntry[];
  richMode?: boolean;
}

const BOX_ACCENT_CLASS: Record<string, string> = {
  gold: 'border-[#E6C24A]/70 bg-[#131D2E]/95',
  cyan: 'border-[#38BDF8]/60 bg-[#131D2E]/95',
  emerald: 'border-emerald-400/60 bg-[#131D2E]/95',
  amber: 'border-amber-400/60 bg-[#131D2E]/95',
  rose: 'border-rose-400/60 bg-[#131D2E]/95',
  slate: 'border-slate-500/60 bg-[#131D2E]/95',
};

function RenderBlockNode({
  block,
  customMacros,
}: {
  block: AureliaRenderBlock;
  customMacros?: Record<string, string> | CustomMacroEntry[];
}) {
  if (block.kind === 'html') {
    return <div className="break-words" dangerouslySetInnerHTML={{ __html: block.html }} />;
  }

  if (block.kind === 'svg') {
    return (
      <div className="my-2 rounded-lg border border-[#24324A] bg-[#0B1320]/85 p-3">
        <div className="overflow-x-auto" dangerouslySetInnerHTML={{ __html: block.svg }} />
        <div className="mt-1.5 text-[11px] font-medium text-[#1E6F8C]">{block.label}</div>
      </div>
    );
  }

  if (block.kind === 'box') {
    const cls = BOX_ACCENT_CLASS[block.meta.accent] ?? BOX_ACCENT_CLASS.gold;
    return (
      <div className={'my-2.5 rounded-xl border-l-4 border border-[#24324A] p-3.5 ' + cls}>
        <div className="mb-1.5 text-xs font-bold uppercase tracking-wide text-[#E6C24A]">
          {block.titleOverride ?? block.meta.title}
        </div>
        <div className="break-words text-sm" dangerouslySetInnerHTML={{ __html: block.bodyHtml }} />
      </div>
    );
  }

  if (block.kind === 'immini') {
    return (
      <div className="my-2.5 grid grid-cols-1 items-start gap-4 md:grid-cols-12">
        <div
          className={block.reverse ? 'md:order-2 md:col-span-7 break-words' : 'md:order-1 md:col-span-7 break-words'}
          dangerouslySetInnerHTML={{ __html: block.leftHtml }}
        />
        <div className={block.reverse ? 'md:order-1 md:col-span-5 space-y-2' : 'md:order-2 md:col-span-5 space-y-2'}>
          {block.rightBlocks.map((rb, i) => (
            <RenderBlockNode key={i} block={rb} customMacros={customMacros} />
          ))}
        </div>
      </div>
    );
  }

  if (block.kind === 'luadraw') {
    return <LuadrawHybridCard scene={block.scene} />;
  }

  // Structured ex_test v3.1 question preview
  const q = block.question;
  const labelsMcq = ['A.', 'B.', 'C.', 'D.', 'E.', 'F.'];
  const labelsTf = ['a)', 'b)', 'c)', 'd)', 'e)', 'f)'];

  return (
    <div className="my-3 rounded-xl border border-[#24324A] bg-[#131D2E]/90 p-4 space-y-3">
      <div className="flex flex-wrap items-center gap-2 text-xs">
        <span className="rounded bg-[#E6C24A]/15 px-2 py-0.5 font-semibold text-[#E6C24A]">
          {q.env === 'bt' ? 'Tự luận (bt)' : q.format}
        </span>
        {q.id6 && (
          <span className="rounded bg-[#0B1320] px-2 py-0.5 font-mono text-[#38BDF8]">
            ID6: {q.id6.raw} · {q.id6.cognitiveLevel}
          </span>
        )}
        {q.lockedQuestion && (
          <span className="rounded bg-rose-500/20 px-2 py-0.5 text-rose-300">Khóa trộn (##)</span>
        )}
      </div>

      <div
        className="break-words"
        dangerouslySetInnerHTML={{ __html: renderRichMathHtml(q.stem, customMacros) }}
      />

      {q.options.length > 0 && q.format !== 'choice_underline' && (
        <div
          className={
            q.columns === 4
              ? 'grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4'
              : q.columns === 2
              ? 'grid grid-cols-1 gap-2 sm:grid-cols-2'
              : 'grid grid-cols-1 gap-2'
          }
        >
          {q.options.map((opt, idx) => {
            const prefix =
              q.format === 'choiceTF'
                ? labelsTf[idx] ?? idx + 1 + ')'
                : q.format === 'choiceN'
                ? idx + 1 + ')'
                : labelsMcq[idx] ?? idx + 1 + '.';
            return (
              <div
                key={idx}
                className={
                  'rounded-lg border px-3 py-2 text-sm ' +
                  (opt.isTrue
                    ? 'border-emerald-400/70 bg-emerald-950/30'
                    : 'border-[#24324A] bg-[#0B1320]/70')
                }
              >
                <span className="mr-1.5 font-bold text-[#E6C24A]">{prefix}</span>
                <span
                  dangerouslySetInnerHTML={{
                    __html: renderRichMathHtml(opt.text, customMacros),
                  }}
                />
                {opt.locked && <span className="ml-1.5 text-[10px] text-rose-300">[##]</span>}
              </div>
            );
          })}
        </div>
      )}

      {q.shortAnswers.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {q.shortAnswers.map((ans, idx) => (
            <span
              key={idx}
              className="rounded-md border border-[#E6C24A]/60 bg-[#0B1320] px-2.5 py-1 text-xs font-semibold text-[#E6C24A]"
            >
              Đáp án ngắn {q.shortAnswers.length > 1 ? idx + 1 : ''}: {ans}
            </span>
          ))}
        </div>
      )}

      {q.matchPairs.length > 0 && (
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          {q.matchPairs.map((pair) => (
            <React.Fragment key={pair.leftIndex}>
              <div className="rounded border border-[#24324A] bg-[#0B1320]/70 px-3 py-2 text-sm">
                <strong className="mr-1.5 text-[#E6C24A]">{pair.leftIndex}.</strong>
                <span
                  dangerouslySetInnerHTML={{
                    __html: renderRichMathHtml(pair.leftText, customMacros),
                  }}
                />
              </div>
              <div className="rounded border border-[#24324A] bg-[#0B1320]/70 px-3 py-2 text-sm">
                <strong className="mr-1.5 text-[#38BDF8]">↔</strong>
                <span
                  dangerouslySetInnerHTML={{
                    __html: renderRichMathHtml(pair.rightText, customMacros),
                  }}
                />
              </div>
            </React.Fragment>
          ))}
        </div>
      )}

      {q.subQuestions.length > 0 && (
        <div className="space-y-2 border-l-2 border-[#E6C24A]/40 pl-3">
          {q.subQuestions.map((sub, sIdx) => (
            <div key={sIdx} className="rounded-lg bg-[#0B1320]/60 p-2.5 text-sm">
              <div className="mb-1 text-xs font-semibold text-[#E6C24A]">Câu con {sIdx + 1}</div>
              <div
                dangerouslySetInnerHTML={{
                  __html: renderRichMathHtml(sub.stem, customMacros),
                }}
              />
            </div>
          ))}
        </div>
      )}

      {q.solution && (
        <details className="rounded-lg border border-[#24324A] bg-[#0B1320]/60 p-2.5 text-sm">
          <summary className="cursor-pointer font-semibold text-[#E6C24A]">Lời giải</summary>
          <div className="mt-2 space-y-2">
            {transpileAureliaLatex(q.solution, customMacros).map((sb, sIdx) => (
              <RenderBlockNode key={sIdx} block={sb} customMacros={customMacros} />
            ))}
          </div>
        </details>
      )}
    </div>
  );
}

export function MathLatexView({
  content,
  assets = [],
  compact = false,
  customMacros,
  richMode = true,
}: Props) {
  const { t } = useAppContext();
  const [expandedSlot, setExpandedSlot] = useState<string | null>(null);

  const parts = useMemo(() => content.split(/(\[\[ASSET:[A-Z]+_\d+\]\])/g), [content]);
  const assetMap = useMemo(() => {
    const map = new Map<string, QuestionAssetDraft>();
    for (const a of assets) map.set(a.slotKey, a);
    return map;
  }, [assets]);

  return (
    <div className={compact ? 'al-body space-y-2' : 'al-body space-y-3'}>
      {parts.map((part, idx) => {
        const slotMatch = part.match(/^\[\[ASSET:([A-Z]+_\d+)\]\]$/);
        if (slotMatch) {
          const slotKey = slotMatch[1];
          const asset = assetMap.get(slotKey);
          if (!asset) {
            return (
              <span key={idx} className="al-label rounded bg-[#0B1320] px-2 py-0.5 text-[#E6C24A]">
                [{slotKey}]
              </span>
            );
          }

          const isOpen = expandedSlot === slotKey;
          return (
            <div key={idx} className="my-2 rounded-lg border border-[#24324A] bg-[#0B1320]/80 p-3">
              <div
                className="overflow-x-auto"
                dangerouslySetInnerHTML={{ __html: sanitizeSvgMarkup(asset.svgContent) }}
              />
              <div className="mt-2 flex items-center justify-between gap-2">
                <span className="al-label text-[#1E6F8C]">
                  {asset.slotKey} ({asset.assetType})
                </span>
                <button
                  type="button"
                  onClick={() => setExpandedSlot(isOpen ? null : slotKey)}
                  className="al-label text-[#E6C24A] hover:underline"
                >
                  {isOpen ? t('ingest.hideRawTex') : t('ingest.toggleRawTex')}
                </button>
              </div>
              {isOpen && (
                <pre className="al-scrollbar mt-2 max-h-40 overflow-auto rounded bg-[#131D2E] p-2.5 text-[12px] text-[#F1ECE1]/90">
                  {asset.latexSource}
                </pre>
              )}
            </div>
          );
        }

        if (!part.trim()) return null;

        if (!richMode) {
          return (
            <div
              key={idx}
              className="break-words"
              dangerouslySetInnerHTML={{ __html: renderRichMathHtml(part, customMacros) }}
            />
          );
        }

        const blocks = transpileAureliaLatex(part, customMacros);
        return (
          <React.Fragment key={idx}>
            {blocks.map((blk, bIdx) => (
              <RenderBlockNode key={bIdx} block={blk} customMacros={customMacros} />
            ))}
          </React.Fragment>
        );
      })}
    </div>
  );
}
