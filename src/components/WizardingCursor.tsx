'use client';

import React, { useEffect, useRef } from 'react';

/**
 * Silky wand-tip luminous halo cursor follower on desktop fine-pointer devices.
 * Pairs with our custom SVG antique-wood wand CSS cursor.
 * Automatically disabled on touch devices and prefers-reduced-motion.
 */
export function WizardingCursor() {
  const dotRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const dot = dotRef.current;
    if (!dot) return;
    if (!window.matchMedia('(pointer: fine)').matches) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    let tx = window.innerWidth / 2;
    let ty = window.innerHeight / 2;
    let cx = tx;
    let cy = ty;
    let raf = 0;
    let visible = false;
    let hovering = false;

    const tick = () => {
      cx += (tx - cx) * 0.24;
      cy += (ty - cy) * 0.24;
      const scale = hovering ? 1.55 : 1;
      dot.style.transform = `translate3d(${cx.toFixed(1)}px, ${cy.toFixed(1)}px, 0) translate(-50%, -50%) scale(${scale})`;
      dot.style.opacity = visible ? (hovering ? '0.95' : '0.62') : '0';
      raf = requestAnimationFrame(tick);
    };

    const onMove = (e: PointerEvent) => {
      tx = e.clientX;
      ty = e.clientY;
      visible = true;
      const el = e.target as HTMLElement | null;
      hovering = Boolean(el?.closest('a, button, [role="tab"], summary, select'));
    };

    const onLeave = () => {
      visible = false;
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    document.addEventListener('pointerleave', onLeave);
    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('pointermove', onMove);
      document.removeEventListener('pointerleave', onLeave);
    };
  }, []);

  return (
    <div
      ref={dotRef}
      aria-hidden="true"
      className="no-print wand-tip-aura pointer-events-none fixed left-0 top-0 z-[80] w-6 h-6 rounded-full opacity-0 transition-opacity duration-200"
    />
  );
}
