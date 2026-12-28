'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  RARITY_META,
  type CardRarity,
  type ChocolateFrogCard,
} from '@/data/chocolateFrogCards';
import {
  fetchChocolateFrogCards,
  filterAndSortCards,
  getLocalCards,
  type CardSortBy,
} from '@/lib/cardsDb';
import { ChocolateFrogCardView } from '@/components/ChocolateFrogCard';
import { ChocolateFrogPackOpener } from '@/components/ChocolateFrogPackOpener';
import { PageHero } from '@/components/PageHero';
import { PageLoreSection } from '@/components/PageLoreSection';
import { RevealOnScroll } from '@/components/RevealOnScroll';
import {
  EMPTY_FROG_COLLECTION,
  loadFrogCollection,
  type FrogCollectionState,
} from '@/lib/frogPack';
import { ChevronLeft, ChevronRight, PackageOpen, Search, X } from 'lucide-react';

const RARITY_FILTERS: Array<{ value: 'all' | CardRarity; label: string }> = [
  { value: 'all', label: 'All' },
  { value: 'common', label: RARITY_META.common.label },
  { value: 'uncommon', label: RARITY_META.uncommon.label },
  { value: 'rare', label: RARITY_META.rare.label },
  { value: 'ultra_rare', label: RARITY_META.ultra_rare.label },
];

