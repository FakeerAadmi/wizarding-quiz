'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { HOUSES, HOUSE_ORDER } from '@/data/inUniverse';
import type { HouseId } from '@/data/types';
import { assetPath } from '@/lib/assetPath';

const GEM_BAR_GRADIENT: Record<HouseId, string> = {
  gryffindor: 'linear-gradient(90deg, #740D1B 0%, #B81F30 58%, #E79B50 100%)',
  ravenclaw: 'linear-gradient(90deg, #0E2B61 0%, #1F55B0 58%, #C99156 100%)',
  hufflepuff: 'linear-gradient(90deg, #865F07 0%, #DCA616 58%, #FCE282 100%)',
  slytherin: 'linear-gradient(90deg, #0D442B 0%, #1D8456 58%, #98A5B0 100%)',
};

/**
 * Matching gilded medieval circular hourglass medallions paired with
 * sleek proportional House-gem progress bars and tabular scores.
 * Completely still at rest — zero fake falling sand/gem lines.
 * Only pulses with a brief gold halo & floating +pts when a House actually scores.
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
  const [bumps, setBumps] = useState<Partial<Record<HouseId, { stamp: number; delta: number }>>>({});

  useEffect(() => {
    const prev = prevTotalsRef.current;
    if (!prev) {
      prevTotalsRef.current = { ...totals };
      return;
    }
    const updates: Array<{ house: HouseId; delta: number }> = [];
    for (const h of HOUSE_ORDER) {
      const diff = (totals[h] ?? 0) - (prev[h] ?? 0);
      if (diff > 0) updates.push({ house: h, delta: diff });
    }
    prevTotalsRef.current = { ...totals };
    if (updates.length === 0) return;

    const stamp = Date.now();
    setBumps((cur) => {
      const next = { ...cur };
      for (const u of updates) next[u.house] = { stamp, delta: u.delta };
      return next;
    });

    const timer = window.setTimeout(() => {
      setBumps((cur) => {
        const next = { ...cur };
        for (const u of updates) {
          if (next[u.house]?.stamp === stamp) delete next[u.house];
        }
        return next;
      });
    }, 1850);
    return () => window.clearTimeout(timer);
  }, [totals]);

  const maxPoints = Math.max(...Object.values(totals), 100);
  const size = compact ? 114 : 152;

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 lg:divide-x divide-[var(--border-subtle)] border-t border-b border-[var(--border-subtle)]">
      {HOUSE_ORDER.map((houseId) => {
        const meta = HOUSES[houseId];
        const pts = totals[houseId] ?? 0;
        const pct = Math.max(8, Math.min(100, Math.round((pts / maxPoints) * 100)));
        const isActive = houseId === activeHouse;
        const bump = bumps[houseId];

        return (
          <Link
            key={houseId}
            href={`/houses/${houseId}`}
            className="group relative py-8 px-5 sm:px-7 flex flex-col items-center text-center transition-transform duration-300 hover:-translate-y-1 cursor-pointer"
          >
            {/* Matching circular gilded hourglass medallion */}
            <div className="relative mb-5" style={{ width: size, height: size }}>
              {/* Gold ring pulse — rendered ONLY when points increase */}
              {bump && (
                <span
                  key={bump.stamp}
                  className="pointer-events-none absolute -inset-2 rounded-full border-2 border-[#E7C266] animate-ping opacity-65"
                  aria-hidden="true"
                />
              )}

              <span
                className="relative inline-flex w-full h-full items-center justify-center rounded-full overflow-hidden select-none transition-transform duration-500 ease-out group-hover:scale-[1.04]"
                style={{
                  boxShadow:
                    '0 14px 34px -10px rgba(0,0,0,0.55), inset 0 0 0 1px rgba(244,218,138,0.45)',
                  backgroundColor: meta.primary,
                }}
              >
                <img
                  src={assetPath(`/hourglasses/${houseId}.jpg`)}
                  alt={`${meta.name} hourglass medallion`}
                  width={size}
                  height={size}
                  className="w-full h-full object-cover scale-[1.39]"
                  draggable={false}
                />
              </span>
            </div>

            <span
              className={`font-display font-bold text-2xl leading-none group-hover:text-[var(--accent-gold)] ${
                isActive ? 'text-[var(--house-primary)]' : 'text-[var(--ink-primary)]'
              }`}
            >
              {meta.name}
            </span>

            <div className="relative mt-2.5 flex items-baseline justify-center">
              <p className="font-display font-bold text-3xl sm:text-4xl tabular-nums text-[var(--ink-primary)] leading-none">
                {pts.toLocaleString()}
              </p>
              {bump && (
                <span
                  key={bump.stamp}
                  className="absolute -top-6 left-1/2 -translate-x-1/2 font-sans text-xs font-bold text-[#E7C266] whitespace-nowrap animate-bounce"
                >
                  +{bump.delta}
                </span>
              )}
            </div>

            {/* Slim horizontal House-gem bar */}
            <div
              className="mt-4 w-full max-w-[168px] h-1.5 rounded-full overflow-hidden bg-[var(--border-subtle)]"
              role="progressbar"
              aria-valuenow={pts}
              aria-valuemin={0}
              aria-valuemax={maxPoints}
              aria-label={`${meta.name} House points progress`}
            >
              <div
                className="h-full rounded-full transition-all duration-700 ease-out"
                style={{
                  width: `${pct}%`,
                  background: GEM_BAR_GRADIENT[houseId],
                }}
              />
            </div>
          </Link>
        );
      })}
    </div>
  );
}
