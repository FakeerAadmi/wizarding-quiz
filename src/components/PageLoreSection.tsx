'use client';

import React from 'react';

export interface LoreFact {
  label: string;
  text: string;
}

interface PageLoreSectionProps {
  title: string;
  intro: string;
  facts: LoreFact[];
}

/**
 * Open editorial page-specific lore & curiosities band placed gently
 * beneath interactive sections (minimal containers, clean hairlines).
 */
export function PageLoreSection({ title, intro, facts }: PageLoreSectionProps) {
  return (
    <section className="mx-auto max-w-6xl px-5 sm:px-8 pt-16 pb-4">
      <div className="border-t border-[var(--border-subtle)] pt-12 grid grid-cols-1 md:grid-cols-12 gap-10">
        <div className="md:col-span-5 space-y-3">
          <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[var(--ink-primary)] leading-tight">
            {title}
          </h2>
          <p className="font-serif text-lg leading-relaxed text-[var(--ink-secondary)]">
            {intro}
          </p>
        </div>

        <dl className="md:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-6">
          {facts.map((fact) => (
            <div key={fact.label} className="space-y-1.5 border-l-2 border-[var(--accent-gold)]/70 pl-4">
              <dt className="font-sans text-xs font-semibold uppercase tracking-[0.12em] text-[var(--accent-gold)]">
                {fact.label}
              </dt>
              <dd className="font-serif text-base leading-relaxed text-[var(--ink-secondary)]">
                {fact.text}
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
