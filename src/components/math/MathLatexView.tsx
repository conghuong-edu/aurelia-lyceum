'use client';

import React, { useMemo, useState } from 'react';
import katex from 'katex';
import type { QuestionAssetDraft } from '@/modules/latex-engine/types';
import { sanitizeSvgMarkup } from '@/modules/latex-engine/freeze-assets';
import { useAppContext } from '@/i18n/AppProviders';

interface Props {
  content: string;
  assets?: QuestionAssetDraft[];
  compact?: boolean;
}

function renderMathTextToHtml(segment: string): string {
  const tokenRegex = /(\$\$[\s\S]+?\$\$|\\\[[\s\S]+?\\\]|\$(?:\\.|[^$\\])+?\$|\\\([\s\S]+?\\\))/g;
  let result = '';
  let lastIdx = 0;
  let match: RegExpExecArray | null = tokenRegex.exec(segment);

  const escapeHtml = (str: string) =>
    str
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/\n/g, '<br />');

  while (match !== null) {
    result += escapeHtml(segment.slice(lastIdx, match.index));
    const token = match[0];
    let expr = token;
    let displayMode = false;

    if (token.startsWith('$$') && token.endsWith('$$')) {
      expr = token.slice(2, -2);
      displayMode = true;
    } else if (token.startsWith('\\[') && token.endsWith('\\]')) {
      expr = token.slice(2, -2);
      displayMode = true;
    } else if (token.startsWith('\\(') && token.endsWith('\\)')) {
      expr = token.slice(2, -2);
      displayMode = false;
    } else if (token.startsWith('$') && token.endsWith('$')) {
      expr = token.slice(1, -1);
      displayMode = false;
    }

    result += katex.renderToString(expr.trim(), {
      displayMode,
      throwOnError: false,
      strict: false,
    });
    lastIdx = match.index + token.length;
    match = tokenRegex.exec(segment);
  }

  result += escapeHtml(segment.slice(lastIdx));
  return result;
}

export function MathLatexView({ content, assets = [], compact = false }: Props) {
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
        return (
          <div
            key={idx}
            className="break-words"
            dangerouslySetInnerHTML={{ __html: renderMathTextToHtml(part) }}
          />
        );
      })}
    </div>
  );
}
