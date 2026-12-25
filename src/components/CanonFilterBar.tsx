'use client';

import React from 'react';
import { CANON_META, type CanonSource } from '@/data/types';
import { BookOpen } from 'lucide-react';

const ALL_SOURCES: CanonSource[] = [
  'book',
  'film',
  'pottermore',
  'hogwarts-legacy',
  'fantastic-beasts',
];

export function CanonBadge({ source }: { source: CanonSource }) {
  const meta = CANON_META[source];
  return <span className={`canon-badge ${meta.badgeClass}`}>{meta.shortLabel}</span>;
}

/** Open inline hairline filter bar (zero outer card box). */
export function CanonFilterBar({
  strictBookOnly,
  onToggleStrict,
  enabledSources,
  onToggleSource,
}: {
  strictBookOnly: boolean;
  onToggleStrict: (next: boolean) => void;
  enabledSources: CanonSource[];
  onToggleSource: (source: CanonSource) => void;
}) {
  return (
    <div className="border-b border-[var(--border-subtle)] pb-4 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-[var(--ink-secondary)]">
          <BookOpen className="h-4 w-4 text-[var(--accent-crimson)]" />
          <span className="font-sans text-sm font-medium">Canon filter</span>
        </div>

        <button
          type="button"
          onClick={() => onToggleStrict(!strictBookOnly)}
          aria-pressed={strictBookOnly}
          className={`rounded-full px-3.5 py-1.5 font-sans text-xs font-semibold border transition-colors cursor-pointer ${
            strictBookOnly
              ? 'bg-[var(--accent-crimson)] text-[#FAF2DF] border-[var(--accent-crimson)]'
              : 'border-[var(--border-strong)] text-[var(--ink-primary)] hover:bg-[var(--accent-gold-soft)]'
          }`}
        >
          {strictBookOnly ? 'Strict UK Book Canon only' : 'Limit to UK Book Canon'}
        </button>
      </div>

      {!strictBookOnly && (
        <div className="flex flex-wrap gap-2">
          {ALL_SOURCES.map((src) => {
            const active = enabledSources.includes(src);
            const meta = CANON_META[src];
            return (
              <button
                key={src}
                type="button"
                onClick={() => onToggleSource(src)}
                aria-pressed={active}
                className={`rounded-full px-3 py-1 font-sans text-xs font-medium border transition-opacity cursor-pointer ${
                  active ? `${meta.badgeClass} opacity-100` : 'opacity-40 border-[var(--border-subtle)] text-[var(--ink-muted)]'
                }`}
              >
                {meta.label}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
