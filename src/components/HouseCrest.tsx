'use client';

import React from 'react';
import { HOUSES } from '@/data/inUniverse';
import type { HouseId } from '@/data/types';
import { assetPath } from '@/lib/assetPath';

/**
 * Bespoke illustrated medieval book-canon House emblem medallions:
 * - Gryffindor: Gold lion rampant on scarlet crimson
 * - Ravenclaw: Burnished bronze EAGLE on royal sapphire blue (strict book canon!)
 * - Hufflepuff: Black-and-cream badger on ochre yellow/gold
 * - Slytherin: Coiled silver serpent on emerald green
 */
export function HouseCrest({
  house,
  size = 36,
  className = '',
}: {
  house: HouseId;
  size?: number;
  className?: string;
}) {
  const meta = HOUSES[house];
  // Crop slightly inward (scale 1.24) so the circular coin rim fills the medallion frame tightly
  return (
    <span
      className={`relative inline-flex items-center justify-center rounded-full overflow-hidden shrink-0 select-none ${className}`}
      style={{
        width: size,
        height: size,
        boxShadow:
          size >= 60
            ? '0 10px 28px -8px rgba(0,0,0,0.48), inset 0 0 0 1px rgba(244,218,138,0.45)'
            : 'inset 0 0 0 1px rgba(244,218,138,0.35)',
        backgroundColor: meta.primary,
      }}
      title={`${meta.name} — ${meta.colorsLabel} ${meta.animal} (Book Canon)`}
    >
      <img
        src={assetPath(`/emblems/${house}.jpg`)}
        alt={`${meta.name} book-canon emblem (${meta.colorsLabel} ${meta.animal})`}
        width={size}
        height={size}
        className="w-full h-full object-cover scale-[1.39]"
        draggable={false}
      />
    </span>
  );
}
