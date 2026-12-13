'use client';

import React from 'react';
import { MathLatexView } from '@/components/math/MathLatexView';

function stripRawStars(line: string): string {
  return line.replace(/\*\*/g, '').trim();
}

export function MythosFormattedMath({
  lines,
  fallbackText,
}: {
  lines?: string[];
  fallbackText?: string;
}) {
  const sourceLines =
    lines && lines.length > 0
      ? lines
      : (fallbackText ?? '')
          .split(/\r?\n/)
          .map((l) => l.trim())
          .filter(Boolean);

  return (
    <div className="space-y-2.5 text-[13px] leading-relaxed text-[#F1ECE1]/95">
      {sourceLines.map((raw, idx) => {
        const cleaned = stripRawStars(raw);
        if (!cleaned) return null;

        const isBullet = /^[-•]\s+/.test(cleaned);
        const isNumbered = /^\d+\.\s+/.test(cleaned);

        if (isBullet) {
          const body = cleaned.replace(/^[-•]\s+/, '');
          return (
            <div key={idx} className="flex items-start gap-2.5 pl-1">
              <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rotate-45 bg-[#E6C24A]" />
              <div className="min-w-0 flex-1">
                <MathLatexView content={body} compact richMode={false} />
              </div>
            </div>
          );
        }

        if (isNumbered) {
          const match = cleaned.match(/^(\d+)\.\s+(.*)$/);
          if (match) {
            return (
              <div key={idx} className="flex items-start gap-2.5">
                <span className="mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-[#E6C24A]/50 bg-[#E6C24A]/15 font-mono text-[11px] font-bold text-[#E6C24A]">
                  {match[1]}
                </span>
                <div className="min-w-0 flex-1">
                  <MathLatexView content={match[2]} compact richMode={false} />
                </div>
              </div>
            );
          }
        }

        return (
          <div key={idx}>
            <MathLatexView content={cleaned} compact richMode={false} />
          </div>
        );
      })}
    </div>
  );
}
