'use client';

import React from 'react';
import { HOUSES, HOUSE_ORDER } from '@/data/inUniverse';
import type { HouseId } from '@/data/types';
import { assetPath } from '@/lib/assetPath';
import { HouseCrest } from './HouseCrest';

/**
 * Bespoke illustrated medieval gothic House Cup Hourglasses.
 * Displays each House's fine-art oil-painted crystal vessel filled with
 * canonical jewels (Rubies, Sapphires, Yellow Diamonds, Emeralds) alongside
 * a crisp live proportion bar and tabular score.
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
  const maxPoints = Math.max(...Object.values(totals), 100);

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 lg:divide-x divide-[var(--border-subtle)] border-t border-b border-[var(--border-subtle)]">
      {HOUSE_ORDER.map((houseId) => {
        const meta = HOUSES[houseId];
        const pts = totals[houseId] ?? 0;
        const pct = Math.max(12, Math.min(100, Math.round((pts / maxPoints) * 100)));
        const isMine = houseId === activeHouse;

        return (
          <div
            key={houseId}
            className="group py-8 px-4 sm:px-6 flex flex-col items-center text-center transition-transform duration-300 hover:-translate-y-1"
          >
            <div className="flex items-center gap-2.5 mb-4">
              <HouseCrest house={houseId} size={compact ? 24 : 28} />
              <span className={`font-display font-bold text-2xl leading-none ${isMine ? 'text-[var(--house-primary)]' : 'text-[var(--ink-primary)]'}`}>
                {meta.name}
              </span>
            </div>

            {/* Framed dark-velvet gothic alcove so obsidian-backed jewel paintings shine in BOTH Nox & Lumos */}
            <div
              className={`relative overflow-hidden rounded-t-[999px] rounded-b-lg bg-[#090708] border border-[var(--border-strong)]/60 ${
                compact ? 'w-32 h-48' : 'w-44 h-64 sm:w-48 sm:h-72'
              }`}
              style={{
                boxShadow: `0 18px 36px -18px rgba(0,0,0,0.6), inset 0 0 24px ${meta.primary}44`,
              }}
            >
              <img
                src={assetPath(`/hourglasses/${houseId}.jpg`)}
                alt={`${meta.name} House Cup hourglass filled with jewels`}
                className="w-full h-full object-cover object-center transition-transform duration-500 group-hover:scale-[1.04]"
                draggable={false}
              />
            </div>

            {/* Live animated jeweled fill gauge */}
            <div className="mt-5 w-full max-w-[168px] h-1 rounded-full bg-[var(--border-subtle)] overflow-hidden">
              <div
                className="h-full rounded-full transition-all duration-700"
                style={{
                  width: `${pct}%`,
                  background: `linear-gradient(90deg, ${meta.primary}, ${meta.gemHighlight})`,
                }}
              />
            </div>

            <p className="font-display font-bold text-3xl sm:text-4xl tabular-nums text-[var(--ink-primary)] mt-3 leading-none">
              {pts.toLocaleString()}
            </p>
          </div>
        );
      })}
    </div>
  );
}
