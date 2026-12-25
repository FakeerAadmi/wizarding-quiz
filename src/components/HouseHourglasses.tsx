'use client';

import React from 'react';
import { HOUSES, HOUSE_ORDER } from '@/data/inUniverse';
import type { HouseId } from '@/data/types';
import { HouseCrest } from './HouseCrest';

/**
 * Open architectural Great Hall House Cup Hourglass alcove.
 * Zero card boxes: the four jeweled glass-and-brass vessels stand directly on
 * the parchment/obsidian canvas separated by delicate vertical brass hairlines.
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
  const leader = [...HOUSE_ORDER].sort((a, b) => totals[b] - totals[a])[0];

  return (
    <div className="grid grid-cols-2 sm:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-[var(--border-subtle)] border-t border-b border-[var(--border-subtle)]">
      {HOUSE_ORDER.map((houseId) => {
        const meta = HOUSES[houseId];
        const pts = totals[houseId] ?? 0;
        const ratio = Math.max(0.14, Math.min(0.95, pts / maxPoints));
        const isLeader = houseId === leader;
        const isMine = houseId === activeHouse;

        const fillHeight = Math.round(54 * ratio);
        const fillTopY = 138 - fillHeight;
        const topHeight = Math.round(36 * (1 - ratio * 0.72));
        const topY = 66 - topHeight;
        const clipIdBottom = `hg-bot-${houseId}-${compact ? 'c' : 'f'}`;
        const clipIdTop = `hg-top-${houseId}-${compact ? 'c' : 'f'}`;

        return (
          <div
            key={houseId}
            className="group relative py-8 px-4 flex flex-col items-center text-center transition-transform duration-300 hover:-translate-y-1 isolate"
          >
            {/* Subtle radial house-gem glow (CSS radial-gradient, zero blur filter glitches!) */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 opacity-18 transition-opacity duration-300 group-hover:opacity-30"
              style={{
                background: `radial-gradient(ellipse 70% 55% at 50% 48%, ${meta.gemColor}, transparent 72%)`,
              }}
            />

            <div className="relative z-10 flex items-center gap-2 mb-3">
              <HouseCrest house={houseId} size={compact ? 22 : 26} />
              <div className="text-left">
                <p className="font-display font-bold text-xl leading-none text-[var(--ink-primary)]">
                  {meta.name}
                </p>
                <p className="font-sans text-[0.68rem] text-[var(--ink-muted)] mt-0.5">
                  {isLeader ? 'Leading the Cup' : isMine ? 'Your House' : meta.animal}
                </p>
              </div>
            </div>

            <svg
              viewBox="0 0 80 156"
              className={`relative z-10 ${compact ? 'h-32' : 'h-48 sm:h-52'} w-auto`}
              aria-label={`${meta.name}: ${pts} points`}
            >
              <defs>
                <clipPath id={clipIdTop}>
                  <path d="M18 18 H62 C62 46 47 64 40 72 C33 64 18 46 18 18 Z" />
                </clipPath>
                <clipPath id={clipIdBottom}>
                  <path d="M40 78 C47 86 62 104 62 138 H18 C18 104 33 86 40 78 Z" />
                </clipPath>
                <linearGradient id={`gem-${houseId}`} x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor={meta.primary} />
                  <stop offset="45%" stopColor={meta.gemColor} />
                  <stop offset="72%" stopColor={meta.gemHighlight} />
                  <stop offset="100%" stopColor={meta.primary} />
                </linearGradient>
              </defs>

              <rect x="10" y="6" width="60" height="8" rx="3" fill="#B68A35" stroke="#5A3E10" strokeWidth="1.2" />
              <rect x="14" y="14" width="52" height="4" rx="1.5" fill="#DFBC68" />
              <rect x="14" y="138" width="52" height="4" rx="1.5" fill="#DFBC68" />
              <rect x="8" y="142" width="64" height="9" rx="3" fill="#B68A35" stroke="#5A3E10" strokeWidth="1.2" />
              <rect x="13" y="14" width="3.2" height="126" rx="1.5" fill="#A67A2C" />
              <rect x="63.8" y="14" width="3.2" height="126" rx="1.5" fill="#A67A2C" />

              <path
                d="M18 18 H62 C62 46 47 64 40 72 C33 64 18 46 18 18 Z M40 78 C47 86 62 104 62 138 H18 C18 104 33 86 40 78 Z"
                fill="rgba(255,248,230,0.18)"
                stroke="#C69D48"
                strokeWidth="1.2"
              />

              <g clipPath={`url(#${clipIdTop})`}>
                <rect x="16" y={topY} width="48" height={topHeight + 8} fill={`url(#gem-${houseId})`} opacity="0.72" />
              </g>

              <line x1="40" y1="72" x2="40" y2={fillTopY} stroke={meta.gemHighlight} strokeWidth="1.6" strokeDasharray="2 3" opacity="0.82" />

              <g clipPath={`url(#${clipIdBottom})`}>
                <rect x="16" y={fillTopY} width="48" height={fillHeight + 4} fill={`url(#gem-${houseId})`} />
                <circle cx="31" cy={Math.min(132, fillTopY + 10)} r="2.2" fill={meta.gemHighlight} opacity="0.65" />
                <circle cx="47" cy={Math.min(130, fillTopY + 18)} r="1.8" fill="#FFF7DF" opacity="0.55" />
                <circle cx="38" cy={Math.min(134, fillTopY + 26)} r="2.0" fill={meta.gemHighlight} opacity="0.5" />
              </g>

              <path d="M25 26 C26 42 32 54 36 62" fill="none" stroke="#FFFFFF" strokeOpacity="0.45" strokeWidth="2.2" strokeLinecap="round" />
              <path d="M25 130 C26 112 31 99 36 88" fill="none" stroke="#FFFFFF" strokeOpacity="0.38" strokeWidth="2.2" strokeLinecap="round" />
            </svg>

            <p className="relative z-10 font-display font-bold text-3xl sm:text-4xl tabular-nums text-[var(--ink-primary)] mt-3 leading-none">
              {pts.toLocaleString()}
            </p>
            <p className="relative z-10 font-sans text-xs text-[var(--ink-muted)] mt-1">
              {isLeader ? 'First place' : 'points'}
            </p>
          </div>
        );
      })}
    </div>
  );
}
