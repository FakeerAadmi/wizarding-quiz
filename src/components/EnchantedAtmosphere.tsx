'use client';

import React, { useEffect, useRef } from 'react';

/**
 * Lightweight 60fps floating candle embers / enchanted dust motes canvas
 * layered inside hero backdrops. Automatically disabled for reduced motion.
 */
export function EnchantedAtmosphere({ density = 32 }: { density?: number }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let width = 0;
    let height = 0;
    let pointerX = 0;
    let pointerY = 0;

    interface Mote {
      x: number;
      y: number;
      r: number;
      vy: number;
      vx: number;
      phase: number;
      alpha: number;
      depth: number;
    }

    const motes: Mote[] = [];

    const resize = () => {
      const rect = canvas.parentElement?.getBoundingClientRect();
      width = rect ? rect.width : window.innerWidth;
      height = rect ? rect.height : 500;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const seed = () => {
      motes.length = 0;
      for (let i = 0; i < density; i++) {
        motes.push({
          x: Math.random() * width,
          y: Math.random() * height,
          r: 0.9 + Math.random() * 2.2,
          vy: 0.14 + Math.random() * 0.34,
          vx: (Math.random() - 0.5) * 0.18,
          phase: Math.random() * Math.PI * 2,
          alpha: 0.25 + Math.random() * 0.55,
          depth: 0.3 + Math.random() * 0.9,
        });
      }
    };

    resize();
    seed();

    const onPointerMove = (e: PointerEvent) => {
      pointerX = (e.clientX / window.innerWidth - 0.5) * 18;
      pointerY = (e.clientY / window.innerHeight - 0.5) * 12;
    };

    window.addEventListener('resize', resize);
    window.addEventListener('pointermove', onPointerMove, { passive: true });

    const render = (t: number) => {
      ctx.clearRect(0, 0, width, height);
      const sec = t * 0.001;

      for (const m of motes) {
        m.y -= m.vy;
        m.x += m.vx + Math.sin(sec * 0.65 + m.phase) * 0.14;

        if (m.y < -12) {
          m.y = height + 12;
          m.x = Math.random() * width;
        }
        if (m.x < -12) m.x = width + 12;
        if (m.x > width + 12) m.x = -12;

        const flicker = 0.65 + 0.35 * Math.sin(sec * 2.1 + m.phase);
        const px = m.x + pointerX * m.depth;
        const py = m.y + pointerY * m.depth;

        const glow = ctx.createRadialGradient(px, py, 0, px, py, m.r * 3.6);
        glow.addColorStop(0, `rgba(255, 240, 188, ${m.alpha * flicker})`);
        glow.addColorStop(0.45, `rgba(232, 184, 78, ${m.alpha * flicker * 0.42})`);
        glow.addColorStop(1, 'rgba(232, 184, 78, 0)');

        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(px, py, m.r * 3.6, 0, Math.PI * 2);
        ctx.fill();
      }

      rafId = window.requestAnimationFrame(render);
    };

    rafId = window.requestAnimationFrame(render);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onPointerMove);
    };
  }, [density]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 h-full w-full"
    />
  );
}
