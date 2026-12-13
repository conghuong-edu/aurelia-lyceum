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
// 1. EXPAND SVG VISUALS LIBRARY (ALL GRAPHS & VARIATION TABLES FOR PAGES 5-14)
// ============================================================================
writeFile(
    'src/components/math/MathSvgVisuals.tsx',
    String.raw`'use client';

import React from 'react';

export function GreekScrollIcon({ className = 'h-4 w-4' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" className={className}>
      <path d="M7 4h11a2 2 0 0 1 2 2v1a2 2 0 0 1-2 2h-1v9a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-1a2 2 0 0 1 2-2h1V6a2 2 0 0 1 2-2Z" />
      <path d="M9.5 8.5h5M9.5 12h5M9.5 15.5h3.5" strokeLinecap="round" />
    </svg>
  );
}

export function GreekTempleIcon({ className = 'h-4 w-4' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" className={className}>
      <path d="M3 9 12 4l9 5H3Z" strokeLinejoin="round" />
      <path d="M5 20h14M6 9v9M10 9v9M14 9v9M18 9v9M4 18h16" strokeLinecap="round" />
    </svg>
  );
}

export function GreekTorchIcon({ className = 'h-4 w-4' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" className={className}>
      <path d="M12 3c1.8 1.9 2.8 3.6 2.2 5.4-.4 1.2-1.3 1.9-2.2 2.1-.9-.2-1.8-.9-2.2-2.1C9.2 6.6 10.2 4.9 12 3Z" />
      <path d="M8.5 11.5h7l-1.3 2.5h-4.4l-1.3-2.5Z" strokeLinejoin="round" />
      <path d="M10.5 14 11.3 21h1.4l.8-7" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function GreekLaurelIcon({ className = 'h-4 w-4' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" className={className}>
      <path d="M8 19c-3.5-2.2-5-5.8-4-10.5 1.7 1.4 3 3.2 3.5 5.4" strokeLinecap="round" />
      <path d="M16 19c3.5-2.2 5-5.8 4-10.5-1.7 1.4-3 3.2-3.5 5.4" strokeLinecap="round" />
      <path d="M7.5 19.5c2.8 1 6.2 1 9 0" strokeLinecap="round" />
      <circle cx="12" cy="11" r="2.2" />
    </svg>
  );
}

interface PlotConfig {
  title: string;
  xMin: number;
  xMax: number;
  yMin: number;
  yMax: number;
  xLabel?: string;
  yLabel?: string;
  fn: (x: number) => number | null;
  xTicks: number[];
  yTicks: number[];
  keyPoints?: Array<{ x: number; y: number; label: string; dx?: number; dy?: number; guide?: boolean }>;
  annotations?: Array<{ x: number; y: number; text: string; color?: string }>;
  horizontalAsymptote?: { y: number; label: string };
}

function FunctionPlotSvg({ config }: { config: PlotConfig }) {
  const W = 450;
  const H = 264;
  const padL = 42;
  const padR = 28;
  const padT = 26;
  const padB = 30;
  const plotW = W - padL - padR;
  const plotH = H - padT - padB;

  const toX = (x: number) => padL + ((x - config.xMin) / (config.xMax - config.xMin)) * plotW;
  const toY = (y: number) => padT + ((config.yMax - y) / (config.yMax - config.yMin)) * plotH;

  const segments: string[] = [];
  let current: string[] = [];
  const steps = 260;
  for (let i = 0; i <= steps; i++) {
    const x = config.xMin + (i / steps) * (config.xMax - config.xMin);
    const y = config.fn(x);
    if (y === null || !Number.isFinite(y) || y < config.yMin - 0.5 || y > config.yMax + 0.5) {
      if (current.length > 1) segments.push('M ' + current.join(' L '));
      current = [];
    } else {
      const clampedY = Math.max(config.yMin, Math.min(config.yMax, y));
      current.push(toX(x).toFixed(1) + ' ' + toY(clampedY).toFixed(1));
    }
  }
  if (current.length > 1) segments.push('M ' + current.join(' L '));

  const xAxisY = Math.max(padT, Math.min(H - padB, toY(0)));
  const yAxisX = Math.max(padL, Math.min(W - padR, toX(0)));

  return (
    <div className="space-y-1.5 rounded-xl border border-[#24324A] bg-[#08101C] p-3">
      <div className="text-[11px] font-semibold text-[#E6C24A]">{config.title}</div>
      <svg viewBox={'0 0 ' + W + ' ' + H} className="mx-auto w-full max-w-[470px] select-none">
        {config.xTicks.map((tx) => (
          <line
            key={'gx-' + tx}
            x1={toX(tx)}
            y1={padT}
            x2={toX(tx)}
            y2={H - padB}
            stroke="#1B2A42"
            strokeWidth="1"
          />
        ))}
        {config.yTicks.map((ty) => (
          <line
            key={'gy-' + ty}
            x1={padL}
            y1={toY(ty)}
            x2={W - padR}
            y2={toY(ty)}
            stroke="#1B2A42"
            strokeWidth="1"
          />
        ))}

        {/* Optional Horizontal Threshold / Asymptote */}
        {config.horizontalAsymptote && (
          <g>
            <line
              x1={padL}
              y1={toY(config.horizontalAsymptote.y)}
              x2={W - padR}
              y2={toY(config.horizontalAsymptote.y)}
              stroke="#34D399"
              strokeDasharray="5 4"
              strokeWidth="1.4"
            />
            <text
              x={W - padR - 4}
              y={toY(config.horizontalAsymptote.y) - 6}
              textAnchor="end"
              fill="#34D399"
              fontSize="10.5"
              fontWeight="600"
            >
              {config.horizontalAsymptote.label}
            </text>
          </g>
        )}

        {/* Axes */}
        <line x1={padL - 8} y1={xAxisY} x2={W - padR + 10} y2={xAxisY} stroke="#94A3B8" strokeWidth="1.4" />
        <polygon
          points={
            (W - padR + 13) + ',' + xAxisY + ' ' +
            (W - padR + 5) + ',' + (xAxisY - 4) + ' ' +
            (W - padR + 5) + ',' + (xAxisY + 4)
          }
          fill="#94A3B8"
        />
        <text x={W - padR + 14} y={xAxisY + 13} fill="#94A3B8" fontSize="11" fontStyle="italic">
          {config.xLabel ?? 'x'}
        </text>

        <line x1={yAxisX} y1={H - padB + 8} x2={yAxisX} y2={padT - 10} stroke="#94A3B8" strokeWidth="1.4" />
        <polygon
          points={
            yAxisX + ',' + (padT - 13) + ' ' +
            (yAxisX - 4) + ',' + (padT - 5) + ' ' +
            (yAxisX + 4) + ',' + (padT - 5)
          }
          fill="#94A3B8"
        />
        <text x={yAxisX + 8} y={padT - 5} fill="#94A3B8" fontSize="11" fontStyle="italic">
          {config.yLabel ?? 'y'}
        </text>
        <text x={yAxisX - 12} y={xAxisY + 13} fill="#94A3B8" fontSize="10">O</text>

        {/* Ticks */}
        {config.xTicks.filter((v) => v !== 0).map((tx) => (
          <g key={'tx-' + tx}>
            <line x1={toX(tx)} y1={xAxisY - 3} x2={toX(tx)} y2={xAxisY + 3} stroke="#94A3B8" strokeWidth="1.2" />
            <text x={toX(tx)} y={xAxisY + 14} textAnchor="middle" fill="#94A3B8" fontSize="10">{tx}</text>
          </g>
        ))}
        {config.yTicks.filter((v) => v !== 0).map((ty) => (
          <g key={'ty-' + ty}>
            <line x1={yAxisX - 3} y1={toY(ty)} x2={yAxisX + 3} y2={toY(ty)} stroke="#94A3B8" strokeWidth="1.2" />
            <text x={yAxisX - 7} y={toY(ty) + 3.5} textAnchor="end" fill="#94A3B8" fontSize="10">{ty}</text>
          </g>
        ))}

        {/* Curve */}
        {segments.map((d, idx) => (
          <path key={idx} d={d} fill="none" stroke="#E6C24A" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
        ))}

        {/* Key Points */}
        {(config.keyPoints ?? []).map((pt, idx) => (
          <g key={'kp-' + idx}>
            {pt.guide && (
              <>
                <line x1={toX(pt.x)} y1={toY(pt.y)} x2={toX(pt.x)} y2={xAxisY} stroke="#38BDF8" strokeDasharray="3 3" strokeWidth="1" />
                <line x1={toX(pt.x)} y1={toY(pt.y)} x2={yAxisX} y2={toY(pt.y)} stroke="#38BDF8" strokeDasharray="3 3" strokeWidth="1" />
              </>
            )}
            <circle cx={toX(pt.x)} cy={toY(pt.y)} r="4" fill="#38BDF8" stroke="#08101C" strokeWidth="1.4" />
            <text
              x={toX(pt.x) + (pt.dx ?? 7)}
              y={toY(pt.y) + (pt.dy ?? -7)}
              fill="#F1ECE1"
              fontSize="10.5"
              fontWeight="600"
            >
              {pt.label}
            </text>
          </g>
        ))}

        {/* Annotations */}
        {(config.annotations ?? []).map((ann, idx) => (
          <text
            key={'ann-' + idx}
            x={toX(ann.x)}
            y={toY(ann.y)}
            fill={ann.color ?? '#38BDF8'}
            fontSize="10.5"
            fontWeight="600"
          >
            {ann.text}
          </text>
        ))}
      </svg>
    </div>
  );
}

interface VariationCell {
  xLabel: string;
  dyMark?: '0' | '||' | '';
  yTop?: string;
  yBottom?: string;
  yMid?: string;
  yLeftTop?: string;
  yLeftBottom?: string;
  yRightTop?: string;
  yRightBottom?: string;
}

interface VariationInterval {
  sign: '+' | '-';
  trend: 'up' | 'down';
}

interface VariationTableConfig {
  title: string;
  points: VariationCell[];
  intervals: VariationInterval[];
}

function VariationTableSvg({ config }: { config: VariationTableConfig }) {
  const W = 520;
  const H = 152;
  const leftColW = 52;
  const row1H = 30;
  const row2H = 30;
  const yRowTop = row1H + row2H;
  const yRowH = H - yRowTop;

  const n = config.points.length;
  const usableW = W - leftColW - 36;
  const xs = config.points.map((_, idx) => leftColW + 18 + (idx / Math.max(1, n - 1)) * usableW);

  return (
    <div className="space-y-1.5 rounded-xl border border-[#24324A] bg-[#08101C] p-3">
      <div className="text-[11px] font-semibold text-sky-300">{config.title}</div>
      <svg viewBox={'0 0 ' + W + ' ' + H} className="mx-auto w-full max-w-[540px] select-none">
        <defs>
          <marker id="bbt-arrow" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto">
            <polygon points="0 0, 7 3.5, 0 7" fill="#E6C24A" />
          </marker>
        </defs>

        <rect x="1" y="1" width={W - 2} height={H - 2} rx="8" fill="#0B1320" stroke="#2E4161" strokeWidth="1.2" />
        <line x1={leftColW} y1="1" x2={leftColW} y2={H - 1} stroke="#2E4161" strokeWidth="1.2" />
        <line x1="1" y1={row1H} x2={W - 1} y2={row1H} stroke="#2E4161" strokeWidth="1.2" />
        <line x1="1" y1={yRowTop} x2={W - 1} y2={yRowTop} stroke="#2E4161" strokeWidth="1.2" />

        <text x={leftColW / 2} y="20" textAnchor="middle" fill="#F1ECE1" fontSize="13" fontStyle="italic">x</text>
        <text x={leftColW / 2} y={row1H + 20} textAnchor="middle" fill="#F1ECE1" fontSize="13" fontStyle="italic">y&#39;</text>
        <text x={leftColW / 2} y={yRowTop + yRowH / 2 + 4} textAnchor="middle" fill="#F1ECE1" fontSize="13" fontStyle="italic">y</text>

        {config.points.map((pt, idx) => {
          const cx = xs[idx];
          const isBar = pt.dyMark === '||';
          return (
            <g key={'col-' + idx}>
              <text x={cx} y="20" textAnchor="middle" fill="#F1ECE1" fontSize="12" fontWeight="600">
                {pt.xLabel}
              </text>

              {pt.dyMark === '0' && (
                <text x={cx} y={row1H + 20} textAnchor="middle" fill="#38BDF8" fontSize="12" fontWeight="700">
                  0
                </text>
              )}

              {isBar && (
                <>
                  <line x1={cx - 2.5} y1={row1H + 2} x2={cx - 2.5} y2={H - 4} stroke="#F87171" strokeWidth="1.4" />
                  <line x1={cx + 2.5} y1={row1H + 2} x2={cx + 2.5} y2={H - 4} stroke="#F87171" strokeWidth="1.4" />
                </>
              )}

              {pt.yTop && (
                <text x={cx} y={yRowTop + 20} textAnchor="middle" fill="#E6C24A" fontSize="12" fontWeight="600">
                  {pt.yTop}
                </text>
              )}
              {pt.yBottom && (
                <text x={cx} y={H - 12} textAnchor="middle" fill="#E6C24A" fontSize="12" fontWeight="600">
                  {pt.yBottom}
                </text>
              )}
              {pt.yMid && (
                <text x={cx} y={yRowTop + yRowH / 2 + 4} textAnchor="middle" fill="#E6C24A" fontSize="12" fontWeight="600">
                  {pt.yMid}
                </text>
              )}
              {pt.yLeftTop && (
                <text x={cx - 18} y={yRowTop + 20} textAnchor="middle" fill="#E6C24A" fontSize="11.5">
                  {pt.yLeftTop}
                </text>
              )}
              {pt.yLeftBottom && (
                <text x={cx - 18} y={H - 12} textAnchor="middle" fill="#E6C24A" fontSize="11.5">
                  {pt.yLeftBottom}
                </text>
              )}
              {pt.yRightTop && (
                <text x={cx + 18} y={yRowTop + 20} textAnchor="middle" fill="#E6C24A" fontSize="11.5">
                  {pt.yRightTop}
                </text>
              )}
              {pt.yRightBottom && (
                <text x={cx + 18} y={H - 12} textAnchor="middle" fill="#E6C24A" fontSize="11.5">
                  {pt.yRightBottom}
                </text>
              )}
            </g>
          );
        })}

        {config.intervals.map((iv, idx) => {
          const x1 = xs[idx];
          const x2 = xs[idx + 1];
          const midX = (x1 + x2) / 2;
          const leftPt = config.points[idx];
          const rightPt = config.points[idx + 1];
          const padLeft = leftPt?.dyMark === '||' ? 32 : 18;
          const padRight = rightPt?.dyMark === '||' ? 32 : 18;
          const startX = x1 + padLeft;
          const endX = x2 - padRight;
          const startY = iv.trend === 'up' ? H - 18 : yRowTop + 24;
          const endY = iv.trend === 'up' ? yRowTop + 24 : H - 18;

          return (
            <g key={'iv-' + idx}>
              <text
                x={midX}
                y={row1H + 20}
                textAnchor="middle"
                fill={iv.sign === '+' ? '#34D399' : '#FB7185'}
                fontSize="14"
                fontWeight="700"
              >
                {iv.sign}
              </text>
              <line
                x1={startX}
                y1={startY}
                x2={endX}
                y2={endY}
                stroke="#E6C24A"
                strokeWidth="1.8"
                markerEnd="url(#bbt-arrow)"
              />
            </g>
          );
        })}
      </svg>
    </div>
  );
}

function MotionAxisSvg() {
  return (
    <div className="space-y-1.5 rounded-xl border border-[#24324A] bg-[#08101C] p-3">
      <div className="text-[11px] font-semibold text-[#E6C24A]">Hình 1.1 · Mô phỏng trục chuyển động của chất điểm s(t)</div>
      <svg viewBox="0 0 460 95" className="mx-auto w-full max-w-[460px] select-none">
        <defs>
          <marker id="axis-arr" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto">
            <polygon points="0 0, 8 4, 0 8" fill="#94A3B8" />
          </marker>
          <marker id="vel-right" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto">
            <polygon points="0 0, 7 3.5, 0 7" fill="#34D399" />
          </marker>
          <marker id="vel-left" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto">
            <polygon points="0 0, 7 3.5, 0 7" fill="#FB7185" />
          </marker>
        </defs>
        <line x1="30" y1="54" x2="430" y2="54" stroke="#94A3B8" strokeWidth="1.8" markerEnd="url(#axis-arr)" />
        <line x1="120" y1="47" x2="120" y2="61" stroke="#F1ECE1" strokeWidth="1.8" />
        <text x="120" y="78" textAnchor="middle" fill="#F1ECE1" fontSize="12" fontWeight="600">O</text>
        <circle cx="275" cy="54" r="6" fill="#38BDF8" stroke="#08101C" strokeWidth="1.5" />
        <text x="275" y="78" textAnchor="middle" fill="#38BDF8" fontSize="12" fontWeight="700">s(t)</text>
        <line x1="150" y1="26" x2="235" y2="26" stroke="#34D399" strokeWidth="2" markerEnd="url(#vel-right)" />
        <text x="192" y="18" textAnchor="middle" fill="#34D399" fontSize="10.5" fontWeight="600">Sang phải: v(t) &gt; 0</text>
        <line x1="375" y1="26" x2="295" y2="26" stroke="#FB7185" strokeWidth="2" markerEnd="url(#vel-left)" />
        <text x="335" y="18" textAnchor="middle" fill="#FB7185" fontSize="10.5" fontWeight="600">Sang trái: v(t) &lt; 0</text>
      </svg>
    </div>
  );
}

/**
 * Faithful SVG reconstruction of Hình 1.13 (SGK Tr.14):
 * Graph of derivative y = f'(x) crossing Ox at 0, 2, 4, 6.
 */
function DerivativeGraph113Svg() {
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

  // Smooth cubic bezier segments matching Hình 1.13 exact roots (0, 2, 4, 6)
  const dCurve = [
    'M ' + toX(0).toFixed(1) + ' ' + toY(0).toFixed(1),
    'C ' + toX(0.45).toFixed(1) + ' ' + toY(-1.35).toFixed(1) + ', ' + toX(1.55).toFixed(1) + ' ' + toY(-1.35).toFixed(1) + ', ' + toX(2).toFixed(1) + ' ' + toY(0).toFixed(1),
    'C ' + toX(2.45).toFixed(1) + ' ' + toY(1.95).toFixed(1) + ', ' + toX(3.55).toFixed(1) + ' ' + toY(1.95).toFixed(1) + ', ' + toX(4).toFixed(1) + ' ' + toY(0).toFixed(1),
    'C ' + toX(4.45).toFixed(1) + ' ' + toY(-2.35).toFixed(1) + ', ' + toX(5.55).toFixed(1) + ' ' + toY(-2.35).toFixed(1) + ', ' + toX(6).toFixed(1) + ' ' + toY(0).toFixed(1),
    'C ' + toX(6.45).toFixed(1) + ' ' + toY(2.15).toFixed(1) + ', ' + toX(7.15).toFixed(1) + ' ' + toY(1.8).toFixed(1) + ', ' + toX(7.7).toFixed(1) + ' ' + toY(1.3).toFixed(1),
    'C ' + toX(8.1).toFixed(1) + ' ' + toY(1.0).toFixed(1) + ', ' + toX(8.45).toFixed(1) + ' ' + toY(1.85).toFixed(1) + ', ' + toX(8.75).toFixed(1) + ' ' + toY(2.65).toFixed(1),
  ].join(' ');

  return (
    <div className="space-y-3">
      <div className="space-y-1.5 rounded-xl border border-[#24324A] bg-[#08101C] p-3">
        <div className="text-[11px] font-semibold text-[#E6C24A]">
          Hình 1.13 · Đồ thị của đạo hàm bậc nhất y = f&#39;(x) (SGK Tr.14)
        </div>
        <svg viewBox={'0 0 ' + W + ' ' + H} className="mx-auto w-full max-w-[490px] select-none">
          {/* Sign bands */}
          <rect x={toX(2)} y={padT} width={toX(4) - toX(2)} height={axisY - padT} fill="#34D399" fillOpacity="0.08" />
          <rect x={toX(6)} y={padT} width={toX(8.8) - toX(6)} height={axisY - padT} fill="#34D399" fillOpacity="0.08" />
          <rect x={toX(0)} y={axisY} width={toX(2) - toX(0)} height={H - padB - axisY} fill="#FB7185" fillOpacity="0.08" />
          <rect x={toX(4)} y={axisY} width={toX(6) - toX(4)} height={H - padB - axisY} fill="#FB7185" fillOpacity="0.08" />

          {/* Axes */}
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

          {/* Crossing points */}
          {[2, 4, 6].map((rx) => (
            <circle key={rx} cx={toX(rx)} cy={axisY} r="4" fill="#38BDF8" stroke="#08101C" strokeWidth="1.5" />
          ))}

          {/* Labels */}
          <text x={toX(3)} y={toY(1.95)} textAnchor="middle" fill="#38BDF8" fontSize="11.5" fontWeight="700">y = f&#39;(x)</text>
          <text x={toX(1)} y={toY(-1.55)} textAnchor="middle" fill="#FB7185" fontSize="10">f&#39;(x) &lt; 0</text>
          <text x={toX(3)} y={toY(0.65)} textAnchor="middle" fill="#34D399" fontSize="10">f&#39;(x) &gt; 0</text>
          <text x={toX(5)} y={toY(-2.15)} textAnchor="middle" fill="#FB7185" fontSize="10">f&#39;(x) &lt; 0</text>
          <text x={toX(7.4)} y={toY(0.65)} textAnchor="middle" fill="#34D399" fontSize="10">f&#39;(x) &gt; 0</text>
        </svg>
      </div>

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
    </div>
  );
}

export function MathSvgVisual({ visualId }: { visualId: string }) {
  switch (visualId) {
    case 'g12-b1-h12-parabola':
      return (
        <FunctionPlotSvg
          config={{
            title: 'Hình 1.2 · Đồ thị hàm số y = x² (dựng trực tiếp bằng SVG)',
            xMin: -3.2,
            xMax: 3.2,
            yMin: -0.8,
            yMax: 4.8,
            fn: (x) => x * x,
            xTicks: [-3, -2, -1, 0, 1, 2, 3],
            yTicks: [1, 2, 3, 4],
            keyPoints: [{ x: 0, y: 0, label: 'Đỉnh O(0; 0)', dx: 8, dy: 14 }],
            annotations: [
              { x: -2.6, y: 3.6, text: 'Nghịch biến', color: '#FB7185' },
              { x: 1.5, y: 3.6, text: 'Đồng biến', color: '#34D399' },
            ],
          }}
        />
      );

    case 'g12-b1-h14-abs':
      return (
        <FunctionPlotSvg
          config={{
            title: 'Hình 1.4 · Đồ thị hàm số y = |x|',
            xMin: -3.5,
            xMax: 3.5,
            yMin: -0.8,
            yMax: 3.8,
            fn: (x) => Math.abs(x),
            xTicks: [-3, -2, -1, 0, 1, 2, 3],
            yTicks: [1, 2, 3],
            keyPoints: [{ x: 0, y: 0, label: 'CT O(0; 0)', dx: 8, dy: 14 }],
            annotations: [
              { x: -2.8, y: 2.9, text: 'Đi xuống (NB)', color: '#FB7185' },
              { x: 1.4, y: 2.9, text: 'Đi lên (ĐB)', color: '#34D399' },
            ],
          }}
        />
      );

    case 'g12-b1-h15-cubic':
      return (
        <FunctionPlotSvg
          config={{
            title: 'Hình 1.5 · Đồ thị hàm số y = x³ - 3x² + 2',
            xMin: -2.2,
            xMax: 3.2,
            yMin: -2.8,
            yMax: 3.0,
            fn: (x) => x * x * x - 3 * x * x + 2,
            xTicks: [-2, -1, 0, 1, 2, 3],
            yTicks: [-2, -1, 1, 2],
            keyPoints: [
              { x: 0, y: 2, label: 'CĐ(0; 2)', dx: 8, dy: -6 },
              { x: 2, y: -2, label: 'CT(2; -2)', dx: 8, dy: 12, guide: true },
            ],
          }}
        />
      );

    case 'g12-b1-bbt-vd2':
      return (
        <VariationTableSvg
          config={{
            title: 'Bảng biến thiên Ví dụ 2 · y = x² - 4x + 2',
            points: [
              { xLabel: '-∞', yTop: '+∞' },
              { xLabel: '2', dyMark: '0', yBottom: '-2' },
              { xLabel: '+∞', yTop: '+∞' },
            ],
            intervals: [
              { sign: '-', trend: 'down' },
              { sign: '+', trend: 'up' },
            ],
          }}
        />
      );

    case 'g12-b1-bbt-vd3':
      return (
        <VariationTableSvg
          config={{
            title: 'Bảng biến thiên Ví dụ 3 · y = (x² - 2x + 5) / (x - 1)',
            points: [
              { xLabel: '-∞', yBottom: '-∞' },
              { xLabel: '-1', dyMark: '0', yTop: '-4' },
              { xLabel: '1', dyMark: '||', yLeftBottom: '-∞', yRightTop: '+∞' },
              { xLabel: '3', dyMark: '0', yBottom: '4' },
              { xLabel: '+∞', yTop: '+∞' },
            ],
            intervals: [
              { sign: '+', trend: 'up' },
              { sign: '-', trend: 'down' },
              { sign: '-', trend: 'down' },
              { sign: '+', trend: 'up' },
            ],
          }}
        />
      );

    case 'g12-b1-bbt-vd4':
      return (
        <VariationTableSvg
          config={{
            title: 'Bảng biến thiên Ví dụ 4 · y = (x - 2) / (x + 1)',
            points: [
              { xLabel: '-∞', yBottom: '1' },
              { xLabel: '-1', dyMark: '||', yLeftTop: '+∞', yRightBottom: '-∞' },
              { xLabel: '+∞', yTop: '1' },
            ],
            intervals: [
              { sign: '+', trend: 'up' },
              { sign: '+', trend: 'up' },
            ],
          }}
        />
      );

    case 'g12-b1-motion-h11':
      return (
        <div className="space-y-3">
          <MotionAxisSvg />
          <VariationTableSvg
            config={{
              title: 'Bảng xét dấu vận tốc v(t) = 3t² - 18t + 15 trên [0; +∞)',
              points: [
                { xLabel: '0', yBottom: '0' },
                { xLabel: '1', dyMark: '0', yTop: '7' },
                { xLabel: '5', dyMark: '0', yBottom: '-25' },
                { xLabel: '+∞', yTop: '+∞' },
              ],
              intervals: [
                { sign: '+', trend: 'up' },
                { sign: '-', trend: 'down' },
                { sign: '+', trend: 'up' },
              ],
            }}
          />
        </div>
      );

    case 'g12-b1-h17-extrema':
      return (
        <div className="space-y-3">
          <FunctionPlotSvg
            config={{
              title: 'Hình 1.7 · Đồ thị hàm số y = x³ + 3x² - 4',
              xMin: -3.5,
              xMax: 1.8,
              yMin: -4.8,
              yMax: 1.5,
              fn: (x) => x * x * x + 3 * x * x - 4,
              xTicks: [-3, -2, -1, 0, 1],
              yTicks: [-4, -3, -2, -1, 1],
              keyPoints: [
                { x: -2, y: 0, label: 'CĐ(-2; 0)', dx: -26, dy: -10 },
                { x: 0, y: -4, label: 'CT(0; -4)', dx: 8, dy: 4 },
              ],
            }}
          />
          <VariationTableSvg
            config={{
              title: 'Bảng biến thiên hoàn chỉnh HĐ4 · y = x³ + 3x² - 4',
              points: [
                { xLabel: '-∞', yBottom: '-∞' },
                { xLabel: '-2', dyMark: '0', yTop: '0' },
                { xLabel: '0', dyMark: '0', yBottom: '-4' },
                { xLabel: '+∞', yTop: '+∞' },
              ],
              intervals: [
                { sign: '+', trend: 'up' },
                { sign: '-', trend: 'down' },
                { sign: '+', trend: 'up' },
              ],
            }}
          />
        </div>
      );

    case 'g12-b1-intro-extrema-wave':
      return (
        <FunctionPlotSvg
          config={{
            title: 'Tổng quan Chương I · Nhận diện trực quan Tăng / Giảm và Cực đại / Cực tiểu',
            xMin: -2.4,
            xMax: 3.4,
            yMin: -2.6,
            yMax: 1.8,
            fn: (x) => 0.28 * Math.pow(x - 0.3, 4) - 1.35 * Math.pow(x - 0.3, 2) - 0.4 * (x - 0.3) + 0.35,
            xTicks: [-2, -1, 0, 1, 2, 3],
            yTicks: [-2, -1, 1],
            keyPoints: [
              { x: -1.12, y: -0.95, label: 'Điểm cực tiểu', dx: -36, dy: 16, guide: true },
              { x: 0.15, y: 0.38, label: 'Điểm cực đại', dx: -16, dy: -10, guide: true },
              { x: 1.92, y: -2.18, label: 'Điểm cực tiểu', dx: -28, dy: 16, guide: true },
            ],
            annotations: [
              { x: -2.1, y: 0.8, text: 'Giảm', color: '#FB7185' },
              { x: -0.65, y: -0.35, text: 'Tăng', color: '#34D399' },
              { x: 1.05, y: -0.65, text: 'Giảm', color: '#FB7185' },
              { x: 2.55, y: -0.65, text: 'Tăng', color: '#34D399' },
            ],
          }}
        />
      );

    case 'g12-b1-h18-quartic':
      return (
        <FunctionPlotSvg
          config={{
            title: 'Hình 1.8 · Ví dụ 5 (SGK Tr.10) — Đồ thị y = f(x) (dạng x⁴ - 2x² + 3)',
            xMin: -2.6,
            xMax: 2.6,
            yMin: -0.6,
            yMax: 7.4,
            fn: (x) => x * x * x * x - 2 * x * x + 3,
            xTicks: [-2, -1, 0, 1, 2],
            yTicks: [1, 2, 3, 4, 5, 6, 7],
            keyPoints: [
              { x: -1, y: 2, label: 'CT(-1; 2)', dx: -44, dy: 16, guide: true },
              { x: 0, y: 3, label: 'CĐ(0; 3)', dx: 8, dy: -8 },
              { x: 1, y: 2, label: 'CT(1; 2)', dx: 8, dy: 16, guide: true },
            ],
          }}
        />
      );

    case 'g12-b1-h19-cubic':
      return (
        <FunctionPlotSvg
          config={{
            title: 'Hình 1.9 · Luyện tập 4 (SGK Tr.10) — Đồ thị y = f(x) (dạng x³ - 3x + 3)',
            xMin: -2.6,
            xMax: 2.6,
            yMin: -1.0,
            yMax: 6.6,
            fn: (x) => x * x * x - 3 * x + 3,
            xTicks: [-2, -1, 0, 1, 2],
            yTicks: [1, 2, 3, 4, 5, 6],
            keyPoints: [
              { x: -1, y: 5, label: 'CĐ(-1; 5)', dx: -40, dy: -10, guide: true },
              { x: 1, y: 1, label: 'CT(1; 1)', dx: 8, dy: 14, guide: true },
            ],
          }}
        />
      );

    case 'g12-b1-h111-112-bt11':
      return (
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          <FunctionPlotSvg
            config={{
              title: 'Hình 1.11 · y = x³ - (3/2)x²',
              xMin: -1.2,
              xMax: 2.3,
              yMin: -1.3,
              yMax: 2.5,
              fn: (x) => x * x * x - 1.5 * x * x,
              xTicks: [-1, 0, 1, 2],
              yTicks: [-1, 1, 2],
              keyPoints: [
                { x: 0, y: 0, label: 'CĐ(0; 0)', dx: -44, dy: -8 },
                { x: 1, y: -0.5, label: 'CT(1; -1/2)', dx: 6, dy: 14, guide: true },
              ],
            }}
          />
          <FunctionPlotSvg
            config={{
              title: 'Hình 1.12 · y = ∛((x² - 4)²)',
              xMin: -3.2,
              xMax: 3.2,
              yMin: -0.8,
              yMax: 3.6,
              fn: (x) => Math.cbrt(Math.pow(x * x - 4, 2)),
              xTicks: [-3, -2, -1, 0, 1, 2, 3],
              yTicks: [1, 2, 3],
              keyPoints: [
                { x: -2, y: 0, label: 'CT(-2; 0)', dx: -24, dy: 16 },
                { x: 0, y: Math.cbrt(16), label: 'CĐ(0; ∛16)', dx: 8, dy: -8 },
                { x: 2, y: 0, label: 'CT(2; 0)', dx: -16, dy: 16 },
              ],
            }}
          />
        </div>
      );

    case 'g12-b1-h110-xcubed':
      return (
        <FunctionPlotSvg
          config={{
            title: "Hình 1.10 · y = x³ có f'(0) = 0 nhưng không đổi dấu → Không có cực trị",
            xMin: -2.4,
            xMax: 2.4,
            yMin: -2.6,
            yMax: 2.8,
            fn: (x) => x * x * x,
            xTicks: [-2, -1, 0, 1, 2],
            yTicks: [-2, -1, 1, 2],
            keyPoints: [{ x: 0, y: 0, label: 'O(0; 0) không là cực trị', dx: 10, dy: 14 }],
            annotations: [
              { x: -2.0, y: -1.4, text: "f'(x) > 0", color: '#34D399' },
              { x: 1.1, y: 1.8, text: "f'(x) > 0", color: '#34D399' },
            ],
          }}
        />
      );

    case 'g12-b1-bbt-vd6':
      return (
        <VariationTableSvg
          config={{
            title: 'Bảng biến thiên Ví dụ 6 (SGK Tr.11) · y = x³ - 6x² + 9x + 30',
            points: [
              { xLabel: '-∞', yBottom: '-∞' },
              { xLabel: '1', dyMark: '0', yTop: '34' },
              { xLabel: '3', dyMark: '0', yBottom: '30' },
              { xLabel: '+∞', yTop: '+∞' },
            ],
            intervals: [
              { sign: '+', trend: 'up' },
              { sign: '-', trend: 'down' },
              { sign: '+', trend: 'up' },
            ],
          }}
        />
      );

    case 'g12-b1-bbt-vd7':
      return (
        <VariationTableSvg
          config={{
            title: 'Bảng biến thiên Ví dụ 7 (SGK Tr.12) · y = (x² - 2x + 9) / (x - 2)',
            points: [
              { xLabel: '-∞', yBottom: '-∞' },
              { xLabel: '-1', dyMark: '0', yTop: '-4' },
              { xLabel: '2', dyMark: '||', yLeftBottom: '-∞', yRightTop: '+∞' },
              { xLabel: '5', dyMark: '0', yBottom: '8' },
              { xLabel: '+∞', yTop: '+∞' },
            ],
            intervals: [
              { sign: '+', trend: 'up' },
              { sign: '-', trend: 'down' },
              { sign: '-', trend: 'down' },
              { sign: '+', trend: 'up' },
            ],
          }}
        />
      );

    case 'g12-b1-bbt-vd8':
      return (
        <VariationTableSvg
          config={{
            title: 'Bảng biến thiên Ví dụ 8 (SGK Tr.12) · y = (x + 1) / (x - 1) — Không có cực trị',
            points: [
              { xLabel: '-∞', yTop: '1' },
              { xLabel: '1', dyMark: '||', yLeftBottom: '-∞', yRightTop: '+∞' },
              { xLabel: '+∞', yBottom: '1' },
            ],
            intervals: [
              { sign: '-', trend: 'down' },
              { sign: '-', trend: 'down' },
            ],
          }}
        />
      );

    case 'g12-b1-h113-fprime':
      return <DerivativeGraph113Svg />;

    case 'g12-b1-vd2-projectile':
      return (
        <FunctionPlotSvg
          config={{
            title: 'Vận dụng 2 (SGK Tr.12) · Quỹ đạo độ cao h(t) = 2 + 24,5t - 4,9t²',
            xMin: -0.3,
            xMax: 5.5,
            yMin: -2,
            yMax: 38,
            xLabel: 't (s)',
            yLabel: 'h (m)',
            fn: (t) => (t >= 0 ? 2 + 24.5 * t - 4.9 * t * t : null),
            xTicks: [0, 1, 2, 3, 4, 5],
            yTicks: [10, 20, 30],
            keyPoints: [
              { x: 0, y: 2, label: 'h(0) = 2 m', dx: 8, dy: 4 },
              { x: 2.5, y: 32.625, label: 'Đỉnh (2,5 s; 32,625 m)', dx: -48, dy: -10, guide: true },
            ],
          }}
        />
      );

    case 'g12-b1-b15-population':
      return (
        <FunctionPlotSvg
          config={{
            title: 'Bài 1.5 (SGK Tr.13) · Dân số thị trấn N(t) = (25t + 10) / (t + 5) (nghìn người)',
            xMin: -2,
            xMax: 50,
            yMin: -2,
            yMax: 30,
            xLabel: 't (năm)',
            yLabel: 'N(t)',
            fn: (t) => (t >= 0 ? (25 * t + 10) / (t + 5) : null),
            xTicks: [0, 10, 15, 20, 30, 40, 50],
            yTicks: [5, 10, 15, 20, 25],
            horizontalAsymptote: { y: 25, label: 'Ngưỡng tiệm cận N = 25 (nghìn người)' },
            keyPoints: [
              { x: 0, y: 2, label: 'Năm 2000: 2 nghìn', dx: 8, dy: 2 },
              { x: 15, y: 19.25, label: 'Năm 2015: 19,25 nghìn', dx: 8, dy: 14, guide: true },
            ],
          }}
        />
      );

    case 'g12-b1-b19-logistic':
      return (
        <FunctionPlotSvg
          config={{
            title: "Bài 1.9 (SGK Tr.14) · Tốc độ bán hàng v(t) = f'(t) = 25000·e⁻ᵗ / (1 + 5e⁻ᵗ)²",
            xMin: -0.3,
            xMax: 6.2,
            yMin: -120,
            yMax: 1500,
            xLabel: 't (năm)',
            yLabel: "f'(t)",
            fn: (t) => {
              if (t < 0) return null;
              const e = Math.exp(-t);
              return (25000 * e) / Math.pow(1 + 5 * e, 2);
            },
            xTicks: [0, 1, 2, 3, 4, 5, 6],
            yTicks: [500, 1000, 1250],
            keyPoints: [
              {
                x: Math.log(5),
                y: 1250,
                label: 'Cực đại (ln 5 ≈ 1,61 năm; 1250 sp/năm)',
                dx: 10,
                dy: -8,
                guide: true,
              },
            ],
          }}
        />
      );

    default:
      return null;
  }
}
`
);

