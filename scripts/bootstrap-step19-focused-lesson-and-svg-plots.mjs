import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();

function writeFile(relPath, content) {
    const fullPath = path.join(ROOT, relPath);
    fs.mkdirSync(path.dirname(fullPath), { recursive: true });
    fs.writeFileSync(fullPath, content.replace(/\r\n/g, '\n'), 'utf8');
    console.log('[WRITE]', relPath);
}

// ============================================================================
// 1. GREEK MYTHOLOGY ICONS + PARAMETRIC SVG MATH PLOTS & VARIATION TABLES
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
  fn: (x: number) => number | null;
  xTicks: number[];
  yTicks: number[];
  keyPoints?: Array<{ x: number; y: number; label: string; dx?: number; dy?: number; guide?: boolean }>;
  annotations?: Array<{ x: number; y: number; text: string; color?: string }>;
}

function FunctionPlotSvg({ config }: { config: PlotConfig }) {
  const W = 440;
  const H = 260;
  const padL = 36;
  const padR = 26;
  const padT = 26;
  const padB = 28;
  const plotW = W - padL - padR;
  const plotH = H - padT - padB;

  const toX = (x: number) => padL + ((x - config.xMin) / (config.xMax - config.xMin)) * plotW;
  const toY = (y: number) => padT + ((config.yMax - y) / (config.yMax - config.yMin)) * plotH;

  const segments: string[] = [];
  let current: string[] = [];
  const steps = 220;
  for (let i = 0; i <= steps; i++) {
    const x = config.xMin + (i / steps) * (config.xMax - config.xMin);
    const y = config.fn(x);
    if (y === null || !Number.isFinite(y) || y < config.yMin - 0.35 || y > config.yMax + 0.35) {
      if (current.length > 1) segments.push('M ' + current.join(' L '));
      current = [];
    } else {
      const clampedY = Math.max(config.yMin, Math.min(config.yMax, y));
      current.push(toX(x).toFixed(1) + ' ' + toY(clampedY).toFixed(1));
    }
  }
  if (current.length > 1) segments.push('M ' + current.join(' L '));

  const xAxisY = toY(0);
  const yAxisX = toX(0);

  return (
    <div className="space-y-1.5 rounded-xl border border-[#24324A] bg-[#08101C] p-3">
      <div className="text-[11px] font-semibold text-[#E6C24A]">{config.title}</div>
      <svg viewBox={'0 0 ' + W + ' ' + H} className="mx-auto w-full max-w-[460px] select-none">
        {/* Subtle grid */}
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

        {/* Axes */}
        <line x1={padL - 8} y1={xAxisY} x2={W - padR + 10} y2={xAxisY} stroke="#94A3B8" strokeWidth="1.4" />
        <polygon points={(W - padR + 13) + ',' + xAxisY + ' ' + (W - padR + 5) + ',' + (xAxisY - 4) + ' ' + (W - padR + 5) + ',' + (xAxisY + 4)} fill="#94A3B8" />
        <text x={W - padR + 14} y={xAxisY + 13} fill="#94A3B8" fontSize="11" fontStyle="italic">x</text>

        <line x1={yAxisX} y1={H - padB + 8} x2={yAxisX} y2={padT - 10} stroke="#94A3B8" strokeWidth="1.4" />
        <polygon points={yAxisX + ',' + (padT - 13) + ' ' + (yAxisX - 4) + ',' + (padT - 5) + ' ' + (yAxisX + 4) + ',' + (padT - 5)} fill="#94A3B8" />
        <text x={yAxisX + 8} y={padT - 5} fill="#94A3B8" fontSize="11" fontStyle="italic">y</text>
        <text x={yAxisX - 12} y={xAxisY + 13} fill="#94A3B8" fontSize="10">O</text>

        {/* Tick labels */}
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

        {/* Function Curve */}
        {segments.map((d, idx) => (
          <path key={idx} d={d} fill="none" stroke="#E6C24A" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
        ))}

        {/* Key Points & Dashed Guides */}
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

        {/* Text Annotations */}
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

        {/* Borders */}
        <rect x="1" y="1" width={W - 2} height={H - 2} rx="8" fill="#0B1320" stroke="#2E4161" strokeWidth="1.2" />
        <line x1={leftColW} y1="1" x2={leftColW} y2={H - 1} stroke="#2E4161" strokeWidth="1.2" />
        <line x1="1" y1={row1H} x2={W - 1} y2={row1H} stroke="#2E4161" strokeWidth="1.2" />
        <line x1="1" y1={yRowTop} x2={W - 1} y2={yRowTop} stroke="#2E4161" strokeWidth="1.2" />

        {/* Row Headers */}
        <text x={leftColW / 2} y="20" textAnchor="middle" fill="#F1ECE1" fontSize="13" fontStyle="italic">x</text>
        <text x={leftColW / 2} y={row1H + 20} textAnchor="middle" fill="#F1ECE1" fontSize="13" fontStyle="italic">y&#39;</text>
        <text x={leftColW / 2} y={yRowTop + yRowH / 2 + 4} textAnchor="middle" fill="#F1ECE1" fontSize="13" fontStyle="italic">y</text>

        {/* Columns */}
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

        {/* Signs & Variation Arrows */}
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
            keyPoints: [{ x: 0, y: 0, label: 'O(0; 0)', dx: 8, dy: 14 }],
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
              { x: 0, y: 2, label: 'CĐ(0; 2)', dx: 8, dy: -6, guide: false },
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
                { x: -2, y: 0, label: 'CĐ(-2; 0)', dx: -26, dy: -10, guide: false },
                { x: 0, y: -4, label: 'CT(0; -4)', dx: 8, dy: 4, guide: false },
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

    default:
      return null;
  }
}
`
);

// ============================================================================
// 2. CLEAN FORMATTED MATH COMPONENT (ZERO RAW **, CRISP LINE SPACING)
// ============================================================================
writeFile(
    'src/components/math/MythosFormattedMath.tsx',
    String.raw`'use client';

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
`
);

// ============================================================================
// 3. UPGRADED LEARNING PATH ENGINE WITH FULL GRADE 12 LESSON 1 (PAGES 5-9)
// ============================================================================
writeFile(
    'src/modules/knowledge-tree/learning-path-engine.ts',
    String.raw`import {
  buildDefaultGrade11TocTree,
  buildDefaultGrade12TocTree,
  type GradeTaxonomyTree,
  type MultiGradeTaxonomyMap,
} from '@/modules/taxonomy-engine/grade12-toc-seed';

export type EducationStageId = 'primary' | 'middle' | 'high' | 'university';

export type ChallengePeriodCode =
  | 'week'
  | 'month'
  | 'ghk1'
  | 'chk1'
  | 'ghk2'
  | 'chk2'
  | 'cn';

export interface PracticeItem {
  id?: string;
  label?: string;
  prompt: string;
  options: [string, string, string, string];
  correctIndex: 0 | 1 | 2 | 3;
  explanation: string;
}

export interface MethodSectionBlock {
  heading: string;
  lines: string[];
  calloutTitle?: string;
  calloutLines?: string[];
}

export interface WorkedExampleItem {
  id: string;
  label: string;
  title: string;
  prompt: string;
  solutionLines: string[];
  svgVisualId?: string;
  needsIllustration?: boolean;
  illustrationUrl?: string;
  illustrationHint?: string;
}

export interface LearningPathUnit {
  id: string;
  problemTypeTitle: string;
  theoryContent: string;
  methodSections: MethodSectionBlock[];
  workedExample: string;
  examples: WorkedExampleItem[];
  videoUrl: string;
  practice: PracticeItem;
  practices: PracticeItem[];
}

export interface ChallengeSpec {
  id: string;
  title: string;
  durationMinutes: number;
  questions: PracticeItem[];
}

export interface CurriculumLessonNode {
  id: string;
  code: string;
  title: string;
  units: LearningPathUnit[];
  lessonChallenge: ChallengeSpec;
}

export interface CurriculumChapterNode {
  id: string;
  code: string;
  title: string;
  lessons: CurriculumLessonNode[];
  chapterChallenge: ChallengeSpec;
}

export interface CurriculumGradeNode {
  gradeCode: string;
  label: string;
  stage: EducationStageId;
  chapters: CurriculumChapterNode[];
}

export interface PeriodicMilestone {
  code: ChallengePeriodCode;
  shortLabel: string;
  fullLabel: string;
  durationMinutes: number;
  description: string;
}

export const EDUCATION_STAGES: { id: EducationStageId; label: string; grades: string[] }[] = [
  { id: 'primary', label: 'Tiểu học (Lớp 1–5)', grades: ['1', '2', '3', '4', '5'] },
  { id: 'middle', label: 'THCS (Lớp 6–9)', grades: ['6', '7', '8', '9'] },
  { id: 'high', label: 'THPT (Lớp 10–12)', grades: ['10', '11', '12'] },
  { id: 'university', label: 'Đại học (Toán Cao cấp)', grades: ['uni'] },
];

export const PERIODIC_MILESTONES: PeriodicMilestone[] = [
  { code: 'week', shortLabel: 'Tuần', fullLabel: 'Thử thách Tuần', durationMinutes: 15, description: 'Tổng ôn kiến thức trọng tâm trong tuần học.' },
  { code: 'month', shortLabel: 'Tháng', fullLabel: 'Thử thách Tháng', durationMinutes: 30, description: 'Hệ thống hóa các bài và dạng toán trong tháng.' },
  { code: 'ghk1', shortLabel: 'GHK1', fullLabel: 'Kiểm tra Giữa HK1', durationMinutes: 45, description: 'Đề chuẩn ma trận đặc tả nửa đầu Học kỳ 1.' },
  { code: 'chk1', shortLabel: 'CHK1', fullLabel: 'Kiểm tra Cuối HK1', durationMinutes: 90, description: 'Tổng đánh giá toàn bộ chương trình Học kỳ 1.' },
  { code: 'ghk2', shortLabel: 'GHK2', fullLabel: 'Kiểm tra Giữa HK2', durationMinutes: 45, description: 'Đề chuẩn ma trận đặc tả nửa đầu Học kỳ 2.' },
  { code: 'chk2', shortLabel: 'CHK2', fullLabel: 'Kiểm tra Cuối HK2', durationMinutes: 90, description: 'Tổng đánh giá toàn bộ chương trình Học kỳ 2.' },
  { code: 'cn', shortLabel: 'CN', fullLabel: 'Thử thách Cuối năm', durationMinutes: 90, description: 'Tổng ôn toàn niên học trước khi chuyển cấp/khối.' },
];

