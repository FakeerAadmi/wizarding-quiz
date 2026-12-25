'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { HOUSES, HOUSE_ORDER } from '@/data/inUniverse';
import type { HouseId } from '@/data/types';
import { HouseCrest } from './HouseCrest';

interface FacetedGem {
  cx: number;
  cy: number;
  r: number;
  rot: number;
  shade: 'deep' | 'mid' | 'bright';
}

const METAL_BY_HOUSE: Record<HouseId, { main: string; light: string; dark: string }> = {
  gryffindor: { main: '#B78932', light: '#F0D589', dark: '#5A3E0E' },
  ravenclaw: { main: '#9C6838', light: '#E3B07C', dark: '#4B2D14' },
  hufflepuff: { main: '#A88228', light: '#EFD47E', dark: '#4A360D' },
  slytherin: { main: '#8A959E', light: '#DCE3E8', dark: '#3E454C' },
};

const GEM_PALETTE: Record<HouseId, { deep: string; mid: string; bright: string }> = {
  gryffindor: { deep: '#6E0D19', mid: '#B91C2B', bright: '#F26B79' },
  ravenclaw: { deep: '#0E295E', mid: '#1F55B0', bright: '#80B4FF' },
  hufflepuff: { deep: '#8B6207', mid: '#DCA616', bright: '#FCE282' },
  slytherin: { deep: '#0D442B', mid: '#1D8456', bright: '#73DBA9' },
};

/**
 * Deterministic faceted gemstone pile coordinates inside lower bulb (y: 120..192).
 */
function buildGemPile(seedOffset: number): FacetedGem[] {
  const gems: FacetedGem[] = [];
  let s = 1337 + seedOffset * 97;
  const rand = () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return s / 4294967296;
  };
  const rows = [
    { y: 187, count: 6, spread: 24 },
    { y: 179, count: 7, spread: 26 },
    { y: 171, count: 7, spread: 25 },
    { y: 163, count: 6, spread: 22 },
    { y: 155, count: 6, spread: 19 },
    { y: 147, count: 5, spread: 15 },
    { y: 139, count: 4, spread: 11 },
    { y: 131, count: 3, spread: 7 },
  ];
  for (const row of rows) {
    for (let i = 0; i < row.count; i++) {
      const frac = row.count === 1 ? 0.5 : i / (row.count - 1);
      const cx = 60 + (frac - 0.5) * 2 * row.spread + (rand() - 0.5) * 3.5;
      const cy = row.y + (rand() - 0.5) * 2.5;
      const r = 4.6 + rand() * 1.9;
      const pick = rand();
      gems.push({
        cx,
        cy,
        r,
        rot: rand() * 60,
        shade: pick > 0.7 ? 'bright' : pick > 0.3 ? 'mid' : 'deep',
      });
    }
  }
  return gems;
}

/**
 * Architectural copperplate-style vector House Cup Hourglasses.
 * - Clean transparent backdrop (zero black cutout boxes)
 * - Faceted multi-cut gemstones stacked proportionally to live score
 * - Completely still at rest: jewels ONLY cascade for 2.2s when points increase!
 */
