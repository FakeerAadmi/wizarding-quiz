'use client';

import React, { useEffect, useState } from 'react';
import { useWizarding } from '@/context/WizardingContext';

/**
 * Playful in-universe Easter egg: a tiny Golden Snitch darts across the
 * screen once every ~45s until caught. Catching it awards +150 House Points.
 */
export function GoldenSnitch() {
  const { snitchCaught, catchSnitch, mapOpen, hydrated } = useWizarding();
  const [flying, setFlying] = useState(false);

  useEffect(() => {
    if (!hydrated || snitchCaught || mapOpen) return;

    const showTimer = window.setTimeout(() => {
      setFlying(true);
    }, 14000);

    const interval = window.setInterval(() => {
      setFlying(false);
      window.setTimeout(() => setFlying(true), 200);
    }, 46000);

    return () => {
      window.clearTimeout(showTimer);
      window.clearInterval(interval);
    };
  }, [hydrated, mapOpen, snitchCaught]);

  if (!hydrated || snitchCaught || mapOpen || !flying) return null;

  return (
    <button
      type="button"
      onClick={catchSnitch}
      aria-label="Catch the Golden Snitch for 150 House Points!"
      title="Quick! Catch the Golden Snitch (+150 points)"
      className="no-print fixed left-0 top-0 z-40 snitch-flight p-2 cursor-pointer focus-visible:outline-2 focus-visible:outline-[var(--accent-gold)] rounded-full"
      onAnimationEnd={() => setFlying(false)}
    >
      <svg width="56" height="28" viewBox="0 0 80 40" aria-hidden="true">
        {/* Left delicate wing */}
        <path
          d="M34 20 C24 12 10 8 3 13 C11 19 20 22 34 22 Z"
          fill="#FFF4D2"
          fillOpacity="0.88"
          stroke="#C2912E"
          strokeWidth="1"
          className="snitch-wing"
        />
        {/* Right delicate wing */}
        <path
          d="M46 20 C56 12 70 8 77 13 C69 19 60 22 46 22 Z"
          fill="#FFF4D2"
          fillOpacity="0.88"
          stroke="#C2912E"
          strokeWidth="1"
          className="snitch-wing"
        />
        {/* Polished gold sphere */}
        <defs>
          <radialGradient id="snitchGold" cx="35%" cy="32%" r="65%">
            <stop offset="0%" stopColor="#FFF7C8" />
            <stop offset="48%" stopColor="#E6B645" />
            <stop offset="100%" stopColor="#8C6014" />
          </radialGradient>
        </defs>
        <circle cx="40" cy="21" r="8.5" fill="url(#snitchGold)" stroke="#6B460B" strokeWidth="1" />
        <path d="M33 21 Q40 16 47 21" fill="none" stroke="#8C6014" strokeWidth="0.9" opacity="0.65" />
      </svg>
    </button>
  );
}