export function buildDefaultPractice(topicTitle: string): PracticeItem {
  if (topicTitle.toLowerCase().includes('đơn điệu')) {
    return {
      id: 'prac-default-dd',
      label: 'Câu 1',
      prompt: 'Cho hàm số $y = x^3 - 3x + 2$. Hàm số nghịch biến trên khoảng nào sau đây?',
      options: ['$(-1; 1)$', '$(-\\infty; -1)$', '$(1; +\\infty)$', '$(0; 2)$'],
      correctIndex: 0,
      explanation: "Ta có $y' = 3x^2 - 3 < 0 \\Leftrightarrow -1 < x < 1$, nên hàm số nghịch biến trên $(-1; 1)$.",
    };
  }
  if (topicTitle.toLowerCase().includes('nguyên hàm')) {
    return {
      id: 'prac-default-nh',
      label: 'Câu 1',
      prompt: 'Họ nguyên hàm của hàm số $f(x) = 3x^2 + 2x$ là:',
      options: ['$x^3 + x^2 + C$', '$6x + 2 + C$', '$x^3 + 2x^2 + C$', '$3x^3 + x^2 + C$'],
      correctIndex: 0,
      explanation: 'Áp dụng bảng nguyên hàm cơ bản: $\\int (3x^2 + 2x)\\,dx = x^3 + x^2 + C$.',
    };
  }
  return {
    id: 'prac-default-gen',
    label: 'Câu 1',
    prompt: 'Bước đầu tiên quan trọng nhất khi ôn tập dạng "' + topicTitle + '" là gì?',
    options: [
      'Xác định điều kiện xác định và nhận diện đúng cấu trúc bài toán',
      'Thay ngẫu nhiên một giá trị vào biểu thức',
      'Bỏ qua giả thiết và chọn đáp án dài nhất',
      'Không cần kiểm tra lại điều kiện nghiệm',
    ],
    correctIndex: 0,
    explanation: 'Luôn kiểm tra điều kiện xác định và nhận diện đúng dạng trước khi biến đổi.',
  };
}

export function buildDefaultUnit(id: string, problemTypeTitle: string, lessonTitle: string): LearningPathUnit {
  const defaultPrac = buildDefaultPractice(problemTypeTitle);
  const methodLines = [
    'Tóm tắt định nghĩa, công thức nền tảng và điều kiện áp dụng cho bài ' + lessonTitle + '.',
    'Nhận diện nhanh dấu hiệu đặc trưng của dạng toán: ' + problemTypeTitle + '.',
    'Admin có thể bật Chế độ Biên soạn để cập nhật chi tiết phương pháp, thêm nhiều ví dụ và dán ảnh minh họa.',
  ];
  const exLines = [
    'Phân tích giả thiết, đặt điều kiện xác định và chọn công cụ biến đổi phù hợp.',
    'Trình bày từng bước rõ ràng để học sinh tự đối chiếu khi ôn lại kiến thức cũ.',
  ];

  return {
    id,
    problemTypeTitle,
    theoryContent: methodLines.join('\n'),
    methodSections: [
      {
        heading: 'Phương pháp giải & Kiến thức cốt lõi',
        lines: methodLines,
      },
    ],
    workedExample: exLines.join('\n'),
    examples: [
      {
        id: id + '-ex1',
        label: 'Ví dụ 1',
        title: 'Ví dụ minh họa chuẩn mực — ' + problemTypeTitle,
        prompt: 'Đề bài mẫu cho dạng ' + problemTypeTitle + ' (Admin có thể cập nhật nội dung chi tiết).',
        solutionLines: exLines,
        needsIllustration: true,
        illustrationHint: 'Dán ảnh minh họa (Ctrl + V) nếu bài toán có bối cảnh thực tế.',
      },
    ],
    videoUrl: '',
    practice: defaultPrac,
    practices: [defaultPrac],
  };
}

/**
 * Rich, faithful curriculum content for Grade 12 - Chapter I - Lesson 1
 * compiled directly from SGK Toán 12 KNTT (pages 5–9).
 */
