'use client';

import React from 'react';
import { useWizarding } from '@/context/WizardingContext';

/**
 * Tactile parchment Marauder's Map entry veil.
 * Shown once per browser session (or whenever the user clicks "Mischief Managed").
 */
export function MaraudersCover() {
  const { mapOpen, closeMap, hydrated } = useWizarding();

  if (!hydrated || !mapOpen) return null;

  const footsteps = [
    { x: 18, y: 26, r: 42, delay: '0s' },
    { x: 25, y: 31, r: 48, delay: '0.45s' },
    { x: 31, y: 39, r: 40, delay: '0.9s' },
    { x: 38, y: 44, r: 52, delay: '1.35s' },
    { x: 64, y: 61, r: -138, delay: '1.8s' },
    { x: 70, y: 55, r: -132, delay: '2.25s' },
    { x: 76, y: 47, r: -140, delay: '2.7s' },
    { x: 82, y: 41, r: -130, delay: '3.15s' },
  ];

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center p-5 sm:p-8"
      style={{
        background:
          'radial-gradient(ellipse at center, #F3E4C2 0%, #E4CFA2 58%, #CEAF75 100%)',
        color: '#2B1712',
      }}
      role="region"
      aria-label="Marauder's Map entrance"
    >
      {/* Subtle inner folded parchment double border */}
      <div
        className="pointer-events-none absolute inset-4 sm:inset-7 rounded-sm"
        style={{
          border: '1.5px solid rgba(90, 42, 24, 0.42)',
          outline: '1px solid rgba(90, 42, 24, 0.24)',
          outlineOffset: '-7px',
        }}
      />

      {/* Animated wandering ink footprints */}
      <svg
        className="pointer-events-none absolute inset-0 h-full w-full"
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        {footsteps.map((f, idx) => (
          <g
            key={idx}
            transform={`translate(${f.x}, ${f.y}) rotate(${f.r})`}
            className="footprint-step"
            style={{ animationDelay: f.delay }}
            fill="#4A2117"
          >
            <ellipse cx="0" cy="-1.1" rx="0.68" ry="1.15" />
            <ellipse cx="0" cy="0.85" rx="0.45" ry="0.58" />
          </g>
        ))}
      </svg>

      <div className="relative z-10 max-w-xl text-center">
        <p className="font-sans text-xs font-semibold tracking-[0.22em] uppercase text-[#6B1220]">
          Messrs Moony, Wormtail, Padfoot &amp; Prongs
        </p>

        <h1 className="mt-4 font-seal text-3xl sm:text-5xl leading-tight text-[#3E0C15]">
          The Wizarding Examinations Authority
        </h1>

        <div
          className="mx-auto my-5 h-px w-48"
          style={{
            background: 'linear-gradient(90deg, transparent, #6B1220, transparent)',
            opacity: 0.55,
          }}
        />

        <p className="font-serif italic text-lg sm:text-xl leading-relaxed text-[#3E241A]">
          Strict UK book canon alongside clearly labelled film, Pottermore,
          Hogwarts Legacy, and Fantastic Beasts lore—complete with live House
          Cup hourglasses and printable keepsakes.
        </p>

        <button
          type="button"
          onClick={closeMap}
          className="mt-8 inline-flex items-center justify-center gap-3 rounded-full px-7 py-3.5 text-sm sm:text-base font-sans font-semibold tracking-wide cursor-pointer shadow-lg transition-transform hover:scale-[1.02] active:scale-[0.98]"
          style={{
            background: 'radial-gradient(circle at 35% 30%, #8C1C2D, #5A0D18)',
            color: '#F8E9C4',
            border: '1.5px solid #D4A138',
          }}
        >
          I solemnly swear that I am up to no good
        </button>

        <p className="mt-4 text-xs font-sans text-[#6B4E38]">
          Fold the parchment again anytime via “Mischief managed” in the footer.
        </p>
      </div>
    </div>
  );
}