// ============================================================================
// 2. DEDICATED MODULE FOR FULL GRADE 12 LESSON 1 (6 PROBLEM TYPES + CHALLENGE)
// ============================================================================
writeFile(
    'src/modules/knowledge-tree/grade12-ch1-lesson1.ts',
    String.raw`import type {
  ChallengeSpec,
  LearningPathUnit,
  PracticeItem,
} from './learning-path-engine';

export function buildGrade12Lesson1Units(): LearningPathUnit[] {
  // ---------------- DẠNG 1 ----------------
  const d1Practices: PracticeItem[] = [
    {
      id: 'g12-b1-d1-p1',
      label: 'Luyện tập 1 (SGK Tr.6)',
      prompt: 'Quan sát đồ thị hàm số $y = x^3 - 3x^2 + 2$ (Hình 1.5, đạt cực đại tại $(0; 2)$ và cực tiểu tại $(2; -2)$). Hàm số nghịch biến trên khoảng nào?',
      options: ['$(0; 2)$', '$(-\\infty; 0)$', '$(2; +\\infty)$', '$(-2; 2)$'],
      correctIndex: 0,
      explanation: 'Trên khoảng $(0; 2)$, đồ thị đi xuống từ $(0; 2)$ đến $(2; -2)$ nên hàm số nghịch biến trên $(0; 2)$.',
    },
    {
      id: 'g12-b1-d1-p2',
      label: 'HĐ2 (SGK Tr.7)',
      prompt: 'Xét hàm số $y = -x$ khi $x < -1$; $y = 1$ khi $-1 \\le x \\le 1$; $y = x$ khi $x > 1$. Khẳng định nào đúng trên khoảng $(-1; 1)$?',
      options: [
        "Hàm số không đổi ($y = 1$) và có đạo hàm $y' = 0$",
        'Hàm số đồng biến trên $(-1; 1)$',
        'Hàm số nghịch biến trên $(-1; 1)$',
        'Hàm số không có đạo hàm trên $(-1; 1)$',
      ],
      correctIndex: 0,
      explanation: "Trên $(-1; 1)$, đồ thị là đoạn thẳng nằm ngang $y = 1$ nên hàm số không đổi và $y' = 0$.",
    },
  ];

  // ---------------- DẠNG 2 ----------------
  const d2Practices: PracticeItem[] = [
    {
      id: 'g12-b1-d2-p1',
      label: 'Luyện tập 2 (SGK Tr.7)',
      prompt: 'Tìm khoảng đồng biến của hàm số $y = -x^2 + 2x + 3$.',
      options: ['$(-\\infty; 1)$', '$(1; +\\infty)$', '$(-1; 3)$', '$(-\\infty; 2)$'],
      correctIndex: 0,
      explanation: "Ta có $y' = -2x + 2 > 0 \\Leftrightarrow x < 1$, nên hàm số đồng biến trên $(-\\infty; 1)$.",
    },
    {
      id: 'g12-b1-d2-p2',
      label: 'Luyện tập 3a (SGK Tr.9)',
      prompt: 'Tìm khoảng nghịch biến của hàm số $y = \\frac{1}{3}x^3 + 3x^2 + 5x + 2$.',
      options: ['$(-5; -1)$', '$(-\\infty; -5)$', '$(-1; +\\infty)$', '$(1; 5)$'],
      correctIndex: 0,
      explanation: "Ta có $y' = x^2 + 6x + 5 = (x + 1)(x + 5) < 0 \\Leftrightarrow -5 < x < -1$.",
    },
    {
      id: 'g12-b1-d2-p3',
      label: 'Luyện tập 3b (SGK Tr.9)',
      prompt: 'Hàm số $y = \\frac{-x^2 + 5x - 7}{x - 2}$ đồng biến trên các khoảng nào sau đây?',
      options: [
        '$(1; 2)$ và $(2; 3)$',
        '$(1; 3)$',
        '$(-\\infty; 1)$ và $(3; +\\infty)$',
        '$(-\\infty; 2)$ và $(2; +\\infty)$',
      ],
      correctIndex: 0,
      explanation: "TXĐ $\\mathbb{R}\\setminus\\{2\\}$. $y' = \\frac{-x^2 + 4x - 3}{(x - 2)^2} > 0 \\Leftrightarrow 1 < x < 3, x \\neq 2$. Do đó hàm số đồng biến trên $(1; 2)$ và $(2; 3)$.",
    },
  ];

  // ---------------- DẠNG 3 ----------------
  const d3Practices: PracticeItem[] = [
    {
      id: 'g12-b1-d3-p1',
      label: 'HĐ4 (SGK Tr.9)',
      prompt: 'Quan sát đồ thị hàm số $y = x^3 + 3x^2 - 4$ (Hình 1.7). Giá trị cực tiểu của hàm số bằng bao nhiêu?',
      options: ['$-4$', '$0$', '$-2$', '$(0; -4)$'],
      correctIndex: 0,
      explanation: 'Hàm số đạt cực tiểu tại $x = 0$ và giá trị cực tiểu của hàm số là $y_{\\text{CT}} = f(0) = -4$.',
    },
    {
      id: 'g12-b1-d3-p2',
      label: 'Bài 1.1b (SGK Tr.13)',
      prompt: 'Quan sát Hình 1.12 là đồ thị của hàm số $y = \\sqrt[3]{(x^2 - 4)^2}$. Hàm số có bao nhiêu điểm cực tiểu?',
      options: ['$2$ điểm cực tiểu ($x = -2$ và $x = 2$)', '$1$ điểm cực tiểu ($x = 0$)', '$0$ điểm cực tiểu vì không có đạo hàm tại $\\pm 2$', '$3$ điểm cực tiểu'],
      correctIndex: 0,
      explanation: 'Tại $x = \\pm 2$ hàm số vẫn liên tục và $f(x) > f(\\pm 2) = 0$ trong lân cận, nên $x = -2$ và $x = 2$ vẫn là $2$ điểm cực tiểu dù đạo hàm không tồn tại tại đó.',
    },
    {
      id: 'g12-b1-d3-p3',
      label: 'Bài 1.8 (SGK Tr.14)',
      prompt: 'Với hàm số $y = |x|$, khẳng định nào sau đây là đúng tại $x = 0$?',
      options: [
        'Hàm số không có đạo hàm tại $x = 0$ nhưng vẫn đạt cực tiểu tại $x = 0$',
        'Hàm số có đạo hàm $f\'(0) = 0$ và đạt cực tiểu tại $x = 0$',
        'Hàm số không đạt cực trị tại $x = 0$ vì không có đạo hàm',
        'Hàm số đạt cực đại tại $x = 0$',
      ],
      correctIndex: 0,
      explanation: 'Giới hạn đạo hàm bên phải là $1$, bên trái là $-1$ nên không tồn tại $f\'(0)$; tuy nhiên $|x| > 0 = f(0)$ với mọi $x \\neq 0$ nên $x = 0$ là điểm cực tiểu.',
    },
  ];

  // ---------------- DẠNG 4 ----------------
  const d4Practices: PracticeItem[] = [
    {
      id: 'g12-b1-d4-p1',
      label: 'HĐ5 (SGK Tr.10)',
      prompt: 'Hàm số $y = \\frac{1}{3}x^3 - 3x^2 + 8x + 1$ đạt cực đại và cực tiểu lần lượt tại:',
      options: [
        'Cực đại tại $x = 2$, cực tiểu tại $x = 4$',
        'Cực đại tại $x = 4$, cực tiểu tại $x = 2$',
        'Cực đại tại $x = -2$, cực tiểu tại $x = -4$',
        'Hàm số không có cực trị',
      ],
      correctIndex: 0,
      explanation: "Ta có $y' = x^2 - 6x + 8 = (x - 2)(x - 4)$. Đạo hàm đổi dấu $+$ sang $-$ qua $x = 2$ (CĐ) và $-$ sang $+$ qua $x = 4$ (CT).",
    },
    {
      id: 'g12-b1-d4-p2',
      label: 'Luyện tập 5a (SGK Tr.12)',
      prompt: 'Tìm số điểm cực trị và giá trị cực đại của hàm số $y = x^4 - 3x^2 + 1$.',
      options: [
        '$3$ điểm cực trị; giá trị cực đại $y_{\\text{CĐ}} = 1$',
        '$1$ điểm cực trị; giá trị cực đại $y_{\\text{CĐ}} = 1$',
        '$3$ điểm cực trị; giá trị cực đại $y_{\\text{CĐ}} = -\\frac{5}{4}$',
        '$2$ điểm cực trị; giá trị cực đại $y_{\\text{CĐ}} = 0$',
      ],
      correctIndex: 0,
      explanation: "Ta có $y' = 4x^3 - 6x = 2x(2x^2 - 3) = 0 \\Leftrightarrow x = 0$ hoặc $x = \\pm\\frac{\\sqrt{6}}{2}$. Hàm đạt CĐ tại $x = 0$ ($y_{\\text{CĐ}} = 1$) và CT tại $x = \\pm\\frac{\\sqrt{6}}{2}$ ($y_{\\text{CT}} = -\\frac{5}{4}$).",
    },
    {
      id: 'g12-b1-d4-p3',
      label: 'Luyện tập 5b (SGK Tr.12)',
      prompt: 'Hàm số $y = \\frac{-x^2 + 2x - 1}{x + 2}$ đạt cực đại tại điểm nào?',
      options: ['$x = 1$ (với $y_{\\text{CĐ}} = 0$)', '$x = -5$ (với $y_{\\text{CĐ}} = 12$)', '$x = -2$', 'Hàm số không có cực đại'],
      correctIndex: 0,
      explanation: "TXĐ $\\mathbb{R}\\setminus\\{-2\\}$. $y' = \\frac{-x^2 - 4x + 5}{(x + 2)^2} = 0 \\Leftrightarrow x = -5$ (CT, $y = 12$) hoặc $x = 1$ (CĐ, $y = 0$).",
    },
    {
      id: 'g12-b1-d4-p4',
      label: 'Bài 1.7d (SGK Tr.14)',
      prompt: 'Tìm cực trị của hàm số $y = \\sqrt{4x - 2x^2}$.',
      options: [
        'Đạt cực đại tại $x = 1$ với $y_{\\text{CĐ}} = \\sqrt{2}$, không có cực tiểu',
        'Đạt cực tiểu tại $x = 1$ với $y_{\\text{CT}} = \\sqrt{2}$',
        'Đạt cực đại tại $x = 2$ và cực tiểu tại $x = 0$',
        'Hàm số không có cực trị trên $[0; 2]$',
      ],
      correctIndex: 0,
      explanation: "TXĐ $[0; 2]$. Với $x \\in (0; 2)$, $y' = \\frac{2 - 2x}{\\sqrt{4x - 2x^2}} = 0 \\Leftrightarrow x = 1$. Đạo hàm đổi dấu $+$ sang $-$ qua $x = 1$ nên đạt CĐ tại $x = 1$ ($y_{\\text{CĐ}} = \\sqrt{2}$).",
    },
  ];

  // ---------------- DẠNG 5 ----------------
  const d5Practices: PracticeItem[] = [
    {
      id: 'g12-b1-d5-p1',
      label: 'Bài 1.6a (SGK Tr.14)',
      prompt: 'Cho đồ thị đạo hàm $y = f\'(x)$ như Hình 1.13 (cắt trục $Ox$ tại $0; 2; 4; 6$; nằm trên $Ox$ trên $(2; 4)$ và $(6; +\\infty)$). Hàm số $f(x)$ đồng biến trên những khoảng nào?',
      options: [
        '$(2; 4)$ và $(6; +\\infty)$',
        '$(0; 2)$ và $(4; 6)$',
        '$(1; 3)$ và $(5; 7)$',
        '$(2; 6)$',
      ],
      correctIndex: 0,
      explanation: "Hàm số $f(x)$ đồng biến trên các khoảng mà đồ thị $y = f'(x)$ nằm phía trên trục hoành $Ox$ (tức $f'(x) > 0$), đó là $(2; 4)$ và $(6; +\\infty)$.",
    },
    {
      id: 'g12-b1-d5-p2',
      label: 'Bài 1.6b (SGK Tr.14)',
      prompt: 'Từ đồ thị đạo hàm $y = f\'(x)$ ở Hình 1.13, hàm số $f(x)$ đạt cực đại và cực tiểu tại các điểm nào trên $(0; +\\infty)$?',
      options: [
        'Cực đại tại $x = 4$; cực tiểu tại $x = 2$ và $x = 6$',
        'Cực đại tại $x = 3$; cực tiểu tại $x = 1$ và $x = 5$',
        'Cực đại tại $x = 2$ và $x = 6$; cực tiểu tại $x = 4$',
        'Chỉ có $1$ cực đại tại $x = 4$ và $1$ cực tiểu tại $x = 2$',
      ],
      correctIndex: 0,
      explanation: "Tại $x = 4$, $f'(x)$ đổi dấu từ $+$ sang $-$ nên $x = 4$ là điểm cực đại. Tại $x = 2$ và $x = 6$, $f'(x)$ đổi dấu từ $-$ sang $+$ nên là hai điểm cực tiểu.",
    },
  ];

  // ---------------- DẠNG 6 ----------------
  const d6Practices: PracticeItem[] = [
    {
      id: 'g12-b1-d6-p1',
      label: 'Vận dụng 2 (SGK Tr.12)',
      prompt: 'Một vật phóng thẳng đứng lên trên có độ cao $h(t) = 2 + 24{,}5t - 4{,}9t^2$ (mét, $t \\ge 0$ giây). Tại thời điểm nào vật đạt độ cao lớn nhất?',
      options: [
        '$t = 2{,}5$ giây (độ cao $32{,}625$ m)',
        '$t = 5$ giây (độ cao $2$ m)',
        '$t = 2$ giây (độ cao $31{,}4$ m)',
        '$t = 3$ giây (độ cao $31{,}4$ m)',
      ],
      correctIndex: 0,
      explanation: "Vận tốc $h'(t) = 24{,}5 - 9{,}8t = 0 \\Leftrightarrow t = 2{,}5$. Vì $h'(t)$ đổi dấu từ $+$ sang $-$ qua $t = 2{,}5$, vật đạt độ cao lớn nhất $h(2{,}5) = 32{,}625$ m tại $t = 2{,}5$ giây.",
    },
    {
      id: 'g12-b1-d6-p2',
      label: 'Bài 1.5 (SGK Tr.13)',
      prompt: 'Số dân thị trấn sau $t$ năm kể từ năm 2000 là $N(t) = \\frac{25t + 10}{t + 5}$ (nghìn người, $t \\ge 0$). Số dân năm 2015 và ngưỡng giới hạn dân số là:',
      options: [
        'Năm 2015: $19{,}25$ nghìn người; luôn tăng nhưng không vượt quá $25$ nghìn người',
        'Năm 2015: $20$ nghìn người; không vượt quá $30$ nghìn người',
        'Năm 2015: $19{,}25$ nghìn người; tăng vô hạn khi $t \\to +\\infty$',
        'Năm 2015: $2$ nghìn người; không vượt quá $25$ nghìn người',
      ],
      correctIndex: 0,
      explanation: "Năm 2015 ứng với $t = 15 \\Rightarrow N(15) = \\frac{385}{20} = 19{,}25$ nghìn người. Vì $N'(t) = \\frac{115}{(t+5)^2} > 0$ và $\\lim_{t \\to +\\infty} N(t) = 25$, dân số luôn tăng nhưng bị chặn dưới $25$ nghìn người.",
    },
    {
      id: 'g12-b1-d6-p3',
      label: 'Bài 1.9 (SGK Tr.14)',
      prompt: 'Doanh số sản phẩm mới tuân theo quy luật logistic $f(t) = \\frac{5000}{1 + 5e^{-t}}$ ($t \\ge 0$, năm). Sau bao nhiêu năm thì tốc độ bán hàng $f\'(t)$ đạt giá trị lớn nhất?',
      options: [
        '$t = \\ln 5 \\approx 1{,}61$ năm',
        '$t = 5$ năm',
        '$t = \\ln 2 \\approx 0{,}69$ năm',
        '$t = 1$ năm',
      ],
      correctIndex: 0,
      explanation: "Ta có $f'(t) = \\frac{25000 e^{-t}}{(1 + 5e^{-t})^2}$ và $f''(t) = \\frac{25000 e^{-t}(5e^{-t} - 1)}{(1 + 5e^{-t})^3} = 0 \\Leftrightarrow 5e^{-t} = 1 \\Leftrightarrow t = \\ln 5 \\approx 1{,}61$ năm.",
    },
  ];

  const unit1: LearningPathUnit = {
    id: 'c12-b1-d1',
    problemTypeTitle: 'Dạng 1: Nhận biết tính đơn điệu qua đồ thị và định nghĩa',
    theoryContent: 'Định nghĩa đồng biến, nghịch biến trên tập K và cách đọc đồ thị hàm số.',
    methodSections: [
      {
        heading: '1. Định nghĩa tính đơn điệu trên khoảng, đoạn hoặc nửa khoảng K',
        lines: [
          'Giả sử $K$ là một khoảng, một đoạn hoặc một nửa khoảng và $y = f(x)$ là hàm số xác định trên $K$.',
          '- Hàm số $y = f(x)$ gọi là đồng biến trên $K$ nếu $\\forall x_1, x_2 \\in K,\\; x_1 < x_2 \\Rightarrow f(x_1) < f(x_2)$.',
          '- Hàm số $y = f(x)$ gọi là nghịch biến trên $K$ nếu $\\forall x_1, x_2 \\in K,\\; x_1 < x_2 \\Rightarrow f(x_1) > f(x_2)$.',
        ],
        calloutTitle: 'Chú ý hình học & quy ước (SGK Tr.6)',
        calloutLines: [
          '- Nếu hàm số đồng biến trên $K$ thì đồ thị đi lên từ trái sang phải.',
          '- Nếu hàm số nghịch biến trên $K$ thì đồ thị đi xuống từ trái sang phải.',
          '- Khi xét tính đơn điệu mà không chỉ rõ tập $K$ thì hiểu là xét trên tập xác định của hàm số.',
        ],
      },
    ],
    workedExample: 'Xem 3 ví dụ minh họa kèm đồ thị SVG dựng trực tiếp.',
    examples: [
      {
        id: 'g12-b1-d1-ex1',
        label: 'Ví dụ 1 · HĐ1 (Tr.6)',
        title: 'Đọc khoảng đơn điệu từ đồ thị parabol $y = x^2$',
        prompt: 'Quan sát đồ thị hàm số $y = x^2$ (Hình 1.2). Xác định khoảng đồng biến và khoảng nghịch biến của hàm số.',
        solutionLines: [
          '1. Tập xác định của hàm số là $\\mathbb{R}$.',
          '2. Trên khoảng $(-\\infty; 0)$, đồ thị đi xuống từ trái sang phải nên hàm số nghịch biến trên $(-\\infty; 0)$.',
          '3. Trên khoảng $(0; +\\infty)$, đồ thị đi lên từ trái sang phải nên hàm số đồng biến trên $(0; +\\infty)$.',
        ],
        svgVisualId: 'g12-b1-h12-parabola',
      },
      {
        id: 'g12-b1-d1-ex2',
        label: 'Ví dụ 2 · VD1 SGK (Tr.6)',
        title: 'Xét tính đơn điệu của hàm trị tuyệt đối $y = |x|$',
        prompt: 'Hình 1.4 là đồ thị của hàm số $y = f(x) = |x|$. Hãy tìm các khoảng đồng biến, khoảng nghịch biến của hàm số.',
        solutionLines: [
          '1. Tập xác định của hàm số là $\\mathbb{R}$.',
          '2. Nhánh bên phải trục tung đi lên $\\Rightarrow$ hàm số đồng biến trên $(0; +\\infty)$.',
          '3. Nhánh bên trái trục tung đi xuống $\\Rightarrow$ hàm số nghịch biến trên $(-\\infty; 0)$.',
        ],
        svgVisualId: 'g12-b1-h14-abs',
      },
      {
        id: 'g12-b1-d1-ex3',
        label: 'Ví dụ 3 · Luyện tập 1 (Tr.6)',
        title: 'Đọc khoảng đơn điệu hàm bậc ba $y = x^3 - 3x^2 + 2$',
        prompt: 'Hình 1.5 là đồ thị của hàm số $y = x^3 - 3x^2 + 2$. Hãy tìm các khoảng đồng biến và khoảng nghịch biến của hàm số.',
        solutionLines: [
          '1. Đọc hoành độ hai điểm đổi chiều: $x = 0$ (tại đỉnh $(0; 2)$) và $x = 2$ (tại đáy $(2; -2)$).',
          '2. Đồ thị đi lên trên $(-\\infty; 0)$ và $(2; +\\infty)$ $\\Rightarrow$ hàm số đồng biến trên $(-\\infty; 0)$ và $(2; +\\infty)$.',
          '3. Đồ thị đi xuống trên $(0; 2)$ $\\Rightarrow$ hàm số nghịch biến trên $(0; 2)$.',
        ],
        svgVisualId: 'g12-b1-h15-cubic',
      },
    ],
    videoUrl: '',
    practice: d1Practices[0],
    practices: d1Practices,
  };

  const unit2: LearningPathUnit = {
    id: 'c12-b1-d2',
    problemTypeTitle: 'Dạng 2: Xét tính đơn điệu bằng đạo hàm và Bảng biến thiên',
    theoryContent: 'Định lý dấu đạo hàm và quy trình 4 bước lập bảng biến thiên.',
    methodSections: [
      {
        heading: '1. Mối liên hệ giữa tính đơn điệu và dấu của đạo hàm (SGK Tr.7)',
        lines: [
          'Cho hàm số $y = f(x)$ có đạo hàm trên khoảng $K$:',
          "- Nếu $f'(x) > 0$ với mọi $x \\in K$ thì hàm số $f(x)$ đồng biến trên khoảng $K$.",
          "- Nếu $f'(x) < 0$ với mọi $x \\in K$ thì hàm số $f(x)$ nghịch biến trên khoảng $K$.",
        ],
        calloutTitle: 'Chú ý mở rộng quan trọng',
        calloutLines: [
          "- Nếu $f'(x) \\ge 0$ (hoặc $f'(x) \\le 0$) với mọi $x \\in K$ và $f'(x) = 0$ chỉ tại một số hữu hạn điểm của $K$ thì hàm số vẫn đồng biến (hoặc nghịch biến) trên $K$.",
          "- Nếu $f'(x) = 0$ với mọi $x \\in K$ thì hàm số không đổi (hàm hằng) trên $K$.",
        ],
      },
      {
        heading: '2. Quy trình 4 bước xét tính đơn điệu bằng Bảng biến thiên (SGK Tr.8)',
        lines: [
          '1. Tìm tập xác định $D$ của hàm số.',
          "2. Tính đạo hàm $f'(x)$. Tìm các điểm $x_i$ mà tại đó đạo hàm bằng $0$ hoặc không tồn tại.",
          "3. Sắp xếp các điểm $x_i$ theo thứ tự tăng dần và lập bảng biến thiên (ghi dấu $y'$ và mũi tên chiều biến thiên của $y$).",
          '4. Kết luận các khoảng đồng biến, nghịch biến (không gộp hai khoảng rời nhau bằng dấu hợp $\\cup$).',
        ],
      },
    ],
    workedExample: 'Xem 4 ví dụ minh họa chuẩn SGK gồm hàm đa thức, phân thức và bài toán chuyển động.',
    examples: [
      {
        id: 'g12-b1-d2-ex1',
        label: 'Ví dụ 1 · VD2 SGK (Tr.7)',
        title: 'Hàm đa thức bậc hai $y = x^2 - 4x + 2$',
        prompt: 'Tìm các khoảng đồng biến, khoảng nghịch biến của hàm số $y = x^2 - 4x + 2$.',
        solutionLines: [
          '1. Tập xác định của hàm số là $\\mathbb{R}$.',
          "2. Đạo hàm: $y' = 2x - 4$. Ta có $y' = 0 \\Leftrightarrow x = 2$.",
          "3. Xét dấu: $y' > 0$ với $x \\in (2; +\\infty)$; $y' < 0$ với $x \\in (-\\infty; 2)$.",
          '4. Kết luận: Hàm số đồng biến trên $(2; +\\infty)$ và nghịch biến trên $(-\\infty; 2)$.',
        ],
        svgVisualId: 'g12-b1-bbt-vd2',
      },
      {
        id: 'g12-b1-d2-ex2',
        label: 'Ví dụ 2 · VD3 SGK (Tr.8)',
        title: 'Hàm phân thức bậc hai trên bậc nhất $y = \\frac{x^2 - 2x + 5}{x - 1}$',
        prompt: 'Tìm các khoảng đơn điệu của hàm số $y = \\frac{x^2 - 2x + 5}{x - 1}$.',
        solutionLines: [
          '1. Tập xác định: $D = \\mathbb{R} \\setminus \\{1\\}$.',
          "2. Đạo hàm: $y' = \\frac{(2x - 2)(x - 1) - (x^2 - 2x + 5)}{(x - 1)^2} = \\frac{x^2 - 2x - 3}{(x - 1)^2}$.",
          "3. Giải $y' = 0 \\Leftrightarrow x = -1$ hoặc $x = 3$. Tính $y(-1) = -4$, $y(3) = 4$.",
          '4. Kết luận: Đồng biến trên $(-\\infty; -1)$ và $(3; +\\infty)$; nghịch biến trên $(-1; 1)$ và $(1; 3)$.',
        ],
        svgVisualId: 'g12-b1-bbt-vd3',
      },
      {
        id: 'g12-b1-d2-ex3',
        label: 'Ví dụ 3 · VD4 SGK (Tr.8)',
        title: 'Xét chiều biến thiên hàm nhất biến $y = \\frac{x - 2}{x + 1}$',
        prompt: 'Xét chiều biến thiên của hàm số $y = \\frac{x - 2}{x + 1}$.',
        solutionLines: [
          '1. Tập xác định: $D = \\mathbb{R} \\setminus \\{-1\\}$.',
          "2. Đạo hàm: $y' = \\frac{3}{(x + 1)^2} > 0$ với mọi $x \\neq -1$.",
          '3. Kết luận: Hàm số đồng biến trên các khoảng $(-\\infty; -1)$ và $(-1; +\\infty)$.',
        ],
        svgVisualId: 'g12-b1-bbt-vd4',
      },
      {
        id: 'g12-b1-d2-ex4',
        label: 'Ví dụ 4 · Vận dụng 1 (Tr.5 & 9)',
        title: 'Bài toán chuyển động thực tế $s(t) = t^3 - 9t^2 + 15t$',
        prompt: 'Chất điểm chuyển động trên trục số nằm ngang với vị trí $s(t) = t^3 - 9t^2 + 15t$ ($t \\ge 0$). Trong khoảng thời gian nào chất điểm chuyển động sang phải, sang trái?',
        solutionLines: [
          "1. Vận tốc tại thời điểm $t$ là $v(t) = s'(t) = 3t^2 - 18t + 15$.",
          '2. Giải $v(t) = 0 \\Leftrightarrow t = 1$ hoặc $t = 5$ (thỏa $t \\ge 0$).',
          '3. Chất điểm chuyển động sang phải ($v(t) > 0$) khi $t \\in [0; 1)$ và $(5; +\\infty)$; sang trái ($v(t) < 0$) khi $t \\in (1; 5)$.',
        ],
        svgVisualId: 'g12-b1-motion-h11',
        needsIllustration: true,
        illustrationHint: 'Dán thêm ảnh minh họa chuyển động thực tế (Ctrl + V) nếu muốn.',
      },
    ],
    videoUrl: '',
    practice: d2Practices[0],
    practices: d2Practices,
  };

  const unit3: LearningPathUnit = {
    id: 'c12-b1-d3',
    problemTypeTitle: 'Dạng 3: Nhận biết khái niệm cực trị & đọc cực trị từ đồ thị y = f(x)',
    theoryContent: 'Định nghĩa điểm cực đại, cực tiểu và đọc cực trị trực tiếp từ đồ thị.',
    methodSections: [
      {
        heading: '1. Định nghĩa cực đại, cực tiểu của hàm số (SGK Tr.9)',
        lines: [
          'Cho hàm số $y = f(x)$ xác định và liên tục trên khoảng $(a; b)$ và điểm $x_0 \\in (a; b)$:',
          '- Nếu tồn tại $h > 0$ sao cho $f(x) < f(x_0)$ với mọi $x \\in (x_0 - h; x_0 + h) \\subset (a; b), x \\neq x_0$ thì hàm số đạt cực đại tại $x_0$.',
          '- Nếu tồn tại $h > 0$ sao cho $f(x) > f(x_0)$ với mọi $x \\in (x_0 - h; x_0 + h) \\subset (a; b), x \\neq x_0$ thì hàm số đạt cực tiểu tại $x_0$.',
        ],
        calloutTitle: 'Phân biệt chính xác 3 thuật ngữ cực trị (rất hay nhầm khi thi)',
        calloutLines: [
          '- Điểm cực đại / cực tiểu của hàm số: là hoành độ $x_0$.',
          '- Giá trị cực đại / cực tiểu của hàm số: là tung độ $y_{\\text{CĐ}} = f(x_0)$ hoặc $y_{\\text{CT}} = f(x_0)$.',
          '- Điểm cực đại / cực tiểu của đồ thị hàm số: là cặp tọa độ $M_0(x_0; f(x_0))$.',
          '- Lưu ý: Hàm số vẫn có thể đạt cực trị tại điểm không có đạo hàm (điểm nhọn) như $y = |x|$ tại $x = 0$ hoặc $y = \\sqrt[3]{(x^2-4)^2}$ tại $x = \\pm 2$.',
        ],
      },
    ],
    workedExample: 'Xem 4 ví dụ đọc cực trị từ đồ thị chuẩn SGK (HĐ4, Ví dụ 5, Luyện tập 4, Bài 1.1).',
    examples: [
      {
        id: 'g12-b1-d3-ex1',
        label: 'Ví dụ 1 · HĐ4 (Tr.9)',
        title: 'Hoàn thiện Bảng biến thiên và đọc cực trị hàm $y = x^3 + 3x^2 - 4$',
        prompt: 'Quan sát đồ thị hàm số $y = x^3 + 3x^2 - 4$ (Hình 1.7). Xét dấu đạo hàm và xác định điểm cực đại, điểm cực tiểu.',
        solutionLines: [
          "1. Đạo hàm $y' = 3x^2 + 6x = 3x(x + 2) = 0 \\Leftrightarrow x = -2$ hoặc $x = 0$.",
          '2. Hàm số đạt cực đại tại $x = -2$ với $y_{\\text{CĐ}} = 0$; điểm cực đại của đồ thị là $(-2; 0)$.',
          '3. Hàm số đạt cực tiểu tại $x = 0$ với $y_{\\text{CT}} = -4$; điểm cực tiểu của đồ thị là $(0; -4)$.',
        ],
        svgVisualId: 'g12-b1-h17-extrema',
      },
      {
        id: 'g12-b1-d3-ex2',
        label: 'Ví dụ 2 · VD5 SGK (Tr.10)',
        title: 'Đọc 3 điểm cực trị từ đồ thị Hình 1.8',
        prompt: 'Hình 1.8 là đồ thị của hàm số $y = f(x)$. Hãy tìm các cực trị của hàm số.',
        solutionLines: [
          '1. Tại $x = -1$, đồ thị tạo đáy thấp cục bộ: hàm số đạt cực tiểu tại $x = -1$ và $y_{\\text{CT}} = y(-1) = 2$.',
          '2. Tại $x = 0$, đồ thị tạo đỉnh cao cục bộ: hàm số đạt cực đại tại $x = 0$ và $y_{\\text{CĐ}} = y(0) = 3$.',
          '3. Tại $x = 1$, đồ thị tạo đáy thấp cục bộ: hàm số đạt cực tiểu tại $x = 1$ và $y_{\\text{CT}} = y(1) = 2$.',
        ],
        svgVisualId: 'g12-b1-h18-quartic',
      },
      {
        id: 'g12-b1-d3-ex3',
        label: 'Ví dụ 3 · Luyện tập 4 (Tr.10)',
        title: 'Tìm cực trị từ đồ thị Hình 1.9',
        prompt: 'Hình 1.9 là đồ thị của hàm số $y = f(x)$. Hãy tìm các cực trị của hàm số.',
        solutionLines: [
          '1. Quan sát đỉnh nhô cao nhất cục bộ tại hoành độ $x = -1$: hàm số đạt cực đại tại $x = -1$ với $y_{\\text{CĐ}} = 5$.',
          '2. Quan sát đáy thấp cục bộ tại hoành độ $x = 1$: hàm số đạt cực tiểu tại $x = 1$ với $y_{\\text{CT}} = 1$.',
        ],
        svgVisualId: 'g12-b1-h19-cubic',
      },
      {
        id: 'g12-b1-d3-ex4',
        label: 'Ví dụ 4 · Bài 1.1 (Tr.13)',
        title: 'Đọc đơn điệu & cực trị hai đồ thị Hình 1.11 và Hình 1.12',
        prompt: 'Quan sát Hình 1.11 ($y = x^3 - \\frac{3}{2}x^2$) và Hình 1.12 ($y = \\sqrt[3]{(x^2-4)^2}$). Xác định khoảng đơn điệu và cực trị của từng hàm số.',
        solutionLines: [
          '1. Hình 1.11: Đồng biến trên $(-\\infty; 0)$ và $(1; +\\infty)$, nghịch biến trên $(0; 1)$; CĐ tại $x = 0$ ($y = 0$), CT tại $x = 1$ ($y = -\\frac{1}{2}$).',
          '2. Hình 1.12: Nghịch biến trên $(-\\infty; -2)$ và $(0; 2)$, đồng biến trên $(-2; 0)$ và $(2; +\\infty)$; CĐ tại $x = 0$ ($y = \\sqrt[3]{16}$), CT tại hai điểm nhọn $x = -2$ và $x = 2$ ($y = 0$).',
        ],
        svgVisualId: 'g12-b1-h111-112-bt11',
      },
    ],
    videoUrl: '',
    practice: d3Practices[0],
    practices: d3Practices,
  };

  const unit4: LearningPathUnit = {
    id: 'c12-b1-d4',
    problemTypeTitle: 'Dạng 4: Tìm cực trị của hàm số bằng đạo hàm và Bảng biến thiên',
    theoryContent: 'Định lý đổi dấu đạo hàm và quy trình 4 bước tìm cực trị hàm số.',
    methodSections: [
      {
        heading: '1. Dấu hiệu nhận biết cực trị qua sự đổi dấu của đạo hàm (SGK Tr.10–11)',
        lines: [
          'Giả sử hàm số $y = f(x)$ liên tục trên khoảng $(a; b)$ chứa $x_0$ và có đạo hàm trên $(a; x_0)$ và $(x_0; b)$:',
          "- Nếu $f'(x) < 0$ trên $(a; x_0)$ và $f'(x) > 0$ trên $(x_0; b)$ (đổi dấu $-$ sang $+$) thì $x_0$ là điểm cực tiểu của hàm số.",
          "- Nếu $f'(x) > 0$ trên $(a; x_0)$ và $f'(x) < 0$ trên $(x_0; b)$ (đổi dấu $+$ sang $-$) thì $x_0$ là điểm cực đại của hàm số.",
        ],
        calloutTitle: 'Cảnh báo bẫy nghiệm kép (SGK Tr.11)',
        calloutLines: [
          "- Nếu $f'(x_0) = 0$ nhưng $f'(x)$ không đổi dấu khi $x$ đi qua $x_0$ thì $x_0$ KHÔNG phải là điểm cực trị (ví dụ $y = x^3$ tại $x = 0$).",
          '- Điểm cực trị chỉ có thể xảy ra tại nơi $f\'(x) = 0$ hoặc $f\'(x)$ không xác định nhưng hàm số $f(x)$ vẫn liên tục tại đó.',
        ],
      },
      {
        heading: '2. Quy trình 4 bước tìm cực trị của hàm số y = f(x)',
        lines: [
          '1. Tìm tập xác định $D$ của hàm số.',
          "2. Tính đạo hàm $f'(x)$. Tìm các điểm mà tại đó $f'(x) = 0$ hoặc $f'(x)$ không tồn tại.",
          '3. Lập bảng biến thiên của hàm số.',
          '4. Từ sự đổi dấu của $f\'(x)$ trên bảng biến thiên, kết luận điểm cực đại, giá trị cực đại, điểm cực tiểu, giá trị cực tiểu.',
        ],
      },
    ],
    workedExample: 'Xem 4 ví dụ chuẩn SGK Trang 11–12: đa thức bậc 3, phản ví dụ x³, phân thức bậc 2/1 và hàm nhất biến.',
    examples: [
      {
        id: 'g12-b1-d4-ex1',
        label: 'Ví dụ 1 · VD6 SGK (Tr.11)',
        title: 'Tìm cực trị hàm đa thức bậc ba $y = x^3 - 6x^2 + 9x + 30$',
        prompt: 'Tìm cực trị của hàm số $y = x^3 - 6x^2 + 9x + 30$.',
        solutionLines: [
          '1. Tập xác định của hàm số là $\\mathbb{R}$.',
          "2. Đạo hàm: $y' = 3x^2 - 12x + 9$; giải $y' = 0 \\Leftrightarrow x = 1$ hoặc $x = 3$.",
          '3. Tính giá trị tại hai điểm tới hạn: $y(1) = 34$, $y(3) = 30$ và lập bảng biến thiên.',
          '4. Kết luận: Hàm số đạt cực đại tại $x = 1$ ($y_{\\text{CĐ}} = 34$) và đạt cực tiểu tại $x = 3$ ($y_{\\text{CT}} = 30$).',
        ],
        svgVisualId: 'g12-b1-bbt-vd6',
      },
      {
        id: 'g12-b1-d4-ex2',
        label: 'Ví dụ 2 · Hình 1.10 (Tr.11)',
        title: "Phản ví dụ kinh điển: $y = x^3$ có $f'(0) = 0$ nhưng không có cực trị",
        prompt: "Giải thích vì sao hàm số $y = f(x) = x^3$ có $f'(0) = 0$ nhưng $x = 0$ không phải là điểm cực trị.",
        solutionLines: [
          "1. Đạo hàm $f'(x) = 3x^2 \\ge 0$ với mọi $x \\in \\mathbb{R}$, và $f'(x) = 0 \\Leftrightarrow x = 0$.",
          "2. Khi $x$ đi qua $0$, dấu của $f'(x)$ là $+$ sang $+$ (không đổi dấu).",
          '3. Đồ thị đi lên liên tục qua gốc $O(0; 0)$ nên hàm số đồng biến trên $\\mathbb{R}$ và không có cực trị.',
        ],
        svgVisualId: 'g12-b1-h110-xcubed',
      },
      {
        id: 'g12-b1-d4-ex3',
        label: 'Ví dụ 3 · VD7 SGK (Tr.12)',
        title: 'Tìm cực trị hàm phân thức $y = \\frac{x^2 - 2x + 9}{x - 2}$',
        prompt: 'Tìm cực trị của hàm số $y = \\frac{x^2 - 2x + 9}{x - 2}$.',
        solutionLines: [
          '1. Tập xác định: $D = \\mathbb{R} \\setminus \\{2\\}$.',
          "2. Đạo hàm: $y' = \\frac{(2x - 2)(x - 2) - (x^2 - 2x + 9)}{(x - 2)^2} = \\frac{x^2 - 4x - 5}{(x - 2)^2}$.",
          "3. Giải $y' = 0 \\Leftrightarrow x = -1$ hoặc $x = 5$. Tính $y(-1) = -4$, $y(5) = 8$.",
          '4. Kết luận: Đạt cực đại tại $x = -1$ ($y_{\\text{CĐ}} = -4$) và đạt cực tiểu tại $x = 5$ ($y_{\\text{CT}} = 8$). Chú ý ở hàm phân thức này $y_{\\text{CĐ}} = -4 < y_{\\text{CT}} = 8$ là hoàn toàn bình thường.',
        ],
        svgVisualId: 'g12-b1-bbt-vd7',
      },
      {
        id: 'g12-b1-d4-ex4',
        label: 'Ví dụ 4 · VD8 SGK (Tr.12)',
        title: 'Hàm nhất biến $y = \\frac{x + 1}{x - 1}$ không có cực trị',
        prompt: 'Tìm cực trị của hàm số $y = \\frac{x + 1}{x - 1}$.',
        solutionLines: [
          '1. Tập xác định: $D = \\mathbb{R} \\setminus \\{1\\}$.',
          "2. Đạo hàm: $y' = \\frac{(x - 1) - (x + 1)}{(x - 1)^2} = \\frac{-2}{(x - 1)^2} < 0$ với mọi $x \\neq 1$.",
          '3. Đạo hàm luôn âm trên hai khoảng xác định, không đổi dấu nên hàm số không có cực trị.',
        ],
        svgVisualId: 'g12-b1-bbt-vd8',
      },
    ],
    videoUrl: '',
    practice: d4Practices[0],
    practices: d4Practices,
  };

  const unit5: LearningPathUnit = {
    id: 'c12-b1-d5',
    problemTypeTitle: "Dạng 5: Đọc tính đơn điệu và cực trị từ đồ thị đạo hàm y = f'(x)",
    theoryContent: "Quy tắc đọc dấu của f'(x) theo vị trí so với trục hoành Ox để suy ra chiều biến thiên và cực trị của f(x).",
    methodSections: [
      {
        heading: "1. Quy tắc vàng khi đề bài cho đồ thị đạo hàm y = f'(x) (Bài 1.6, Tr.14)",
        lines: [
          "KHÔNG nhìn dáng đi lên/đi xuống của đường cong $y = f'(x)$, mà chỉ nhìn vị trí của đường cong so với trục hoành $Ox$:",
          "- Khoảng nào đồ thị $y = f'(x)$ nằm PHÍA TRÊN trục $Ox$ $\\Rightarrow f'(x) > 0 \\Rightarrow$ hàm số $f(x)$ đồng biến.",
          "- Khoảng nào đồ thị $y = f'(x)$ nằm PHÍA DƯỚI trục $Ox$ $\\Rightarrow f'(x) < 0 \\Rightarrow$ hàm số $f(x)$ nghịch biến.",
        ],
        calloutTitle: 'Xác định nhanh cực trị của f(x) tại giao điểm với trục Ox',
        calloutLines: [
          "- Đồ thị $y = f'(x)$ cắt trục $Ox$ đi từ TRÊN xuống DƯỚI ($+$ sang $-$) tại $x_0$ $\\Rightarrow x_0$ là điểm cực đại của $f(x)$.",
          "- Đồ thị $y = f'(x)$ cắt trục $Ox$ đi từ DƯỚI lên TRÊN ($-$ sang $+$) tại $x_0$ $\\Rightarrow x_0$ là điểm cực tiểu của $f(x)$.",
          "- Nếu đồ thị $y = f'(x)$ chỉ tiếp xúc trục $Ox$ rồi bật ngược lại (không cắt xuyên qua) $\\Rightarrow$ không đổi dấu $\\Rightarrow$ không phải điểm cực trị.",
        ],
      },
    ],
    workedExample: 'Phân tích trọn vẹn Bài 1.6 (Hình 1.13 SGK Tr.14) kèm Bảng biến thiên suy ra.',
    examples: [
      {
        id: 'g12-b1-d5-ex1',
        label: 'Ví dụ 1 · Bài 1.6 (Tr.14)',
        title: "Đọc khoảng đồng biến và cực trị của f(x) từ đồ thị y = f'(x) (Hình 1.13)",
        prompt: "Đồ thị của đạo hàm bậc nhất $y = f'(x)$ của hàm số $f(x)$ được cho trong Hình 1.13. a) Hàm số $f(x)$ đồng biến trên những khoảng nào? b) Tại giá trị nào của $x$ thì $f(x)$ có cực đại hoặc cực tiểu?",
        solutionLines: [
          "1. Xác định các giao điểm cắt ngang trục hoành của đồ thị $y = f'(x)$ trên $(0; +\\infty)$: $x = 2$, $x = 4$, $x = 6$.",
          "2. Xét dấu $f'(x)$ theo vị trí trên/dưới trục $Ox$: $f'(x) < 0$ trên $(0; 2)$ và $(4; 6)$; $f'(x) > 0$ trên $(2; 4)$ và $(6; +\\infty)$.",
          '3. Trả lời câu a): Hàm số $f(x)$ đồng biến trên các khoảng $(2; 4)$ và $(6; +\\infty)$.',
          "4. Trả lời câu b): Tại $x = 4$, $f'(x)$ đổi dấu từ $+$ sang $-$ nên $f(x)$ đạt cực đại tại $x = 4$. Tại $x = 2$ và $x = 6$, $f'(x)$ đổi dấu từ $-$ sang $+$ nên $f(x)$ đạt cực tiểu tại $x = 2$ và $x = 6$.",
        ],
        svgVisualId: 'g12-b1-h113-fprime',
      },
    ],
    videoUrl: '',
    practice: d5Practices[0],
    practices: d5Practices,
  };

  const unit6: LearningPathUnit = {
    id: 'c12-b1-d6',
    problemTypeTitle: 'Dạng 6: Ứng dụng đơn điệu & cực trị vào bài toán thực tế (Vật lý, Dân số, Kinh tế)',
    theoryContent: 'Mô hình hóa tốc độ biến thiên, tìm cực trị thực tế và phân tích ngưỡng tiệm cận.',
    methodSections: [
      {
        heading: '1. Quy trình giải bài toán thực tế bằng đạo hàm (SGK Tr.12–14)',
        lines: [
          '1. Xác định miền thực tế của biến số (thường thời gian $t \\ge 0$ hoặc số lượng sản phẩm $x > 0$).',
          "2. Nhận diện đại lượng cần tối ưu hoặc xét chiều biến thiên: nếu hỏi về độ cao/dân số $f(t)$ thì xét $f'(t)$; nếu hỏi về tốc độ tăng trưởng/tốc độ bán hàng $v(t) = f'(t)$ thì phải xét đạo hàm cấp hai $v'(t) = f''(t)$.",
          '3. Lập bảng biến thiên trên miền thực tế để kết luận cực trị, khoảng tăng/giảm và xét giới hạn khi $t \\to +\\infty$ nếu bài toán hỏi về ngưỡng giới hạn.',
        ],
      },
    ],
    workedExample: 'Xem 3 bài toán thực tế kinh điển của SGK Trang 12–14 (Vận dụng 2, Bài 1.5, Bài 1.9).',
    examples: [
      {
        id: 'g12-b1-d6-ex1',
        label: 'Ví dụ 1 · Vận dụng 2 (Tr.12)',
        title: 'Vật lý: Tìm thời điểm vật phóng thẳng đứng đạt độ cao lớn nhất',
        prompt: 'Một vật được phóng thẳng đứng lên trên từ độ cao $2\\text{ m}$ với vận tốc ban đầu $24{,}5\\text{ m/s}$, có độ cao $h(t) = 2 + 24{,}5t - 4{,}9t^2$ ($t \\ge 0$, giây). Hỏi tại thời điểm nào vật đạt độ cao lớn nhất?',
        solutionLines: [
          '1. Xét hàm độ cao $h(t) = 2 + 24{,}5t - 4{,}9t^2$ với $t \\ge 0$.',
          "2. Đạo hàm vận tốc: $h'(t) = 24{,}5 - 9{,}8t$; giải $h'(t) = 0 \\Leftrightarrow t = 2{,}5$ (giây).",
          "3. Vì $h'(t) > 0$ trên $[0; 2{,}5)$ và $h'(t) < 0$ trên $(2{,}5; +\\infty)$, hàm số đạt cực đại duy nhất tại $t = 2{,}5$.",
          '4. Kết luận: Vật đạt độ cao lớn nhất là $h(2{,}5) = 32{,}625\\text{ m}$ tại thời điểm $t = 2{,}5$ giây.',
        ],
        svgVisualId: 'g12-b1-vd2-projectile',
        needsIllustration: true,
        illustrationHint: 'Bạn có thể dán thêm ảnh minh họa phóng vật/tên lửa (Ctrl + V) vào khung này.',
      },
      {
        id: 'g12-b1-d6-ex2',
        label: 'Ví dụ 2 · Bài 1.5 (Tr.13)',
        title: 'Dân số: Phân tích xu hướng tăng và ngưỡng giới hạn thị trấn',
        prompt: 'Số dân thị trấn sau $t$ năm kể từ năm 2000 là $N(t) = \\frac{25t + 10}{t + 5}$ ($t \\ge 0$, nghìn người). a) Tính số dân năm 2000 và 2015. b) Tính $N\'(t)$ và $\\lim_{t \\to +\\infty} N(t)$ để giải thích vì sao dân số luôn tăng nhưng không vượt quá một ngưỡng.',
        solutionLines: [
          '1. Năm 2000 ($t = 0$): $N(0) = \\frac{10}{5} = 2$ nghìn người ($2\\,000$ người).',
          '2. Năm 2015 ($t = 15$): $N(15) = \\frac{25 \\cdot 15 + 10}{15 + 5} = 19{,}25$ nghìn người ($19\\,250$ người).',
          "3. Đạo hàm $N'(t) = \\frac{25(t + 5) - (25t + 10)}{(t + 5)^2} = \\frac{115}{(t + 5)^2} > 0$ với mọi $t \\ge 0$ nên dân số luôn tăng.",
          '4. Ta có $\\lim_{t \\to +\\infty} N(t) = 25$ và $N(t) = 25 - \\frac{115}{t + 5} < 25$ với mọi $t \\ge 0$. Do đó dân số luôn tăng nhưng không bao giờ vượt quá ngưỡng $25\\,000$ người.',
        ],
        svgVisualId: 'g12-b1-b15-population',
        needsIllustration: true,
        illustrationHint: 'Dán ảnh minh họa đô thị/thị trấn (Ctrl + V) nếu muốn.',
      },
      {
        id: 'g12-b1-d6-ex3',
        label: 'Ví dụ 3 · Bài 1.9 (Tr.14)',
        title: 'Kinh tế Logistic: Tìm thời điểm tốc độ bán hàng đạt cực đại',
        prompt: 'Doanh số sản phẩm mới mô hình hóa bởi hàm logistic $f(t) = \\frac{5000}{1 + 5e^{-t}}$ ($t \\ge 0$, năm). Đạo hàm $f\'(t)$ biểu thị tốc độ bán hàng. Sau bao nhiêu năm thì tốc độ bán hàng lớn nhất?',
        solutionLines: [
          "1. Tốc độ bán hàng: $v(t) = f'(t) = \\frac{5000 \\cdot 5e^{-t}}{(1 + 5e^{-t})^2} = \\frac{25000 e^{-t}}{(1 + 5e^{-t})^2}$ với $t \\ge 0$.",
          "2. Tính đạo hàm của $v(t)$: $v'(t) = \\frac{25000 e^{-t}(5e^{-t} - 1)}{(1 + 5e^{-t})^3}$.",
          "3. Giải $v'(t) = 0 \\Leftrightarrow 5e^{-t} - 1 = 0 \\Leftrightarrow e^t = 5 \\Leftrightarrow t = \\ln 5 \\approx 1{,}61$ (năm).",
          "4. Bảng xét dấu: $v'(t) > 0$ trên $[0; \\ln 5)$ và $v'(t) < 0$ trên $(\\ln 5; +\\infty)$. Vậy tốc độ bán hàng lớn nhất sau $t = \\ln 5 \\approx 1{,}61$ năm (đạt $1\\,250$ sản phẩm/năm).",
        ],
        svgVisualId: 'g12-b1-b19-logistic',
        needsIllustration: true,
        illustrationHint: 'Dán ảnh biểu đồ sản phẩm / thương mại (Ctrl + V) nếu muốn.',
      },
    ],
    videoUrl: '',
    practice: d6Practices[0],
    practices: d6Practices,
  };

  return [unit1, unit2, unit3, unit4, unit5, unit6];
}

export function buildGrade12Lesson1Challenge(): ChallengeSpec {
  return {
    id: 'ls-test-c12-b1',
    title: 'Thử thách cuối Bài 1: Tính đơn điệu và cực trị của hàm số (5 câu tổng hợp)',
    durationMinutes: 15,
    questions: [
      {
        id: 'ch-b1-q1',
        label: 'Câu 1 · Bài 1.2a (Tr.13)',
        prompt: 'Hàm số $y = \\frac{1}{3}x^3 - 2x^2 + 3x + 1$ nghịch biến trên khoảng nào sau đây?',
        options: ['$(1; 3)$', '$(-\\infty; 1)$', '$(3; +\\infty)$', '$(-3; -1)$'],
        correctIndex: 0,
        explanation: "Ta có $y' = x^2 - 4x + 3 = (x - 1)(x - 3) < 0 \\Leftrightarrow 1 < x < 3$.",
      },
      {
        id: 'ch-b1-q2',
        label: 'Câu 2 · Bài 1.4b (Tr.13)',
        prompt: 'Hàm số $y = \\frac{x}{x^2 + 1}$ đồng biến trên khoảng nào?',
        options: ['$(-1; 1)$', '$(-\\infty; -1)$', '$(1; +\\infty)$', '$\\mathbb{R}$'],
        correctIndex: 0,
        explanation: "Ta có $y' = \\frac{1 - x^2}{(x^2 + 1)^2} > 0 \\Leftrightarrow -1 < x < 1$.",
      },
      {
        id: 'ch-b1-q3',
        label: 'Câu 3 · Bài 1.7a (Tr.14)',
        prompt: 'Giá trị cực tiểu của hàm số $y = 2x^3 - 9x^2 + 12x - 5$ bằng:',
        options: ['$-1$', '$0$', '$2$', '$1$'],
        correctIndex: 0,
        explanation: "Ta có $y' = 6x^2 - 18x + 12 = 6(x - 1)(x - 2)$. Hàm số đạt cực tiểu tại $x = 2$ với $y_{\\text{CT}} = y(2) = -1$.",
      },
      {
        id: 'ch-b1-q4',
        label: 'Câu 4 · Bài 1.7b (Tr.14)',
        prompt: 'Hàm số $y = x^4 - 4x^2 + 2$ có bao nhiêu điểm cực tiểu?',
        options: ['$2$ điểm cực tiểu ($x = \\pm\\sqrt{2}$)', '$1$ điểm cực tiểu ($x = 0$)', '$3$ điểm cực tiểu', '$0$ điểm cực tiểu'],
        correctIndex: 0,
        explanation: "Ta có $y' = 4x^3 - 8x = 4x(x^2 - 2) = 0 \\Leftrightarrow x = 0$ (CĐ) hoặc $x = \\pm\\sqrt{2}$ (CT).",
      },
      {
        id: 'ch-b1-q5',
        label: 'Câu 5 · Bài 1.6 (Tr.14)',
        prompt: "Biết đồ thị $y = f'(x)$ cắt trục $Ox$ theo thứ tự từ trái sang phải tại $2; 4; 6$ và $f'(x) > 0$ trên $(2; 4) \\cup (6; +\\infty)$. Số điểm cực đại của $f(x)$ trên $(0; +\\infty)$ là:",
        options: ['$1$ (tại $x = 4$)', '$2$ (tại $x = 2$ và $x = 6$)', '$3$', '$0$'],
        correctIndex: 0,
        explanation: "Đạo hàm $f'(x)$ chỉ đổi dấu từ $+$ sang $-$ đúng một lần tại $x = 4$, nên $f(x)$ có đúng $1$ điểm cực đại trên $(0; +\\infty)$.",
      },
    ],
  };
}
`
);