export function buildGrade12Lesson1Units(): LearningPathUnit[] {
  const unit1Practices: PracticeItem[] = [
    {
      id: 'g12-b1-d1-p1',
      label: 'Luyện tập 1 (SGK Tr.6)',
      prompt: 'Quan sát đồ thị hàm số $y = x^3 - 3x^2 + 2$ (Hình 1.5, đạt cực đại tại $(0; 2)$ và cực tiểu tại $(2; -2)$). Hàm số nghịch biến trên khoảng nào?',
      options: ['$(0; 2)$', '$(-\\infty; 0)$', '$(2; +\\infty)$', '$(-2; 2)$'],
      correctIndex: 0,
      explanation: 'Trên khoảng $(0; 2)$, đồ thị đi xuống từ điểm $(0; 2)$ đến điểm $(2; -2)$ nên hàm số nghịch biến trên $(0; 2)$.',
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
      explanation: "Trên $(-1; 1)$ đồ thị là đoạn thẳng nằm ngang $y = 1$, nên hàm số hằng có $y' = 0$ với mọi $x \\in (-1; 1)$.",
    },
  ];

  const unit2Practices: PracticeItem[] = [
    {
      id: 'g12-b1-d2-p1',
      label: 'Luyện tập 2 (SGK Tr.7)',
      prompt: 'Tìm khoảng đồng biến của hàm số $y = -x^2 + 2x + 3$.',
      options: ['$(-\\infty; 1)$', '$(1; +\\infty)$', '$(-1; 3)$', '$(-\\infty; 2)$'],
      correctIndex: 0,
      explanation: "Ta có $y' = -2x + 2 > 0 \\Leftrightarrow x < 1$, nên hàm số đồng biến trên $(-\\infty; 1)$ và nghịch biến trên $(1; +\\infty)$.",
    },
    {
      id: 'g12-b1-d2-p2',
      label: 'Luyện tập 3a (SGK Tr.9)',
      prompt: 'Tìm khoảng nghịch biến của hàm số $y = \\frac{1}{3}x^3 + 3x^2 + 5x + 2$.',
      options: ['$(-5; -1)$', '$(-\\infty; -5)$', '$(-1; +\\infty)$', '$(1; 5)$'],
      correctIndex: 0,
      explanation: "Ta có $y' = x^2 + 6x + 5 = (x + 1)(x + 5) < 0 \\Leftrightarrow -5 < x < -1$. Vậy hàm số nghịch biến trên $(-5; -1)$.",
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
      explanation: "TXĐ $\\mathbb{R}\\setminus\\{2\\}$. Đạo hàm $y' = \\frac{-x^2 + 4x - 3}{(x - 2)^2} > 0 \\Leftrightarrow 1 < x < 3$ và $x \\neq 2$. Do đó hàm số đồng biến trên từng khoảng $(1; 2)$ và $(2; 3)$.",
    },
  ];

  const unit3Practices: PracticeItem[] = [
    {
      id: 'g12-b1-d3-p1',
      label: 'HĐ4 (SGK Tr.9)',
      prompt: 'Quan sát đồ thị hàm số $y = x^3 + 3x^2 - 4$ (Hình 1.7). Giá trị cực tiểu của hàm số bằng bao nhiêu?',
      options: ['$-4$', '$0$', '$-2$', '$(0; -4)$'],
      correctIndex: 0,
      explanation: 'Hàm số đạt cực tiểu tại điểm $x = 0$, và giá trị cực tiểu của hàm số là $y_{\\text{CT}} = f(0) = -4$. Lưu ý $(0; -4)$ là điểm cực tiểu của đồ thị.',
    },
    {
      id: 'g12-b1-d3-p2',
      label: 'Phân biệt thuật ngữ (SGK Tr.9)',
      prompt: 'Với hàm số $y = x^3 + 3x^2 - 4$, phát biểu nào sau đây đúng về điểm cực đại?',
      options: [
        'Điểm cực đại của hàm số là $x = -2$, điểm cực đại của đồ thị là $(-2; 0)$',
        'Điểm cực đại của hàm số là $y = 0$',
        'Giá trị cực đại của hàm số là $x = -2$',
        'Điểm cực đại của đồ thị là $x = -2$',
      ],
      correctIndex: 0,
      explanation: 'Cần phân biệt rạch ròi: $x_0 = -2$ là điểm cực đại của hàm số; $y_{\\text{CĐ}} = 0$ là giá trị cực đại; $M(-2; 0)$ là điểm cực đại của đồ thị hàm số.',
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
          '2. Trên khoảng $(-\\infty; 0)$, khi $x$ tăng thì đồ thị đi xuống nên hàm số nghịch biến trên $(-\\infty; 0)$.',
          '3. Trên khoảng $(0; +\\infty)$, khi $x$ tăng thì đồ thị đi lên nên hàm số đồng biến trên $(0; +\\infty)$.',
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
          '2. Nhánh bên phải trục tung đi lên từ trái sang phải $\\Rightarrow$ hàm số đồng biến trên khoảng $(0; +\\infty)$.',
          '3. Nhánh bên trái trục tung đi xuống từ trái sang phải $\\Rightarrow$ hàm số nghịch biến trên khoảng $(-\\infty; 0)$.',
        ],
        svgVisualId: 'g12-b1-h14-abs',
      },
      {
        id: 'g12-b1-d1-ex3',
        label: 'Ví dụ 3 · Luyện tập 1 (Tr.6)',
        title: 'Đọc khoảng đơn điệu hàm bậc ba $y = x^3 - 3x^2 + 2$',
        prompt: 'Hình 1.5 là đồ thị của hàm số $y = x^3 - 3x^2 + 2$. Hãy tìm các khoảng đồng biến và khoảng nghịch biến của hàm số.',
        solutionLines: [
          '1. Đọc hoành độ hai điểm đổi chiều trên đồ thị: $x = 0$ (tại đỉnh $(0; 2)$) và $x = 2$ (tại đáy $(2; -2)$).',
          '2. Đồ thị đi lên trên $(-\\infty; 0)$ và $(2; +\\infty)$ $\\Rightarrow$ hàm số đồng biến trên $(-\\infty; 0)$ và $(2; +\\infty)$.',
          '3. Đồ thị đi xuống trên $(0; 2)$ $\\Rightarrow$ hàm số nghịch biến trên $(0; 2)$.',
        ],
        svgVisualId: 'g12-b1-h15-cubic',
      },
    ],
    videoUrl: '',
    practice: unit1Practices[0],
    practices: unit1Practices,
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
          '3. Sắp xếp các điểm $x_i$ theo thứ tự tăng dần và lập bảng biến thiên (ghi dấu của $y\'$ và mũi tên chiều biến thiên của $y$).',
          '4. Kết luận các khoảng đồng biến, nghịch biến (tuyệt đối không gộp hai khoảng tách biệt bằng dấu hợp $\\cup$).',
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
          "3. Giải $y' = 0 \\Leftrightarrow x^2 - 2x - 3 = 0 \\Leftrightarrow x = -1$ hoặc $x = 3$.",
          '4. Tính giá trị: $y(-1) = -4$, $y(3) = 4$ và lập bảng biến thiên (có vạch không xác định tại $x = 1$).',
          '5. Kết luận: Hàm số đồng biến trên $(-\\infty; -1)$ và $(3; +\\infty)$; nghịch biến trên $(-1; 1)$ và $(1; 3)$.',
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
          "2. Đạo hàm: $y' = \\frac{(x + 1) - (x - 2)}{(x + 1)^2} = \\frac{3}{(x + 1)^2} > 0$ với mọi $x \\neq -1$.",
          '3. Lập bảng biến thiên với tiệm cận ngang $y = 1$ và điểm gián đoạn $x = -1$.',
          '4. Kết luận: Hàm số đồng biến trên các khoảng $(-\\infty; -1)$ và $(-1; +\\infty)$.',
        ],
        svgVisualId: 'g12-b1-bbt-vd4',
      },
      {
        id: 'g12-b1-d2-ex4',
        label: 'Ví dụ 4 · Vận dụng 1 (Tr.5 & 9)',
        title: 'Bài toán chuyển động thực tế $s(t) = t^3 - 9t^2 + 15t$',
        prompt: 'Một chất điểm chuyển động trên trục số nằm ngang (chiều dương từ trái sang phải) với vị trí $s(t) = t^3 - 9t^2 + 15t$ ($t \\ge 0$, giây). Trong khoảng thời gian nào chất điểm chuyển động sang phải, sang trái?',
        solutionLines: [
          "1. Theo ý nghĩa cơ học của đạo hàm, vận tốc tại thời điểm $t$ là $v(t) = s'(t) = 3t^2 - 18t + 15$.",
          '2. Giải $v(t) = 0 \\Leftrightarrow 3(t - 1)(t - 5) = 0 \\Leftrightarrow t = 1$ hoặc $t = 5$ (thỏa $t \\ge 0$).',
          '3. Xét dấu $v(t)$ trên $[0; +\\infty)$: $v(t) > 0$ trên $[0; 1)$ và $(5; +\\infty)$; $v(t) < 0$ trên $(1; 5)$.',
          '4. Kết luận: Chất điểm chuyển động sang phải khi $t \\in [0; 1)$ và $t \\in (5; +\\infty)$; chuyển động sang trái khi $t \\in (1; 5)$.',
        ],
        svgVisualId: 'g12-b1-motion-h11',
        needsIllustration: true,
        illustrationHint: 'Bạn có thể dán thêm ảnh minh họa thực tế (Ctrl + V) vào khung này nếu muốn.',
      },
    ],
    videoUrl: '',
    practice: unit2Practices[0],
    practices: unit2Practices,
  };

  const unit3: LearningPathUnit = {
    id: 'c12-b1-d3',
    problemTypeTitle: 'Dạng 3: Nhận biết khái niệm cực đại, cực tiểu của hàm số',
    theoryContent: 'Định nghĩa điểm cực đại, cực tiểu và phân biệt 3 thuật ngữ cực trị.',
    methodSections: [
      {
        heading: '1. Định nghĩa cực đại, cực tiểu của hàm số (SGK Tr.9)',
        lines: [
          'Cho hàm số $y = f(x)$ xác định và liên tục trên khoảng $(a; b)$ (có thể $a = -\\infty$, $b = +\\infty$) và điểm $x_0 \\in (a; b)$:',
          '- Nếu tồn tại số $h > 0$ sao cho $f(x) < f(x_0)$ với mọi $x \\in (x_0 - h; x_0 + h) \\subset (a; b)$ và $x \\neq x_0$ thì hàm số $f(x)$ đạt cực đại tại $x_0$.',
          '- Nếu tồn tại số $h > 0$ sao cho $f(x) > f(x_0)$ với mọi $x \\in (x_0 - h; x_0 + h) \\subset (a; b)$ và $x \\neq x_0$ thì hàm số $f(x)$ đạt cực tiểu tại $x_0$.',
        ],
        calloutTitle: 'Phân biệt chính xác 3 thuật ngữ cực trị (rất hay nhầm khi thi)',
        calloutLines: [
          '- Điểm cực đại / cực tiểu của hàm số: là hoành độ $x_0$.',
          '- Giá trị cực đại / cực tiểu của hàm số: là tung độ $y_{\\text{CĐ}} = f(x_0)$ hoặc $y_{\\text{CT}} = f(x_0)$.',
          '- Điểm cực đại / cực tiểu của đồ thị hàm số: là tọa độ cặp số $M_0(x_0; f(x_0))$.',
        ],
      },
    ],
    workedExample: 'Xem 2 ví dụ nhận diện cực trị từ đồ thị và bảng biến thiên.',
    examples: [
      {
        id: 'g12-b1-d3-ex1',
        label: 'Ví dụ 1 · HĐ4 (Tr.9)',
        title: 'Hoàn thiện Bảng biến thiên và đọc cực trị hàm $y = x^3 + 3x^2 - 4$',
        prompt: 'Quan sát đồ thị hàm số $y = x^3 + 3x^2 - 4$ (Hình 1.7). Xét dấu đạo hàm và xác định điểm cực đại, điểm cực tiểu của hàm số.',
        solutionLines: [
          "1. Tính đạo hàm: $y' = 3x^2 + 6x = 3x(x + 2)$. Giải $y' = 0 \\Leftrightarrow x = -2$ hoặc $x = 0$.",
          "2. Quanh $x = -2$: $y'$ đổi dấu từ $+$ sang $-$, nên $x = -2$ là điểm cực đại của hàm số và giá trị cực đại là $y_{\\text{CĐ}} = f(-2) = 0$.",
          "3. Quanh $x = 0$: $y'$ đổi dấu từ $-$ sang $+$, nên $x = 0$ là điểm cực tiểu của hàm số và giá trị cực tiểu là $y_{\\text{CT}} = f(0) = -4$.",
          '4. Tọa độ điểm cực đại của đồ thị là $(-2; 0)$, điểm cực tiểu của đồ thị là $(0; -4)$.',
        ],
        svgVisualId: 'g12-b1-h17-extrema',
      },
      {
        id: 'g12-b1-d3-ex2',
        label: 'Ví dụ 2 · Hình mở đầu (Tr.5)',
        title: 'Nhận diện trực quan Tăng / Giảm và Cực đại / Cực tiểu trên đồ thị',
        prompt: 'Quan sát dáng đồ thị uốn lượn mở đầu Chương I. Xác định các vị trí đổi chiều tạo thành cực đại và cực tiểu.',
        solutionLines: [
          '1. Tại đỉnh núi nơi đồ thị chuyển từ Tăng sang Giảm là điểm cực đại.',
          '2. Tại đáy thung lũng nơi đồ thị chuyển từ Giảm sang Tăng là điểm cực tiểu.',
          '3. Một hàm số có thể có nhiều điểm cực tiểu với các giá trị cực tiểu khác nhau (cực trị chỉ mang tính địa phương trên lân cận $(x_0 - h; x_0 + h)$).',
        ],
        svgVisualId: 'g12-b1-intro-extrema-wave',
      },
    ],
    videoUrl: '',
    practice: unit3Practices[0],
    practices: unit3Practices,
  };

  return [unit1, unit2, unit3];
}

function convertTocTreeToCurriculumGrade(
  toc: GradeTaxonomyTree,
  stage: EducationStageId
): CurriculumGradeNode {
  return {
    gradeCode: String(toc.grade),
    label: 'Lớp ' + toc.grade,
    stage,
    chapters: toc.chapters.map((ch) => ({
      id: ch.id,
      code: ch.code,
      title: ch.title,
      chapterChallenge: {
        id: 'ch-test-' + ch.id,
        title: 'Thử thách cuối ' + ch.code + ': ' + ch.title,
        durationMinutes: 25,
        questions: [buildDefaultPractice(ch.title)],
      },
      lessons: ch.lessons.map((ls) => {
        const isGrade12Lesson1 = toc.grade === 12 && ls.id === 'c12-b1';
        const units = isGrade12Lesson1
          ? buildGrade12Lesson1Units()
          : ls.problemTypes.map((pt) => buildDefaultUnit(pt.id, pt.title, ls.title));

        return {
          id: ls.id,
          code: ls.code,
          title: ls.title,
          lessonChallenge: {
            id: 'ls-test-' + ls.id,
            title: 'Thử thách cuối ' + ls.code + ': ' + ls.title,
            durationMinutes: 10,
            questions: [units[0]?.practice ?? buildDefaultPractice(ls.title)],
          },
          units,
        };
      }),
    })),
  };
}

function makeSeedGrade(
  gradeCode: string,
  label: string,
  stage: EducationStageId,
  chapters: Array<{ code: string; title: string; lessons: Array<{ code: string; title: string; types: string[] }> }>
): CurriculumGradeNode {
  return {
    gradeCode,
    label,
    stage,
    chapters: chapters.map((ch, cIdx) => {
      const chId = 'g' + gradeCode + '-ch' + (cIdx + 1);
      return {
        id: chId,
        code: ch.code,
        title: ch.title,
        chapterChallenge: {
          id: 'ch-test-' + chId,
          title: 'Thử thách cuối ' + ch.code + ': ' + ch.title,
          durationMinutes: 20,
          questions: [buildDefaultPractice(ch.title)],
        },
        lessons: ch.lessons.map((ls, lIdx) => {
          const lsId = chId + '-b' + (lIdx + 1);
          return {
            id: lsId,
            code: ls.code,
            title: ls.title,
            lessonChallenge: {
              id: 'ls-test-' + lsId,
              title: 'Thử thách cuối ' + ls.code + ': ' + ls.title,
              durationMinutes: 10,
              questions: [buildDefaultPractice(ls.title)],
            },
            units: ls.types.map((t, tIdx) => buildDefaultUnit(lsId + '-u' + (tIdx + 1), t, ls.title)),
          };
        }),
      };
    }),
  };
}

