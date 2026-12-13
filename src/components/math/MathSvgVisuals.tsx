'use client';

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
  horizontalAsymptotes?: Array<{ y: number; label: string }>;
  verticalAsymptotes?: Array<{ x: number; label: string; labelSide?: 'left' | 'right' }>;
  obliqueAsymptote?: { a: number; b: number; label: string };
  holePoints?: Array<{ x: number; y: number; label: string; dx?: number; dy?: number; guide?: boolean }>;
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
  let prevY: number | null = null;
  const maxJump = (config.yMax - config.yMin) * 0.45;
  const steps = 320;
  for (let i = 0; i <= steps; i++) {
    const x = config.xMin + (i / steps) * (config.xMax - config.xMin);
    const y = config.fn(x);
    if (y === null || !Number.isFinite(y) || y < config.yMin - 0.5 || y > config.yMax + 0.5) {
      if (current.length > 1) segments.push('M ' + current.join(' L '));
      current = [];
      prevY = null;
    } else {
      if (prevY !== null && Math.abs(y - prevY) > maxJump) {
        if (current.length > 1) segments.push('M ' + current.join(' L '));
        current = [];
      }
      const clampedY = Math.max(config.yMin, Math.min(config.yMax, y));
      current.push(toX(x).toFixed(1) + ' ' + toY(clampedY).toFixed(1));
      prevY = y;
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

        {/* Multiple Horizontal Asymptotes */}
        {(config.horizontalAsymptotes ?? []).map((ha, idx) => (
          <g key={'ha-' + idx}>
            <line
              x1={padL}
              y1={toY(ha.y)}
              x2={W - padR}
              y2={toY(ha.y)}
              stroke="#34D399"
              strokeDasharray="5 4"
              strokeWidth="1.5"
            />
            <text
              x={W - padR - 4}
              y={toY(ha.y) - 6}
              textAnchor="end"
              fill="#34D399"
              fontSize="10.5"
              fontWeight="600"
            >
              {ha.label}
            </text>
          </g>
        ))}

        {/* Vertical Asymptotes */}
        {(config.verticalAsymptotes ?? []).map((va, idx) => {
          const vx = toX(va.x);
          const isLeft = va.labelSide === 'left';
          return (
            <g key={'va-' + idx}>
              <line
                x1={vx}
                y1={padT}
                x2={vx}
                y2={H - padB}
                stroke="#38BDF8"
                strokeDasharray="5 4"
                strokeWidth="1.5"
              />
              <text
                x={isLeft ? vx - 6 : vx + 6}
                y={padT + 14}
                textAnchor={isLeft ? 'end' : 'start'}
                fill="#38BDF8"
                fontSize="10.5"
                fontWeight="700"
              >
                {va.label}
              </text>
            </g>
          );
        })}

        {/* Oblique Asymptote */}
        {config.obliqueAsymptote && (() => {
          const { a, b, label } = config.obliqueAsymptote;
          const pts: Array<[number, number]> = [];
          const candidates: Array<[number, number]> = [
            [config.xMin, a * config.xMin + b],
            [config.xMax, a * config.xMax + b],
          ];
          if (Math.abs(a) > 1e-6) {
            candidates.push([(config.yMin - b) / a, config.yMin]);
            candidates.push([(config.yMax - b) / a, config.yMax]);
          }
          for (const [cx, cy] of candidates) {
            if (
              cx >= config.xMin - 1e-4 &&
              cx <= config.xMax + 1e-4 &&
              cy >= config.yMin - 1e-4 &&
              cy <= config.yMax + 1e-4
            ) {
              pts.push([cx, cy]);
            }
          }
          if (pts.length < 2) return null;
          pts.sort((p1, p2) => p1[0] - p2[0]);
          const pStart = pts[0];
          const pEnd = pts[pts.length - 1];
          const midX = (pStart[0] + pEnd[0]) * 0.65 + pStart[0] * 0.35;
          const midY = a * midX + b;
          return (
            <g>
              <line
                x1={toX(pStart[0])}
                y1={toY(pStart[1])}
                x2={toX(pEnd[0])}
                y2={toY(pEnd[1])}
                stroke="#34D399"
                strokeDasharray="5 4"
                strokeWidth="1.5"
              />
              <text
                x={toX(midX) + 8}
                y={toY(midY) + 14}
                fill="#34D399"
                fontSize="10.5"
                fontWeight="700"
              >
                {label}
              </text>
            </g>
          );
        })()}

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

        {/* Hollow Removable Discontinuity Points (Holes) */}
        {(config.holePoints ?? []).map((hp, idx) => (
          <g key={'hp-' + idx}>
            {hp.guide && (
              <>
                <line x1={toX(hp.x)} y1={toY(hp.y)} x2={toX(hp.x)} y2={xAxisY} stroke="#FB7185" strokeDasharray="3 3" strokeWidth="1" />
                <line x1={toX(hp.x)} y1={toY(hp.y)} x2={yAxisX} y2={toY(hp.y)} stroke="#FB7185" strokeDasharray="3 3" strokeWidth="1" />
              </>
            )}
            <circle cx={toX(hp.x)} cy={toY(hp.y)} r="5" fill="#08101C" stroke="#FB7185" strokeWidth="2.2" />
            <text
              x={toX(hp.x) + (hp.dx ?? 8)}
              y={toY(hp.y) + (hp.dy ?? -8)}
              fill="#FB7185"
              fontSize="10.5"
              fontWeight="700"
            >
              {hp.label}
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
function DerivativeGraph113OnlySvg() {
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


function BoxCutDiagramH114Svg() {
  return (
    <div className="space-y-1.5 rounded-xl border border-[#24324A] bg-[#08101C] p-3">
      <div className="text-[11px] font-semibold text-[#E6C24A]">
        Hình 1.14 · Cắt 4 góc tấm bìa vuông 60 cm để gập hộp không nắp (Vẽ trực tiếp bằng SVG)
      </div>
      <svg viewBox="0 0 500 200" className="mx-auto w-full max-w-[500px] select-none">
        <defs>
          <pattern id="hatch-cut" width="6" height="6" patternTransform="rotate(45 0 0)" patternUnits="userSpaceOnUse">
            <line x1="0" y1="0" x2="0" y2="6" stroke="#FB7185" strokeWidth="1.5" />
          </pattern>
          <marker id="fold-arrow" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto">
            <polygon points="0 0, 8 4, 0 8" fill="#E6C24A" />
          </marker>
        </defs>

        {/* Left: 60x60 Cardboard with 4 cut corners */}
        <rect x="34" y="24" width="144" height="144" fill="#131D2E" stroke="#F1ECE1" strokeWidth="1.6" />
        {/* 4 hatched corner squares (x by x) */}
        <rect x="34" y="24" width="32" height="32" fill="url(#hatch-cut)" stroke="#FB7185" strokeWidth="1.3" />
        <rect x="146" y="24" width="32" height="32" fill="url(#hatch-cut)" stroke="#FB7185" strokeWidth="1.3" />
        <rect x="34" y="136" width="32" height="32" fill="url(#hatch-cut)" stroke="#FB7185" strokeWidth="1.3" />
        <rect x="146" y="136" width="32" height="32" fill="url(#hatch-cut)" stroke="#FB7185" strokeWidth="1.3" />
        {/* Fold dashed lines */}
        <rect x="66" y="56" width="80" height="80" fill="#E6C24A" fillOpacity="0.1" stroke="#38BDF8" strokeDasharray="4 3" strokeWidth="1.3" />
        <text x="106" y="100" textAnchor="middle" fill="#38BDF8" fontSize="11" fontWeight="600">60 - 2x</text>
        <text x="196" y="100" fill="#E6C24A" fontSize="11" fontWeight="700">60 cm</text>
        <text x="162" y="184" textAnchor="middle" fill="#FB7185" fontSize="11" fontWeight="700">x</text>

        {/* Arrow */}
        <line x1="232" y1="96" x2="280" y2="96" stroke="#E6C24A" strokeWidth="2" markerEnd="url(#fold-arrow)" />
        <text x="256" y="86" textAnchor="middle" fill="#94A3B8" fontSize="10">Gập lên</text>

        {/* Right: Isometric 3D open-top box */}
        {/* Back face */}
        <polygon points="348,58 448,58 448,108 348,108" fill="#1E293B" fillOpacity="0.6" stroke="#64748B" strokeDasharray="3 3" strokeWidth="1.1" />
        {/* Base */}
        <polygon points="304,142 404,142 448,108 348,108" fill="#0B1320" stroke="#38BDF8" strokeWidth="1.3" />
        {/* Front face */}
        <polygon points="304,92 404,92 404,142 304,142" fill="#131D2E" fillOpacity="0.88" stroke="#E6C24A" strokeWidth="1.6" />
        {/* Right face */}
        <polygon points="404,92 448,58 448,108 404,142" fill="#1A2740" fillOpacity="0.88" stroke="#E6C24A" strokeWidth="1.6" />
        {/* Left top rim */}
        <line x1="304" y1="92" x2="348" y2="58" stroke="#E6C24A" strokeWidth="1.6" />

        <text x="354" y="160" textAnchor="middle" fill="#38BDF8" fontSize="11" fontWeight="600">60 - 2x</text>
        <text x="462" y="88" fill="#FB7185" fontSize="11" fontWeight="700">x</text>
      </svg>
    </div>
  );
}

function OpenBoxH117Svg() {
  return (
    <div className="space-y-1.5 rounded-xl border border-[#24324A] bg-[#08101C] p-3">
      <div className="text-[11px] font-semibold text-[#E6C24A]">
        Hình 1.17 · Hộp không nắp đáy vuông cạnh x, chiều cao h (Diện tích bề mặt 108 cm²)
      </div>
      <svg viewBox="0 0 360 190" className="mx-auto w-full max-w-[360px] select-none">
        {/* Back dashed edges */}
        <line x1="138" y1="36" x2="138" y2="112" stroke="#64748B" strokeDasharray="4 3" strokeWidth="1.2" />
        <line x1="84" y1="152" x2="138" y2="112" stroke="#64748B" strokeDasharray="4 3" strokeWidth="1.2" />
        <line x1="138" y1="112" x2="266" y2="112" stroke="#64748B" strokeDasharray="4 3" strokeWidth="1.2" />

        {/* Front face */}
        <polygon points="84,76 212,76 212,152 84,152" fill="#38BDF8" fillOpacity="0.16" stroke="#38BDF8" strokeWidth="1.8" />
        {/* Right face */}
        <polygon points="212,76 266,36 266,112 212,152" fill="#38BDF8" fillOpacity="0.26" stroke="#38BDF8" strokeWidth="1.8" />
        {/* Top open rim */}
        <polygon points="84,76 138,36 266,36 212,76" fill="#08101C" fillOpacity="0.45" stroke="#E6C24A" strokeWidth="1.8" />

        <text x="148" y="172" textAnchor="middle" fill="#E6C24A" fontSize="13" fontWeight="700" fontStyle="italic">x</text>
        <text x="252" y="142" fill="#E6C24A" fontSize="13" fontWeight="700" fontStyle="italic">x</text>
        <text x="280" y="78" fill="#34D399" fontSize="13" fontWeight="700" fontStyle="italic">h</text>
      </svg>
    </div>
  );
}

function Cylinder115Svg() {
  return (
    <div className="space-y-1.5 rounded-xl border border-[#24324A] bg-[#08101C] p-3">
      <div className="text-[11px] font-semibold text-[#E6C24A]">
        Bài 1.15 · Bình hình trụ dung tích 1000 cm³ (2 đáy: 1,2k/cm² · Mặt bên: 0,75k/cm²)
      </div>
      <svg viewBox="0 0 380 205" className="mx-auto w-full max-w-[380px] select-none">
        {/* Cylinder body */}
        <path d="M 110 46 L 110 156 A 70 20 0 0 0 250 156 L 250 46" fill="#38BDF8" fillOpacity="0.16" stroke="#38BDF8" strokeWidth="1.8" />
        {/* Bottom hidden arc */}
        <path d="M 110 156 A 70 20 0 0 1 250 156" fill="none" stroke="#64748B" strokeDasharray="4 3" strokeWidth="1.2" />
        {/* Top ellipse */}
        <ellipse cx="180" cy="46" rx="70" ry="20" fill="#E6C24A" fillOpacity="0.22" stroke="#E6C24A" strokeWidth="1.8" />
        {/* Radius line */}
        <circle cx="180" cy="46" r="3" fill="#E6C24A" />
        <line x1="180" y1="46" x2="250" y2="46" stroke="#E6C24A" strokeWidth="1.6" />
        <text x="215" y="38" textAnchor="middle" fill="#E6C24A" fontSize="12" fontWeight="700" fontStyle="italic">r</text>
        {/* Height indicator */}
        <line x1="274" y1="46" x2="274" y2="156" stroke="#34D399" strokeWidth="1.4" strokeDasharray="3 3" />
        <line x1="268" y1="46" x2="280" y2="46" stroke="#34D399" strokeWidth="1.4" />
        <line x1="268" y1="156" x2="280" y2="156" stroke="#34D399" strokeWidth="1.4" />
        <text x="290" y="105" fill="#34D399" fontSize="13" fontWeight="700" fontStyle="italic">h</text>
        <text x="180" y="106" textAnchor="middle" fill="#F1ECE1" fontSize="11">V = πr²h = 1000 cm³</text>
        <text x="180" y="192" textAnchor="middle" fill="#94A3B8" fontSize="10.5">Tối ưu: r ≈ 4,63 cm · h ≈ 14,83 cm</text>
      </svg>
    </div>
  );
}


function ParallelResistorH133Svg() {
  return (
    <div className="space-y-1.5 rounded-xl border border-[#24324A] bg-[#08101C] p-3">
      <div className="text-[11px] font-semibold text-[#E6C24A]">
        Hình 1.33 (Tr.32) · Sơ đồ mạch mắc song song điện trở 8 Ω và biến trở x (Ω)
      </div>
      <svg viewBox="0 0 420 148" className="mx-auto w-full max-w-[420px] select-none">
        <defs>
          <marker id="rheo-arrow" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto">
            <polygon points="0 0, 7 3.5, 0 7" fill="#FB7185" />
          </marker>
        </defs>

        {/* Main left & right leads */}
        <line x1="28" y1="74" x2="92" y2="74" stroke="#FB7185" strokeWidth="2.2" />
        <line x1="328" y1="74" x2="392" y2="74" stroke="#FB7185" strokeWidth="2.2" />
        {/* Vertical split rails */}
        <line x1="92" y1="36" x2="92" y2="112" stroke="#FB7185" strokeWidth="2.2" />
        <line x1="328" y1="36" x2="328" y2="112" stroke="#FB7185" strokeWidth="2.2" />

        {/* Top branch: Fixed resistor 8 Ohm */}
        <line x1="92" y1="36" x2="152" y2="36" stroke="#FB7185" strokeWidth="2" />
        <polyline
          points="152,36 160,24 172,48 184,24 196,48 208,24 220,48 232,24 244,48 252,36"
          fill="none"
          stroke="#F1ECE1"
          strokeWidth="2.2"
          strokeLinejoin="round"
        />
        <line x1="252" y1="36" x2="328" y2="36" stroke="#FB7185" strokeWidth="2" />
        <circle cx="132" cy="36" r="3" fill="#E6C24A" />
        <circle cx="272" cy="36" r="3" fill="#E6C24A" />
        <text x="202" y="17" textAnchor="middle" fill="#38BDF8" fontSize="12" fontWeight="700">8 Ω</text>

        {/* Bottom branch: Variable resistor x (Ohm) */}
        <line x1="92" y1="112" x2="152" y2="112" stroke="#FB7185" strokeWidth="2" />
        <polyline
          points="152,112 160,100 172,124 184,100 196,124 208,100 220,124 232,100 244,124 252,112"
          fill="none"
          stroke="#F1ECE1"
          strokeWidth="2.2"
          strokeLinejoin="round"
        />
        <line x1="252" y1="112" x2="328" y2="112" stroke="#FB7185" strokeWidth="2" />
        <circle cx="132" cy="112" r="3" fill="#E6C24A" />
        <circle cx="272" cy="112" r="3" fill="#E6C24A" />
        {/* Rheostat slider arrow */}
        <line x1="178" y1="138" x2="218" y2="90" stroke="#FB7185" strokeWidth="1.8" markerEnd="url(#rheo-arrow)" />
        <text x="202" y="88" textAnchor="middle" fill="#38BDF8" fontSize="12" fontWeight="700" fontStyle="italic">x (Ω)</text>
      </svg>
    </div>
  );
}


function RiverCrossingH135Svg() {
  return (
    <div className="space-y-1.5 rounded-xl border border-[#24324A] bg-[#08101C] p-3">
      <div className="text-[11px] font-semibold text-[#E6C24A]">
        Hình 1.35 (Tr.38) · Sơ đồ chèo thuyền từ A sang D (6 km/h) rồi chạy bộ đến B (8 km/h)
      </div>
      <svg viewBox="0 0 360 220" className="mx-auto w-full max-w-[360px] select-none">
        {/* River water band */}
        <rect x="86" y="16" width="114" height="188" fill="#0EA5E9" fillOpacity="0.18" />
        {/* Left & Right River Banks */}
        <line x1="86" y1="16" x2="86" y2="204" stroke="#38BDF8" strokeWidth="2.2" />
        <line x1="200" y1="16" x2="200" y2="204" stroke="#38BDF8" strokeWidth="2.2" />

        {/* Width indicator 3 km */}
        <line x1="86" y1="30" x2="200" y2="30" stroke="#94A3B8" strokeDasharray="3 3" strokeWidth="1.2" />
        <text x="143" y="25" textAnchor="middle" fill="#F1ECE1" fontSize="11" fontWeight="700">3 km</text>

        {/* Reference AC, AB, and optimal path AD -> DB */}
        <line x1="86" y1="54" x2="200" y2="54" stroke="#34D399" strokeDasharray="4 3" strokeWidth="1.4" />
        <line x1="86" y1="54" x2="200" y2="188" stroke="#64748B" strokeDasharray="3 3" strokeWidth="1.2" />
        <line x1="86" y1="54" x2="200" y2="112" stroke="#E6C24A" strokeWidth="2.5" />
        <line x1="200" y1="112" x2="200" y2="188" stroke="#FB7185" strokeWidth="2.8" />

        {/* Points A, C, D, B */}
        <circle cx="86" cy="54" r="4.5" fill="#E6C24A" />
        <text x="72" y="58" textAnchor="end" fill="#E6C24A" fontSize="12" fontWeight="700">A</text>

        <circle cx="200" cy="54" r="4" fill="#34D399" />
        <text x="212" y="58" fill="#34D399" fontSize="12" fontWeight="700">C</text>

        <circle cx="200" cy="112" r="4.5" fill="#E6C24A" />
        <text x="212" y="116" fill="#E6C24A" fontSize="12" fontWeight="700">D</text>

        <circle cx="200" cy="188" r="4.5" fill="#FB7185" />
        <text x="212" y="192" fill="#FB7185" fontSize="12" fontWeight="700">B</text>

        {/* Dimension labels x and 8 km */}
        <text x="214" y="87" fill="#38BDF8" fontSize="11" fontWeight="700" fontStyle="italic">x</text>
        <line x1="248" y1="54" x2="248" y2="188" stroke="#94A3B8" strokeWidth="1.2" />
        <line x1="242" y1="54" x2="254" y2="54" stroke="#94A3B8" strokeWidth="1.2" />
        <line x1="242" y1="188" x2="254" y2="188" stroke="#94A3B8" strokeWidth="1.2" />
        <text x="260" y="125" fill="#F1ECE1" fontSize="11" fontWeight="700">8 km</text>

        {/* Legend */}
        <text x="143" y="96" textAnchor="middle" fill="#E6C24A" fontSize="10" fontWeight="600">Chèo: 6 km/h</text>
        <text x="292" y="160" textAnchor="middle" fill="#FB7185" fontSize="10" fontWeight="600">Chạy: 8 km/h</text>
        <text x="292" y="176" textAnchor="middle" fill="#94A3B8" fontSize="9.5">Tối ưu: x ≈ 3,40 km</text>
      </svg>
    </div>
  );
}

function Cylinder1LiterVd5Svg() {
  return (
    <div className="space-y-1.5 rounded-xl border border-[#24324A] bg-[#08101C] p-3">
      <div className="text-[11px] font-semibold text-[#E6C24A]">
        Ví dụ 5 (Tr.37) · Hộp hình trụ thể tích 1 lít = 1 000 cm³ (Diện tích toàn phần nhỏ nhất khi h = 2r)
      </div>
      <svg viewBox="0 0 380 196" className="mx-auto w-full max-w-[380px] select-none">
        <path d="M 118 44 L 118 148 A 62 18 0 0 0 242 148 L 242 44" fill="#38BDF8" fillOpacity="0.16" stroke="#38BDF8" strokeWidth="1.8" />
        <path d="M 118 148 A 62 18 0 0 1 242 148" fill="none" stroke="#64748B" strokeDasharray="4 3" strokeWidth="1.2" />
        <ellipse cx="180" cy="44" rx="62" ry="18" fill="#E6C24A" fillOpacity="0.22" stroke="#E6C24A" strokeWidth="1.8" />
        <circle cx="180" cy="44" r="3" fill="#E6C24A" />
        <line x1="180" y1="44" x2="242" y2="44" stroke="#E6C24A" strokeWidth="1.6" />
        <text x="211" y="37" textAnchor="middle" fill="#E6C24A" fontSize="12" fontWeight="700">r ≈ 5,42 cm</text>
        <line x1="268" y1="44" x2="268" y2="148" stroke="#34D399" strokeWidth="1.4" strokeDasharray="3 3" />
        <line x1="262" y1="44" x2="274" y2="44" stroke="#34D399" strokeWidth="1.4" />
        <line x1="262" y1="148" x2="274" y2="148" stroke="#34D399" strokeWidth="1.4" />
        <text x="280" y="100" fill="#34D399" fontSize="11.5" fontWeight="700">h ≈ 10,84 cm</text>
        <text x="180" y="102" textAnchor="middle" fill="#F1ECE1" fontSize="11">V = πr²h = 1 000 cm³</text>
        <text x="180" y="184" textAnchor="middle" fill="#94A3B8" fontSize="10.5">S_min đạt khi chiều cao bằng đường kính đáy (h = 2r)</text>
      </svg>
    </div>
  );
}


function ConvergingLensH139Svg() {
  return (
    <div className="space-y-1.5 rounded-xl border border-[#24324A] bg-[#08101C] p-3">
      <div className="text-[11px] font-semibold text-[#E6C24A]">
        Hình 1.39 (Tr.44) · Thấu kính hội tụ tiêu cự f — Hệ thức 1/p + 1/q = 1/f
      </div>
      <svg viewBox="0 0 460 175" className="mx-auto w-full max-w-[460px] select-none">
        {/* Principal optical axis */}
        <line x1="24" y1="86" x2="436" y2="86" stroke="#64748B" strokeDasharray="5 3" strokeWidth="1.2" />

        {/* Converging lens body */}
        <path
          d="M 230 34 Q 246 86 230 138 Q 214 86 230 34 Z"
          fill="#38BDF8"
          fillOpacity="0.28"
          stroke="#38BDF8"
          strokeWidth="1.8"
        />

        {/* Light rays from object M(58, 86) to image M'(402, 86) */}
        <polyline points="58,86 230,44 402,86" fill="none" stroke="#E6C24A" strokeWidth="1.6" />
        <polyline points="58,86 230,64 402,86" fill="none" stroke="#E6C24A" strokeWidth="1.2" strokeOpacity="0.8" />
        <polyline points="58,86 230,108 402,86" fill="none" stroke="#E6C24A" strokeWidth="1.2" strokeOpacity="0.8" />
        <polyline points="58,86 230,128 402,86" fill="none" stroke="#E6C24A" strokeWidth="1.6" />

        {/* Key points: M, F, F', M' */}
        <circle cx="58" cy="86" r="4" fill="#34D399" />
        <text x="44" y="90" textAnchor="end" fill="#34D399" fontSize="12" fontWeight="700">M</text>

        <circle cx="148" cy="86" r="3.5" fill="#FB7185" />
        <text x="148" y="76" textAnchor="middle" fill="#FB7185" fontSize="11" fontWeight="700">F</text>

        <circle cx="312" cy="86" r="3.5" fill="#FB7185" />
        <text x="312" y="76" textAnchor="middle" fill="#FB7185" fontSize="11" fontWeight="700">F&#39;</text>

        <circle cx="402" cy="86" r="4" fill="#34D399" />
        <text x="414" y="90" fill="#34D399" fontSize="12" fontWeight="700">M&#39;</text>

        {/* Focal length brackets (top) */}
        <line x1="148" y1="22" x2="230" y2="22" stroke="#38BDF8" strokeWidth="1.2" />
        <line x1="230" y1="22" x2="312" y2="22" stroke="#38BDF8" strokeWidth="1.2" />
        <line x1="148" y1="18" x2="148" y2="26" stroke="#38BDF8" strokeWidth="1.2" />
        <line x1="230" y1="18" x2="230" y2="26" stroke="#38BDF8" strokeWidth="1.2" />
        <line x1="312" y1="18" x2="312" y2="26" stroke="#38BDF8" strokeWidth="1.2" />
        <text x="189" y="16" textAnchor="middle" fill="#38BDF8" fontSize="11" fontStyle="italic" fontWeight="700">f</text>
        <text x="271" y="16" textAnchor="middle" fill="#38BDF8" fontSize="11" fontStyle="italic" fontWeight="700">f</text>

        {/* Distance p and q brackets (bottom) */}
        <line x1="58" y1="154" x2="230" y2="154" stroke="#E6C24A" strokeWidth="1.3" />
        <line x1="230" y1="154" x2="402" y2="154" stroke="#34D399" strokeWidth="1.3" />
        <line x1="58" y1="149" x2="58" y2="159" stroke="#E6C24A" strokeWidth="1.3" />
        <line x1="230" y1="149" x2="230" y2="159" stroke="#94A3B8" strokeWidth="1.3" />
        <line x1="402" y1="149" x2="402" y2="159" stroke="#34D399" strokeWidth="1.3" />
        <text x="144" y="168" textAnchor="middle" fill="#E6C24A" fontSize="11.5" fontStyle="italic" fontWeight="700">p</text>
        <text x="316" y="168" textAnchor="middle" fill="#34D399" fontSize="11.5" fontStyle="italic" fontWeight="700">q</text>
      </svg>
    </div>
  );
}

function PowerCableH140Svg() {
  return (
    <div className="space-y-1.5 rounded-xl border border-[#24324A] bg-[#08101C] p-3">
      <div className="text-[11px] font-semibold text-[#E6C24A]">
        Hình 1.40 (Tr.44) · Lắp dây điện từ nhà máy A (đất liền) ra đảo C (trên biển)
      </div>
      <svg viewBox="0 0 430 190" className="mx-auto w-full max-w-[430px] select-none">
        {/* Sea region */}
        <rect x="20" y="14" width="390" height="128" rx="8" fill="#0EA5E9" fillOpacity="0.14" />
        {/* Shoreline B - M - A */}
        <line x1="68" y1="142" x2="388" y2="142" stroke="#38BDF8" strokeWidth="2.4" />
        {/* CB perpendicular */}
        <line x1="68" y1="36" x2="68" y2="142" stroke="#94A3B8" strokeDasharray="4 3" strokeWidth="1.5" />
        <rect x="68" y="130" width="12" height="12" fill="none" stroke="#94A3B8" strokeWidth="1.2" />

        {/* Optimal cable path: Sea CM (50 tr/km) + Land MA (30 tr/km) */}
        <line x1="68" y1="36" x2="164" y2="142" stroke="#FB7185" strokeWidth="2.6" />
        <line x1="164" y1="142" x2="388" y2="142" stroke="#E6C24A" strokeWidth="3" />

        {/* Points C, B, M, A */}
        <circle cx="68" cy="36" r="5" fill="#FB7185" />
        <text x="54" y="40" textAnchor="end" fill="#FB7185" fontSize="12" fontWeight="700">C (Đảo)</text>

        <circle cx="68" cy="142" r="4" fill="#38BDF8" />
        <text x="68" y="160" textAnchor="middle" fill="#38BDF8" fontSize="12" fontWeight="700">B</text>

        <circle cx="164" cy="142" r="5" fill="#E6C24A" />
        <text x="164" y="160" textAnchor="middle" fill="#E6C24A" fontSize="12" fontWeight="700">M</text>

        <circle cx="388" cy="142" r="5" fill="#34D399" />
        <text x="388" y="160" textAnchor="middle" fill="#34D399" fontSize="12" fontWeight="700">A (Nhà máy)</text>

        {/* Dimensions & costs */}
        <text x="54" y="94" textAnchor="end" fill="#F1ECE1" fontSize="11" fontWeight="700">4 km</text>
        <text x="116" y="134" textAnchor="middle" fill="#38BDF8" fontSize="11" fontStyle="italic" fontWeight="700">x</text>
        <text x="276" y="134" textAnchor="middle" fill="#E6C24A" fontSize="11" fontWeight="700">10 - x (30 tr/km)</text>
        <text x="148" y="78" fill="#FB7185" fontSize="10.5" fontWeight="600">Trên biển: 50 tr/km</text>
        <text x="228" y="180" textAnchor="middle" fill="#94A3B8" fontSize="10.5">Bờ biển AB = 10 km</text>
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

    case 'g12-b1-bbt-12a':
      return (
        <VariationTableSvg
          config={{
            title: 'Bảng biến thiên Bài 1.2a · y = (1/3)x³ - 2x² + 3x + 1',
            points: [
              { xLabel: '-∞', yBottom: '-∞' },
              { xLabel: '1', dyMark: '0', yTop: '7/3' },
              { xLabel: '3', dyMark: '0', yBottom: '1' },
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

    case 'g12-b1-bbt-13a':
      return (
        <VariationTableSvg
          config={{
            title: 'Bảng biến thiên Bài 1.3a · y = (2x - 1) / (x + 2)',
            points: [
              { xLabel: '-∞', yBottom: '2' },
              { xLabel: '-2', dyMark: '||', yLeftTop: '+∞', yRightBottom: '-∞' },
              { xLabel: '+∞', yTop: '2' },
            ],
            intervals: [
              { sign: '+', trend: 'up' },
              { sign: '+', trend: 'up' },
            ],
          }}
        />
      );

    case 'g12-b1-bbt-13b':
      return (
        <VariationTableSvg
          config={{
            title: 'Bảng biến thiên Bài 1.3b · y = (x² + x + 4) / (x - 3)',
            points: [
              { xLabel: '-∞', yBottom: '-∞' },
              { xLabel: '-1', dyMark: '0', yTop: '-1' },
              { xLabel: '3', dyMark: '||', yLeftBottom: '-∞', yRightTop: '+∞' },
              { xLabel: '7', dyMark: '0', yBottom: '15' },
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

    case 'g12-b1-14a-semi':
      return (
        <div className="space-y-3">
          <FunctionPlotSvg
            config={{
              title: 'Bài 1.4a · Đồ thị nửa đường tròn y = √(4 - x²) trên [-2; 2]',
              xMin: -2.8,
              xMax: 2.8,
              yMin: -0.5,
              yMax: 2.6,
              fn: (x) => (Math.abs(x) <= 2 ? Math.sqrt(Math.max(0, 4 - x * x)) : null),
              xTicks: [-2, -1, 0, 1, 2],
              yTicks: [1, 2],
              keyPoints: [
                { x: -2, y: 0, label: '(-2; 0)', dx: -24, dy: -8 },
                { x: 0, y: 2, label: 'CĐ(0; 2)', dx: 8, dy: -6 },
                { x: 2, y: 0, label: '(2; 0)', dx: 6, dy: -8 },
              ],
            }}
          />
          <VariationTableSvg
            config={{
              title: 'Bảng biến thiên Bài 1.4a · y = √(4 - x²)',
              points: [
                { xLabel: '-2', dyMark: '||', yBottom: '0' },
                { xLabel: '0', dyMark: '0', yTop: '2' },
                { xLabel: '2', dyMark: '||', yBottom: '0' },
              ],
              intervals: [
                { sign: '+', trend: 'up' },
                { sign: '-', trend: 'down' },
              ],
            }}
          />
        </div>
      );

    case 'g12-b1-bbt-14b':
      return (
        <VariationTableSvg
          config={{
            title: 'Bảng biến thiên Bài 1.4b · y = x / (x² + 1)',
            points: [
              { xLabel: '-∞', yTop: '0' },
              { xLabel: '-1', dyMark: '0', yBottom: '-1/2' },
              { xLabel: '1', dyMark: '0', yTop: '1/2' },
              { xLabel: '+∞', yBottom: '0' },
            ],
            intervals: [
              { sign: '-', trend: 'down' },
              { sign: '+', trend: 'up' },
              { sign: '-', trend: 'down' },
            ],
          }}
        />
      );

    case 'g12-b1-bbt-17a':
      return (
        <VariationTableSvg
          config={{
            title: 'Bảng biến thiên Bài 1.7a · y = 2x³ - 9x² + 12x - 5',
            points: [
              { xLabel: '-∞', yBottom: '-∞' },
              { xLabel: '1', dyMark: '0', yTop: '0' },
              { xLabel: '2', dyMark: '0', yBottom: '-1' },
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

    case 'g12-b1-bbt-17b':
      return (
        <VariationTableSvg
          config={{
            title: 'Bảng biến thiên Bài 1.7b · y = x⁴ - 4x² + 2',
            points: [
              { xLabel: '-∞', yTop: '+∞' },
              { xLabel: '-√2', dyMark: '0', yBottom: '-2' },
              { xLabel: '0', dyMark: '0', yTop: '2' },
              { xLabel: '√2', dyMark: '0', yBottom: '-2' },
              { xLabel: '+∞', yTop: '+∞' },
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

    case 'g12-b1-bbt-17c':
      return (
        <VariationTableSvg
          config={{
            title: 'Bảng biến thiên Bài 1.7c · y = (x² - 2x + 3) / (x - 1)',
            points: [
              { xLabel: '-∞', yBottom: '-∞' },
              { xLabel: '1-√2', dyMark: '0', yTop: '-2√2' },
              { xLabel: '1', dyMark: '||', yLeftBottom: '-∞', yRightTop: '+∞' },
              { xLabel: '1+√2', dyMark: '0', yBottom: '2√2' },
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

    case 'g12-b1-bbt-17d':
      return (
        <VariationTableSvg
          config={{
            title: 'Bảng biến thiên Bài 1.7d · y = √(4x - 2x²) trên [0; 2]',
            points: [
              { xLabel: '0', dyMark: '||', yBottom: '0' },
              { xLabel: '1', dyMark: '0', yTop: '√2' },
              { xLabel: '2', dyMark: '||', yBottom: '0' },
            ],
            intervals: [
              { sign: '+', trend: 'up' },
              { sign: '-', trend: 'down' },
            ],
          }}
        />
      );

    case 'g12-b2-h114-box':
      return (
        <div className="space-y-3">
          <BoxCutDiagramH114Svg />
          <VariationTableSvg
            config={{
              title: 'Bảng biến thiên thể tích V(x) = 4x³ - 240x² + 3600x trên (0; 30)',
              points: [
                { xLabel: '0', yBottom: '0' },
                { xLabel: '10', dyMark: '0', yTop: '16 000' },
                { xLabel: '30', yBottom: '0' },
              ],
              intervals: [
                { sign: '+', trend: 'up' },
                { sign: '-', trend: 'down' },
              ],
            }}
          />
        </div>
      );

    case 'g12-b2-h115-quad':
      return (
        <FunctionPlotSvg
          config={{
            title: 'Hình 1.15 · Đồ thị y = x² - 2x trên đoạn [0; 3]',
            xMin: -0.8,
            xMax: 3.6,
            yMin: -1.6,
            yMax: 3.6,
            fn: (x) => (x >= 0 && x <= 3 ? x * x - 2 * x : null),
            xTicks: [0, 1, 2, 3],
            yTicks: [-1, 1, 2, 3],
            keyPoints: [
              { x: 1, y: -1, label: 'Min (1; -1)', dx: 8, dy: 4, guide: true },
              { x: 3, y: 3, label: 'Max (3; 3)', dx: -52, dy: -6, guide: true },
            ],
          }}
        />
      );

    case 'g12-b2-vd1-semi':
      return (
        <VariationTableSvg
          config={{
            title: 'Bảng biến thiên Ví dụ 1 (Tr.16) · y = √(1 - x²) trên [-1; 1]',
            points: [
              { xLabel: '-1', dyMark: '||', yBottom: '0' },
              { xLabel: '0', dyMark: '0', yTop: '1' },
              { xLabel: '1', dyMark: '||', yBottom: '0' },
            ],
            intervals: [
              { sign: '+', trend: 'up' },
              { sign: '-', trend: 'down' },
            ],
          }}
        />
      );

    case 'g12-b2-bbt-vd2':
      return (
        <VariationTableSvg
          config={{
            title: 'Bảng biến thiên Ví dụ 2 (Tr.16–17) · y = x - 2 + 1/x trên (0; +∞)',
            points: [
              { xLabel: '0', yTop: '+∞' },
              { xLabel: '1', dyMark: '0', yBottom: '0' },
              { xLabel: '+∞', yTop: '+∞' },
            ],
            intervals: [
              { sign: '-', trend: 'down' },
              { sign: '+', trend: 'up' },
            ],
          }}
        />
      );

    case 'g12-b2-bbt-lt1b':
      return (
        <VariationTableSvg
          config={{
            title: 'Bảng biến thiên Luyện tập 1b · y = -x + 1/(x - 1) trên (1; +∞) — Không có Max/Min',
            points: [
              { xLabel: '1', dyMark: '||', yRightTop: '+∞' },
              { xLabel: '+∞', yBottom: '-∞' },
            ],
            intervals: [{ sign: '-', trend: 'down' }],
          }}
        />
      );

    case 'g12-b2-h116-cubic':
      return (
        <FunctionPlotSvg
          config={{
            title: 'Hình 1.16 · Đồ thị y = x³ - 2x² + 1 trên đoạn [-1; 2]',
            xMin: -1.4,
            xMax: 2.5,
            yMin: -2.4,
            yMax: 1.8,
            fn: (x) => (x >= -1 && x <= 2 ? x * x * x - 2 * x * x + 1 : null),
            xTicks: [-1, 0, 1, 2],
            yTicks: [-2, -1, 1],
            keyPoints: [
              { x: -1, y: -2, label: 'Min (-1; -2)', dx: 8, dy: 4, guide: true },
              { x: 0, y: 1, label: 'Max (0; 1)', dx: 6, dy: -8 },
              { x: 4 / 3, y: -5 / 27, label: '(4/3; -5/27)', dx: -26, dy: 16 },
              { x: 2, y: 1, label: 'Max (2; 1)', dx: -44, dy: -8, guide: true },
            ],
          }}
        />
      );

    case 'g12-b2-vd5-trig':
      return (
        <FunctionPlotSvg
          config={{
            title: 'Ví dụ 5 (Tr.18) · Đồ thị y = sin x + cos x trên đoạn [0; 2π]',
            xMin: -0.3,
            xMax: 6.6,
            yMin: -1.9,
            yMax: 1.9,
            fn: (x) => (x >= 0 && x <= Math.PI * 2 ? Math.sin(x) + Math.cos(x) : null),
            xTicks: [0, 1, 2, 3, 4, 5, 6],
            yTicks: [-1, 1],
            keyPoints: [
              { x: Math.PI / 4, y: Math.SQRT2, label: 'Max (π/4; √2)', dx: 8, dy: -4, guide: true },
              { x: (5 * Math.PI) / 4, y: -Math.SQRT2, label: 'Min (5π/4; -√2)', dx: -48, dy: 14, guide: true },
            ],
          }}
        />
      );

    case 'g12-b2-virus':
      return (
        <FunctionPlotSvg
          config={{
            title: 'Vận dụng (Tr.18) · Mô hình lây lan virus N(t) = -t³ + 12t² (trăm người, 0 ≤ t ≤ 12 tuần)',
            xMin: -0.5,
            xMax: 12.8,
            yMin: -20,
            yMax: 295,
            xLabel: 't (tuần)',
            yLabel: 'N(t)',
            fn: (t) => (t >= 0 && t <= 12 ? -t * t * t + 12 * t * t : null),
            xTicks: [0, 2, 4, 6, 8, 10, 12],
            yTicks: [64, 128, 192, 256],
            keyPoints: [
              { x: 4, y: 128, label: 'Lây nhanh nhất: t = 4', dx: -48, dy: -10, guide: true },
              { x: 8, y: 256, label: 'Đỉnh dịch (8; 256 trăm)', dx: -52, dy: -10, guide: true },
            ],
          }}
        />
      );

    case 'g12-b2-bbt-110c':
      return (
        <VariationTableSvg
          config={{
            title: 'Bảng biến thiên Bài 1.10c · y = (x² - 2x + 3) / (x - 1) trên (1; +∞)',
            points: [
              { xLabel: '1', dyMark: '||', yRightTop: '+∞' },
              { xLabel: '1+√2', dyMark: '0', yBottom: '2√2' },
              { xLabel: '+∞', yTop: '+∞' },
            ],
            intervals: [
              { sign: '-', trend: 'down' },
              { sign: '+', trend: 'up' },
            ],
          }}
        />
      );

    case 'g12-b2-bbt-111bc':
      return (
        <div className="space-y-3">
          <VariationTableSvg
            config={{
              title: 'Bảng biến thiên Bài 1.11b · y = x·e⁻ˣ trên ℝ',
              points: [
                { xLabel: '-∞', yBottom: '-∞' },
                { xLabel: '1', dyMark: '0', yTop: '1/e' },
                { xLabel: '+∞', yBottom: '0' },
              ],
              intervals: [
                { sign: '+', trend: 'up' },
                { sign: '-', trend: 'down' },
              ],
            }}
          />
          <VariationTableSvg
            config={{
              title: 'Bảng biến thiên Bài 1.11c · y = x·ln(x) trên (0; +∞)',
              points: [
                { xLabel: '0', yTop: '0' },
                { xLabel: '1/e', dyMark: '0', yBottom: '-1/e' },
                { xLabel: '+∞', yTop: '+∞' },
              ],
              intervals: [
                { sign: '-', trend: 'down' },
                { sign: '+', trend: 'up' },
              ],
            }}
          />
        </div>
      );

    case 'g12-b2-h117-box':
      return (
        <div className="space-y-3">
          <OpenBoxH117Svg />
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
        </div>
      );

    case 'g12-b2-115-cylinder':
      return (
        <div className="space-y-3">
          <Cylinder115Svg />
          <FunctionPlotSvg
            config={{
              title: 'Bài 1.15 · Đường cong chi phí C(r) = 2,4πr² + 1500/r (nghìn đồng)',
              xMin: 1.5,
              xMax: 10.5,
              yMin: 350,
              yMax: 1150,
              xLabel: 'r (cm)',
              yLabel: 'C (k)',
              fn: (r) => (r >= 2 ? 2.4 * Math.PI * r * r + 1500 / r : null),
              xTicks: [2, 4, 6, 8, 10],
              yTicks: [500, 700, 900, 1100],
              keyPoints: [
                { x: 4.633, y: 485.6, label: 'Min (r ≈ 4,63; C ≈ 485,6k)', dx: 10, dy: 14, guide: true },
              ],
            }}
          />
        </div>
      );

    case 'g12-b3-h118-decay':
      return (
        <FunctionPlotSvg
          config={{
            title: 'Hình 1.18 (Tr.20) · Phân rã chất phóng xạ m(t) = 15·e⁻⁰·⁰¹²ᵗ (TCN: y = 0)',
            xMin: -20,
            xMax: 320,
            yMin: -2,
            yMax: 18,
            xLabel: 't (ngày)',
            yLabel: 'm (g)',
            fn: (t) => (t >= 0 ? 15 * Math.exp(-0.012 * t) : null),
            xTicks: [0, 50, 100, 150, 200, 250, 300],
            yTicks: [5, 10, 15],
            horizontalAsymptote: { y: 0, label: 'TCN: y = 0 (m → 0 khi t → +∞)' },
            keyPoints: [{ x: 0, y: 15, label: 'm(0) = 15 g', dx: 8, dy: -4 }],
          }}
        />
      );

    case 'g12-b3-h119-tcn':
      return (
        <FunctionPlotSvg
          config={{
            title: 'Hình 1.19 (Tr.20) · Đồ thị y = (2x + 1)/x với TCN y = 2 và TCĐ x = 0',
            xMin: -5.5,
            xMax: 6.5,
            yMin: -2.5,
            yMax: 6.5,
            fn: (x) => (Math.abs(x) > 0.08 ? (2 * x + 1) / x : null),
            xTicks: [-4, -2, 0, 2, 4, 6],
            yTicks: [-2, 2, 4, 6],
            horizontalAsymptote: { y: 2, label: 'TCN: y = 2' },
            verticalAsymptotes: [{ x: 0, label: 'TCĐ: x = 0' }],
            keyPoints: [
              { x: 1.5, y: (2 * 1.5 + 1) / 1.5, label: 'M(x; f(x))', dx: 8, dy: -6, guide: true },
              { x: 1.5, y: 2, label: 'H(x; 2)', dx: 8, dy: 14 },
            ],
          }}
        />
      );

    case 'g12-b3-h121-two-tcn':
      return (
        <FunctionPlotSvg
          config={{
            title: 'Hình 1.21 (Tr.21) · Đồ thị y = √(x² + 1) / x có 2 tiệm cận ngang y = 1 và y = -1',
            xMin: -4.2,
            xMax: 4.2,
            yMin: -3.6,
            yMax: 3.6,
            fn: (x) => (Math.abs(x) > 0.12 ? Math.sqrt(x * x + 1) / x : null),
            xTicks: [-3, -2, -1, 0, 1, 2, 3],
            yTicks: [-3, -2, -1, 1, 2, 3],
            horizontalAsymptotes: [
              { y: 1, label: 'TCN: y = 1 (x → +∞)' },
              { y: -1, label: 'TCN: y = -1 (x → -∞)' },
            ],
            verticalAsymptotes: [{ x: 0, label: 'x = 0' }],
          }}
        />
      );

    case 'g12-b3-h122-tcd':
      return (
        <FunctionPlotSvg
          config={{
            title: 'Hình 1.22 (Tr.21) · Đồ thị y = x / (x - 1) với TCĐ x = 1 và TCN y = 1',
            xMin: -3.5,
            xMax: 6.0,
            yMin: -3.5,
            yMax: 6.0,
            fn: (x) => (Math.abs(x - 1) > 0.08 ? x / (x - 1) : null),
            xTicks: [-3, -2, -1, 0, 1, 2, 3, 4, 5],
            yTicks: [-2, 1, 2, 4],
            horizontalAsymptote: { y: 1, label: 'TCN: y = 1' },
            verticalAsymptotes: [{ x: 1, label: 'TCĐ: x = 1' }],
            keyPoints: [
              { x: 1.4, y: 1.4 / 0.4, label: 'M', dx: 6, dy: -6, guide: true },
              { x: 1, y: 3.5, label: 'H', dx: -16, dy: -4 },
            ],
          }}
        />
      );

    case 'g12-b3-vd2-algae':
      return (
        <FunctionPlotSvg
          config={{
            title: 'Vận dụng 2 (Tr.22) · Chi phí loại bỏ tảo độc C(p) = 45p / (100 - p) (triệu đồng)',
            xMin: -6,
            xMax: 112,
            yMin: -40,
            yMax: 520,
            xLabel: 'p (%)',
            yLabel: 'C (tr)',
            fn: (p) => (p >= 0 && p < 99.2 ? (45 * p) / (100 - p) : null),
            xTicks: [0, 20, 40, 60, 80, 100],
            yTicks: [100, 200, 300, 400, 500],
            verticalAsymptotes: [{ x: 100, label: 'TCĐ: p = 100%', labelSide: 'left' }],
            keyPoints: [
              { x: 50, y: 45, label: '(50%; 45 tr)', dx: -20, dy: -12, guide: true },
              { x: 90, y: 405, label: '(90%; 405 tr)', dx: -76, dy: -8, guide: true },
            ],
          }}
        />
      );

    case 'g12-b3-h124-tcx':
      return (
        <FunctionPlotSvg
          config={{
            title: 'Hình 1.24 (Tr.23) · Đồ thị y = x - 1 + 2/(x + 1) với TCĐ x = -1 và TCX y = x - 1',
            xMin: -5.5,
            xMax: 5.5,
            yMin: -6.5,
            yMax: 5.5,
            fn: (x) => (Math.abs(x + 1) > 0.1 ? x - 1 + 2 / (x + 1) : null),
            xTicks: [-4, -2, -1, 0, 1, 2, 4],
            yTicks: [-4, -2, 2, 4],
            verticalAsymptotes: [{ x: -1, label: 'TCĐ: x = -1', labelSide: 'left' }],
            obliqueAsymptote: { a: 1, b: -1, label: 'TCX: y = x - 1' },
          }}
        />
      );

    case 'g12-b3-vd6-tcx':
      return (
        <FunctionPlotSvg
          config={{
            title: 'Ví dụ 6 (Tr.24) · Đồ thị y = (x² - x + 2)/(x + 1) = x - 2 + 4/(x + 1)',
            xMin: -6.0,
            xMax: 6.5,
            yMin: -9.0,
            yMax: 6.5,
            fn: (x) => (Math.abs(x + 1) > 0.12 ? (x * x - x + 2) / (x + 1) : null),
            xTicks: [-5, -3, -1, 0, 1, 3, 5],
            yTicks: [-6, -2, 2, 4],
            verticalAsymptotes: [{ x: -1, label: 'TCĐ: x = -1', labelSide: 'left' }],
            obliqueAsymptote: { a: 1, b: -2, label: 'TCX: y = x - 2' },
          }}
        />
      );

    case 'g12-b3-h126-116':
      return (
        <FunctionPlotSvg
          config={{
            title: 'Hình 1.26 · Bài 1.16 (Tr.25) — Đồ thị y = 2x² / (x² - 1) (TCN y = 2; TCĐ x = ±1)',
            xMin: -4.5,
            xMax: 4.5,
            yMin: -5.0,
            yMax: 6.5,
            fn: (x) => (Math.abs(Math.abs(x) - 1) > 0.08 ? (2 * x * x) / (x * x - 1) : null),
            xTicks: [-4, -3, -2, -1, 0, 1, 2, 3, 4],
            yTicks: [-4, -2, 1, 2, 4, 6],
            horizontalAsymptote: { y: 2, label: 'TCN: y = 2' },
            verticalAsymptotes: [
              { x: -1, label: 'x = -1', labelSide: 'left' },
              { x: 1, label: 'x = 1', labelSide: 'right' },
            ],
            keyPoints: [{ x: 0, y: 0, label: 'O(0; 0)', dx: 8, dy: 14 }],
          }}
        />
      );

    case 'g12-b3-117-hole':
      return (
        <FunctionPlotSvg
          config={{
            title: 'Bài 1.17 (Tr.25) · y = (x² + 2x - 3)/(x - 1) = x + 3 (x ≠ 1) — Điểm khuyết (1; 4), KHÔNG có TCĐ',
            xMin: -4.0,
            xMax: 3.5,
            yMin: -1.5,
            yMax: 6.5,
            fn: (x) => (Math.abs(x - 1) > 0.05 ? x + 3 : null),
            xTicks: [-3, -2, -1, 0, 1, 2, 3],
            yTicks: [1, 2, 3, 4, 5, 6],
            holePoints: [
              { x: 1, y: 4, label: 'Điểm khuyết (1; 4) → Không là TCĐ', dx: -86, dy: -12, guide: true },
            ],
          }}
        />
      );

    case 'g12-b3-119-avgcost':
      return (
        <FunctionPlotSvg
          config={{
            title: 'Bài 1.19 (Tr.25) · Chi phí trung bình f(x) = 2 + 50/x (triệu đồng/sp)',
            xMin: -5,
            xMax: 120,
            yMin: -1,
            yMax: 14,
            xLabel: 'x (sp)',
            yLabel: 'f(x)',
            fn: (x) => (x >= 4.2 ? 2 + 50 / x : null),
            xTicks: [0, 25, 50, 75, 100],
            yTicks: [2, 4, 6, 8, 10, 12],
            horizontalAsymptote: { y: 2, label: 'TCN: y = 2 triệu/sp (ngưỡng sàn)' },
            keyPoints: [
              { x: 25, y: 4, label: '(25; 4 tr)', dx: 8, dy: -6, guide: true },
              { x: 100, y: 2.5, label: '(100; 2,5 tr)', dx: -28, dy: -12, guide: true },
            ],
          }}
        />
      );

    case 'g12-b3-120-garden':
      return (
        <FunctionPlotSvg
          config={{
            title: 'Bài 1.20 (Tr.25) · Chu vi mảnh vườn P(x) = 2x + 288/x (m) với TCĐ x = 0 và TCX y = 2x',
            xMin: -3,
            xMax: 42,
            yMin: -8,
            yMax: 110,
            xLabel: 'x (m)',
            yLabel: 'P (m)',
            fn: (x) => (x >= 2.8 ? 2 * x + 288 / x : null),
            xTicks: [0, 6, 12, 18, 24, 30, 36],
            yTicks: [20, 48, 80, 100],
            verticalAsymptotes: [{ x: 0, label: 'TCĐ: x = 0' }],
            obliqueAsymptote: { a: 2, b: 0, label: 'TCX: y = 2x' },
            keyPoints: [
              { x: 12, y: 48, label: 'Min (12 m; P = 48 m)', dx: 8, dy: 14, guide: true },
            ],
          }}
        />
      );

    case 'g12-b4-h127-avgcost':
      return (
        <FunctionPlotSvg
          config={{
            title: 'Hình 1.27 (Tr.26) · Chi phí trung bình f(x) = (2x + 45)/x = 2 + 45/x (x ≥ 1)',
            xMin: -4,
            xMax: 90,
            yMin: -1,
            yMax: 16,
            xLabel: 'x (sp)',
            yLabel: 'y (tr)',
            fn: (x) => (x >= 3.2 ? 2 + 45 / x : null),
            xTicks: [0, 15, 30, 45, 60, 75],
            yTicks: [2, 5, 10, 15],
            horizontalAsymptote: { y: 2, label: 'TCN: y = 2 triệu/sp' },
            keyPoints: [
              { x: 15, y: 5, label: '(15; 5 tr)', dx: 8, dy: -6, guide: true },
              { x: 45, y: 3, label: '(45; 3 tr)', dx: 6, dy: -10, guide: true },
            ],
          }}
        />
      );

    case 'g12-b4-h128-vd1':
      return (
        <div className="space-y-3">
          <VariationTableSvg
            config={{
              title: 'Bảng biến thiên Ví dụ 1 (Tr.27) · y = -x³ + 3x² - 4',
              points: [
                { xLabel: '-∞', yTop: '+∞' },
                { xLabel: '0', dyMark: '0', yBottom: '-4' },
                { xLabel: '2', dyMark: '0', yTop: '0' },
                { xLabel: '+∞', yBottom: '-∞' },
              ],
              intervals: [
                { sign: '-', trend: 'down' },
                { sign: '+', trend: 'up' },
                { sign: '-', trend: 'down' },
              ],
            }}
          />
          <FunctionPlotSvg
            config={{
              title: 'Hình 1.28 · Đồ thị y = -x³ + 3x² - 4 (Tâm đối xứng I(1; -2))',
              xMin: -2.0,
              xMax: 3.4,
              yMin: -5.2,
              yMax: 2.2,
              fn: (x) => -x * x * x + 3 * x * x - 4,
              xTicks: [-2, -1, 0, 1, 2, 3],
              yTicks: [-4, -2, 1, 2],
              keyPoints: [
                { x: -1, y: 0, label: '(-1; 0)', dx: -36, dy: -8 },
                { x: 0, y: -4, label: 'CT(0; -4)', dx: 8, dy: 4 },
                { x: 1, y: -2, label: 'I(1; -2)', dx: 8, dy: 4, guide: true },
                { x: 2, y: 0, label: 'CĐ(2; 0)', dx: 6, dy: -8 },
              ],
            }}
          />
        </div>
      );

    case 'g12-b4-h129-vd2':
      return (
        <div className="space-y-3">
          <VariationTableSvg
            config={{
              title: 'Bảng biến thiên Ví dụ 2 (Tr.28) · y = x³ - 2x² + 2x - 1 (Không có cực trị)',
              points: [
                { xLabel: '-∞', yBottom: '-∞' },
                { xLabel: '+∞', yTop: '+∞' },
              ],
              intervals: [{ sign: '+', trend: 'up' }],
            }}
          />
          <FunctionPlotSvg
            config={{
              title: 'Hình 1.29 · Đồ thị y = x³ - 2x² + 2x - 1 (Tâm đối xứng I(2/3; -7/27))',
              xMin: -1.4,
              xMax: 2.5,
              yMin: -2.6,
              yMax: 2.8,
              fn: (x) => x * x * x - 2 * x * x + 2 * x - 1,
              xTicks: [-1, 0, 1, 2],
              yTicks: [-2, -1, 1, 2],
              keyPoints: [
                { x: 0, y: -1, label: '(0; -1)', dx: -40, dy: 4 },
                { x: 2 / 3, y: -7 / 27, label: 'I(2/3; -7/27)', dx: 8, dy: 12, guide: true },
                { x: 1, y: 0, label: '(1; 0)', dx: 6, dy: -8 },
              ],
            }}
          />
        </div>
      );

    case 'g12-b4-h130-vd3':
      return (
        <div className="space-y-3">
          <VariationTableSvg
            config={{
              title: 'Bảng biến thiên Ví dụ 3 (Tr.28–29) · y = (x + 1)/(x - 2)',
              points: [
                { xLabel: '-∞', yTop: '1' },
                { xLabel: '2', dyMark: '||', yLeftBottom: '-∞', yRightTop: '+∞' },
                { xLabel: '+∞', yBottom: '1' },
              ],
              intervals: [
                { sign: '-', trend: 'down' },
                { sign: '-', trend: 'down' },
              ],
            }}
          />
          <FunctionPlotSvg
            config={{
              title: 'Hình 1.30 · Đồ thị y = (x + 1)/(x - 2) (TCĐ x = 2, TCN y = 1, Tâm I(2; 1))',
              xMin: -5.5,
              xMax: 8.5,
              yMin: -5.5,
              yMax: 7.0,
              fn: (x) => (Math.abs(x - 2) > 0.12 ? (x + 1) / (x - 2) : null),
              xTicks: [-4, -2, 0, 2, 4, 6, 8],
              yTicks: [-4, -2, 1, 2, 4, 6],
              horizontalAsymptote: { y: 1, label: 'TCN: y = 1' },
              verticalAsymptotes: [{ x: 2, label: 'TCĐ: x = 2' }],
              keyPoints: [
                { x: -1, y: 0, label: '(-1; 0)', dx: -36, dy: -8 },
                { x: 0, y: -0.5, label: '(0; -1/2)', dx: -52, dy: 12 },
                { x: 2, y: 1, label: 'I(2; 1)', dx: 8, dy: 14 },
              ],
            }}
          />
        </div>
      );

    case 'g12-b4-vd-disinfect':
      return (
        <FunctionPlotSvg
          config={{
            title: 'Vận dụng (Tr.29–30) · Nồng độ chất khử trùng f(t) = t / (2t + 10) (gam/lít, t ≥ 0)',
            xMin: -4,
            xMax: 65,
            yMin: -0.06,
            yMax: 0.62,
            xLabel: 't (phút)',
            yLabel: 'f(t)',
            fn: (t) => (t >= 0 ? t / (2 * t + 10) : null),
            xTicks: [0, 10, 20, 30, 40, 50, 60],
            yTicks: [0.1, 0.2, 0.3, 0.4, 0.5],
            horizontalAsymptote: { y: 0.5, label: 'Ngưỡng TCN: y = 0,5 gam/lít' },
            keyPoints: [
              { x: 0, y: 0, label: '(0; 0)', dx: 6, dy: -6 },
              { x: 5, y: 0.25, label: '(5; 0,25)', dx: 8, dy: 12, guide: true },
              { x: 20, y: 0.4, label: '(20; 0,4)', dx: 6, dy: 12, guide: true },
            ],
          }}
        />
      );

    case 'g12-b4-h131-vd4':
      return (
        <div className="space-y-3">
          <VariationTableSvg
            config={{
              title: 'Bảng biến thiên Ví dụ 4 (Tr.30) · y = (x² - x - 1)/(x - 2)',
              points: [
                { xLabel: '-∞', yBottom: '-∞' },
                { xLabel: '1', dyMark: '0', yTop: '1' },
                { xLabel: '2', dyMark: '||', yLeftBottom: '-∞', yRightTop: '+∞' },
                { xLabel: '3', dyMark: '0', yBottom: '5' },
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
          <FunctionPlotSvg
            config={{
              title: 'Hình 1.31 · Đồ thị y = (x² - x - 1)/(x - 2) (TCĐ x = 2, TCX y = x + 1, Tâm I(2; 3))',
              xMin: -2.5,
              xMax: 6.2,
              yMin: -2.0,
              yMax: 8.5,
              fn: (x) => (Math.abs(x - 2) > 0.1 ? (x * x - x - 1) / (x - 2) : null),
              xTicks: [-2, -1, 0, 1, 2, 3, 4, 5, 6],
              yTicks: [-1, 1, 3, 5, 7],
              verticalAsymptotes: [{ x: 2, label: 'TCĐ: x = 2', labelSide: 'left' }],
              obliqueAsymptote: { a: 1, b: 1, label: 'TCX: y = x + 1' },
              keyPoints: [
                { x: 1, y: 1, label: 'CĐ(1; 1)', dx: -44, dy: -8 },
                { x: 2, y: 3, label: 'I(2; 3)', dx: 8, dy: 4 },
                { x: 3, y: 5, label: 'CT(3; 5)', dx: 8, dy: 12, guide: true },
              ],
            }}
          />
        </div>
      );

    case 'g12-b4-h132-vd5':
      return (
        <div className="space-y-3">
          <VariationTableSvg
            config={{
              title: 'Bảng biến thiên Ví dụ 5 (Tr.31) · y = (x² + x - 2)/(x + 1) (Không cực trị)',
              points: [
                { xLabel: '-∞', yBottom: '-∞' },
                { xLabel: '-1', dyMark: '||', yLeftTop: '+∞', yRightBottom: '-∞' },
                { xLabel: '+∞', yTop: '+∞' },
              ],
              intervals: [
                { sign: '+', trend: 'up' },
                { sign: '+', trend: 'up' },
              ],
            }}
          />
          <FunctionPlotSvg
            config={{
              title: 'Hình 1.32 · Đồ thị y = (x² + x - 2)/(x + 1) (TCĐ x = -1, TCX y = x, Tâm I(-1; -1))',
              xMin: -6.0,
              xMax: 6.0,
              yMin: -5.5,
              yMax: 6.0,
              fn: (x) => (Math.abs(x + 1) > 0.12 ? (x * x + x - 2) / (x + 1) : null),
              xTicks: [-5, -3, -1, 0, 1, 3, 5],
              yTicks: [-4, -2, 2, 4],
              verticalAsymptotes: [{ x: -1, label: 'TCĐ: x = -1', labelSide: 'left' }],
              obliqueAsymptote: { a: 1, b: 0, label: 'TCX: y = x' },
              keyPoints: [
                { x: -2, y: 0, label: '(-2; 0)', dx: -42, dy: -8 },
                { x: -1, y: -1, label: 'I(-1; -1)', dx: 8, dy: 12 },
                { x: 0, y: -2, label: '(0; -2)', dx: 8, dy: 6 },
                { x: 1, y: 0, label: '(1; 0)', dx: 6, dy: 14 },
              ],
            }}
          />
        </div>
      );

    case 'g12-b4-121ab':
      return (
        <div className="space-y-3">
          <FunctionPlotSvg
            config={{
              title: 'Bài 1.21a · Đồ thị y = -x³ + 3x + 1 (CT(-1; -1), CĐ(1; 3), Tâm I(0; 1))',
              xMin: -2.6,
              xMax: 2.6,
              yMin: -2.8,
              yMax: 4.5,
              fn: (x) => -x * x * x + 3 * x + 1,
              xTicks: [-2, -1, 0, 1, 2],
              yTicks: [-2, -1, 1, 2, 3, 4],
              keyPoints: [
                { x: -1, y: -1, label: 'CT(-1; -1)', dx: -44, dy: 14, guide: true },
                { x: 0, y: 1, label: 'I(0; 1)', dx: 8, dy: 4 },
                { x: 1, y: 3, label: 'CĐ(1; 3)', dx: 8, dy: -6, guide: true },
              ],
            }}
          />
          <FunctionPlotSvg
            config={{
              title: 'Bài 1.21b · Đồ thị y = x³ + 3x² - x - 1 (Tâm đối xứng I(-1; 2))',
              xMin: -3.8,
              xMax: 1.8,
              yMin: -2.6,
              yMax: 6.4,
              fn: (x) => x * x * x + 3 * x * x - x - 1,
              xTicks: [-3, -2, -1, 0, 1],
              yTicks: [-2, 1, 2, 4, 6],
              keyPoints: [
                { x: -1 - (2 * Math.sqrt(3)) / 3, y: 2 + (16 * Math.sqrt(3)) / 9, label: 'CĐ', dx: -8, dy: -8 },
                { x: -1, y: 2, label: 'I(-1; 2)', dx: 8, dy: -4, guide: true },
                { x: -1 + (2 * Math.sqrt(3)) / 3, y: 2 - (16 * Math.sqrt(3)) / 9, label: 'CT', dx: 8, dy: 8 },
              ],
            }}
          />
        </div>
      );

    case 'g12-b4-122ab':
      return (
        <div className="space-y-3">
          <FunctionPlotSvg
            config={{
              title: 'Bài 1.22a · Đồ thị y = (2x + 1)/(x + 1) (TCĐ x = -1, TCN y = 2, Tâm I(-1; 2))',
              xMin: -5.5,
              xMax: 4.5,
              yMin: -2.5,
              yMax: 6.5,
              fn: (x) => (Math.abs(x + 1) > 0.1 ? (2 * x + 1) / (x + 1) : null),
              xTicks: [-5, -3, -1, 0, 1, 3],
              yTicks: [-2, 1, 2, 4, 6],
              horizontalAsymptote: { y: 2, label: 'TCN: y = 2' },
              verticalAsymptotes: [{ x: -1, label: 'TCĐ: x = -1', labelSide: 'left' }],
              keyPoints: [
                { x: -1, y: 2, label: 'I(-1; 2)', dx: 8, dy: -6 },
                { x: 0, y: 1, label: '(0; 1)', dx: 8, dy: 8 },
              ],
            }}
          />
          <FunctionPlotSvg
            config={{
              title: 'Bài 1.22b · Đồ thị y = (x + 3)/(1 - x) (TCĐ x = 1, TCN y = -1, Tâm I(1; -1))',
              xMin: -5.5,
              xMax: 6.5,
              yMin: -6.5,
              yMax: 6.0,
              fn: (x) => (Math.abs(1 - x) > 0.12 ? (x + 3) / (1 - x) : null),
              xTicks: [-5, -3, -1, 0, 1, 3, 5],
              yTicks: [-5, -3, -1, 1, 3, 5],
              horizontalAsymptote: { y: -1, label: 'TCN: y = -1' },
              verticalAsymptotes: [{ x: 1, label: 'TCĐ: x = 1' }],
              keyPoints: [
                { x: -3, y: 0, label: '(-3; 0)', dx: -24, dy: -10 },
                { x: 0, y: 3, label: '(0; 3)', dx: -40, dy: -6 },
                { x: 1, y: -1, label: 'I(1; -1)', dx: 8, dy: 14 },
              ],
            }}
          />
        </div>
      );

    case 'g12-b4-123ab':
      return (
        <div className="space-y-3">
          <FunctionPlotSvg
            config={{
              title: 'Bài 1.23a · y = (2x² - x + 4)/(x - 1) (TCĐ x = 1, TCX y = 2x + 1, Tâm I(1; 3))',
              xMin: -4.0,
              xMax: 6.0,
              yMin: -10.0,
              yMax: 16.0,
              fn: (x) => (Math.abs(x - 1) > 0.14 ? (2 * x * x - x + 4) / (x - 1) : null),
              xTicks: [-3, -1, 0, 1, 3, 5],
              yTicks: [-8, -4, 3, 8, 12],
              verticalAsymptotes: [{ x: 1, label: 'x = 1', labelSide: 'left' }],
              obliqueAsymptote: { a: 2, b: 1, label: 'TCX: y = 2x + 1' },
              keyPoints: [
                { x: 1 - Math.sqrt(10) / 2, y: 3 - 2 * Math.sqrt(10), label: 'CĐ', dx: -24, dy: -8 },
                { x: 1, y: 3, label: 'I(1; 3)', dx: 8, dy: 4 },
                { x: 1 + Math.sqrt(10) / 2, y: 3 + 2 * Math.sqrt(10), label: 'CT', dx: 8, dy: 12 },
              ],
            }}
          />
          <FunctionPlotSvg
            config={{
              title: 'Bài 1.23b · y = (x² + 2x + 1)/(x + 3) (TCĐ x = -3, TCX y = x - 1, Tâm I(-3; -4))',
              xMin: -9.0,
              xMax: 4.5,
              yMin: -13.0,
              yMax: 6.0,
              fn: (x) => (Math.abs(x + 3) > 0.15 ? (x * x + 2 * x + 1) / (x + 3) : null),
              xTicks: [-8, -5, -3, -1, 0, 2, 4],
              yTicks: [-12, -8, -4, 2, 4],
              verticalAsymptotes: [{ x: -3, label: 'x = -3', labelSide: 'left' }],
              obliqueAsymptote: { a: 1, b: -1, label: 'TCX: y = x - 1' },
              keyPoints: [
                { x: -5, y: -8, label: 'CĐ(-5; -8)', dx: -30, dy: -10 },
                { x: -3, y: -4, label: 'I(-3; -4)', dx: 8, dy: 4 },
                { x: -1, y: 0, label: 'CT(-1; 0)', dx: 6, dy: -8 },
              ],
            }}
          />
        </div>
      );

    case 'g12-b4-124-koh':
      return (
        <FunctionPlotSvg
          config={{
            title: 'Bài 1.24 (Tr.32) · Nồng độ KOH C(x) = (3000 + 8x)/(30 + x) (mg/ml, x ≥ 0)',
            xMin: -15,
            xMax: 240,
            yMin: -8,
            yMax: 112,
            xLabel: 'x (ml)',
            yLabel: 'C(x)',
            fn: (x) => (x >= 0 ? (3000 + 8 * x) / (30 + x) : null),
            xTicks: [0, 30, 60, 120, 180, 240],
            yTicks: [8, 30, 60, 100],
            horizontalAsymptote: { y: 8, label: 'Ngưỡng sàn TCN: y = 8 mg/ml' },
            keyPoints: [
              { x: 0, y: 100, label: '(0; 100 mg/ml)', dx: 8, dy: 4 },
              { x: 30, y: 54, label: '(30; 54)', dx: 8, dy: -6, guide: true },
            ],
          }}
        />
      );

    case 'g12-b4-125-resistor':
      return (
        <div className="space-y-3">
          <ParallelResistorH133Svg />
          <FunctionPlotSvg
            config={{
              title: 'Bài 1.25 (Tr.32) · Điện trở tương đương R(x) = 8x / (x + 8) (Ω, x > 0)',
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
        </div>
      );

    case 'g12-b1-h113-graph-only':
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

    case 'g12-b5-vd1-projectile':
      return (
        <FunctionPlotSvg
          config={{
            title: 'Ví dụ 1 (Tr.34) · Quỹ đạo độ cao h(t) = 2 + 24,5t - 4,9t² (Chạm đất tại t ≈ 5,08 s)',
            xMin: -0.3,
            xMax: 5.6,
            yMin: -2.5,
            yMax: 38,
            xLabel: 't (s)',
            yLabel: 'h (m)',
            fn: (t) => (t >= 0 && t <= 5.085 ? 2 + 24.5 * t - 4.9 * t * t : null),
            xTicks: [0, 1, 2, 3, 4, 5],
            yTicks: [10, 20, 30],
            keyPoints: [
              { x: 0, y: 2, label: 'h(0)=2m', dx: 6, dy: -6 },
              { x: 2.5, y: 32.625, label: 'Đỉnh (2,5 s; 32,625 m)', dx: -48, dy: -10, guide: true },
              { x: 5.08, y: 0, label: 'Chạm đất (5,08 s)', dx: -72, dy: -10 },
            ],
          }}
        />
      );

    case 'g12-b5-vd2-yeast':
      return (
        <FunctionPlotSvg
          config={{
            title: 'Ví dụ 2 (Tr.34–35) · Quần thể nấm men P(t) = 25 / (0,25 + e⁻⁰·⁷⁵ᵗ) (t ≥ 0 giờ)',
            xMin: -0.4,
            xMax: 8.5,
            yMin: -6,
            yMax: 112,
            xLabel: 't (giờ)',
            yLabel: 'P(t)',
            fn: (t) => (t >= 0 ? 25 / (0.25 + Math.exp(-0.75 * t)) : null),
            xTicks: [0, 1, 2, 3, 4, 5, 6, 7, 8],
            yTicks: [20, 40, 60, 80, 100],
            horizontalAsymptote: { y: 100, label: 'Ngưỡng bão hòa TCN: P = 100 tế bào' },
            keyPoints: [{ x: 0, y: 20, label: 'P(0) = 20 tế bào', dx: 8, dy: 4 }],
          }}
        />
      );

    case 'g12-b5-h134-pollution':
      return (
        <div className="space-y-3">
          <VariationTableSvg
            config={{
              title: 'Bảng biến thiên Ví dụ 4 (Tr.35–36) · C(x) = 300x / (100 - x) trên [0; 100)',
              points: [
                { xLabel: '0', yBottom: '0' },
                { xLabel: '100', dyMark: '||', yLeftTop: '+∞' },
              ],
              intervals: [{ sign: '+', trend: 'up' }],
            }}
          />
          <FunctionPlotSvg
            config={{
              title: 'Hình 1.34 (Tr.36) · Chi phí xử lý khí thải C(x) = 300x / (100 - x) (triệu đồng)',
              xMin: -8,
              xMax: 115,
              yMin: -40,
              yMax: 950,
              xLabel: 'x (%)',
              yLabel: 'C (tr)',
              fn: (x) => (x >= 0 && x < 98.5 ? (300 * x) / (100 - x) : null),
              xTicks: [0, 20, 40, 60, 80, 100],
              yTicks: [200, 400, 600, 800],
              verticalAsymptotes: [{ x: 100, label: 'TCĐ: x = 100%', labelSide: 'left' }],
              keyPoints: [
                { x: 50, y: 300, label: '(50%; 300 tr)', dx: -26, dy: -12, guide: true },
                { x: 75, y: 900, label: '(75%; 900 tr)', dx: -72, dy: 14, guide: true },
              ],
            }}
          />
        </div>
      );

    case 'g12-b5-lt1-bp':
      return (
        <FunctionPlotSvg
          config={{
            title: 'Luyện tập 1 (Tr.36) · Huyết áp tâm thu P(t) = (25t² + 125) / (t² + 1) (mmHg, 0 ≤ t ≤ 10)',
            xMin: -0.5,
            xMax: 10.6,
            yMin: 10,
            yMax: 135,
            xLabel: 't (s)',
            yLabel: 'P (mmHg)',
            fn: (t) => (t >= 0 && t <= 10 ? (25 * t * t + 125) / (t * t + 1) : null),
            xTicks: [0, 2, 4, 5, 6, 8, 10],
            yTicks: [25, 50, 75, 100, 125],
            horizontalAsymptote: { y: 25, label: 'y = 25 mmHg' },
            keyPoints: [
              { x: 0, y: 125, label: 'P(0) = 125', dx: 8, dy: 4 },
              { x: 5, y: 750 / 26, label: "t = 5 s: P'(5) ≈ -1,48", dx: -16, dy: -14, guide: true },
            ],
          }}
        />
      );

    case 'g12-b5-vd5-cylinder':
      return (
        <div className="space-y-3">
          <Cylinder1LiterVd5Svg />
          <VariationTableSvg
            config={{
              title: 'Bảng biến thiên Ví dụ 5 (Tr.37) · S(r) = 2πr² + 2000/r trên (0; +∞)',
              points: [
                { xLabel: '0', yTop: '+∞' },
                { xLabel: '∛(500/π)', dyMark: '0', yBottom: 'S_min ≈ 553,6' },
                { xLabel: '+∞', yTop: '+∞' },
              ],
              intervals: [
                { sign: '-', trend: 'down' },
                { sign: '+', trend: 'up' },
              ],
            }}
          />
        </div>
      );

    case 'g12-b5-h135-river-only':
      return <RiverCrossingH135Svg />;

    case 'g12-b5-h135-river':
      return (
        <div className="space-y-3">
          <RiverCrossingH135Svg />
          <FunctionPlotSvg
            config={{
              title: 'Đồ thị thời gian T(x) = √(x² + 9)/6 + (8 - x)/8 (giờ) trên [0; 8]',
              xMin: -0.4,
              xMax: 8.6,
              yMin: 1.25,
              yMax: 1.56,
              xLabel: 'x (km)',
              yLabel: 'T (h)',
              fn: (x) => (x >= 0 && x <= 8 ? Math.sqrt(x * x + 9) / 6 + (8 - x) / 8 : null),
              xTicks: [0, 2, 4, 6, 8],
              yTicks: [1.3, 1.4, 1.5],
              keyPoints: [
                { x: 9 / Math.sqrt(7), y: 1 + Math.sqrt(7) / 8, label: 'Min (3,40 km; 1,33 h)', dx: -36, dy: -14, guide: true },
              ],
            }}
          />
        </div>
      );

    case 'g12-b5-vd6-stadium':
      return (
        <div className="space-y-3">
          <VariationTableSvg
            config={{
              title: 'Bảng biến thiên Ví dụ 6 (Tr.38–39) · Doanh thu R(p) = -300p² + 57 000p (nghìn đồng)',
              points: [
                { xLabel: '0', yBottom: '0' },
                { xLabel: '95', dyMark: '0', yTop: '2 707 500' },
                { xLabel: '190', yBottom: '0' },
              ],
              intervals: [
                { sign: '+', trend: 'up' },
                { sign: '-', trend: 'down' },
              ],
            }}
          />
          <FunctionPlotSvg
            config={{
              title: 'Đồ thị doanh thu bán vé R(p) (triệu đồng) theo giá vé p (nghìn đồng)',
              xMin: -10,
              xMax: 200,
              yMin: -150,
              yMax: 3100,
              xLabel: 'p (k)',
              yLabel: 'R (tr)',
              fn: (p) => (p >= 0 && p <= 190 ? (-300 * p * p + 57000 * p) / 1000 : null),
              xTicks: [0, 50, 95, 150, 190],
              yTicks: [1000, 2000, 2707],
              keyPoints: [
                { x: 95, y: 2707.5, label: 'Max (95k; 2 707,5 tr)', dx: -44, dy: -12, guide: true },
              ],
            }}
          />
        </div>
      );

    case 'g12-b5-h136-blender':
      return (
        <div className="space-y-3">
          <VariationTableSvg
            config={{
              title: 'Bảng biến thiên Ví dụ 7 (Tr.39) · Lợi nhuận P(x) = -0,3x³ + 36x² + 1800x - 48000',
              points: [
                { xLabel: '0', yBottom: '-48 000' },
                { xLabel: '100', dyMark: '0', yTop: '192 000' },
                { xLabel: '+∞', yBottom: '-∞' },
              ],
              intervals: [
                { sign: '+', trend: 'up' },
                { sign: '-', trend: 'down' },
              ],
            }}
          />
          <FunctionPlotSvg
            config={{
              title: 'Hình 1.36 (Tr.40) · Đồ thị lợi nhuận máy xay sinh tố P(x) (triệu đồng, x ≥ 0)',
              xMin: -10,
              xMax: 180,
              yMin: -65,
              yMax: 220,
              xLabel: 'x (chiếc)',
              yLabel: 'P (tr)',
              fn: (x) => (x >= 0 && x <= 165 ? (-0.3 * x * x * x + 36 * x * x + 1800 * x - 48000) / 1000 : null),
              xTicks: [0, 20, 60, 100, 140, 160],
              yTicks: [-48, 50, 100, 150, 192],
              keyPoints: [
                { x: 0, y: -48, label: '(0; -48 tr)', dx: 8, dy: 4 },
                { x: 20, y: 0, label: 'Hòa vốn x = 20', dx: 8, dy: -8 },
                { x: 100, y: 192, label: 'Max (100; 192 tr)', dx: -36, dy: -12, guide: true },
              ],
            }}
          />
        </div>
      );

    case 'g12-b5-126-particle':
      return (
        <FunctionPlotSvg
          config={{
            title: 'Bài 1.26 (Tr.40) · Tọa độ hạt y(t) = t³ - 12t + 3 trên [0; 3,5] (Đổi chiều tại t = 2 s)',
            xMin: -0.2,
            xMax: 3.8,
            yMin: -16,
            yMax: 6,
            xLabel: 't (s)',
            yLabel: 'y (m)',
            fn: (t) => (t >= 0 ? t * t * t - 12 * t + 3 : null),
            xTicks: [0, 1, 2, 3],
            yTicks: [-13, -6, 3],
            keyPoints: [
              { x: 0, y: 3, label: 'y(0) = 3', dx: 6, dy: -6 },
              { x: 2, y: -13, label: 'Đổi chiều (2; -13)', dx: -26, dy: 14, guide: true },
              { x: 3, y: -6, label: 'y(3) = -6', dx: 6, dy: -6, guide: true },
            ],
          }}
        />
      );

    case 'g12-b5-128-apartment':
      return (
        <FunctionPlotSvg
          config={{
            title: 'Bài 1.28 (Tr.41) · Doanh thu cho thuê chung cư R(p) = -10p² + 180p (triệu đồng)',
            xMin: 7.5,
            xMax: 18.5,
            yMin: -40,
            yMax: 890,
            xLabel: 'p (tr)',
            yLabel: 'R (tr)',
            fn: (p) => (p >= 8 && p <= 18 ? -10 * p * p + 180 * p : null),
            xTicks: [8, 9, 12, 15, 18],
            yTicks: [200, 400, 600, 810],
            keyPoints: [
              { x: 8, y: 800, label: '(8 tr; 800 tr)', dx: 6, dy: 16 },
              { x: 9, y: 810, label: 'Max (9 tr; 810 tr)', dx: 8, dy: -8, guide: true },
            ],
          }}
        />
      );

    case 'g12-b5-129-demand':
      return (
        <FunctionPlotSvg
          config={{
            title: 'Bài 1.29 (Tr.41) · Đồ thị sản lượng bán x(p) = 35 400/p - 100 trên (0; 354]',
            xMin: -20,
            xMax: 390,
            yMin: -30,
            yMax: 520,
            xLabel: 'p (k)',
            yLabel: 'x (sp)',
            fn: (p) => (p >= 58 && p <= 354 ? 35400 / p - 100 : null),
            xTicks: [0, 100, 200, 240, 300, 354],
            yTicks: [100, 200, 300, 400, 500],
            verticalAsymptotes: [{ x: 0, label: 'TCĐ: p = 0' }],
            keyPoints: [
              { x: 240, y: 47.5, label: '(240k; 47,5 sp)', dx: -20, dy: -14, guide: true },
              { x: 354, y: 0, label: '(354k; 0)', dx: -36, dy: -10 },
            ],
          }}
        />
      );

    case 'g12-c1-bbt-137':
      return (
        <VariationTableSvg
          config={{
            title: 'Bảng biến thiên Câu 1.37 (SGK Tr.43) · Hàm số xác định trên ℝ \\ {1; 3}',
            points: [
              { xLabel: '-∞', yTop: '1' },
              { xLabel: '1', dyMark: '||', yLeftBottom: '-1', yRightTop: '7' },
              { xLabel: '2', dyMark: '0', yBottom: '5' },
              { xLabel: '3', dyMark: '||', yLeftTop: '+∞', yRightBottom: '-4' },
              { xLabel: '+∞', yTop: '-1' },
            ],
            intervals: [
              { sign: '-', trend: 'down' },
              { sign: '-', trend: 'down' },
              { sign: '+', trend: 'up' },
              { sign: '+', trend: 'up' },
            ],
          }}
        />
      );

    case 'g12-c1-h137-138':
      return (
        <FunctionPlotSvg
          config={{
            title: 'Hình 1.37 · Câu 1.38 (SGK Tr.43)',
            xMin: -4.8,
            xMax: 3.6,
            yMin: -2.6,
            yMax: 5.8,
            fn: (x) => (Math.abs(x + 1) > 0.1 ? (2 * x + 1) / (x + 1) : null),
            xTicks: [-4, -3, -2, -1, 0, 1, 2, 3],
            yTicks: [-2, 1, 2, 4],
            horizontalAsymptote: { y: 2, label: 'y = 2' },
            verticalAsymptotes: [{ x: -1, label: 'x = -1', labelSide: 'left' }],
            keyPoints: [{ x: 0, y: 1, label: '(0; 1)', dx: 8, dy: 12 }],
          }}
        />
      );

    case 'g12-c1-h138-139':
      return (
        <FunctionPlotSvg
          config={{
            title: 'Hình 1.38 · Câu 1.39 (SGK Tr.43)',
            xMin: -4.8,
            xMax: 3.8,
            yMin: -5.4,
            yMax: 4.8,
            fn: (x) => (Math.abs(x + 1) > 0.12 ? (x * x + x + 1) / (x + 1) : null),
            xTicks: [-4, -3, -2, -1, 0, 1, 2, 3],
            yTicks: [-4, -3, -2, -1, 1, 2, 3],
            verticalAsymptotes: [{ x: -1, label: 'x = -1', labelSide: 'left' }],
            obliqueAsymptote: { a: 1, b: 0, label: 'y = x' },
            keyPoints: [
              { x: -2, y: -3, label: '(-2; -3)', dx: -46, dy: -8, guide: true },
              { x: 0, y: 1, label: '(0; 1)', dx: 8, dy: -6 },
            ],
          }}
        />
      );

    case 'g12-c1-143abc':
      return (
        <div className="space-y-3">
          <FunctionPlotSvg
            config={{
              title: 'Bài 1.43a · y = -x³ + 6x² - 9x + 12 (CT(1; 8), CĐ(3; 12), Tâm I(2; 10))',
              xMin: -0.6,
              xMax: 4.5,
              yMin: 4,
              yMax: 15,
              fn: (x) => -x * x * x + 6 * x * x - 9 * x + 12,
              xTicks: [0, 1, 2, 3, 4],
              yTicks: [6, 8, 10, 12, 14],
              keyPoints: [
                { x: 1, y: 8, label: 'CT(1; 8)', dx: -16, dy: 14, guide: true },
                { x: 2, y: 10, label: 'I(2; 10)', dx: 8, dy: 4 },
                { x: 3, y: 12, label: 'CĐ(3; 12)', dx: -12, dy: -10, guide: true },
              ],
            }}
          />
          <FunctionPlotSvg
            config={{
              title: 'Bài 1.43b · y = (2x - 1)/(x + 1) (TCĐ x = -1, TCN y = 2, Tâm I(-1; 2))',
              xMin: -5.5,
              xMax: 4.5,
              yMin: -4.0,
              yMax: 7.5,
              fn: (x) => (Math.abs(x + 1) > 0.14 ? (2 * x - 1) / (x + 1) : null),
              xTicks: [-5, -3, -1, 0, 1, 3],
              yTicks: [-2, -1, 2, 4, 6],
              horizontalAsymptote: { y: 2, label: 'TCN: y = 2' },
              verticalAsymptotes: [{ x: -1, label: 'TCĐ: x = -1', labelSide: 'left' }],
              keyPoints: [
                { x: 0, y: -1, label: '(0; -1)', dx: 8, dy: 8 },
                { x: 0.5, y: 0, label: '(1/2; 0)', dx: 8, dy: -6 },
              ],
            }}
          />
          <FunctionPlotSvg
            config={{
              title: 'Bài 1.43c · y = (x² - 2x)/(x - 1) (TCĐ x = 1, TCX y = x - 1, Tâm I(1; 0))',
              xMin: -4.0,
              xMax: 6.0,
              yMin: -6.0,
              yMax: 6.0,
              fn: (x) => (Math.abs(x - 1) > 0.12 ? (x * x - 2 * x) / (x - 1) : null),
              xTicks: [-3, -1, 0, 1, 2, 4, 5],
              yTicks: [-4, -2, 2, 4],
              verticalAsymptotes: [{ x: 1, label: 'TCĐ: x = 1', labelSide: 'left' }],
              obliqueAsymptote: { a: 1, b: -1, label: 'TCX: y = x - 1' },
              keyPoints: [
                { x: 0, y: 0, label: 'O(0; 0)', dx: -38, dy: -8 },
                { x: 1, y: 0, label: 'I(1; 0)', dx: 6, dy: 14 },
                { x: 2, y: 0, label: '(2; 0)', dx: 6, dy: -8 },
              ],
            }}
          />
        </div>
      );

    case 'g12-c1-h139-lens-only':
      return <ConvergingLensH139Svg />;

    case 'g12-c1-144-bbt':
      return (
        <VariationTableSvg
          config={{
            title: 'Bảng biến thiên Bài 1.44c · Khoảng cách ảnh q = g(p) = fp / (p - f) trên (f; +∞)',
            points: [
              { xLabel: 'f', dyMark: '||', yRightTop: '+∞' },
              { xLabel: '+∞', yBottom: 'f' },
            ],
            intervals: [{ sign: '-', trend: 'down' }],
          }}
        />
      );

    case 'g12-c1-145-pop':
      return (
        <FunctionPlotSvg
          config={{
            title: 'Bài 1.45 (Tr.44) · Dân số N(t) = 100·e⁰·⁰¹²ᵗ (triệu người, 0 ≤ t ≤ 50 năm kể từ 2023)',
            xMin: -3,
            xMax: 54,
            yMin: 80,
            yMax: 196,
            xLabel: 't (năm)',
            yLabel: 'N (tr)',
            fn: (t) => (t >= 0 && t <= 50 ? 100 * Math.exp(0.012 * t) : null),
            xTicks: [0, 7, 12, 24, 35, 50],
            yTicks: [100, 120, 140, 160, 180],
            keyPoints: [
              { x: 7, y: 108.763, label: '2030: 108,763', dx: 6, dy: 14, guide: true },
              { x: 24, y: 133.33, label: '2047: v = 1,6 tr/năm', dx: -44, dy: -12, guide: true },
            ],
          }}
        />
      );

    case 'g12-c1-h140-cable-only':
      return <PowerCableH140Svg />;

    case 'g12-c1-146-cost':
      return (
        <FunctionPlotSvg
          config={{
            title: 'Bài 1.46 (Tr.44) · Tổng chi phí C(x) = 50√(x² + 16) + 30(10 - x) (triệu đồng, x ∈ [0; 10])',
            xMin: -0.5,
            xMax: 10.6,
            yMin: 440,
            yMax: 555,
            xLabel: 'x (km)',
            yLabel: 'C (tr)',
            fn: (x) => (x >= 0 && x <= 10 ? 50 * Math.sqrt(x * x + 16) + 30 * (10 - x) : null),
            xTicks: [0, 2, 3, 5, 7, 10],
            yTicks: [460, 480, 500, 520, 540],
            keyPoints: [
              { x: 0, y: 500, label: '(0; 500)', dx: 6, dy: -6 },
              { x: 3, y: 460, label: 'Min (BM = 3 km; 460 tr)', dx: 8, dy: 14, guide: true },
              { x: 10, y: 538.52, label: '(10; 538,5)', dx: -56, dy: -6 },
            ],
          }}
        />
      );

    default:
      return null;
  }
}
