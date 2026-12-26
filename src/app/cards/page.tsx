'use client';

import React from 'react';
import { CHOCOLATE_FROG_CARDS } from '@/data/chocolateFrogCards';
import { ChocolateFrogCardView } from '@/components/ChocolateFrogCard';
import { PageHero } from '@/components/PageHero';
import { PageLoreSection } from '@/components/PageLoreSection';
import { RevealOnScroll } from '@/components/RevealOnScroll';

export default function CardsPage() {
  const featured = CHOCOLATE_FROG_CARDS[0];

  return (
    <div>
      <PageHero
        variant="compact"
        imageSrc="/art/hero-leadenhall.jpg"
        imageAlt="The vaulted Victorian glass arcade and gilded ironwork of Leadenhall Market in London"
        title="Chocolate Frog Cards"
        subtitle="Famous Witches & Wizards — Pentagonal Collector’s Series"
      />

      <div className="mx-auto max-w-6xl px-5 sm:px-8 pt-14 space-y-20">
        {/* Open Editorial Featured Card Showcase */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-14 items-center">
          <div className="lg:col-span-7 flex justify-center">
            <ChocolateFrogCardView card={featured} />
          </div>

          <div className="lg:col-span-5 space-y-7">
            <div className="space-y-3 border-b border-[var(--border-subtle)] pb-6">
              <p className="font-sans text-xs tracking-[0.22em] uppercase text-[var(--accent-gold)]">
                Prototype · Card No. {featured.number} of 16
              </p>
              <h2 className="font-display text-4xl sm:text-5xl font-semibold text-[var(--ink-primary)] leading-tight">
                {featured.name}
              </h2>
              <p className="font-serif italic text-xl text-[var(--ink-secondary)]">
                {featured.title}
              </p>
            </div>

            <p className="font-serif text-lg leading-relaxed text-[var(--ink-secondary)]">
              {featured.bio}
            </p>

            <ul className="space-y-2.5 border-t border-[var(--border-subtle)] pt-5">
              {featured.notableFacts.map((fact) => (
                <li
                  key={fact}
                  className="font-sans text-sm text-[var(--ink-secondary)] flex items-baseline gap-3"
                >
                  <span className="text-[var(--accent-gold)] text-xs" aria-hidden="true">◆</span>
                  <span>{fact}</span>
                </li>
              ))}
            </ul>

            <p className="font-sans text-xs leading-relaxed text-[var(--ink-muted)] pt-2">
              Click the pentagon (or use the button underneath) to flip between the engraved portrait
              front and the Honeydukes reverse biography. Both faces export as transparent-background
              high-resolution PNGs.
            </p>
          </div>
        </section>

        {/* Minimalist Two-Column 16-Card Series Index */}
        <RevealOnScroll className="border-t border-[var(--border-subtle)] pt-14 space-y-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="space-y-2">
              <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[var(--ink-primary)]">
                The Sixteen-Card Series
              </h2>
              <p className="font-serif text-lg text-[var(--ink-secondary)] max-w-2xl">
                Card No. 01 establishes the upright pentagonal architecture, Gothic framing, and
                stylized caricature portrait style for the remaining fifteen witches and wizards.
              </p>
            </div>
            <p className="font-sans text-xs tracking-[0.18em] uppercase text-[var(--ink-muted)] whitespace-nowrap">
              1 illustrated · 15 queued
            </p>
          </div>

          <ol className="grid grid-cols-1 md:grid-cols-2 gap-x-14">
            {CHOCOLATE_FROG_CARDS.map((card) => (
              <li
                key={card.id}
                className="flex items-baseline justify-between gap-4 border-b border-[var(--border-subtle)] py-4"
              >
                <div className="flex items-baseline gap-4 min-w-0">
                  <span className="font-sans text-xs tracking-[0.14em] text-[var(--accent-gold)] w-7 shrink-0">
                    {card.number}
                  </span>
                  <div className="min-w-0">
                    <p
                      className={`font-display text-xl leading-snug truncate ${
                        card.status === 'ready'
                          ? 'text-[var(--ink-primary)] font-semibold'
                          : 'text-[var(--ink-secondary)]'
                      }`}
                    >
                      {card.name}
                    </p>
                    <p className="font-sans text-xs text-[var(--ink-muted)] truncate">
                      {card.title}
                    </p>
                    <p className="font-serif italic text-sm text-[var(--ink-secondary)] opacity-85 leading-snug mt-0.5">
                      {card.portraitQuirk}
                    </p>
                  </div>
                </div>
                <span
                  className={`font-sans text-[11px] tracking-[0.16em] uppercase shrink-0 ${
                    card.status === 'ready'
                      ? 'text-[var(--accent-gold)] font-semibold'
                      : 'text-[var(--ink-muted)] opacity-70'
                  }`}
                >
                  {card.status === 'ready' ? 'Ready' : 'Queued'}
                </span>
              </li>
            ))}
          </ol>
        </RevealOnScroll>

        <PageLoreSection
          title="About Famous Witches & Wizards Cards"
          intro="Packed inside every Honeydukes Chocolate Frog box, these pentagonal collector cards celebrate notable witches, wizards, and founders across centuries of magical history."
          facts={[
            {
              label: 'Restless Portraits',
              text: 'Unlike Muggle trading cards, wizarding portraits frequently stroll out of their pentagonal frames to pay visits elsewhere—just as Dumbledore leaves Harry’s card on the Hogwarts Express.',
            },
            {
              label: 'Ron’s Collection',
              text: 'By his first year at Hogwarts, Ron Weasley had amassed roughly five hundred cards, still hoping to track down elusive portraits of Agrippa and Ptolemy.',
            },
            {
              label: 'Honeydukes Origins',
              text: 'Every card bears the leaping frog crest of Honeydukes in Hogsmeade, though the frogs themselves are bewitched to give only a single hop before losing their charm.',
            },
            {
              label: 'Real-World Counterpart',
              text: 'Pictured above: Leadenhall Market in the City of London—a 14th-century marketplace rebuilt in ornate Victorian wrought iron and glass.',
            },
          ]}
        />
      </div>
    </div>
  );
}