export function HouseHourglasses({
  totals,
  activeHouse,
  compact = false,
}: {
  totals: Record<HouseId, number>;
  activeHouse?: HouseId;
  compact?: boolean;
}) {
  const prevTotalsRef = useRef<Record<HouseId, number> | null>(null);
  const [cascading, setCascading] = useState<Partial<Record<HouseId, number>>>({});

  // Trigger brief jewel cascade ONLY when a House's score actually increases
  useEffect(() => {
    const prev = prevTotalsRef.current;
    if (!prev) {
      prevTotalsRef.current = { ...totals };
      return;
    }
    const bumped: HouseId[] = [];
    for (const h of HOUSE_ORDER) {
      if ((totals[h] ?? 0) > (prev[h] ?? 0)) bumped.push(h);
    }
    prevTotalsRef.current = { ...totals };
    if (bumped.length === 0) return;

    const stamp = Date.now();
    setCascading((cur) => {
      const next = { ...cur };
      for (const h of bumped) next[h] = stamp;
      return next;
    });
    const timer = window.setTimeout(() => {
      setCascading((cur) => {
        const next = { ...cur };
        for (const h of bumped) {
          if (next[h] === stamp) delete next[h];
        }
        return next;
      });
    }, 2200);
    return () => window.clearTimeout(timer);
  }, [totals]);

  const maxPoints = Math.max(...Object.values(totals), 100);
  const gemPiles = useMemo(
    () => ({
      gryffindor: buildGemPile(1),
      ravenclaw: buildGemPile(2),
      hufflepuff: buildGemPile(3),
      slytherin: buildGemPile(4),
    }),
    []
  );

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 lg:divide-x divide-[var(--border-subtle)] border-t border-b border-[var(--border-subtle)]">
      {HOUSE_ORDER.map((houseId) => {
        const meta = HOUSES[houseId];
        const metal = METAL_BY_HOUSE[houseId];
        const gems = GEM_PALETTE[houseId];
        const pts = totals[houseId] ?? 0;
        const ratio = Math.max(0.2, Math.min(0.96, pts / maxPoints));
        const fillClipY = 194 - Math.round(70 * ratio);
        const isActive = houseId === activeHouse;
        const isUpdating = Boolean(cascading[houseId]);
        const clipLowerId = `arch-hg-low-${houseId}-${compact ? 'c' : 'f'}`;
        const clipFillId = `arch-hg-fill-${houseId}-${compact ? 'c' : 'f'}`;
        const metalGradId = `arch-metal-${houseId}-${compact ? 'c' : 'f'}`;

        return (
          <div
            key={houseId}
            className="group py-8 px-4 sm:px-6 flex flex-col items-center text-center transition-transform duration-300 hover:-translate-y-1"
          >
            <div className="flex items-center gap-2.5 mb-4">
              <HouseCrest house={houseId} size={compact ? 24 : 28} />
              <span
                className={`font-display font-bold text-2xl leading-none ${
                  isActive ? 'text-[var(--house-primary)]' : 'text-[var(--ink-primary)]'
                }`}
              >
                {meta.name}
              </span>
            </div>

            <svg
              viewBox="0 0 120 226"
              className={compact ? 'h-40 w-auto' : 'h-60 sm:h-64 w-auto'}
              aria-label={`${meta.name}: ${pts.toLocaleString()}`}
            >
              <defs>
                <linearGradient id={metalGradId} x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor={metal.dark} />
                  <stop offset="28%" stopColor={metal.main} />
                  <stop offset="52%" stopColor={metal.light} />
                  <stop offset="78%" stopColor={metal.main} />
                  <stop offset="100%" stopColor={metal.dark} />
                </linearGradient>
                <clipPath id={clipLowerId}>
                  <path d="M60 112 C69 124 91 149 91 193 H29 C29 149 51 124 60 112 Z" />
                </clipPath>
                <clipPath id={clipFillId}>
                  <rect x="26" y={fillClipY} width="68" height={198 - fillClipY} />
                </clipPath>
              </defs>

              {/* Gothic crown finial */}
              <polygon points="60,4 64,14 56,14" fill={`url(#${metalGradId})`} />
              <path
                d="M28 28 Q60 8 92 28"
                fill="none"
                stroke={`url(#${metalGradId})`}
                strokeWidth="2.4"
              />
              {/* Finial side spires */}
              <polygon points="22,18 25,29 19,29" fill={`url(#${metalGradId})`} />
              <polygon points="98,18 101,29 95,29" fill={`url(#${metalGradId})`} />

              {/* Top & bottom stepped architectural plinths */}
              <rect x="18" y="28" width="84" height="6" rx="1.5" fill={`url(#${metalGradId})`} />
              <rect x="23" y="34" width="74" height="3.5" fill={metal.light} fillOpacity="0.65" />
              <rect x="23" y="193" width="74" height="4" fill={metal.light} fillOpacity="0.65" />
              <rect x="15" y="197" width="90" height="7" rx="1.5" fill={`url(#${metalGradId})`} />
              <rect x="22" y="204" width="76" height="5" rx="1" fill={`url(#${metalGradId})`} opacity="0.88" />
              <path d="M26 209 L22 218 L28 218 L31 209 Z M94 209 L98 218 L92 218 L89 209 Z" fill={`url(#${metalGradId})`} />

              {/* Fluted slender pillars */}
              <rect x="21" y="34" width="4.4" height="163" fill={`url(#${metalGradId})`} />
              <rect x="94.6" y="34" width="4.4" height="163" fill={`url(#${metalGradId})`} />
              <line x1="23.2" y1="36" x2="23.2" y2="195" stroke={metal.light} strokeWidth="0.6" strokeOpacity="0.55" />
              <line x1="96.8" y1="36" x2="96.8" y2="195" stroke={metal.light} strokeWidth="0.6" strokeOpacity="0.55" />
              {/* Decorative midpoint collar rings */}
              <rect x="19" y="109" width="8.5" height="3.5" rx="1" fill={`url(#${metalGradId})`} />
              <rect x="92.5" y="109" width="8.5" height="3.5" rx="1" fill={`url(#${metalGradId})`} />

              {/* Gothic arch tracery corners */}
              <path d="M25.4 37.5 Q37 38 40 50" fill="none" stroke={metal.main} strokeWidth="1" strokeOpacity="0.65" />
              <path d="M94.6 37.5 Q83 38 80 50" fill="none" stroke={metal.main} strokeWidth="1" strokeOpacity="0.65" />
              <path d="M25.4 193 Q37 192 40 180" fill="none" stroke={metal.main} strokeWidth="1" strokeOpacity="0.65" />
              <path d="M94.6 193 Q83 192 80 180" fill="none" stroke={metal.main} strokeWidth="1" strokeOpacity="0.65" />

              {/* Blown crystal vessel silhouette */}
              <path
                d="M29 37.5 H91 C91 74 69 98 60 110 C51 98 29 74 29 37.5 Z M60 112 C69 124 91 149 91 193 H29 C29 149 51 124 60 112 Z"
                fill="light-dark(rgba(255,252,244,0.34), rgba(255,248,232,0.06))"
                stroke={metal.main}
                strokeWidth="1.25"
                strokeOpacity="0.72"
              />

              {/* Subtle waist collar ring */}
              <ellipse cx="60" cy="111" rx="5.2" ry="1.8" fill="none" stroke={metal.light} strokeWidth="1" strokeOpacity="0.7" />

              {/* Dynamic cascading jewels — rendered ONLY while score is actively updating! */}
              {isUpdating && (
                <g key={cascading[houseId]}>
                  {[0, 1, 2, 3, 4, 5].map((d) => (
                    <polygon
                      key={d}
                      points="0,-2.6 2.2,0 0,2.6 -2.2,0"
                      fill={d % 2 === 0 ? gems.bright : gems.mid}
                      className="jewel-drop"
                      style={{
                        transformOrigin: '60px 110px',
                        animationDelay: `${d * 0.16}s`,
                      }}
                    />
                  ))}
                </g>
              )}

              {/* Stacked faceted gemstones in lower bulb */}
              <g clipPath={`url(#${clipLowerId})`}>
                <g clipPath={`url(#${clipFillId})`}>
                  {/* Rich dark bed behind jewels so pile reads solid */}
                  <rect x="26" y={fillClipY} width="68" height={198 - fillClipY} fill={gems.deep} />
                  {gemPiles[houseId].map((g, idx) => {
                    const fill = gems[g.shade];
                    const r = g.r;
                    const ptsHex = Array.from({ length: 6 })
                      .map((_, k) => {
                        const a = ((k * 60 + g.rot) * Math.PI) / 180;
                        return `${(g.cx + r * Math.cos(a)).toFixed(1)},${(g.cy + r * Math.sin(a)).toFixed(1)}`;
                      })
                      .join(' ');
                    const ptsTop = Array.from({ length: 6 })
                      .map((_, k) => {
                        const a = ((k * 60 + g.rot) * Math.PI) / 180;
                        return `${(g.cx + r * 0.46 * Math.cos(a)).toFixed(1)},${(g.cy + r * 0.46 * Math.sin(a)).toFixed(1)}`;
                      })
                      .join(' ');
                    return (
                      <g key={idx}>
                        <polygon points={ptsHex} fill={fill} stroke={gems.deep} strokeWidth="0.6" />
                        <polygon points={ptsTop} fill={gems.bright} fillOpacity={g.shade === 'bright' ? 0.85 : 0.42} />
                      </g>
                    );
                  })}
                </g>
              </g>

              {/* Upper glass specular arc (clean & airy — NO falling line at rest!) */}
              <path d="M39 46 C40 66 47 84 53 96" fill="none" stroke="#FFFFFF" strokeOpacity="0.38" strokeWidth="1.8" strokeLinecap="round" />
              <path d="M39 182 C40 160 47 140 53 125" fill="none" stroke="#FFFFFF" strokeOpacity="0.34" strokeWidth="1.8" strokeLinecap="round" />
              <path d="M81 48 C80 65 74 82 68 94" fill="none" stroke="#FFFFFF" strokeOpacity="0.18" strokeWidth="1" strokeLinecap="round" />
            </svg>

            <p className="font-display font-bold text-3xl sm:text-4xl tabular-nums text-[var(--ink-primary)] mt-3 leading-none">
              {pts.toLocaleString()}
            </p>
          </div>
        );
      })}
    </div>
  );
}