// ============================================================================
// 3. WIRE grade12-ch1-lesson1.ts INTO learning-path-engine.ts
// ============================================================================
{
    const rel = 'src/modules/knowledge-tree/learning-path-engine.ts';
    let src = readClean(rel);

    if (!src.includes("from './grade12-ch1-lesson1'")) {
        src = src.replace(
            "} from '@/modules/taxonomy-engine/grade12-toc-seed';",
            "} from '@/modules/taxonomy-engine/grade12-toc-seed';\nimport {\n  buildGrade12Lesson1Challenge,\n  buildGrade12Lesson1Units,\n} from './grade12-ch1-lesson1';\n\nexport { buildGrade12Lesson1Challenge, buildGrade12Lesson1Units };"
        );
    }

    // Remove old inline buildGrade12Lesson1Units definition from learning-path-engine.ts
    src = src.replace(
        /\/\*\*\n \* Rich, faithful curriculum content[\s\S]*?return \[unit1, unit2, unit3\];\n\}\n\n/,
        ''
    );

    // Wire full 5-question Lesson 1 challenge
    src = src.replace(
        /lessonChallenge: \{\s*id: 'ls-test-' \+ ls\.id,[\s\S]*?\},/,
        `lessonChallenge: isGrade12Lesson1
            ? buildGrade12Lesson1Challenge()
            : {
                id: 'ls-test-' + ls.id,
                title: 'Thử thách cuối ' + ls.code + ': ' + ls.title,
                durationMinutes: 10,
                questions: [units[0]?.practice ?? buildDefaultPractice(ls.title)],
              },`
    );

    writeFile(rel, src);
}