export default function CardsPage() {
  const [cards, setCards] = useState<ChocolateFrogCard[]>(() => getLocalCards());
  const [rarityFilter, setRarityFilter] = useState<'all' | CardRarity>('all');
  const [sortBy, setSortBy] = useState<CardSortBy>('illustrated');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedId, setSelectedId] = useState<string>('albus-dumbledore');
  const [packOpen, setPackOpen] = useState(false);
  const [collection, setCollection] = useState<FrogCollectionState>(EMPTY_FROG_COLLECTION);
  const stageRef = useRef<HTMLElement>(null);

  useEffect(() => {
    setCollection(loadFrogCollection());
    if (typeof window !== 'undefined' && window.location.search.includes('openPack=1')) {
      setPackOpen(true);
    }
    let active = true;
    fetchChocolateFrogCards().then((loaded) => {
      if (active && loaded.length > 0) setCards(loaded);
    });
    return () => {
      active = false;
    };
  }, []);

  const readyCards = useMemo(
    () =>
      cards
        .filter((c) => c.status === 'ready')
        .sort((a, b) => a.cardNumber - b.cardNumber),
    [cards]
  );
  const queuedCount = cards.length - readyCards.length;
  const uniqueOwnedCount = useMemo(
    () => readyCards.filter((c) => (collection.counts[c.id] ?? 0) > 0).length,
    [collection.counts, readyCards]
  );

  const displayedCards = useMemo(
    () =>
      filterAndSortCards(cards, {
        rarity: rarityFilter,
        sortBy,
        search: searchQuery,
      }),
    [cards, rarityFilter, sortBy, searchQuery]
  );

  const selectedIndex = Math.max(
    0,
    readyCards.findIndex((c) => c.id === selectedId)
  );
  const selected = readyCards[selectedIndex] ?? cards[0];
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
        {/* Sleek Honeydukes Chocolate Frog Box Launcher Strip */}
        <section className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[var(--border-subtle)] pb-6 no-print">
          <div className="space-y-1">
            <p className="font-sans text-[11px] tracking-[0.2em] uppercase text-[var(--accent-gold)]">
              Honeydukes Confectionery
            </p>
            <p className="font-serif text-lg text-[var(--ink-secondary)]">
              Your folio:{' '}
              <strong className="text-[var(--ink-primary)] font-semibold">
                {uniqueOwnedCount} / {readyCards.length}
              </strong>{' '}
              illustrated cards collected
              {collection.boxesOpened > 0 && (
                <span className="text-[var(--ink-muted)]">
                  {' '}· {collection.boxesOpened} box{collection.boxesOpened === 1 ? '' : 'es'} opened
                </span>
              )}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {collection.bonusBoxes > 0 && (
              <span className="rounded-full border border-[var(--accent-gold)]/55 bg-[var(--accent-gold)]/12 px-3 py-1 font-sans text-xs font-semibold text-[var(--accent-gold)]">
                {collection.bonusBoxes} Reward Box{collection.bonusBoxes === 1 ? '' : 'es'} Ready
              </span>
            )}
            <button
              type="button"
              onClick={() => setPackOpen(true)}
              className="btn-crimson rounded-full px-6 py-2.5 text-sm inline-flex items-center gap-2 cursor-pointer"
            >
              <PackageOpen className="h-4 w-4" />
              Open a Chocolate Frog Box
            </button>
          </div>
        </section>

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
                  <span>Card #{selected.cardNumber}</span>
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
              <p className="font-sans text-xs text-[var(--ink-muted)] leading-relaxed pt-1">
                {selected.rarityLore}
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

        {/* Minimalist Two-Column Scalable Card Database Index */}
        <RevealOnScroll className="border-t border-[var(--border-subtle)] pt-14 space-y-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="space-y-2">
              <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[var(--ink-primary)]">
                Card Catalogue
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

          {/* Minimal Search, Rarity Filter & Sort Strip */}
          <div className="space-y-4 border-b border-[var(--border-subtle)] pb-4 no-print">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex flex-wrap items-center gap-2" role="tablist" aria-label="Filter cards by rarity">
                {RARITY_FILTERS.map((f) => {
                  const active = rarityFilter === f.value;
                  const dotColor =
                    f.value === 'all' ? undefined : RARITY_META[f.value].dotColor;
                  return (
                    <button
                      key={f.value}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setRarityFilter(f.value)}
                      className={`rounded-full px-3.5 py-1.5 font-sans text-xs tracking-[0.1em] uppercase inline-flex items-center gap-1.5 border cursor-pointer ${
                        active
                          ? 'border-[var(--accent-gold)] text-[var(--ink-primary)] bg-[var(--accent-gold)]/12 font-semibold'
                          : 'border-[var(--border-subtle)] text-[var(--ink-muted)] hover:text-[var(--ink-primary)]'
                      }`}
                    >
                      {dotColor && (
                        <span
                          className="h-1.5 w-1.5 rounded-full"
                          style={{ backgroundColor: dotColor }}
                          aria-hidden="true"
                        />
                      )}
                      {f.label}
                    </button>
                  );
                })}
              </div>

              <div className="inline-flex items-center gap-2 font-sans text-xs text-[var(--ink-muted)]">
                <span className="tracking-[0.12em] uppercase">Sort:</span>
                {(
                  [
                    { value: 'illustrated', label: 'Illustrated' },
                    { value: 'number', label: 'Card #' },
                    { value: 'rarity', label: 'Rarity' },
                  ] as Array<{ value: CardSortBy; label: string }>
                ).map((opt) => (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => setSortBy(opt.value)}
                    className={`px-2 py-1 rounded cursor-pointer ${
                      sortBy === opt.value
                        ? 'text-[var(--accent-gold)] font-semibold underline underline-offset-4'
                        : 'hover:text-[var(--ink-primary)]'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-center justify-between gap-4">
              <label className="relative flex items-center w-full max-w-sm border-b border-[var(--border-subtle)] focus-within:border-[var(--accent-gold)]">
                <Search className="h-3.5 w-3.5 text-[var(--ink-muted)] shrink-0" aria-hidden="true" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={`Search ${cards.length} witches & wizards or #...`}
                  aria-label="Search Chocolate Frog card catalogue"
                  className="w-full bg-transparent px-2.5 py-2 font-sans text-sm text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)]/70 focus:outline-none"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    aria-label="Clear search"
                    className="p-1 text-[var(--ink-muted)] hover:text-[var(--ink-primary)] cursor-pointer"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                )}
              </label>

              <p className="font-sans text-xs text-[var(--ink-muted)] whitespace-nowrap hidden sm:block">
                Showing {displayedCards.length} of {cards.length}
              </p>
            </div>
          </div>

          <ol className="grid grid-cols-1 md:grid-cols-2 gap-x-14">
            {displayedCards.map((card) => {
              const cardRarity = RARITY_META[card.rarity];
              const isReady = card.status === 'ready';
              const isSelected = card.id === selected.id;

              const rowContent = (
                <>
                  <div className="flex items-baseline gap-4 min-w-0 text-left">
                    <span className="font-sans text-xs tracking-[0.08em] text-[var(--accent-gold)] w-9 shrink-0 font-semibold">
                      #{card.cardNumber}
                    </span>
                    <div className="min-w-0">
                      <p
                        className={`font-display text-xl leading-snug truncate inline-flex items-center gap-2 max-w-full ${
                          isSelected
                            ? 'text-[var(--accent-gold)] font-semibold'
                            : isReady
                              ? 'text-[var(--ink-primary)] font-semibold'
                              : 'text-[var(--ink-secondary)]'
                        }`}
                      >
                        <span className="truncate">{card.name}</span>
                        {(collection.counts[card.id] ?? 0) > 0 && (
                          <span className="shrink-0 rounded-full border border-[var(--accent-gold)]/40 bg-[var(--accent-gold)]/10 px-1.5 py-0.5 font-sans text-[10px] font-semibold text-[var(--accent-gold)] leading-none">
                            ×{collection.counts[card.id]}
                          </span>
                        )}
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
              text: 'By his first year at Hogwarts, Ron Weasley had amassed roughly five hundred cards, still hoping to track down elusive portraits of Agrippa and Ptolemy—while already owning about six Dumbledores.',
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

      <ChocolateFrogPackOpener
        open={packOpen}
        onClose={() => setPackOpen(false)}
        readyCards={readyCards}
        collection={collection}
        onCollectionChange={setCollection}
        onInspectCard={(id) => selectCard(id, true)}
      />
    </div>
  );
}
