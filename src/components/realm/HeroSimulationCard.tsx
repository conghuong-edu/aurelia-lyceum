'use client';

import React, { useMemo, useState } from 'react';
import { ChevronDown, ChevronUp, Sparkles, Waves } from 'lucide-react';
import { useAppContext } from '@/i18n/AppProviders';
import type { MythosHeroProfile } from '@/modules/realm-engine';

interface HeroSimulationCardProps {
  hero: MythosHeroProfile;
}

export function HeroSimulationCard({ hero }: HeroSimulationCardProps) {
  const { locale, t } = useAppContext();
  const [collapsed, setCollapsed] = useState(false);

  // Interactive parameters (shared cleanly per hero archetype)
  const [amp, setAmp] = useState(1.8);
  const [omega, setOmega] = useState(2.0);
  const [legA, setLegA] = useState(3);
  const [legB, setLegB] = useState(4);
  const [radiusR, setRadiusR] = useState(3);

  const wavePath = useMemo(() => {
    const pts: string[] = [];
    for (let x = 0; x <= 220; x += 4) {
      const rad = (x / 220) * Math.PI * 2 * omega;
      const y = 42 - Math.sin(rad) * amp * 13;
      pts.push((x === 0 ? 'M' : 'L') + x.toFixed(1) + ',' + y.toFixed(1));
    }
    return pts.join(' ');
  }, [amp, omega]);

  const hypotenuse = useMemo(() => Math.sqrt(legA * legA + legB * legB), [legA, legB]);
  const sphereVol = useMemo(() => (4 / 3) * Math.PI * Math.pow(radiusR, 3), [radiusR]);
  const cylVol = useMemo(() => 2 * Math.PI * Math.pow(radiusR, 3), [radiusR]);

  const title =
    hero.id === 'poseidon'
      ? locale === 'vi'
        ? 'Mô phỏng Đại dương & Siêu Đinh ba'
        : 'Ocean Wave & Trident Lab'
      : hero.id === 'pythagoras'
        ? locale === 'vi'
          ? 'Mô phỏng Tam giác Hòa âm'
          : 'Pythagorean Harmony Lab'
        : hero.id === 'archimedes'
          ? locale === 'vi'
            ? 'Mô phỏng Khối cầu – Hình trụ'
            : 'Sphere-in-Cylinder Lab'
          : locale === 'vi'
            ? 'Phòng thí nghiệm ' + hero.nameVi
            : hero.nameEn + ' Micro-Lab';

  return (
    <div className="w-72 max-w-[88vw] overflow-hidden rounded-xl border border-[#E6C24A]/45 bg-[#0B1320]/92 text-[#F1ECE1] shadow-xl backdrop-blur-md">
      <button
        type="button"
        onClick={() => setCollapsed((c) => !c)}
        className="flex w-full items-center justify-between gap-2 border-b border-[#24324A] bg-[#131D2E]/90 px-3 py-2 text-left"
      >
        <span className="flex items-center gap-1.5 text-xs font-semibold text-[#E6C24A]">
          {hero.id === 'poseidon' ? (
            <Waves className="h-3.5 w-3.5 text-sky-400" />
          ) : (
            <Sparkles className="h-3.5 w-3.5" />
          )}
          <span className="truncate">{title}</span>
        </span>
        {collapsed ? (
          <ChevronUp className="h-3.5 w-3.5 text-[#94A3B8]" />
        ) : (
          <ChevronDown className="h-3.5 w-3.5 text-[#94A3B8]" />
        )}
      </button>

      {!collapsed && (
        <div className="space-y-2.5 p-3 text-xs">
          {hero.id === 'poseidon' && (
            <>
              <svg viewBox="0 0 220 84" className="h-20 w-full rounded-lg border border-sky-500/30 bg-[#071426]">
                <line x1="0" y1="42" x2="220" y2="42" stroke="#1E3A5F" strokeDasharray="3 3" />
                <path d={wavePath} fill="none" stroke="#38BDF8" strokeWidth="2.4" />
                {/* Stylized glowing trident icon on wave crest */}
                <line x1="196" y1="14" x2="196" y2="68" stroke="#E6C24A" strokeWidth="2" />
                <path d="M188,24 L188,16 L196,12 L204,16 L204,24" fill="none" stroke="#E6C24A" strokeWidth="1.8" />
              </svg>
              <div className="space-y-1.5">
                <label className="flex items-center justify-between text-[11px] text-[#94A3B8]">
                  <span>A = {amp.toFixed(1)}</span>
                  <input
                    type="range"
                    min="0.6"
                    max="2.5"
                    step="0.1"
                    value={amp}
                    onChange={(e) => setAmp(Number(e.target.value))}
                    className="w-36 accent-[#E6C24A]"
                  />
                </label>
                <label className="flex items-center justify-between text-[11px] text-[#94A3B8]">
                  <span>ω = {omega.toFixed(1)} · T = {(2 / omega).toFixed(2)}π</span>
                  <input
                    type="range"
                    min="0.5"
                    max="4"
                    step="0.5"
                    value={omega}
                    onChange={(e) => setOmega(Number(e.target.value))}
                    className="w-28 accent-sky-400"
                  />
                </label>
              </div>
            </>
          )}

          {hero.id === 'pythagoras' && (
            <>
              <svg viewBox="0 0 220 84" className="h-20 w-full rounded-lg border border-[#24324A] bg-[#0B1320]">
                <polygon
                  points={`36,72 ${36 + legA * 14},72 36,${72 - legB * 7}`}
                  fill="rgba(230,194,74,0.16)"
                  stroke="#E6C24A"
                  strokeWidth="2"
                />
                <text x="128" y="28" fill="#F1ECE1" fontSize="11">
                  c = {hypotenuse.toFixed(2)}
                </text>
              </svg>
              <div className="grid grid-cols-2 gap-2 text-[11px] text-[#94A3B8]">
                <label className="flex flex-col gap-1">
                  <span>a = {legA}</span>
                  <input type="range" min="2" max="9" value={legA} onChange={(e) => setLegA(Number(e.target.value))} className="accent-[#E6C24A]" />
                </label>
                <label className="flex flex-col gap-1">
                  <span>b = {legB}</span>
                  <input type="range" min="2" max="9" value={legB} onChange={(e) => setLegB(Number(e.target.value))} className="accent-[#E6C24A]" />
                </label>
              </div>
            </>
          )}

          {hero.id === 'archimedes' && (
            <>
              <div className="flex items-center justify-between rounded-lg border border-[#24324A] bg-[#131D2E]/80 px-3 py-2 text-[11px]">
                <div>
                  <div className="text-[#94A3B8]">V cầu = {sphereVol.toFixed(1)}</div>
                  <div className="text-[#94A3B8]">V trụ = {cylVol.toFixed(1)}</div>
                </div>
                <span className="rounded-md bg-[#E6C24A]/20 px-2 py-1 font-mono font-bold text-[#E6C24A]">
                  Tỉ số = 2/3
                </span>
              </div>
              <label className="flex items-center justify-between text-[11px] text-[#94A3B8]">
                <span>R = {radiusR}</span>
                <input
                  type="range"
                  min="1"
                  max="6"
                  step="1"
                  value={radiusR}
                  onChange={(e) => setRadiusR(Number(e.target.value))}
                  className="w-40 accent-[#E6C24A]"
                />
              </label>
            </>
          )}

          {hero.id !== 'poseidon' && hero.id !== 'pythagoras' && hero.id !== 'archimedes' && (
            <p className="rounded-lg border border-[#24324A] bg-[#131D2E]/70 p-2.5 text-[11px] leading-relaxed text-[#F1ECE1]/90">
              {t('mythosHeroes.simHint')}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