// ============================================================================
// 4. PATCH KnowledgeTreeHubClient.tsx (BUMP STORAGE V3 + MULTI-QUESTION CHALLENGE)
// ============================================================================
{
    const rel = 'src/components/lyceum/KnowledgeTreeHubClient.tsx';
    let src = readClean(rel);

    src = src.replace(
        "const LEARNING_PATH_STORAGE_KEY = 'aurelia_knowledge_tree_paths_v2';",
        "const LEARNING_PATH_STORAGE_KEY = 'aurelia_knowledge_tree_paths_v3';"
    );

    // Upgrade Challenge panel to render all questions in spec.questions
    const oldSingleChallengeBlock = /const q = spec\.questions\[0\];[\s\S]*?return \(\s*<>[\s\S]*?<\/>\s*\);/;
    const newMultiChallengeBlock = `return (
                  <>
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#24324A] pb-3">
                      <div>
                        <span className="inline-flex items-center gap-1 rounded bg-amber-500/20 px-2 py-0.5 text-[11px] font-bold text-amber-300">
                          <Trophy className="h-3 w-3" />
                          <span>
                            {activeChallengeScope === 'chapter' ? 'Thử thách Chương' : 'Thử thách cuối Bài'} ({spec.questions.length} câu · {spec.durationMinutes} phút)
                          </span>
                        </span>
                        <h2 className="mt-1 text-base font-bold text-white">{spec.title}</h2>
                      </div>
                      <button
                        type="button"
                        onClick={() => setActiveChallengeScope('none')}
                        className="rounded-lg border border-[#24324A] bg-[#0B1320] px-3 py-1 text-xs text-[#94A3B8] hover:text-white"
                      >
                        Quay lại Bài học
                      </button>
                    </div>

                    <div className="space-y-4">
                      {spec.questions.map((q, qIdx) => {
                        const qKey = 'challenge-' + spec.id + '-' + (q.id ?? qIdx);
                        const picked = selectedAnswers[qKey];
                        const checked = checkedAnswers[qKey];
                        return (
                          <div key={qKey} className="space-y-3 rounded-xl border border-[#24324A] bg-[#0B1320]/85 p-4 text-xs">
                            <div className="text-[11px] font-bold text-[#E6C24A]">
                              {q.label || 'Câu ' + (qIdx + 1)}
                            </div>
                            <div className="text-[13px] font-medium text-white">
                              <MathLatexView content={q.prompt} compact richMode={false} />
                            </div>
                            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                              {q.options.map((opt, idx) => (
                                <button
                                  key={idx}
                                  type="button"
                                  onClick={() =>
                                    setSelectedAnswers((prev) => ({ ...prev, [qKey]: idx }))
                                  }
                                  className={
                                    'rounded-lg border px-3 py-2 text-left transition ' +
                                    (picked === idx
                                      ? 'border-[#E6C24A] bg-[#E6C24A]/15 text-white'
                                      : 'border-[#24324A] bg-[#131D2E] text-[#F1ECE1]/90 hover:border-[#E6C24A]/50')
                                  }
                                >
                                  <span className="mr-1.5 font-bold text-[#E6C24A]">
                                    {String.fromCharCode(65 + idx)}.
                                  </span>
                                  <span className="inline-block align-middle">
                                    <MathLatexView content={opt} compact richMode={false} />
                                  </span>
                                </button>
                              ))}
                            </div>
                            <button
                              type="button"
                              disabled={picked === undefined}
                              onClick={() =>
                                setCheckedAnswers((prev) => ({ ...prev, [qKey]: true }))
                              }
                              className="rounded-lg bg-[#E6C24A] px-4 py-1.5 text-xs font-bold text-[#0B1320] disabled:opacity-50"
                            >
                              Chấm câu này
                            </button>
                            {checked && (
                              <div
                                className={
                                  'rounded-lg border px-3 py-2 text-xs ' +
                                  (picked === q.correctIndex
                                    ? 'border-emerald-400/50 bg-emerald-950/35 text-emerald-200'
                                    : 'border-rose-400/50 bg-rose-950/35 text-rose-200')
                                }
                              >
                                <div className="mb-1 font-bold">
                                  {picked === q.correctIndex ? 'Chính xác!' : 'Chưa đúng — xem lại hướng dẫn:'}
                                </div>
                                <MathLatexView content={q.explanation} compact richMode={false} />
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </>
                );`;

    if (oldSingleChallengeBlock.test(src)) {
        src = src.replace(oldSingleChallengeBlock, newMultiChallengeBlock);
    }
    writeFile(rel, src);
}

