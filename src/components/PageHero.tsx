'use client';

import React, { useEffect, useRef } from 'react';
import { EnchantedAtmosphere } from './EnchantedAtmosphere';
import { assetPath } from '@/lib/assetPath';

interface PageHeroProps {
  imageSrc: string;
  imageAlt: string;
  imagePosition?: string;
  title: string;
  subtitle?: string;
  variant?: 'home' | 'compact' | 'window';
  align?: 'center' | 'left';
  children?: React.ReactNode;
}

/**
 * Full-bleed edge-to-edge parallax editorial hero header.
 * Combines vertical scroll-driven depth (view-timeline + fallback) with
 * subtle pointer-reactive 3D plane parallax for modern spatial polish.
 */
export function PageHero({
  imageSrc,
  imageAlt,
  imagePosition = 'object-center',
  title,
  subtitle,
  variant = 'compact',
  align = 'left',
  children,
}: PageHeroProps) {
  const wrapperRef = useRef<HTMLElement>(null);
  const pointerPlaneRef = useRef<HTMLDivElement>(null);
  const backdropRef = useRef<HTMLImageElement>(null);
  const astrolabePlaneRef = useRef<HTMLDivElement>(null);

  // Scroll parallax fallback when CSS scroll-driven view-timeline is unavailable
  useEffect(() => {
    const wrapper = wrapperRef.current;
    const backdrop = backdropRef.current;
    if (!wrapper || !backdrop) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (CSS.supports('(animation-timeline: view()) and (animation-range: entry)')) return;

    let active = false;
    const update = () => {
      if (!active) return;
      const rect = wrapper.getBoundingClientRect();
      const total = rect.height + window.innerHeight;
      const progress = Math.max(0, Math.min(1, (window.innerHeight - rect.top) / total));
      const y = (progress - 0.35) * 90;
      backdrop.style.transform = `translate3d(0, ${y}px, 0) scale(1.14)`;
    };

    const observer = new IntersectionObserver(
      (entries) => {
        active = entries.some((entry) => entry.isIntersecting);
        if (active) update();
      },
      { threshold: 0 }
    );
    observer.observe(wrapper);
    window.addEventListener('scroll', update, { passive: true });
    update();

    return () => {
      observer.disconnect();
      window.removeEventListener('scroll', update);
    };
  }, []);

  // Pointer-reactive multi-plane spatial depth (lerped 60fps)
  useEffect(() => {
    const wrapper = wrapperRef.current;
    const bgPlane = pointerPlaneRef.current;
    const astroPlane = astrolabePlaneRef.current;
    if (!wrapper || !bgPlane) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    let tx = 0;
    let ty = 0;
    let cx = 0;
    let cy = 0;
    let raf = 0;
    let running = false;

    const tick = () => {
      cx += (tx - cx) * 0.08;
      cy += (ty - cy) * 0.08;
      bgPlane.style.transform = `translate3d(${(cx * -12).toFixed(2)}px, ${(cy * -8).toFixed(2)}px, 0) scale(1.04)`;
      if (astroPlane) {
        astroPlane.style.transform = `translate3d(${(cx * 22).toFixed(2)}px, ${(cy * 16).toFixed(2)}px, 0)`;
      }
      if (Math.abs(tx - cx) > 0.002 || Math.abs(ty - cy) > 0.002) {
        raf = requestAnimationFrame(tick);
      } else {
        running = false;
      }
    };

    const kick = () => {
      if (!running) {
        running = true;
        raf = requestAnimationFrame(tick);
      }
    };

    const onMove = (e: PointerEvent) => {
      tx = (e.clientX / window.innerWidth - 0.5) * 2;
      ty = (e.clientY / window.innerHeight - 0.5) * 2;
      kick();
    };

    const onLeave = () => {
      tx = 0;
      ty = 0;
      kick();
    };

    wrapper.addEventListener('pointermove', onMove, { passive: true });
    wrapper.addEventListener('pointerleave', onLeave, { passive: true });
    return () => {
      if (raf) cancelAnimationFrame(raf);
      wrapper.removeEventListener('pointermove', onMove);
      wrapper.removeEventListener('pointerleave', onLeave);
    };
  }, []);

  const heightClass =
    variant === 'home'
      ? 'min-h-[90svh] pt-32 pb-20'
      : variant === 'window'
      ? 'min-h-[48svh] py-20'
      : 'min-h-[44svh] sm:min-h-[48svh] pt-32 pb-16';

  return (
    <section
      ref={wrapperRef}
      className={`parallax-wrapper relative w-full flex items-end ${heightClass}`}
    >
      {/* Layer 0: Painted artwork with dual scroll + pointer parallax */}
      <div
        ref={pointerPlaneRef}
        className="absolute inset-0 pointer-events-none will-change-transform"
      >
        <img
          ref={backdropRef}
          src={assetPath(imageSrc)}
          alt={imageAlt}
          className={`parallax-backdrop absolute inset-0 h-full w-full object-cover ${imagePosition} select-none pointer-events-none`}
        />
      </div>

      {/* Layer 1: Faint rotating celestial brass astrolabe geometry */}
      <div
        ref={astrolabePlaneRef}
        aria-hidden="true"
        className={`pointer-events-none absolute -top-24 -right-24 will-change-transform ${
          variant === 'window' ? 'hidden' : 'block'
        }`}
      >
        <svg
          viewBox="0 0 600 600"
          className="parallax-astrolabe astrolabe-ambient w-[460px] h-[460px] sm:w-[620px] sm:h-[620px] opacity-[0.15]"
        >
          <g fill="none" stroke="#F0D082" strokeWidth="0.9">
            <circle cx="300" cy="300" r="260" />
            <circle cx="300" cy="300" r="244" strokeDasharray="3 7" />
            <circle cx="300" cy="300" r="196" />
            <ellipse cx="300" cy="300" rx="258" ry="104" transform="rotate(24 300 300)" />
            <ellipse cx="300" cy="300" rx="258" ry="104" transform="rotate(-36 300 300)" />
            <ellipse cx="300" cy="300" rx="188" ry="70" transform="rotate(72 300 300)" />
            <line x1="40" y1="300" x2="560" y2="300" strokeOpacity="0.45" />
            <line x1="300" y1="40" x2="300" y2="560" strokeOpacity="0.45" />
          </g>
        </svg>
      </div>

      {/* Layer 2: Floating golden candle embers */}
      <EnchantedAtmosphere density={variant === 'home' ? 42 : 26} />

      {/* Layer 3: Seamless gradient scrim dissolving into --bg-canvas */}
      <div
        aria-hidden="true"
        className={`absolute inset-0 pointer-events-none ${
          variant === 'window' ? 'hero-scrim-mid' : 'hero-scrim-bottom'
        }`}
      />

      {/* Layer 4: Editorial typography & controls */}
      <div
        className={`parallax-foreground relative z-10 mx-auto w-full max-w-6xl px-5 sm:px-8 ${
          align === 'center' ? 'text-center flex flex-col items-center' : 'text-left'
        }`}
      >
        <h1
          className={`font-display font-semibold tracking-[-0.015em] text-[#FAF0D8] leading-[1.02] drop-shadow-[0_4px_24px_rgba(0,0,0,0.48)] ${
            variant === 'home'
              ? 'text-5xl sm:text-7xl lg:text-[5.25rem] max-w-[16ch] text-balance'
              : variant === 'window'
              ? 'text-3xl sm:text-5xl italic max-w-[28ch] text-balance'
              : 'text-4xl sm:text-6xl max-w-[26ch] text-balance'
          }`}
        >
          {title}
        </h1>

        {subtitle && (
          <p
            className={`mt-5 font-serif text-lg sm:text-xl leading-relaxed text-[#EFE0C2]/90 max-w-[56ch] drop-shadow-[0_2px_12px_rgba(0,0,0,0.5)] ${
              align === 'center' ? 'mx-auto' : ''
            }`}
          >
            {subtitle}
          </p>
        )}

        {children && <div className="mt-7 w-full">{children}</div>}
      </div>
    </section>
  );
}
