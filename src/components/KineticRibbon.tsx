'use client';

import React, { useEffect, useRef } from 'react';

const LINE_A = [
  'Draco Dormiens Nunquam Titillandus',
  'Platform 9¾',
  'Wit Beyond Measure',
  'Hogwarts Express',
  'UK Book Canon',
];

const LINE_B = [
  'O.W.L.s & N.E.W.T.s',
  'Bronze Eagle on Blue',
  'Three Broomsticks',
  'Strict Lore Archive',
  'Mischief Managed',
];

/**
 * Scroll-coupled counter-moving kinetic typography ribbon (Web3 / editorial style).
 * Uses native CSS Scroll-Driven Animations where supported with smooth JS fallback.
 */
export function KineticRibbon() {
  const wrapRef = useRef<HTMLDivElement>(null);
  const topRef = useRef<HTMLDivElement>(null);
  const botRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const wrap = wrapRef.current;
    const top = topRef.current;
    const bot = botRef.current;
    if (!wrap || !top || !bot) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (CSS.supports('(animation-timeline: view()) and (animation-range: entry)')) return;

    let raf = 0;
    const update = () => {
      const rect = wrap.getBoundingClientRect();
      const total = rect.height + window.innerHeight;
      const progress = Math.max(0, Math.min(1, (window.innerHeight - rect.top) / total));
      const shift = (progress - 0.5) * 260;
      top.style.transform = `translate3d(${-shift}px, 0, 0)`;
      bot.style.transform = `translate3d(${shift}px, 0, 0)`;
    };

    const onScroll = () => {
      if (raf) cancelAnimationFrame(raf);
      raf = requestAnimationFrame(update);
    };

    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      if (raf) cancelAnimationFrame(raf);
      window.removeEventListener('scroll', onScroll);
    };
  }, []);

  const repeatedA = [...LINE_A, ...LINE_A, ...LINE_A];
  const repeatedB = [...LINE_B, ...LINE_B, ...LINE_B];

  return (
    <div
      ref={wrapRef}
      aria-hidden="true"
      className="kinetic-ribbon-wrap relative w-full overflow-x-clip py-10 sm:py-12 border-t border-b border-[var(--border-subtle)] select-none"
    >
      <div
        ref={topRef}
        className="kinetic-track-left flex items-center gap-8 whitespace-nowrap font-display italic text-3xl sm:text-5xl text-[var(--ink-primary)]/20"
      >
        {repeatedA.map((phrase, idx) => (
          <React.Fragment key={idx}>
            <span>{phrase}</span>
            <span className="text-[var(--accent-gold)] text-xl sm:text-2xl opacity-80">✦</span>
          </React.Fragment>
        ))}
      </div>

      <div
        ref={botRef}
        className="kinetic-track-right mt-3 flex items-center gap-8 whitespace-nowrap font-sans font-semibold tracking-[0.22em] uppercase text-xs sm:text-sm text-[var(--house-primary)]/45"
      >
        {repeatedB.map((phrase, idx) => (
          <React.Fragment key={idx}>
            <span>{phrase}</span>
            <span className="text-[var(--accent-gold)]">•</span>
          </React.Fragment>
        ))}
      </div>
    </div>
  );
}
