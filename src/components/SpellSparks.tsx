'use client';

import React, { useEffect } from 'react';

/**
 * Tactile micro-magic: clicking primary spell buttons or links marked
 * with [data-spell-spark] releases a tiny burst of golden wand sparks.
 */
export function SpellSparks() {
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const onClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      if (!target) return;
      const trigger = target.closest('.btn-crimson, .btn-hero-primary, [data-spell-spark]');
      if (!trigger) return;

      const count = 9;
      for (let i = 0; i < count; i++) {
        const dot = document.createElement('span');
        dot.className = 'spell-spark';
        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.45;
        const dist = 24 + Math.random() * 44;
        dot.style.left = `${e.clientX}px`;
        dot.style.top = `${e.clientY}px`;
        dot.style.setProperty('--tx', `${Math.cos(angle) * dist}px`);
        dot.style.setProperty('--ty', `${Math.sin(angle) * dist}px`);
        dot.style.width = `${3.5 + Math.random() * 3.5}px`;
        dot.style.height = dot.style.width;
        document.body.appendChild(dot);
        window.setTimeout(() => dot.remove(), 660);
      }
    };

    window.addEventListener('click', onClick, { passive: true });
    return () => window.removeEventListener('click', onClick);
  }, []);

  return null;
}
