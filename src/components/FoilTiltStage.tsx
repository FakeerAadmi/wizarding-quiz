'use client';

import React, { useRef } from 'react';

/**
 * Interactive 3D perspective tilt + diagonal gold foil specular sheen
 * for collectible Wizarding keepsakes (Ticket & O.W.L. Certificate).
 */
export function FoilTiltStage({
  children,
  className = '',
  maxTilt = 4.5,
}: {
  children: React.ReactNode;
  className?: string;
  maxTilt?: number;
}) {
  const cardRef = useRef<HTMLDivElement>(null);

  const onMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const card = cardRef.current;
    if (!card) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const rect = card.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    const rx = (0.5 - py) * (maxTilt * 2);
    const ry = (px - 0.5) * (maxTilt * 2);
    card.style.transform = `rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg)`;
    card.style.setProperty('--foil-x', `${(px * 100).toFixed(1)}%`);
    card.style.setProperty('--foil-y', `${(py * 100).toFixed(1)}%`);
  };

  const onLeave = () => {
    const card = cardRef.current;
    if (!card) return;
    card.style.transform = 'rotateX(0deg) rotateY(0deg)';
  };

  return (
    <div
      className={`foil-stage ${className}`}
      onPointerMove={onMove}
      onPointerLeave={onLeave}
    >
      <div ref={cardRef} className="foil-card rounded-lg">
        {children}
        <div className="foil-sheen" aria-hidden="true" />
      </div>
    </div>
  );
}
