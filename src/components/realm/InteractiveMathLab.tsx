'use client';

import React, { useMemo, useState } from 'react';
import { RotateCcw } from 'lucide-react';
import { useAppContext } from '@/i18n/AppProviders';
import type { ArchitectureZone } from '@/modules/realm-engine';

function comb(n: number, k: number): number {
  if (k < 0 || k > n) return 0;
  let res = 1;
  for (let i = 1; i <= k; i += 1) {
    res = (res * (n - i + 1)) / i;
  }
  return res;
}

export function InteractiveMathLab({ zone }: { zone: ArchitectureZone }) {
  const { locale, t } = useAppContext();

  // Lyceum: y = a x^3 + b x + c
  const [a, setA] = useState(1);
  const [b, setB] = useState(-3);
  const [c, setC] = useState(1);

  // Alexandria: X ~ B(n, p)
  const [nTrials, setNTrials] = useState(8);
  const [probP, setProbP] = useState(0.5);

  // Atlantis: vector u = (vx, vy, vz)
  const [vx, setVx] = useState(3);
  const [vy, setVy] = useState(2);
  const [vz, setVz] = useState(2);

  const cubicPath = useMemo(() => {
    const pts: string[] = [];
    for (let px = -3.2; px <= 3.2; px += 0.1) {
      const py = a * px * px * px + b * px + c;
      const sx = 240 + px * 62;
      const sy = 120 - py * 14;
      if (sy >= -20 && sy <= 260) {
        pts.push(`${pts.length === 0 ? 'M' : 'L'} ${sx.toFixed(1)} ${sy.toFixed(1)}`);
      }
    }
    return pts.join(' ');
  }, [a, b, c]);

  const extremaPts = useMemo(() => {
    if (a === 0 || a * b >= 0) return [];
    const xCrit = Math.sqrt(-b / (3 * a));
    return [-xCrit, xCrit].map((xv) => ({
      x: xv,
      y: a * xv * xv * xv + b * xv + c,
    }));
  }, [a, b, c]);

  const binomialBars = useMemo(() => {
    const bars: Array<{ k: number; prob: number }> = [];
    for (let k = 0; k <= nTrials; k += 1) {
      const p = comb(nTrials, k) * Math.pow(probP, k) * Math.pow(1 - probP, nTrials - k);
      bars.push({ k, prob: p });
    }
    return bars;
  }, [nTrials, probP]);

  if (zone === 'lyceum') {
    return (
      <div className="rounded-lg border border-[#2E4161] bg-[#0B1320] p-4 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="al-body font-semibold text-[#E6C24A]">
            y = {a}x³ {b >= 0 ? '+' : ''} {b}x {c >= 0 ? '+' : ''} {c}
          </span>
          <button
            type="button"
            onClick={() => {
              setA(1);
              setB(-3);
              setC(1);
            }}
            className="al-label inline-flex items-center gap-1 rounded border border-[#2E4161] px-2.5 py-1 text-[#F1ECE1] hover:border-[#E6C24A]"
          >
            <RotateCcw className="h-3.5 w-3.5 text-[#E6C24A]" />
            {t('realm3d.labResetBtn')}
          </button>
        </div>

        <svg viewBox="0 0 480 240" className="w-full max-w-[540px] rounded border border-[#24324A] bg-[#080F1A]">
          <line x1="20" y1="120" x2="460" y2="120" stroke="#33486B" strokeWidth="1.5" />
          <line x1="240" y1="12" x2="240" y2="228" stroke="#33486B" strokeWidth="1.5" />
          <path d={cubicPath} fill="none" stroke="#E6C24A" strokeWidth="2.6" />
          {extremaPts.map((pt, i) => (
            <circle
              key={i}
              cx={240 + pt.x * 62}
              cy={120 - pt.y * 14}
              r="5"
              fill="#38A3C7"
              stroke="#F1ECE1"
              strokeWidth="1.5"
            />
          ))}
        </svg>

        <div className="grid gap-3 sm:grid-cols-3">
          <label className="al-label block">
            a = {a}
            <input
              type="range"
              min={-2}
              max={2}
              step={0.5}
              value={a}
              onChange={(e) => setA(Number(e.target.value) || 0.5)}
              className="mt-1 w-full accent-[#E6C24A]"
            />
          </label>
          <label className="al-label block">
            b = {b}
            <input
              type="range"
              min={-5}
              max={4}
              step={0.5}
              value={b}
              onChange={(e) => setB(Number(e.target.value))}
              className="mt-1 w-full accent-[#E6C24A]"
            />
          </label>
          <label className="al-label block">
            c = {c}
            <input
              type="range"
              min={-4}
              max={4}
              step={0.5}
              value={c}
              onChange={(e) => setC(Number(e.target.value))}
              className="mt-1 w-full accent-[#E6C24A]"
            />
          </label>
        </div>
        <p className="al-label text-[#C7D4E6]">
          {extremaPts.length === 2
            ? locale === 'vi'
              ? `Hàm số có 2 điểm cực trị tại x ≈ ±${Math.abs(extremaPts[0].x).toFixed(2)}.`
              : `Two local extrema at x ≈ ±${Math.abs(extremaPts[0].x).toFixed(2)}.`
            : locale === 'vi'
              ? 'Phương trình y\x27 = 0 không có 2 nghiệm phân biệt — hàm đơn điệu trên R.'
              : 'No distinct real roots for y\x27 = 0 — monotonic across R.'}
        </p>
      </div>
    );
  }

  if (zone === 'alexandria') {
    const expected = nTrials * probP;
    const variance = nTrials * probP * (1 - probP);
    return (
      <div className="rounded-lg border border-[#2E4161] bg-[#0B1320] p-4 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="al-body font-semibold text-[#E6C24A]">
            X ~ B({nTrials}, {probP.toFixed(2)}) · E(X) = {expected.toFixed(2)} · V(X) = {variance.toFixed(2)}
          </span>
          <button
            type="button"
            onClick={() => {
              setNTrials(8);
              setProbP(0.5);
            }}
            className="al-label inline-flex items-center gap-1 rounded border border-[#2E4161] px-2.5 py-1 text-[#F1ECE1] hover:border-[#E6C24A]"
          >
            <RotateCcw className="h-3.5 w-3.5 text-[#E6C24A]" />
            {t('realm3d.labResetBtn')}
          </button>
        </div>

        <svg viewBox="0 0 480 220" className="w-full max-w-[540px] rounded border border-[#24324A] bg-[#080F1A]">
          <line x1="24" y1="190" x2="456" y2="190" stroke="#33486B" strokeWidth="1.5" />
          {binomialBars.map((bar) => {
            const slotW = 420 / (nTrials + 1);
            const barW = Math.max(14, slotW - 10);
            const barH = Math.round(bar.prob * 320);
            const x = 30 + bar.k * slotW + (slotW - barW) / 2;
            const y = 190 - barH;
            return (
              <g key={bar.k}>
                <rect x={x} y={y} width={barW} height={barH} rx="3" fill="#E6C24A" />
                <text x={x + barW / 2} y="207" textAnchor="middle" fontSize="11" fill="#C7D4E6">
                  {bar.k}
                </text>
              </g>
            );
          })}
        </svg>

        <div className="grid gap-3 sm:grid-cols-2">
          <label className="al-label block">
            n = {nTrials}
            <input
              type="range"
              min={4}
              max={10}
              step={1}
              value={nTrials}
              onChange={(e) => setNTrials(Number(e.target.value))}
              className="mt-1 w-full accent-[#E6C24A]"
            />
          </label>
          <label className="al-label block">
            p = {probP.toFixed(2)}
            <input
              type="range"
              min={0.1}
              max={0.9}
              step={0.05}
              value={probP}
              onChange={(e) => setProbP(Number(e.target.value))}
              className="mt-1 w-full accent-[#E6C24A]"
            />
          </label>
        </div>
      </div>
    );
  }

  // Atlantis: Isometric Oxyz vector projection
  const norm = Math.sqrt(vx * vx + vy * vy + vz * vz);
  const ox = 240;
  const oy = 145;
  const px = ox + (vy - vx * 0.7) * 24;
  const py = oy + (vx * 0.45 - vz) * 22;

  return (
    <div className="rounded-lg border border-[#2E4161] bg-[#0B1320] p-4 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="al-body font-semibold text-[#E6C24A]">
          u = ({vx}, {vy}, {vz}) · |u| = {norm.toFixed(2)}
        </span>
        <button
          type="button"
          onClick={() => {
            setVx(3);
            setVy(2);
            setVz(2);
          }}
          className="al-label inline-flex items-center gap-1 rounded border border-[#2E4161] px-2.5 py-1 text-[#F1ECE1] hover:border-[#E6C24A]"
        >
          <RotateCcw className="h-3.5 w-3.5 text-[#E6C24A]" />
          {t('realm3d.labResetBtn')}
        </button>
      </div>

      <svg viewBox="0 0 480 230" className="w-full max-w-[540px] rounded border border-[#24324A] bg-[#080F1A]">
        {/* Axes Ox, Oy, Oz */}
        <line x1={ox} y1={oy} x2={ox - 110} y2={oy + 70} stroke="#38A3C7" strokeWidth="1.5" />
        <line x1={ox} y1={oy} x2={ox + 140} y2={oy} stroke="#38A3C7" strokeWidth="1.5" />
        <line x1={ox} y1={oy} x2={ox} y2={oy - 115} stroke="#38A3C7" strokeWidth="1.5" />
        <text x={ox - 122} y={oy + 76} fontSize="12" fill="#C7D4E6">Ox</text>
        <text x={ox + 148} y={oy + 4} fontSize="12" fill="#C7D4E6">Oy</text>
        <text x={ox + 6} y={oy - 114} fontSize="12" fill="#C7D4E6">Oz</text>
        {/* Vector u */}
        <line x1={ox} y1={oy} x2={px} y2={py} stroke="#E6C24A" strokeWidth="3" />
        <circle cx={px} cy={py} r="5.5" fill="#E6C24A" stroke="#F1ECE1" strokeWidth="1.5" />
      </svg>

      <div className="grid gap-3 sm:grid-cols-3">
        <label className="al-label block">
          x = {vx}
          <input type="range" min={-4} max={4} step={1} value={vx} onChange={(e) => setVx(Number(e.target.value))} className="mt-1 w-full accent-[#E6C24A]" />
        </label>
        <label className="al-label block">
          y = {vy}
          <input type="range" min={-4} max={4} step={1} value={vy} onChange={(e) => setVy(Number(e.target.value))} className="mt-1 w-full accent-[#E6C24A]" />
        </label>
        <label className="al-label block">
          z = {vz}
          <input type="range" min={-4} max={4} step={1} value={vz} onChange={(e) => setVz(Number(e.target.value))} className="mt-1 w-full accent-[#E6C24A]" />
        </label>
      </div>
    </div>
  );
}