// ============================================================================
// 5. UPDATE VITEST TEST FOR COMPLETE 6-UNIT LESSON 1
// ============================================================================
writeFile(
    'tests/knowledge-tree/step19-grade12-lesson1.test.ts',
    String.raw`import { describe, expect, it } from 'vitest';
import {
  buildFullCurriculumCatalog,
  buildGrade12Lesson1Challenge,
  buildGrade12Lesson1Units,
} from '@/modules/knowledge-tree/learning-path-engine';

describe('Step 19-20 — Complete Grade 12 Lesson 1 (6 Problem Types, SVG Visuals & 5-Q Challenge)', () => {
  it('provides all 6 problem types spanning SGK pages 5-14 with SVG visual IDs', () => {
    const units = buildGrade12Lesson1Units();
    expect(units).toHaveLength(6);
    expect(units[2].examples.length).toBeGreaterThanOrEqual(4);
    expect(units[3].examples.length).toBeGreaterThanOrEqual(4);
    expect(units[4].examples.length).toBeGreaterThanOrEqual(1);
    expect(units[5].examples.length).toBeGreaterThanOrEqual(3);

    const visualIds = units.flatMap((u) => u.examples.map((ex) => ex.svgVisualId).filter(Boolean));
    expect(visualIds).toContain('g12-b1-h18-quartic');
    expect(visualIds).toContain('g12-b1-h19-cubic');
    expect(visualIds).toContain('g12-b1-h110-xcubed');
    expect(visualIds).toContain('g12-b1-bbt-vd6');
    expect(visualIds).toContain('g12-b1-bbt-vd7');
    expect(visualIds).toContain('g12-b1-h113-fprime');
    expect(visualIds).toContain('g12-b1-vd2-projectile');
    expect(visualIds).toContain('g12-b1-b15-population');
    expect(visualIds).toContain('g12-b1-b19-logistic');
  });

  it('contains zero raw markdown double-asterisk tokens across all 6 units and challenge', () => {
    const serialized = JSON.stringify({
      units: buildGrade12Lesson1Units(),
      challenge: buildGrade12Lesson1Challenge(),
    });
    expect(serialized).not.toContain('**');
  });

  it('wires all 6 units and 5-question challenge into the full curriculum catalog', () => {
    const catalog = buildFullCurriculumCatalog();
    const grade12 = catalog.find((g) => g.gradeCode === '12');
    const lesson1 = grade12?.chapters[0]?.lessons[0];
    expect(lesson1?.id).toBe('c12-b1');
    expect(lesson1?.units).toHaveLength(6);
    expect(lesson1?.lessonChallenge.questions).toHaveLength(5);
  });
});
`
);

console.log('\n=== HOAN TAT STEP 20 (TRON BO 6 DANG TOAN BAI 1 LOP 12 + DO THI SVG + THU THACH 5 CAU) ===');