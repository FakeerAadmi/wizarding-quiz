'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowLeft, ArrowRight, Trophy } from 'lucide-react';
import { HOUSES, HOUSE_ORDER } from '@/data/inUniverse';
import { HOUSE_DOSSIERS } from '@/data/houseDossiers';
import type { HouseId } from '@/data/types';
import { useWizarding } from '@/context/WizardingContext';
import { HouseCrest } from './HouseCrest';
import { PageHero } from './PageHero';
import { RevealOnScroll } from './RevealOnScroll';
import { assetPath } from '@/lib/assetPath';

function renderBold(text: string): React.ReactNode {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((p, i) =>
    p.startsWith('**') && p.endsWith('**') ? (
      <strong key={i} className="font-semibold text-[var(--ink-primary)]">
        {p.slice(2, -2)}
      </strong>
    ) : (
      p
    )
  );
}

export function HouseDossierView({ houseId }: { houseId: HouseId }) {
  const meta = HOUSES[houseId];
  const dossier = HOUSE_DOSSIERS[houseId];
  const { houseTotals } = useWizarding();
  const points = houseTotals[houseId] ?? 0;

  return (
    <div data-house={houseId}>
      <PageHero
        variant="compact"
        imageSrc="/art/hero-gloucester-cloisters.jpg"
        imageAlt="Vaulted medieval stone cloisters inspired by Hogwarts Castle corridors"
        title={meta.name}
        subtitle={`“${meta.motto}” — Founded by ${meta.founder}`}
      >
        <div className="flex flex-wrap items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <HouseCrest house={houseId} size={76} />
            <div className="space-y-0.5 text-[#F6ECD6]">
              <p className="font-sans text-xs uppercase tracking-[0.14em] text-[#E7C266]">
                {meta.colorsLabel} • {meta.animal}
              </p>
              <p className="font-display text-2xl font-bold tabular-nums">
                {points.toLocaleString()} House Points
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {HOUSE_ORDER.map((id) => {
              const active = id === houseId;
              return (
                <Link
                  key={id}
                  href={`/houses/${id}`}
                  className={`rounded-full px-3.5 py-1.5 font-sans text-xs font-medium transition-colors ${
                    active
                      ? 'bg-[#E7C266] text-[#21120B] font-semibold'
                      : 'border border-[#F6ECD6]/30 text-[#F6ECD6]/85 hover:border-[#E7C266] hover:text-white'
                  }`}
                >
                  {HOUSES[id].name}
                </Link>
              );
            })}
          </div>
        </div>
      </PageHero>

      <div className="mx-auto max-w-6xl px-5 sm:px-8 pt-12 pb-8 space-y-16">
        {/* 1. Key Attributes Bar */}
        <dl className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-6 border-b border-[var(--border-subtle)] pb-10">
          {[
            { label: 'Founder', value: meta.founder },
            { label: 'Colours', value: meta.colorsLabel },
            { label: 'Emblem', value: meta.animal },
            { label: 'Element', value: meta.element },
            { label: 'House Ghost', value: meta.ghost.split(' (')[0] },
            { label: 'Founder Relic', value: dossier.relic.name },
          ].map((item) => (
            <div key={item.label} className="space-y-1">
              <dt className="font-sans text-[0.7rem] uppercase tracking-[0.14em] text-[var(--accent-gold)]">
                {item.label}
              </dt>
              <dd className="font-serif text-lg font-medium text-[var(--ink-primary)] leading-snug">
                {item.value}
              </dd>
            </div>
          ))}
        </dl>

        {/* 2. The Founder & Relic */}
        <RevealOnScroll className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-7 space-y-5">
            <p className="font-sans text-xs uppercase tracking-[0.16em] text-[var(--ink-muted)]">
              {dossier.founderOrigin}
            </p>
            <h2 className="font-display text-4xl sm:text-5xl font-semibold text-[var(--ink-primary)] leading-tight">
              {dossier.founderTitle}
            </h2>
            <p className="font-serif text-lg leading-relaxed text-[var(--ink-secondary)]">
              {dossier.founderBio[0]}
            </p>
            <p className="font-serif text-lg leading-relaxed text-[var(--ink-secondary)]">
              {dossier.founderBio[1]}
            </p>
          </div>

          <aside id="relic" className="lg:col-span-5 parchment-inset px-6 py-7 space-y-5 scroll-mt-24">
            <div className="relative flex flex-col items-center text-center space-y-3">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute top-4 h-44 w-44 rounded-full opacity-35"
                style={{ background: `radial-gradient(circle, ${meta.secondary} 0%, transparent 72%)` }}
              />
              <img
                src={assetPath(dossier.relic.imagePath)}
                alt={dossier.relic.name}
                className="relative h-48 sm:h-52 w-auto object-contain select-none transition-transform duration-500 ease-out hover:scale-[1.04]"
                draggable={false}
              />
              <div>
                <p className="font-sans text-xs uppercase tracking-[0.14em] text-[var(--accent-gold)]">
                  Founder Relic
                </p>
                <h3 className="font-display text-2xl sm:text-3xl font-semibold text-[var(--ink-primary)] leading-tight mt-0.5">
                  {dossier.relic.name}
                </h3>
                <p className="font-sans text-xs text-[var(--ink-muted)] mt-1">
                  {dossier.relic.maker}
                </p>
              </div>
            </div>
            <p className="font-serif text-base leading-relaxed text-[var(--ink-secondary)]">
              {dossier.relic.history}
            </p>
            <p className="pt-2 border-t border-[var(--border-subtle)] font-serif italic text-sm text-[var(--ink-muted)]">
              Traits prized: {meta.traits}
            </p>
          </aside>
        </RevealOnScroll>

        {/* 3. House History Timeline */}
        <RevealOnScroll className="space-y-8 border-t border-[var(--border-subtle)] pt-14">
          <h2 className="font-display text-4xl sm:text-5xl font-semibold text-[var(--ink-primary)] leading-none">
            History Through the Centuries
          </h2>

          <ol className="relative border-l border-[var(--border-strong)] ml-2 sm:ml-4 space-y-9 pl-7 sm:pl-10">
            {dossier.historyTimeline.map((ev) => (
              <li key={ev.era} className="relative">
                <span
                  aria-hidden="true"
                  className="absolute -left-[33px] sm:-left-[45px] top-1.5 h-2.5 w-2.5 rounded-full bg-[var(--accent-gold)]"
                />
                <p className="font-display text-2xl font-bold text-[var(--accent-gold)] leading-none">
                  {ev.era}
                </p>
                <h3 className="font-display text-2xl font-semibold text-[var(--ink-primary)] mt-1">
                  {ev.title}
                </h3>
                <p className="font-serif text-lg text-[var(--ink-secondary)] mt-1.5 max-w-3xl leading-relaxed">
                  {ev.detail}
                </p>
              </li>
            ))}
          </ol>
        </RevealOnScroll>

        {/* 4. Common Room & Heads of House */}
        <RevealOnScroll className="grid grid-cols-1 lg:grid-cols-12 gap-10 border-t border-[var(--border-subtle)] pt-14">
          <div className="lg:col-span-7 space-y-4">
            <h2 className="font-display text-4xl font-semibold text-[var(--ink-primary)]">
              Inside the Common Room
            </h2>
            <p className="font-sans text-xs uppercase tracking-[0.14em] text-[var(--accent-gold)]">
              {dossier.commonRoom.location}
            </p>
            <p className="font-serif text-lg leading-relaxed text-[var(--ink-secondary)]">
              <strong className="font-semibold text-[var(--ink-primary)]">Entrance:</strong>{' '}
              {dossier.commonRoom.entrance}
            </p>
            <p className="font-serif text-lg leading-relaxed text-[var(--ink-secondary)]">
              {dossier.commonRoom.description}
            </p>
            <p className="font-serif italic text-lg leading-relaxed text-[var(--ink-muted)]">
              {dossier.commonRoom.atmosphere}
            </p>
          </div>

          <div className="lg:col-span-5 space-y-4">
            <h2 className="font-display text-3xl font-semibold text-[var(--ink-primary)]">
              Heads of House
            </h2>
            <ul className="divide-y divide-[var(--border-subtle)] border-t border-b border-[var(--border-subtle)]">
              {dossier.headsOfHouse.map((head) => (
                <li key={head} className="py-3 font-serif text-base text-[var(--ink-primary)]">
                  {head}
                </li>
              ))}
            </ul>
            <p className="font-serif text-sm text-[var(--ink-muted)] pt-2">
              <strong className="text-[var(--ink-primary)]">House Ghost:</strong> {meta.ghost}
            </p>
          </div>
        </RevealOnScroll>

        {/* 5. Famous Witches & Wizards */}
        <RevealOnScroll className="space-y-8 border-t border-[var(--border-subtle)] pt-14">
          <h2 className="font-display text-4xl sm:text-5xl font-semibold text-[var(--ink-primary)] leading-none">
            Notable Witches &amp; Wizards
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-10 divide-y md:divide-y-0 border-t border-b border-[var(--border-subtle)]">
            {dossier.famousMembers.map((person) => (
              <div
                key={person.name}
                className="py-5 md:border-b md:border-[var(--border-subtle)] space-y-1"
              >
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h3 className="font-display text-2xl font-semibold text-[var(--ink-primary)]">
                    {person.name}
                  </h3>
                  <span className="font-sans text-xs text-[var(--accent-gold)]">
                    {person.era}
                  </span>
                </div>
                <p className="font-sans text-xs font-medium text-[var(--ink-muted)]">
                  {person.role}
                </p>
                <p className="font-serif text-base text-[var(--ink-secondary)] leading-snug pt-0.5">
                  {person.quirk}
                </p>
              </div>
            ))}
          </div>
        </RevealOnScroll>

        {/* 6. Quirks & Random Facts */}
        <RevealOnScroll className="space-y-7 pt-6">
          <h2 className="font-display text-4xl font-semibold text-[var(--ink-primary)]">
            Quirks &amp; Random Facts
          </h2>
          <ul className="grid grid-cols-1 md:grid-cols-2 gap-x-10 gap-y-5">
            {dossier.quirksAndFacts.map((fact, idx) => (
              <li
                key={idx}
                className="flex items-start gap-3 font-serif text-lg leading-relaxed text-[var(--ink-secondary)]"
              >
                <span className="font-display italic text-xl text-[var(--accent-gold)] shrink-0 leading-none pt-1">
                  {idx + 1}.
                </span>
                <span>{renderBold(fact)}</span>
              </li>
            ))}
          </ul>
        </RevealOnScroll>

        {/* Bottom navigation bar */}
        <div className="pt-10 border-t border-[var(--border-subtle)] flex flex-wrap items-center justify-between gap-4">
          <Link
            href="/"
            className="font-sans text-sm text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] inline-flex items-center gap-1.5"
          >
            <ArrowLeft className="h-4 w-4" /> Back to Great Hall
          </Link>
          <div className="flex flex-wrap items-center gap-4">
            <Link
              href="/house-cup"
              className="btn-outline rounded-full px-5 py-2 text-xs inline-flex items-center gap-1.5"
            >
              <Trophy className="h-3.5 w-3.5" /> House Cup Standings
            </Link>
            <Link
              href="/exams"
              className="btn-crimson rounded-full px-5 py-2 text-xs inline-flex items-center gap-1.5"
            >
              Earn Points for {meta.name} <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