export function buildFullCurriculumCatalog(
  overrideMap?: MultiGradeTaxonomyMap
): CurriculumGradeNode[] {
  const grade11Toc = overrideMap?.[11] ?? buildDefaultGrade11TocTree();
  const grade12Toc = overrideMap?.[12] ?? buildDefaultGrade12TocTree();

  const catalog: CurriculumGradeNode[] = [
    makeSeedGrade('1', 'Lớp 1', 'primary', [
      { code: 'Chương I', title: 'Các số từ 0 đến 10 & Phép cộng trừ', lessons: [{ code: 'Bài 1', title: 'Nhận biết số và so sánh', types: ['Đếm và so sánh trong phạm vi 10', 'Phép cộng trừ không nhớ'] }] },
    ]),
    makeSeedGrade('2', 'Lớp 2', 'primary', [
      { code: 'Chương I', title: 'Phép cộng, trừ có nhớ trong phạm vi 100', lessons: [{ code: 'Bài 1', title: 'Ôn tập cộng trừ và giải toán có lời văn', types: ['Cộng trừ có nhớ qua 10', 'Bài toán nhiều hơn, ít hơn'] }] },
    ]),
    makeSeedGrade('3', 'Lớp 3', 'primary', [
      { code: 'Chương I', title: 'Bảng nhân, bảng chia & Hình học phẳng', lessons: [{ code: 'Bài 1', title: 'Nhân chia trong phạm vi 1000', types: ['Tính giá trị biểu thức', 'Chu vi và diện tích hình chữ nhật'] }] },
    ]),
    makeSeedGrade('4', 'Lớp 4', 'primary', [
      { code: 'Chương I', title: 'Số tự nhiên lớn & Phân số', lessons: [{ code: 'Bài 1', title: 'Phân số và tính chất cơ bản', types: ['Rút gọn và quy đồng phân số', 'Tìm hai số khi biết tổng và hiệu'] }] },
    ]),
    makeSeedGrade('5', 'Lớp 5', 'primary', [
      { code: 'Chương I', title: 'Số thập phân & Chuyển động đều', lessons: [{ code: 'Bài 1', title: 'Tỉ số phần trăm và chuyển động', types: ['Tính vận tốc, quãng đường, thời gian', 'Diện tích hình thang, hình tròn'] }] },
    ]),
    makeSeedGrade('6', 'Lớp 6', 'middle', [
      { code: 'Chương I', title: 'Tập hợp số tự nhiên & Chia hết', lessons: [{ code: 'Bài 1', title: 'Số nguyên tố, ƯCLN và BCNN', types: ['Phân tích ra thừa số nguyên tố', 'Ứng dụng ƯCLN và BCNN vào thực tế'] }] },
    ]),
    makeSeedGrade('7', 'Lớp 7', 'middle', [
      { code: 'Chương I', title: 'Số hữu tỉ & Tam giác bằng nhau', lessons: [{ code: 'Bài 1', title: 'Tỉ lệ thức và đại lượng tỉ lệ', types: ['Tính chất dãy tỉ số bằng nhau', 'Chứng minh hai tam giác bằng nhau'] }] },
    ]),
    makeSeedGrade('8', 'Lớp 8', 'middle', [
      { code: 'Chương I', title: 'Đa thức, Hằng đẳng thức & Định lí Thalès', lessons: [{ code: 'Bài 1', title: 'Phân tích đa thức thành nhân tử', types: ['Dùng 7 hằng đẳng thức đáng nhớ', 'Ứng dụng định lí Thalès trong tam giác'] }] },
    ]),
    makeSeedGrade('9', 'Lớp 9', 'middle', [
      { code: 'Chương I', title: 'Phương trình bậc hai & Đường tròn', lessons: [{ code: 'Bài 1', title: 'Hệ thức Viète và hàm số y = ax^2', types: ['Giải phương trình bậc hai và ứng dụng Viète', 'Góc nội tiếp và tứ giác nội tiếp'] }] },
    ]),
    overrideMap?.[10]
      ? convertTocTreeToCurriculumGrade(overrideMap[10], 'high')
      : makeSeedGrade('10', 'Lớp 10', 'high', [
          {
            code: 'Chương I',
            title: 'Mệnh đề và Tập hợp',
            lessons: [
              { code: 'Bài 1', title: 'Mệnh đề', types: ['Xét tính đúng sai và phủ định mệnh đề', 'Mệnh đề kéo theo, tương đương'] },
              { code: 'Bài 2', title: 'Tập hợp và các phép toán trên tập hợp', types: ['Giao, hợp, hiệu của các khoảng số thực', 'Bài toán thực tế dùng biểu đồ Ven'] },
            ],
          },
          {
            code: 'Chương II',
            title: 'Bất phương trình và hệ BPT bậc nhất hai ẩn',
            lessons: [
              { code: 'Bài 3', title: 'Miền nghiệm và bài toán tối ưu tuyến tính', types: ['Biểu diễn miền nghiệm trên mặt phẳng tọa độ', 'Tìm GTLN - GTNN hàm mục tiêu'] },
            ],
          },
        ]),
    convertTocTreeToCurriculumGrade(grade11Toc, 'high'),
    convertTocTreeToCurriculumGrade(grade12Toc, 'high'),
    makeSeedGrade('uni', 'Đại học', 'university', [
      {
        code: 'Học phần I',
        title: 'Giải tích 1 & 2 (Vi tích phân hàm một biến & nhiều biến)',
        lessons: [
          { code: 'Chủ đề 1', title: 'Giới hạn, Khai triển Taylor và Chuỗi số', types: ['Khai triển Taylor - Maclaurin tính giới hạn', 'Tiêu chuẩn hội tụ của chuỗi số dương'] },
          { code: 'Chủ đề 2', title: 'Tích phân bội và Phương trình vi phân', types: ['Tính tích phân kép trong tọa độ cực', 'Giải phương trình vi phân tuyến tính cấp 1, cấp 2'] },
        ],
      },
      {
        code: 'Học phần II',
        title: 'Đại số tuyến tính & Xác suất Thống kê',
        lessons: [
          { code: 'Chủ đề 3', title: 'Ma trận, Định thức và Không gian Vectơ', types: ['Chéo hóa ma trận và trị riêng, vectơ riêng', 'Giải hệ phương trình tuyến tính bằng Gauss'] },
        ],
      },
    ]),
  ];

  if (overrideMap) {
    for (let g = 1; g <= 9; g++) {
      const custom = overrideMap[g];
      if (custom && custom.chapters.length > 0) {
        const idx = catalog.findIndex((item) => item.gradeCode === String(g));
        if (idx !== -1) {
          catalog[idx] = convertTocTreeToCurriculumGrade(custom, g <= 5 ? 'primary' : 'middle');
        }
      }
    }
  }

  return catalog;
}

export function toYouTubeEmbedUrl(rawUrl: string): string | null {
  const trimmed = rawUrl.trim();
  if (!trimmed) return null;
  try {
    const parsed = new URL(trimmed);
    const host = parsed.hostname.replace(/^www\./, '').toLowerCase();
    let videoId = '';

    if (host === 'youtu.be') {
      videoId = parsed.pathname.replace(/^\/+/, '').split('/')[0] ?? '';
    } else if (host === 'youtube.com' || host === 'm.youtube.com') {
      if (parsed.pathname === '/watch') {
        videoId = parsed.searchParams.get('v') ?? '';
      } else if (parsed.pathname.startsWith('/embed/')) {
        videoId = parsed.pathname.split('/')[2] ?? '';
      } else if (parsed.pathname.startsWith('/shorts/')) {
        videoId = parsed.pathname.split('/')[2] ?? '';
      }
    }

    if (!videoId || !/^[a-zA-Z0-9_-]{6,20}$/.test(videoId)) return null;
    return 'https://www.youtube.com/embed/' + videoId;
  } catch {
    return null;
  }
}
`
);

// ============================================================================
// 4. FOCUSED SINGLE-VIEW KNOWLEDGE TREE CLIENT (DROPDOWN + 1 ACTIVE SECTION + CTRL+V)
// ============================================================================
writeFile(
    'src/components/lyceum/KnowledgeTreeHubClient.tsx',
    String.raw`'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Calendar,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Edit3,
  GraduationCap,
  ImagePlus,
  Plus,
  Save,
  Trash2,
  Trophy,
} from 'lucide-react';
import {
  EDUCATION_STAGES,
  PERIODIC_MILESTONES,
  buildDefaultUnit,
  buildFullCurriculumCatalog,
  toYouTubeEmbedUrl,
  type ChallengePeriodCode,
  type CurriculumChapterNode,
  type CurriculumGradeNode,
  type CurriculumLessonNode,
  type LearningPathUnit,
  type WorkedExampleItem,
} from '@/modules/knowledge-tree/learning-path-engine';
import type { MultiGradeTaxonomyMap } from '@/modules/taxonomy-engine/grade12-toc-seed';
import { MathLatexView } from '@/components/math/MathLatexView';
import { MythosFormattedMath } from '@/components/math/MythosFormattedMath';
import {
  GreekLaurelIcon,
  GreekScrollIcon,
  GreekTempleIcon,
  GreekTorchIcon,
  MathSvgVisual,
} from '@/components/math/MathSvgVisuals';

const TAXONOMY_STORAGE_KEY = 'aurelia_taxonomy_by_grade_v2';
const LEARNING_PATH_STORAGE_KEY = 'aurelia_knowledge_tree_paths_v2';

type ActivePane = 'method' | 'examples' | 'video' | 'practice';

interface Props {
  isAdminEditor: boolean;
  viewerName: string;
}

