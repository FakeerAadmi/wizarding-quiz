'use client';

import React from 'react';

/**
 * Progressive-enhancement editorial reveal wrapper.
 * Content is always readable (never trapped at opacity: 0); capable browsers
 * apply a smooth GPU-composited scroll-driven glide via CSS view-timeline.
 */
export function RevealOnScroll({
  children,
  className = '',
}: {
  children: React.ReactNode;
  className?: string;
  delayMs?: number;
}) {
  return <div className={`reveal-fade ${className}`}>{children}</div>;
}
