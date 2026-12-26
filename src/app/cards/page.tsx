'use client';

import React, { useMemo, useRef, useState } from 'react';
import { CHOCOLATE_FROG_CARDS, RARITY_META } from '@/data/chocolateFrogCards';
import { ChocolateFrogCardView } from '@/components/ChocolateFrogCard';
import { PageHero } from '@/components/PageHero';
import { PageLoreSection } from '@/components/PageLoreSection';
import { RevealOnScroll } from '@/components/RevealOnScroll';
import { ChevronLeft, ChevronRight } from 'lucide-react';

export default function CardsPage() {
  const readyCards = useMemo(
    () => CHOCOLATE_FROG_CARDS.filter((c) => c.status === 'ready'),
    []
  );
  const queuedCount = CHOCOLATE_FROG_CARDS.length - readyCards.length;

  const [selectedId, setSelectedId] = useState(readyCards[0].id);
  const stageRef = useRef<HTMLElement>(null);

  const selectedIndex = Math.max(
    0,
    readyCards.findIndex((c) => c.id === selectedId)
  );
  const selected = readyCards[selectedIndex];
  const rarity = RARITY_META[selected.rarity];

  const selectCard = (id: string, shouldScroll = false) => {
    setSelectedId(id);
    if (shouldScroll && stageRef.current) {
      const top =
        stageRef.current.getBoundingClientRect().top + window.scrollY - 108;
      window.scrollTo({ top: Math.max(0, top), behavior: 'smooth' });
    }
  };

  const stepCard = (delta: number) => {
    const nextIdx = (selectedIndex + delta + readyCards.length) % readyCards.length;
    setSelectedId(readyCards[nextIdx].id);
  };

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
        <section
          ref={stageRef}
          className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-14 items-center"
        >
          <div className="lg:col-span-7 flex justify-center">
            <ChocolateFrogCardView key={selected.id} card={selected} />
          </div>

          <div className="lg:col-span-5 space-y-7">
            <div className="space-y-3 border-b border-[var(--border-subtle)] pb-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="font-sans text-xs tracking-[0.2em] uppercase text-[var(--ink-muted)] inline-flex items-center gap-2.5">
                  <span>
                    Card No. {selected.number} of {CHOCOLATE_FROG_CARDS.length}
                  </span>
                  <span aria-hidden="true" className="opacity-40">·</span>
                  <span
                    className="inline-flex items-center gap-1.5 font-semibold"
                    style={{ color: rarity.color }}
                  >
                    <span
                      className="h-2 w-2 rounded-full"
                      style={{ backgroundColor: rarity.dotColor }}
                      aria-hidden="true"
                    />
                    {rarity.label}
                  </span>
                </p>

                <div className="inline-flex items-center gap-1.5 no-print">
                  <button
                    type="button"
                    onClick={() => stepCard(-1)}
                    aria-label="Previous illustrated card"
                    className="h-8 w-8 rounded-full border border-[var(--border-subtle)] hover:border-[var(--accent-gold)] inline-flex items-center justify-center text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] cursor-pointer"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => stepCard(1)}
                    aria-label="Next illustrated card"
                    className="h-8 w-8 rounded-full border border-[var(--border-subtle)] hover:border-[var(--accent-gold)] inline-flex items-center justify-center text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] cursor-pointer"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
              </div>

              <h2 className="font-display text-4xl sm:text-5xl font-semibold text-[var(--ink-primary)] leading-tight">
                {selected.name}
              </h2>
              <p className="font-serif italic text-xl text-[var(--ink-secondary)]">
                {selected.title}
              </p>
            </div>

            <p className="font-serif text-lg leading-relaxed text-[var(--ink-secondary)]">
              {selected.bio}
            </p>

            <ul className="space-y-2.5 border-t border-[var(--border-subtle)] pt-5">
              {selected.notableFacts.map((fact) => (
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
                Select any illustrated card below to inspect its portrait, reverse biography, and
                high-resolution downloads.
              </p>
            </div>
            <p className="font-sans text-xs tracking-[0.18em] uppercase text-[var(--ink-muted)] whitespace-nowrap">
              {readyCards.length} illustrated · {queuedCount} queued
            </p>
          </div>

          <ol className="grid grid-cols-1 md:grid-cols-2 gap-x-14">
            {CHOCOLATE_FROG_CARDS.map((card) => {
              const cardRarity = RARITY_META[card.rarity];
              const isReady = card.status === 'ready';
              const isSelected = card.id === selected.id;

              const rowContent = (
                <>
                  <div className="flex items-baseline gap-4 min-w-0 text-left">
                    <span className="font-sans text-xs tracking-[0.14em] text-[var(--accent-gold)] w-7 shrink-0">
                      {card.number}
                    </span>
                    <div className="min-w-0">
                      <p
                        className={`font-display text-xl leading-snug truncate ${
                          isSelected
                            ? 'text-[var(--accent-gold)] font-semibold'
                            : isReady
                              ? 'text-[var(--ink-primary)] font-semibold'
                              : 'text-[var(--ink-secondary)]'
                        }`}
                      >
                        {card.name}
                      </p>
                      <p className="font-sans text-xs text-[var(--ink-muted)] truncate">
                        {card.title}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-col items-end gap-0.5 shrink-0">
                    <span
                      className="font-sans text-[11px] tracking-[0.14em] uppercase inline-flex items-center gap-1.5 font-semibold"
                      style={{ color: cardRarity.color }}
                    >
                      <span
                        className="h-1.5 w-1.5 rounded-full"
                        style={{ backgroundColor: cardRarity.dotColor }}
                        aria-hidden="true"
                      />
                      {cardRarity.label}
                    </span>
                    {!isReady && (
                      <span className="font-sans text-[10px] tracking-[0.16em] uppercase text-[var(--ink-muted)] opacity-70">
                        Queued
                      </span>
                    )}
                    {isSelected && (
                      <span className="font-sans text-[10px] tracking-[0.16em] uppercase text-[var(--accent-gold)]">
                        Viewing
                      </span>
                    )}
                  </div>
                </>
              );

              return (
                <li
                  key={card.id}
                  className="border-b border-[var(--border-subtle)]"
                >
                  {isReady ? (
                    <button
                      type="button"
                      onClick={() => selectCard(card.id, true)}
                      aria-current={isSelected ? 'true' : undefined}
                      className={`w-full flex items-center justify-between gap-4 py-4 cursor-pointer hover:bg-[var(--accent-gold)]/5 ${
                        isSelected ? 'px-2 -mx-2 bg-[var(--accent-gold)]/10 rounded-sm' : ''
                      }`}
                    >
                      {rowContent}
                    </button>
                  ) : (
                    <div className="w-full flex items-center justify-between gap-4 py-4 opacity-75">
                      {rowContent}
                    </div>
                  )}
                </li>
              );
            })}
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
