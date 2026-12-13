'use client';

import React from 'react';
import { Compass, Lock, ShieldCheck } from 'lucide-react';
import { useAppContext, type WeatherMode } from '@/i18n/AppProviders';
import { getWeatherPreset, type ComputedRealmState } from '@/modules/realm-engine';

interface Props {
  realms: ComputedRealmState[];
  selectedSlug: string;
  weather: WeatherMode;
  onSelectRealm: (slug: string) => void;
}

export function AureliaMap2D({ realms, selectedSlug, weather, onSelectRealm }: Props) {
  const { locale, t } = useAppContext();
  const preset = getWeatherPreset(weather);

  return (
    <div
      className="relative flex h-full w-full flex-col overflow-hidden p-3"
      style={{
        background: `radial-gradient(circle at 30% 25%, ${preset.horizonHex} 0%, ${preset.skyHex} 60%, #0B1320 100%)`,
      }}
    >
      <div className="relative flex-1 overflow-hidden rounded-lg border border-[#2E4161]/70 bg-[#0B1320]/40">
        <svg viewBox="0 0 1000 500" preserveAspectRatio="xMidYMid meet" className="h-full w-full">
          <g stroke="#24324A" strokeWidth="1" strokeDasharray="4 6" opacity="0.7">
            <line x1="0" y1="125" x2="1000" y2="125" />
            <line x1="0" y1="250" x2="1000" y2="250" />
            <line x1="0" y1="375" x2="1000" y2="375" />
            <line x1="250" y1="0" x2="250" y2="500" />
            <line x1="500" y1="0" x2="500" y2="500" />
            <line x1="750" y1="0" x2="750" y2="500" />
          </g>

          {realms.slice(0, -1).map((item, idx) => {
            const next = realms[idx + 1];
            const x1 = item.coords2d.x * 10;
            const y1 = item.coords2d.y * 5;
            const x2 = next.coords2d.x * 10;
            const y2 = next.coords2d.y * 5;
            const cx = (x1 + x2) / 2;
            const cy = Math.min(y1, y2) - 55;
            return (
              <path
                key={item.realm.id}
                d={`M ${x1} ${y1} Q ${cx} ${cy} ${x2} ${y2}`}
                fill="none"
                stroke={next.isUnlocked ? '#E6C24A' : '#475569'}
                strokeWidth="3"
                strokeDasharray="10 8"
              />
            );
          })}

          {realms.map((item) => {
            const cx = item.coords2d.x * 10;
            const cy = item.coords2d.y * 5;
            const isSelected = item.realm.slug === selectedSlug;
            return (
              <g
                key={item.realm.id}
                onClick={() => onSelectRealm(item.realm.slug)}
                className="cursor-pointer"
              >
                <ellipse
                  cx={cx}
                  cy={cy + 8}
                  rx="82"
                  ry="36"
                  fill="#131D2E"
                  stroke={isSelected ? '#F3D35E' : item.isMastered ? '#10B981' : '#2E4161'}
                  strokeWidth={isSelected ? '3.5' : '2'}
                />
                {isSelected && (
                  <circle
                    cx={cx}
                    cy={cy}
                    r="50"
                    fill="none"
                    stroke="#E6C24A"
                    strokeWidth="2"
                    strokeDasharray="6 6"
                  />
                )}
                <circle
                  cx={cx}
                  cy={cy}
                  r="24"
                  fill={item.isMastered ? '#065F46' : item.isUnlocked ? '#E6C24A' : '#1E293B'}
                  stroke="#F1ECE1"
                  strokeWidth="2"
                />
                <text
                  x={cx}
                  y={cy + 5}
                  textAnchor="middle"
                  fontSize="14"
                  fontWeight="700"
                  fill={item.isMastered ? '#F1ECE1' : item.isUnlocked ? '#0B1320' : '#94A3B8'}
                >
                  {item.masteryScore}%
                </text>
                <text
                  x={cx}
                  y={cy + 64}
                  textAnchor="middle"
                  fontSize="15"
                  fontWeight="600"
                  fill="#F1ECE1"
                >
                  {locale === 'vi' ? item.realm.mythos_title_vi : item.realm.mythos_title_en}
                </text>
              </g>
            );
          })}
        </svg>

        <div className="pointer-events-none absolute bottom-3 left-3 flex flex-wrap gap-3 rounded-md border border-[#2E4161] bg-[#0B1320]/90 px-3 py-1.5">
          <span className="al-label inline-flex items-center gap-1 text-[#E6C24A]">
            <Compass className="h-3.5 w-3.5" /> {t('realm3d.statusUnlocked')}
          </span>
          <span className="al-label inline-flex items-center gap-1 text-emerald-400">
            <ShieldCheck className="h-3.5 w-3.5" /> {t('realm3d.statusMastered')}
          </span>
          <span className="al-label inline-flex items-center gap-1 text-slate-400">
            <Lock className="h-3.5 w-3.5" /> {t('realm3d.statusLocked')}
          </span>
        </div>
      </div>
    </div>
  );
}