export function KnowledgeTreeHubClient({ isAdminEditor, viewerName }: Props) {
  const [catalog, setCatalog] = useState<CurriculumGradeNode[]>(() => buildFullCurriculumCatalog());
  const [selectedGradeCode, setSelectedGradeCode] = useState<string>('12');
  const [expandedChapters, setExpandedChapters] = useState<Record<string, boolean>>({
    'c12-ch1': true,
    'c11-ch1': true,
  });
  const [selectedChapterId, setSelectedChapterId] = useState<string>('c12-ch1');
  const [selectedLessonId, setSelectedLessonId] = useState<string>('c12-b1');

  // Focused Right-Column Navigation State
  const [selectedUnitId, setSelectedUnitId] = useState<string>('c12-b1-d1');
  const [unitMenuOpen, setUnitMenuOpen] = useState<boolean>(false);
  const [activePane, setActivePane] = useState<ActivePane>('method');
  const [selectedExampleIdx, setSelectedExampleIdx] = useState<number>(0);

  const [editMode, setEditMode] = useState<boolean>(false);
  const [activePeriod, setActivePeriod] = useState<ChallengePeriodCode | null>(null);
  const [activeChallengeScope, setActiveChallengeScope] = useState<'none' | 'lesson' | 'chapter'>('none');
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, number>>({});
  const [checkedAnswers, setCheckedAnswers] = useState<Record<string, boolean>>({});
  const [newUnitTitle, setNewUnitTitle] = useState<string>('');
  const [statusNotice, setStatusNotice] = useState<string>('');

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      try {
        const savedPathsRaw = window.localStorage.getItem(LEARNING_PATH_STORAGE_KEY);
        if (savedPathsRaw) {
          const parsed = JSON.parse(savedPathsRaw) as CurriculumGradeNode[];
          if (Array.isArray(parsed) && parsed.length > 0) {
            setCatalog(parsed);
            return;
          }
        }
        const savedTaxRaw = window.localStorage.getItem(TAXONOMY_STORAGE_KEY);
        if (savedTaxRaw) {
          const taxMap = JSON.parse(savedTaxRaw) as MultiGradeTaxonomyMap;
          setCatalog(buildFullCurriculumCatalog(taxMap));
        }
      } catch {
        // Ignore storage read errors
      }
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  const persistCatalog = (next: CurriculumGradeNode[], msg?: string) => {
    setCatalog(next);
    try {
      window.localStorage.setItem(LEARNING_PATH_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage quota errors
    }
    if (msg) setStatusNotice(msg);
  };

  const activeGrade: CurriculumGradeNode = useMemo(
    () => catalog.find((g) => g.gradeCode === selectedGradeCode) ?? catalog[0],
    [catalog, selectedGradeCode]
  );

  const activeChapter: CurriculumChapterNode | undefined = useMemo(
    () => activeGrade.chapters.find((c) => c.id === selectedChapterId) ?? activeGrade.chapters[0],
    [activeGrade, selectedChapterId]
  );

  const activeLesson: CurriculumLessonNode | undefined = useMemo(
    () => activeChapter?.lessons.find((l) => l.id === selectedLessonId) ?? activeChapter?.lessons[0],
    [activeChapter, selectedLessonId]
  );

  const activeUnit: LearningPathUnit | undefined = useMemo(
    () => activeLesson?.units.find((u) => u.id === selectedUnitId) ?? activeLesson?.units[0],
    [activeLesson, selectedUnitId]
  );

  const activeUnitIndex = useMemo(() => {
    if (!activeLesson || !activeUnit) return 0;
    const idx = activeLesson.units.findIndex((u) => u.id === activeUnit.id);
    return idx >= 0 ? idx : 0;
  }, [activeLesson, activeUnit]);

  const activeExamples: WorkedExampleItem[] = useMemo(() => {
    if (!activeUnit) return [];
    if (activeUnit.examples && activeUnit.examples.length > 0) return activeUnit.examples;
    return [
      {
        id: activeUnit.id + '-fallback',
        label: 'Ví dụ 1',
        title: activeUnit.problemTypeTitle,
        prompt: '',
        solutionLines: activeUnit.workedExample.split(/\r?\n/).filter(Boolean),
      },
    ];
  }, [activeUnit]);

  const safeExampleIdx = Math.min(selectedExampleIdx, Math.max(0, activeExamples.length - 1));
  const currentExample = activeExamples[safeExampleIdx];

  const activePractices = useMemo(() => {
    if (!activeUnit) return [];
    if (activeUnit.practices && activeUnit.practices.length > 0) return activeUnit.practices;
    return [activeUnit.practice];
  }, [activeUnit]);

  const handleSelectGrade = (gradeCode: string) => {
    setSelectedGradeCode(gradeCode);
    setActivePeriod(null);
    setActiveChallengeScope('none');
    setUnitMenuOpen(false);
    const found = catalog.find((g) => g.gradeCode === gradeCode);
    const firstCh = found?.chapters[0];
    const firstLs = firstCh?.lessons[0];
    if (firstCh) {
      setSelectedChapterId(firstCh.id);
      setExpandedChapters((prev) => ({ ...prev, [firstCh.id]: true }));
    }
    if (firstLs) {
      setSelectedLessonId(firstLs.id);
      setSelectedUnitId(firstLs.units[0]?.id ?? '');
      setSelectedExampleIdx(0);
      setActivePane('method');
    }
  };

  const handleSelectLesson = (chapterId: string, lesson: CurriculumLessonNode) => {
    setSelectedChapterId(chapterId);
    setSelectedLessonId(lesson.id);
    setSelectedUnitId(lesson.units[0]?.id ?? '');
    setSelectedExampleIdx(0);
    setActivePane('method');
    setActivePeriod(null);
    setActiveChallengeScope('none');
    setUnitMenuOpen(false);
  };

  const handleSelectUnit = (unitId: string) => {
    setSelectedUnitId(unitId);
    setSelectedExampleIdx(0);
    setUnitMenuOpen(false);
  };

  const updateActiveLessonUnits = (
    updater: (units: LearningPathUnit[]) => LearningPathUnit[],
    notice?: string
  ) => {
    if (!activeChapter || !activeLesson) return;
    const next = catalog.map((g) =>
      g.gradeCode !== activeGrade.gradeCode
        ? g
        : {
            ...g,
            chapters: g.chapters.map((ch) =>
              ch.id !== activeChapter.id
                ? ch
                : {
                    ...ch,
                    lessons: ch.lessons.map((ls) =>
                      ls.id !== activeLesson.id ? ls : { ...ls, units: updater(ls.units) }
                    ),
                  }
            ),
          }
    );
    persistCatalog(next, notice);
  };

  const handleAddUnit = () => {
    const title = newUnitTitle.trim();
    if (!title || !activeLesson) return;
    const newId = 'unit-' + Date.now().toString(36);
    const unit = buildDefaultUnit(newId, title, activeLesson.title);
    updateActiveLessonUnits((units) => [...units, unit], 'Đã thêm dạng toán: ' + title);
    setSelectedUnitId(newId);
    setNewUnitTitle('');
  };

  const handleDeleteCurrentUnit = () => {
    if (!activeUnit || !activeLesson || activeLesson.units.length <= 1) return;
    const remaining = activeLesson.units.filter((u) => u.id !== activeUnit.id);
    updateActiveLessonUnits(() => remaining, 'Đã xóa dạng toán khỏi bài học.');
    setSelectedUnitId(remaining[0]?.id ?? '');
  };

  const handleUpdateCurrentUnit = (
    patcher: (u: LearningPathUnit) => LearningPathUnit,
    notice?: string
  ) => {
    if (!activeUnit) return;
    updateActiveLessonUnits(
      (units) => units.map((u) => (u.id !== activeUnit.id ? u : patcher(u))),
      notice
    );
  };

  const handleAttachIllustrationToExample = (exampleId: string, dataUrl: string) => {
    handleUpdateCurrentUnit(
      (u) => ({
        ...u,
        examples: u.examples.map((ex) =>
          ex.id !== exampleId ? ex : { ...ex, illustrationUrl: dataUrl }
        ),
      }),
      'Đã đính kèm hình minh họa vào ví dụ.'
    );
  };

  const handlePasteIllustration = (
    e: React.ClipboardEvent<HTMLDivElement>,
    exampleId: string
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
              handleAttachIllustrationToExample(exampleId, reader.result);
            }
          };
          reader.readAsDataURL(file);
        }
        break;
      }
    }
  };

  const handleSelectIllustrationFile = (
    e: React.ChangeEvent<HTMLInputElement>,
    exampleId: string
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        handleAttachIllustrationToExample(exampleId, reader.result);
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleAddExampleToUnit = () => {
    if (!activeUnit) return;
    const nextIdx = activeExamples.length + 1;
    const newEx: WorkedExampleItem = {
      id: activeUnit.id + '-ex-' + Date.now().toString(36),
      label: 'Ví dụ ' + nextIdx,
      title: 'Ví dụ minh họa ' + nextIdx,
      prompt: 'Nhập đề bài ví dụ tại đây...',
      solutionLines: ['1. Bước 1: Tìm tập xác định và phân tích giả thiết.', '2. Bước 2: Giải chi tiết và kết luận.'],
      needsIllustration: true,
    };
    handleUpdateCurrentUnit(
      (u) => ({ ...u, examples: [...u.examples, newEx] }),
      'Đã thêm Ví dụ ' + nextIdx + ' cho dạng toán hiện tại.'
    );
    setSelectedExampleIdx(activeExamples.length);
  };

  const activeMilestone = useMemo(
    () => PERIODIC_MILESTONES.find((m) => m.code === activePeriod) ?? null,
    [activePeriod]
  );

  return (
    <div className="mx-auto max-w-[1440px] space-y-4 px-4 py-5 text-[#F1ECE1]">
      {/* Compact Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#E6C24A]/35 bg-[#131D2E] px-5 py-3.5">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#E6C24A]">
            <GraduationCap className="h-4 w-4" />
            <span>Cây Tri thức &amp; Lộ trình Ôn tập (Lớp 1 → Đại học)</span>
          </div>
          <p className="mt-0.5 text-xs text-[#94A3B8]">
            Chọn Bài bên trái → Chọn Dạng toán &amp; đúng 1 chuyên mục ở cột phải để ôn tập tập trung.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {isAdminEditor && (
            <button
              type="button"
              onClick={() => setEditMode((v) => !v)}
              className={
                'inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-bold transition ' +
                (editMode
                  ? 'border-emerald-400 bg-emerald-500/20 text-emerald-200'
                  : 'border-[#E6C24A]/60 bg-[#E6C24A] text-[#0B1320]')
              }
            >
              {editMode ? <Save className="h-3.5 w-3.5" /> : <Edit3 className="h-3.5 w-3.5" />}
              <span>{editMode ? 'Đang bật Biên soạn (Admin)' : 'Biên soạn nội dung (Admin)'}</span>
            </button>
          )}
          <span className="rounded-lg border border-[#24324A] bg-[#0B1320] px-2.5 py-1.5 text-[11px] text-[#94A3B8]">
            {viewerName}
          </span>
        </div>
      </div>

      {/* Periodic Challenges Strip */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#24324A] bg-[#0B1320]/90 px-4 py-2">
        <div className="flex items-center gap-2 text-xs font-semibold text-[#E6C24A]">
          <Calendar className="h-3.5 w-3.5" />
          <span>Thử thách định kỳ ({activeGrade.label}):</span>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {PERIODIC_MILESTONES.map((m) => {
            const active = activePeriod === m.code;
            return (
              <button
                key={m.code}
                type="button"
                onClick={() => {
                  setActivePeriod(active ? null : m.code);
                  setActiveChallengeScope('none');
                }}
                className={
                  'rounded-lg border px-2.5 py-1 text-[11px] font-semibold transition ' +
                  (active
                    ? 'border-[#E6C24A] bg-[#E6C24A] text-[#0B1320]'
                    : 'border-[#24324A] bg-[#131D2E] text-[#F1ECE1] hover:border-[#E6C24A]/60')
                }
              >
                {m.shortLabel}
              </button>
            );
          })}
        </div>
      </div>

      {statusNotice && (
        <div className="flex items-center justify-between gap-2 rounded-xl border border-emerald-500/40 bg-emerald-950/30 px-3.5 py-2 text-xs text-emerald-200">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
            <span>{statusNotice}</span>
          </div>
          <button
            type="button"
            onClick={() => setStatusNotice('')}
            className="text-[11px] text-emerald-300/80 hover:text-white"
          >
            Đóng
          </button>
        </div>
      )}

      {/* Main 2-Column Workspace */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        {/* LEFT COLUMN: Curriculum Tree */}
        <aside className="al-scrollbar max-h-[78vh] space-y-3 overflow-y-auto rounded-2xl border border-[#24324A] bg-[#0B1320]/95 p-3.5 lg:col-span-4">
          <div className="space-y-2 border-b border-[#24324A] pb-3">
            {EDUCATION_STAGES.map((stage) => (
              <div key={stage.id} className="space-y-1">
                <div className="text-[10px] font-semibold uppercase tracking-wider text-[#94A3B8]">
                  {stage.label}
                </div>
                <div className="flex flex-wrap gap-1">
                  {stage.grades.map((gCode) => {
                    const active = selectedGradeCode === gCode;
                    return (
                      <button
                        key={gCode}
                        type="button"
                        onClick={() => handleSelectGrade(gCode)}
                        className={
                          'rounded-md border px-2 py-0.5 text-[11px] font-semibold transition ' +
                          (active
                            ? 'border-[#E6C24A] bg-[#E6C24A] text-[#0B1320]'
                            : 'border-[#24324A] bg-[#131D2E] text-[#F1ECE1]/85 hover:border-[#E6C24A]/50')
                        }
                      >
                        {gCode === 'uni' ? 'Đại học' : 'L' + gCode}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>

          <div className="space-y-2">
            {activeGrade.chapters.map((ch) => {
              const isOpen = Boolean(expandedChapters[ch.id] || ch.id === activeChapter?.id);
              return (
                <div
                  key={ch.id}
                  className="overflow-hidden rounded-xl border border-[#24324A] bg-[#131D2E]/80"
                >
                  <button
                    type="button"
                    onClick={() =>
                      setExpandedChapters((prev) => ({ ...prev, [ch.id]: !isOpen }))
                    }
                    className="flex w-full items-start justify-between gap-2 px-3 py-2 text-left hover:bg-[#1A2740]"
                  >
                    <div className="text-xs">
                      <span className="font-bold text-[#E6C24A]">{ch.code}. </span>
                      <span className="font-semibold text-white">{ch.title}</span>
                    </div>
                    {isOpen ? (
                      <ChevronDown className="mt-0.5 h-4 w-4 shrink-0 text-[#E6C24A]" />
                    ) : (
                      <ChevronRight className="mt-0.5 h-4 w-4 shrink-0 text-[#94A3B8]" />
                    )}
                  </button>

                  {isOpen && (
                    <div className="space-y-1 border-t border-[#24324A] bg-[#0B1320]/70 p-2">
                      {ch.lessons.map((ls) => {
                        const isSelected = activeLesson?.id === ls.id && !activePeriod;
                        return (
                          <button
                            key={ls.id}
                            type="button"
                            onClick={() => handleSelectLesson(ch.id, ls)}
                            className={
                              'flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-1.5 text-left text-xs transition ' +
                              (isSelected
                                ? 'bg-[#E6C24A]/18 font-semibold text-[#E6C24A] ring-1 ring-[#E6C24A]/50'
                                : 'text-[#F1ECE1]/85 hover:bg-[#131D2E]')
                            }
                          >
                            <span className="truncate">
                              {ls.code}. {ls.title}
                            </span>
                            <span className="shrink-0 font-mono text-[10px] text-[#94A3B8]">
                              {ls.units.length} dạng
                            </span>
                          </button>
                        );
                      })}

                      <button
                        type="button"
                        onClick={() => {
                          setSelectedChapterId(ch.id);
                          setActivePeriod(null);
                          setActiveChallengeScope('chapter');
                        }}
                        className="mt-1 flex w-full items-center gap-1.5 rounded-lg border border-amber-500/35 bg-amber-950/25 px-2.5 py-1.5 text-left text-[11px] font-semibold text-amber-300 hover:bg-amber-950/45"
                      >
                        <Trophy className="h-3.5 w-3.5 shrink-0" />
                        <span>Thử thách cuối {ch.code}</span>
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </aside>

        {/* RIGHT COLUMN: Focused Full-Pane View (Dropdown + Single Selected Content) */}
        <section className="space-y-4 lg:col-span-8">
          {activeMilestone ? (
            <div className="space-y-4 rounded-2xl border border-[#E6C24A]/45 bg-[#131D2E] p-6">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#24324A] pb-3">
                <div>
                  <span className="rounded bg-[#E6C24A]/20 px-2 py-0.5 text-[11px] font-bold text-[#E6C24A]">
                    {activeGrade.label} · {activeMilestone.shortLabel}
                  </span>
                  <h2 className="mt-1 text-lg font-bold text-white">{activeMilestone.fullLabel}</h2>
                  <p className="mt-0.5 text-xs text-[#94A3B8]">{activeMilestone.description}</p>
                </div>
                <span className="rounded-lg border border-[#24324A] bg-[#0B1320] px-3 py-1.5 font-mono text-xs text-[#E6C24A]">
                  Thời lượng: {activeMilestone.durationMinutes} phút
                </span>
              </div>

              <div className="rounded-xl border border-[#24324A] bg-[#0B1320]/80 p-4 text-xs leading-relaxed text-[#F1ECE1]">
                Khu vực thử thách định kỳ này liên kết trực tiếp với <strong>Xưởng Ma trận &amp; Ngân hàng câu hỏi</strong> của {activeGrade.label}. Học sinh làm đề tổng hợp theo mốc <strong>{activeMilestone.fullLabel}</strong> để rà soát lỗ hổng kiến thức và cập nhật chỉ số <strong>p–d</strong>.
              </div>

              <button
                type="button"
                onClick={() => setActivePeriod(null)}
                className="rounded-lg border border-[#2E4161] bg-[#0B1320] px-3.5 py-1.5 text-xs font-semibold text-[#E6C24A] hover:border-[#E6C24A]"
              >
                Quay lại nội dung bài học
              </button>
            </div>
          ) : activeChallengeScope !== 'none' && activeChapter && activeLesson ? (
            <div className="space-y-4 rounded-2xl border border-amber-400/45 bg-[#131D2E] p-6">
              {(() => {
                const spec =
                  activeChallengeScope === 'chapter'
                    ? activeChapter.chapterChallenge
                    : activeLesson.lessonChallenge;
                const q = spec.questions[0];
                const qKey = 'challenge-' + spec.id;
                const picked = selectedAnswers[qKey];
                const checked = checkedAnswers[qKey];
                return (
                  <>
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#24324A] pb-3">
                      <div>
                        <span className="inline-flex items-center gap-1 rounded bg-amber-500/20 px-2 py-0.5 text-[11px] font-bold text-amber-300">
                          <Trophy className="h-3 w-3" />
                          <span>
                            {activeChallengeScope === 'chapter' ? 'Thử thách Chương' : 'Thử thách cuối Bài'}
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

                    {q && (
                      <div className="space-y-3 rounded-xl border border-[#24324A] bg-[#0B1320]/85 p-4 text-xs">
                        <div className="font-medium text-white">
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
                          Chấm thử thách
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
                    )}
                  </>
                );
              })()}
            </div>
          ) : activeChapter && activeLesson && activeUnit ? (
            <div className="space-y-4">
              {/* Lesson Header + Dropdown Menu of Problem Types */}
              <div className="space-y-3 rounded-2xl border border-[#24324A] bg-[#131D2E] p-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <div className="text-[11px] font-semibold text-[#E6C24A]">
                      {activeGrade.label} · {activeChapter.code}: {activeChapter.title}
                    </div>
                    <h2 className="mt-0.5 text-lg font-bold text-white">
                      {activeLesson.code}. {activeLesson.title}
                    </h2>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveChallengeScope('lesson')}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[#E6C24A] px-3.5 py-2 text-xs font-bold text-[#0B1320] hover:brightness-105"
                  >
                    <Trophy className="h-3.5 w-3.5" />
                    <span>Thử thách cuối Bài</span>
                  </button>
                </div>

                {/* Dropdown Selector for Problem Types */}
                <div className="relative">
                  <button
                    type="button"
                    onClick={() => setUnitMenuOpen((o) => !o)}
                    className="flex w-full items-center justify-between gap-3 rounded-xl border border-[#E6C24A]/55 bg-[#0B1320] px-4 py-2.5 text-left transition hover:border-[#E6C24A]"
                  >
                    <div className="flex min-w-0 items-center gap-2.5">
                      <span className="shrink-0 rounded-md bg-[#E6C24A]/20 px-2 py-0.5 font-mono text-[11px] font-bold text-[#E6C24A]">
                        Chặng {activeUnitIndex + 1}/{activeLesson.units.length}
                      </span>
                      <span className="truncate text-sm font-bold text-white">
                        {activeUnit.problemTypeTitle}
                      </span>
                    </div>
                    <ChevronDown
                      className={
                        'h-4 w-4 shrink-0 text-[#E6C24A] transition-transform ' +
                        (unitMenuOpen ? 'rotate-180' : '')
                      }
                    />
                  </button>

                  {unitMenuOpen && (
                    <div className="absolute right-0 left-0 z-20 mt-1.5 overflow-hidden rounded-xl border border-[#E6C24A]/45 bg-[#0B1320] p-1.5 shadow-2xl">
                      {activeLesson.units.map((u, idx) => {
                        const isCur = u.id === activeUnit.id;
                        return (
                          <button
                            key={u.id}
                            type="button"
                            onClick={() => handleSelectUnit(u.id)}
                            className={
                              'flex w-full items-center justify-between gap-2 rounded-lg px-3 py-2 text-left text-xs transition ' +
                              (isCur
                                ? 'bg-[#E6C24A]/20 font-bold text-[#E6C24A]'
                                : 'text-[#F1ECE1] hover:bg-[#131D2E]')
                            }
                          >
                            <span className="truncate">
                              <span className="mr-2 font-mono text-[11px] opacity-75">
                                {idx + 1}.
                              </span>
                              {u.problemTypeTitle}
                            </span>
                            <span className="shrink-0 text-[10px] text-[#94A3B8]">
                              {u.examples.length} VD · {u.practices.length} BT
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>

                {/* Single-Content Section Selector Bar (Greek Mythos Icons) */}
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                  <button
                    type="button"
                    onClick={() => setActivePane('method')}
                    className={
                      'flex items-center justify-center gap-2 rounded-xl border px-3 py-2 text-xs font-semibold transition ' +
                      (activePane === 'method'
                        ? 'border-[#E6C24A] bg-[#E6C24A] text-[#0B1320]'
                        : 'border-[#24324A] bg-[#0B1320]/80 text-[#F1ECE1] hover:border-[#E6C24A]/60')
                    }
                  >
                    <GreekScrollIcon className="h-4 w-4 shrink-0" />
                    <span>Phương pháp</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setActivePane('examples')}
                    className={
                      'flex items-center justify-center gap-2 rounded-xl border px-3 py-2 text-xs font-semibold transition ' +
                      (activePane === 'examples'
                        ? 'border-[#E6C24A] bg-[#E6C24A] text-[#0B1320]'
                        : 'border-[#24324A] bg-[#0B1320]/80 text-[#F1ECE1] hover:border-[#E6C24A]/60')
                    }
                  >
                    <GreekTempleIcon className="h-4 w-4 shrink-0" />
                    <span>Ví dụ ({activeExamples.length})</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setActivePane('video')}
                    className={
                      'flex items-center justify-center gap-2 rounded-xl border px-3 py-2 text-xs font-semibold transition ' +
                      (activePane === 'video'
                        ? 'border-[#E6C24A] bg-[#E6C24A] text-[#0B1320]'
                        : 'border-[#24324A] bg-[#0B1320]/80 text-[#F1ECE1] hover:border-[#E6C24A]/60')
                    }
                  >
                    <GreekTorchIcon className="h-4 w-4 shrink-0" />
                    <span>Video mô phỏng</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setActivePane('practice')}
                    className={
                      'flex items-center justify-center gap-2 rounded-xl border px-3 py-2 text-xs font-semibold transition ' +
                      (activePane === 'practice'
                        ? 'border-[#E6C24A] bg-[#E6C24A] text-[#0B1320]'
                        : 'border-[#24324A] bg-[#0B1320]/80 text-[#F1ECE1] hover:border-[#E6C24A]/60')
                    }
                  >
                    <GreekLaurelIcon className="h-4 w-4 shrink-0" />
                    <span>Thử sức ({activePractices.length})</span>
                  </button>
                </div>
              </div>

              {/* FOCUSED SINGLE-PANE CONTENT CANVAS */}
              <div className="min-h-[420px] rounded-2xl border border-[#24324A] bg-[#131D2E] p-5">
                {/* PANE 1: PHƯƠNG PHÁP & KIẾN THỨC */}
                {activePane === 'method' && (
                  <div className="space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#24324A] pb-3">
                      <div className="flex items-center gap-2 text-sm font-bold text-[#E6C24A]">
                        <GreekScrollIcon className="h-4 w-4" />
                        <span>Phương pháp &amp; Kiến thức cốt lõi</span>
                      </div>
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
                    </div>

                    {editMode ? (
                      <div className="space-y-3 text-xs">
                        <label className="block space-y-1">
                          <span className="text-[#94A3B8]">Tên Dạng toán</span>
                          <input
                            type="text"
                            value={activeUnit.problemTypeTitle}
                            onChange={(e) =>
                              handleUpdateCurrentUnit((u) => ({
                                ...u,
                                problemTypeTitle: e.target.value,
                              }))
                            }
                            className="w-full rounded-lg border border-[#24324A] bg-[#0B1320] px-3 py-2 text-[#F1ECE1]"
                          />
                        </label>
                        <label className="block space-y-1">
                          <span className="text-[#94A3B8]">
                            Nội dung Phương pháp (mỗi ý một dòng, hỗ trợ LaTeX $...$, không cần gõ **)
                          </span>
                          <textarea
                            rows={7}
                            value={
                              activeUnit.methodSections?.[0]?.lines.join('\n') ||
                              activeUnit.theoryContent
                            }
                            onChange={(e) => {
                              const lines = e.target.value.split('\n');
                              handleUpdateCurrentUnit((u) => ({
                                ...u,
                                theoryContent: e.target.value,
                                methodSections:
                                  u.methodSections.length > 0
                                    ? [
                                        { ...u.methodSections[0], lines },
                                        ...u.methodSections.slice(1),
                                      ]
                                    : [{ heading: 'Phương pháp giải', lines }],
                              }));
                            }}
                            className="w-full rounded-lg border border-[#24324A] bg-[#0B1320] p-3 text-[#F1ECE1]"
                          />
                        </label>
                      </div>
                    ) : (
                      <div className="space-y-4">
                        {(activeUnit.methodSections ?? []).map((sec, idx) => (
                          <div
                            key={idx}
                            className="space-y-3 rounded-xl border border-[#24324A] bg-[#0B1320]/85 p-4"
                          >
                            <h3 className="text-sm font-bold text-[#E6C24A]">{sec.heading}</h3>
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
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {/* PANE 2: VÍ DỤ MINH HỌA (NHIỀU VÍ DỤ + VẼ SVG TRỰC TIẾP + DÁN ẢNH CTRL+V) */}
                {activePane === 'examples' && currentExample && (
                  <div
                    className="space-y-4"
                    onPaste={(e) => handlePasteIllustration(e, currentExample.id)}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#24324A] pb-3">
                      <div className="flex flex-wrap items-center gap-1.5">
                        {activeExamples.map((ex, idx) => {
                          const isCur = idx === safeExampleIdx;
                          return (
                            <button
                              key={ex.id}
                              type="button"
                              onClick={() => setSelectedExampleIdx(idx)}
                              className={
                                'rounded-lg border px-3 py-1.5 text-xs font-semibold transition ' +
                                (isCur
                                  ? 'border-sky-400 bg-sky-400/20 text-sky-200'
                                  : 'border-[#24324A] bg-[#0B1320] text-[#94A3B8] hover:text-white')
                              }
                            >
                              {ex.label}
                            </button>
                          );
                        })}
                      </div>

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
                    </div>

                    {editMode ? (
                      <div className="space-y-3 text-xs">
                        <label className="block space-y-1">
                          <span className="text-[#94A3B8]">Tiêu đề Ví dụ</span>
                          <input
                            type="text"
                            value={currentExample.title}
                            onChange={(e) =>
                              handleUpdateCurrentUnit((u) => ({
                                ...u,
                                examples: u.examples.map((ex) =>
                                  ex.id !== currentExample.id
                                    ? ex
                                    : { ...ex, title: e.target.value }
                                ),
                              }))
                            }
                            className="w-full rounded-lg border border-[#24324A] bg-[#0B1320] px-3 py-1.5 text-[#F1ECE1]"
                          />
                        </label>
                        <label className="block space-y-1">
                          <span className="text-[#94A3B8]">Đề bài (hỗ trợ LaTeX $...$)</span>
                          <textarea
                            rows={2}
                            value={currentExample.prompt}
                            onChange={(e) =>
                              handleUpdateCurrentUnit((u) => ({
                                ...u,
                                examples: u.examples.map((ex) =>
                                  ex.id !== currentExample.id
                                    ? ex
                                    : { ...ex, prompt: e.target.value }
                                ),
                              }))
                            }
                            className="w-full rounded-lg border border-[#24324A] bg-[#0B1320] p-2.5 text-[#F1ECE1]"
                          />
                        </label>
                        <label className="block space-y-1">
                          <span className="text-[#94A3B8]">Lời giải từng bước (mỗi bước một dòng)</span>
                          <textarea
                            rows={5}
                            value={currentExample.solutionLines.join('\n')}
                            onChange={(e) =>
                              handleUpdateCurrentUnit((u) => ({
                                ...u,
                                examples: u.examples.map((ex) =>
                                  ex.id !== currentExample.id
                                    ? ex
                                    : { ...ex, solutionLines: e.target.value.split('\n') }
                                ),
                              }))
                            }
                            className="w-full rounded-lg border border-[#24324A] bg-[#0B1320] p-2.5 text-[#F1ECE1]"
                          />
                        </label>
                      </div>
                    ) : (
                      <div className="space-y-4">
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

                        {/* System-rendered Math SVG Visual (Graph / Variation Table) */}
                        {currentExample.svgVisualId && (
                          <MathSvgVisual visualId={currentExample.svgVisualId} />
                        )}

                        {/* Step-by-step Solution */}
                        <div className="space-y-2.5 rounded-xl border border-[#24324A] bg-[#0B1320]/85 p-4">
                          <div className="text-xs font-bold uppercase tracking-wider text-[#E6C24A]">
                            Lời giải chi tiết
                          </div>
                          <MythosFormattedMath lines={currentExample.solutionLines} />
                        </div>

                        {/* Optional Real-World Illustration Drop/Paste Zone (Ctrl+V) */}
                        {(currentExample.illustrationUrl ||
                          currentExample.needsIllustration ||
                          isAdminEditor) && (
                          <div className="space-y-2.5 rounded-xl border border-dashed border-[#2E4161] bg-[#0B1320]/60 p-3.5 text-xs">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <div className="flex items-center gap-1.5 font-semibold text-[#94A3B8]">
                                <ImagePlus className="h-4 w-4 text-[#E6C24A]" />
                                <span>Ảnh minh họa thực tế (nhấn Ctrl + V trực tiếp hoặc chọn file)</span>
                              </div>
                              <button
                                type="button"
                                onClick={() => fileInputRef.current?.click()}
                                className="rounded-lg border border-[#2E4161] bg-[#131D2E] px-2.5 py-1 text-[11px] font-semibold text-[#E6C24A] hover:border-[#E6C24A]"
                              >
                                Chọn ảnh đính kèm
                              </button>
                              <input
                                ref={fileInputRef}
                                type="file"
                                accept="image/*"
                                onChange={(e) => handleSelectIllustrationFile(e, currentExample.id)}
                                className="hidden"
                              />
                            </div>

                            {currentExample.illustrationUrl ? (
                              <div className="overflow-hidden rounded-lg border border-[#24324A] bg-[#08101C] p-2">
                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                <img
                                  src={currentExample.illustrationUrl}
                                  alt={currentExample.title}
                                  className="mx-auto max-h-64 rounded object-contain"
                                />
                              </div>
                            ) : (
                              <p className="text-[11px] text-[#64748B]">
                                {currentExample.illustrationHint ||
                                  'Đang để trống — bạn có thể chụp màn hình rồi bấm Ctrl + V ngay tại khung này để đính kèm hình minh họa.'}
                              </p>
                            )}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                )}

                {/* PANE 3: VIDEO & MÔ PHỎNG */}
                {activePane === 'video' && (
                  <div className="space-y-4">
                    <div className="flex items-center gap-2 border-b border-[#24324A] pb-3 text-sm font-bold text-purple-300">
                      <GreekTorchIcon className="h-4 w-4" />
                      <span>Video bài giảng &amp; Mô phỏng trực quan</span>
                    </div>

                    {editMode && (
                      <label className="block space-y-1 text-xs">
                        <span className="text-[#94A3B8]">Dán đường dẫn YouTube hoặc MP4</span>
                        <input
                          type="url"
                          value={activeUnit.videoUrl}
                          onChange={(e) =>
                            handleUpdateCurrentUnit((u) => ({ ...u, videoUrl: e.target.value }))
                          }
                          placeholder="https://www.youtube.com/watch?v=..."
                          className="w-full rounded-lg border border-[#24324A] bg-[#0B1320] px-3 py-2 text-[#F1ECE1]"
                        />
                      </label>
                    )}

                    {(() => {
                      const embedUrl = toYouTubeEmbedUrl(activeUnit.videoUrl);
                      if (embedUrl) {
                        return (
                          <div className="aspect-video w-full overflow-hidden rounded-xl border border-[#24324A]">
                            <iframe
                              src={embedUrl}
                              title={activeUnit.problemTypeTitle}
                              className="h-full w-full"
                              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                              allowFullScreen
                            />
                          </div>
                        );
                      }
                      if (activeUnit.videoUrl.trim()) {
                        return (
                          <a
                            href={activeUnit.videoUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-block rounded-lg border border-sky-400/40 bg-[#0B1320] px-4 py-2 text-xs text-sky-300 underline"
                          >
                            Mở video mô phỏng: {activeUnit.videoUrl}
                          </a>
                        );
                      }
                      return (
                        <div className="rounded-xl border border-dashed border-[#2E4161] bg-[#0B1320]/70 p-8 text-center text-xs text-[#94A3B8]">
                          Dạng toán này chưa gắn video mô phỏng. Admin có thể bật nút <span className="font-semibold text-[#E6C24A]">Biên soạn nội dung</span> để dán link YouTube Manim / bài giảng bất cứ lúc nào.
                        </div>
                      );
                    })()}
                  </div>
                )}

                {/* PANE 4: BÀI TẬP THỬ SỨC */}
                {activePane === 'practice' && (
                  <div className="space-y-4">
                    <div className="flex items-center gap-2 border-b border-[#24324A] pb-3 text-sm font-bold text-emerald-300">
                      <GreekLaurelIcon className="h-4 w-4" />
                      <span>Bài tập thử sức ({activePractices.length} câu)</span>
                    </div>

                    <div className="space-y-4">
                      {activePractices.map((item, pIdx) => {
                        const qKey = 'prac-' + activeUnit.id + '-' + (item.id ?? pIdx);
                        const picked = selectedAnswers[qKey];
                        const checked = checkedAnswers[qKey];
                        return (
                          <div
                            key={qKey}
                            className="space-y-3 rounded-xl border border-[#24324A] bg-[#0B1320]/90 p-4 text-xs"
                          >
                            <div className="text-[11px] font-bold text-[#E6C24A]">
                              {item.label || 'Câu ' + (pIdx + 1)}
                            </div>
                            <div className="text-[13px] text-white">
                              <MathLatexView content={item.prompt} compact richMode={false} />
                            </div>
                            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                              {item.options.map((opt, oIdx) => (
                                <button
                                  key={oIdx}
                                  type="button"
                                  onClick={() =>
                                    setSelectedAnswers((prev) => ({ ...prev, [qKey]: oIdx }))
                                  }
                                  className={
                                    'rounded-lg border px-3 py-2 text-left transition ' +
                                    (picked === oIdx
                                      ? 'border-[#E6C24A] bg-[#E6C24A]/15 text-white'
                                      : 'border-[#24324A] bg-[#131D2E] text-[#F1ECE1]/90 hover:border-[#E6C24A]/50')
                                  }
                                >
                                  <span className="mr-1.5 font-bold text-[#E6C24A]">
                                    {String.fromCharCode(65 + oIdx)}.
                                  </span>
                                  <span className="inline-block align-middle">
                                    <MathLatexView content={opt} compact richMode={false} />
                                  </span>
                                </button>
                              ))}
                            </div>
                            <div className="flex items-center gap-3">
                              <button
                                type="button"
                                disabled={picked === undefined}
                                onClick={() =>
                                  setCheckedAnswers((prev) => ({ ...prev, [qKey]: true }))
                                }
                                className="rounded-lg bg-[#E6C24A] px-3.5 py-1.5 text-xs font-bold text-[#0B1320] disabled:opacity-50"
                              >
                                Kiểm tra đáp án
                              </button>
                              {checked && (
                                <span
                                  className={
                                    'font-semibold ' +
                                    (picked === item.correctIndex
                                      ? 'text-emerald-300'
                                      : 'text-rose-300')
                                  }
                                >
                                  {picked === item.correctIndex
                                    ? 'Chính xác!'
                                    : 'Chưa đúng — xem lời giải bên dưới'}
                                </span>
                              )}
                            </div>
                            {checked && (
                              <div className="rounded-lg border border-[#24324A] bg-[#131D2E] p-3 text-xs text-[#F1ECE1]/95">
                                <MathLatexView content={item.explanation} compact richMode={false} />
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>

              {/* Admin Bar: Add New Problem Type */}
              {editMode && (
                <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-dashed border-[#E6C24A]/50 bg-[#0B1320]/80 p-3.5">
                  <input
                    type="text"
                    value={newUnitTitle}
                    onChange={(e) => setNewUnitTitle(e.target.value)}
                    placeholder="Nhập tên Dạng toán mới muốn thêm vào bài học..."
                    className="flex-1 rounded-lg border border-[#24324A] bg-[#131D2E] px-3 py-1.5 text-xs text-[#F1ECE1]"
                  />
                  <button
                    type="button"
                    onClick={handleAddUnit}
                    className="inline-flex items-center gap-1 rounded-lg bg-[#E6C24A] px-3.5 py-1.5 text-xs font-bold text-[#0B1320]"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    <span>Thêm Dạng toán</span>
                  </button>
                </div>
              )}
            </div>
          ) : null}
        </section>
      </div>
    </div>
  );
}
`
);

// ============================================================================
// 5. UNIT TEST FOR STEP 19 (GRADE 12 LESSON 1 + ZERO RAW **)
// ============================================================================
writeFile(
    'tests/knowledge-tree/step19-grade12-lesson1.test.ts',
    String.raw`import { describe, expect, it } from 'vitest';
import {
  buildFullCurriculumCatalog,
  buildGrade12Lesson1Units,
} from '@/modules/knowledge-tree/learning-path-engine';

describe('Step 19 — Focused Right-Pane & Grade 12 Lesson 1 (SGK Pages 5-9)', () => {
  it('provides 3 structured problem types with multiple examples and SVG visual IDs', () => {
    const units = buildGrade12Lesson1Units();
    expect(units).toHaveLength(3);
    expect(units[0].examples.length).toBeGreaterThanOrEqual(3);
    expect(units[1].examples.length).toBeGreaterThanOrEqual(4);
    expect(units[2].examples.length).toBeGreaterThanOrEqual(2);

    const visualIds = units.flatMap((u) => u.examples.map((ex) => ex.svgVisualId).filter(Boolean));
    expect(visualIds).toContain('g12-b1-h12-parabola');
    expect(visualIds).toContain('g12-b1-bbt-vd3');
    expect(visualIds).toContain('g12-b1-h17-extrema');
  });

  it('contains zero raw markdown double-asterisk tokens in Grade 12 Lesson 1 content', () => {
    const units = buildGrade12Lesson1Units();
    const serialized = JSON.stringify(units);
    expect(serialized).not.toContain('**');
  });

  it('wires Grade 12 Lesson 1 rich units directly into the full catalog', () => {
    const catalog = buildFullCurriculumCatalog();
    const grade12 = catalog.find((g) => g.gradeCode === '12');
    const lesson1 = grade12?.chapters[0]?.lessons[0];
    expect(lesson1?.id).toBe('c12-b1');
    expect(lesson1?.units).toHaveLength(3);
    expect(lesson1?.units[1].examples[1].svgVisualId).toBe('g12-b1-bbt-vd3');
  });
});
`
);

console.log('\n=== HOAN TAT BOOTSTRAP STEP 19 (FOCUSED MENU + GREEK ICONS + SVG PLOTS + GRADE 12 BAI 1) ===');