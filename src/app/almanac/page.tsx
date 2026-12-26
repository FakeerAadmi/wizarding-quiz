'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, ChevronDown, MapPin, Search, Sparkles } from 'lucide-react';
import {
  ALMANAC_CATEGORIES,
  ALMANAC_ENTRIES,
  WIZARDING_TIMELINE,
  type AlmanacCategory,
} from '@/data/almanac';
import { HOUSES, HOUSE_ORDER } from '@/data/inUniverse';
import { HOUSE_DOSSIERS } from '@/data/houseDossiers';
import { PageHero } from '@/components/PageHero';
import { RevealOnScroll } from '@/components/RevealOnScroll';
import { assetPath } from '@/lib/assetPath';

export default function AlmanacPage() {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<AlmanacCategory | 'all'>('all');
  const [openId, setOpenId] = useState<string>('ministry-of-magic');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return ALMANAC_ENTRIES.filter((entry) => {
      if (category !== 'all' && entry.category !== category) return false;
      if (!q) return true;
      return (
        entry.title.toLowerCase().includes(q) ||
        entry.summary.toLowerCase().includes(q) ||
        entry.eraOrLocation.toLowerCase().includes(q) ||
        entry.details.some((d) => d.toLowerCase().includes(q)) ||
        entry.quickFacts.some((f) => f.toLowerCase().includes(q)) ||
        entry.quirks.some((k) => k.toLowerCase().includes(q)) ||
        Boolean(
          entry.realWorld &&
            (entry.realWorld.place.toLowerCase().includes(q) ||
              entry.realWorld.location.toLowerCase().includes(q) ||
              entry.realWorld.note.toLowerCase().includes(q))
        )
      );
    });
  }, [query, category]);

  const jumpToEntry = (id: string) => {
    setCategory('all');
    setQuery('');
    setOpenId(id);
    window.setTimeout(() => {
      const el = document.getElementById(`almanac-${id}`);
      el?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 60);
  };

  return (
    <div>
      <PageHero
        imageSrc="/art/hero-bodleian.jpg"
        imageAlt="Duke Humfrey's Library inside the Bodleian Library at Oxford"
        title="The Wizarding Almanac"
        subtitle="An archival guide to Hogwarts, its founders, magical artefacts, creatures, real-world British landmarks, and wizarding curiosities."
      >
        <div className="flex flex-wrap items-center gap-3">
          <a
            href="#wiki"
            className="btn-hero-primary rounded-full px-6 py-3 text-sm inline-flex items-center gap-2"
          >
            Browse Entries <ArrowRight className="h-4 w-4" />
          </a>
          <a
            href="#about"
            className="btn-hero-ghost rounded-full px-5 py-3 text-sm inline-flex items-center gap-2"
          >
            About this Site
          </a>
        </div>
      </PageHero>

      {/* 1. Searchable Wizarding Wiki */}
      <section id="wiki" className="mx-auto max-w-5xl px-5 sm:px-8 pt-16 pb-14">
        <RevealOnScroll className="space-y-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <h2 className="font-display text-4xl sm:text-5xl font-semibold text-[var(--ink-primary)] leading-none">
              Archive Entries
            </h2>

            <label className="relative block w-full md:w-80">
              <span className="sr-only">Search almanac entries</span>
              <Search className="pointer-events-none h-4 w-4 text-[var(--ink-muted)] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search Whitehall, Glenfinnan, Pensieve…"
                className="w-full rounded-full border border-[var(--border-strong)] bg-transparent pl-10 pr-4 py-2.5 text-sm text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] focus:outline-none focus:border-[var(--accent-gold)]"
              />
            </label>
          </div>

          {/* Category filter pills */}
          <div className="flex flex-wrap items-center gap-2 border-b border-[var(--border-subtle)] pb-5">
            {ALMANAC_CATEGORIES.map((cat) => {
              const active = category === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setCategory(cat.id)}
                  className={`rounded-full px-4 py-1.5 font-sans text-xs font-medium tracking-wide cursor-pointer ${
                    active
                      ? 'bg-[var(--accent-gold)] text-[#20140A]'
                      : 'border border-[var(--border-subtle)] text-[var(--ink-secondary)] hover:border-[var(--accent-gold)] hover:text-[var(--ink-primary)]'
                  }`}
                >
                  {cat.label}
                </button>
              );
            })}
          </div>

          {/* Open editorial expandable entries */}
          {filtered.length === 0 ? (
            <p className="py-12 text-center font-serif italic text-lg text-[var(--ink-muted)]">
              No volumes matched “{query}”. Try clearing the search or choosing another shelf.
            </p>
          ) : (
            <div className="divide-y divide-[var(--border-subtle)] border-b border-[var(--border-subtle)]">
              {filtered.map((entry) => {
                const isOpen = openId === entry.id;
                return (
                  <article key={entry.id} id={`almanac-${entry.id}`} className="py-6">
                    <button
                      type="button"
                      onClick={() => setOpenId(isOpen ? '' : entry.id)}
                      aria-expanded={isOpen}
                      className="w-full text-left flex items-start justify-between gap-6 cursor-pointer group"
                    >
                      <div className="space-y-1.5 min-w-0">
                        <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                          <h3 className="font-display text-2xl sm:text-3xl font-semibold text-[var(--ink-primary)] group-hover:text-[var(--house-primary)]">
                            {entry.title}
                          </h3>
                          <span className="font-sans text-xs text-[var(--accent-gold)]">
                            {entry.categoryLabel}
                          </span>
                          {entry.realWorld && (
                            <span className="font-sans text-[0.72rem] text-[var(--ink-muted)] inline-flex items-center gap-1">
                              <MapPin className="h-3 w-3 text-[var(--accent-gold)]" />
                              Real-world location
                            </span>
                          )}
                        </div>
                        <p className="font-serif text-base sm:text-lg text-[var(--ink-secondary)] leading-relaxed max-w-3xl">
                          {entry.summary}
                        </p>
                      </div>
                      <ChevronDown
                        className={`h-5 w-5 shrink-0 mt-2 text-[var(--ink-muted)] transition-transform duration-300 ${
                          isOpen ? 'rotate-180 text-[var(--accent-gold)]' : ''
                        }`}
                      />
                    </button>

                    {isOpen && (
                      <div className="mt-6 pt-6 border-t border-[var(--border-subtle)]/70 grid grid-cols-1 md:grid-cols-12 gap-8">
                        <div className="md:col-span-8 space-y-5 font-serif text-[1.08rem] leading-relaxed text-[var(--ink-secondary)]">
                          <p className="font-sans text-xs tracking-wide uppercase text-[var(--ink-muted)]">
                            {entry.eraOrLocation}
                          </p>
                          <p>{entry.details[0]}</p>
                          <p>{entry.details[1]}</p>

                          {/* Real-World Tie-In Callout */}
                          {entry.realWorld && (
                            <div className="parchment-inset px-5 py-4 space-y-1.5">
                              <p className="font-sans text-xs font-semibold uppercase tracking-[0.12em] text-[var(--accent-gold)] inline-flex items-center gap-1.5">
                                <MapPin className="h-3.5 w-3.5" /> In the Muggle World
                              </p>
                              <p className="font-display text-xl font-semibold text-[var(--ink-primary)] leading-snug">
                                {entry.realWorld.place} —{' '}
                                <span className="font-sans text-xs font-normal text-[var(--ink-muted)]">
                                  {entry.realWorld.location}
                                </span>
                              </p>
                              <p className="font-serif text-base text-[var(--ink-secondary)] leading-relaxed">
                                {entry.realWorld.note}
                              </p>
                            </div>
                          )}

                          {/* Quirks & Oddities */}
                          {entry.quirks.length > 0 && (
                            <div className="space-y-2 pt-1">
                              <h4 className="font-sans text-xs font-semibold uppercase tracking-widest text-[var(--accent-gold)]">
                                Quirks &amp; Oddities
                              </h4>
                              <ul className="space-y-2 text-base text-[var(--ink-secondary)] leading-relaxed">
                                {entry.quirks.map((quirk, idx) => (
                                  <li key={idx} className="flex items-start gap-2.5">
                                    <span className="text-[var(--accent-gold)] mt-0.5">✦</span>
                                    <span>{quirk}</span>
                                  </li>
                                ))}
                              </ul>
                            </div>
                          )}
                        </div>

                        <div className="md:col-span-4 space-y-5">
                          <div>
                            <h4 className="font-sans text-xs font-semibold uppercase tracking-widest text-[var(--accent-gold)] mb-3">
                              Key Notes
                            </h4>
                            <ul className="space-y-2 text-sm text-[var(--ink-primary)] leading-snug">
                              {entry.quickFacts.map((fact, idx) => (
                                <li key={idx} className="flex items-start gap-2">
                                  <span className="text-[var(--accent-gold)] mt-0.5">•</span>
                                  <span>{fact}</span>
                                </li>
                              ))}
                            </ul>
                          </div>

                          {entry.relatedIds.length > 0 && (
                            <div>
                              <h4 className="font-sans text-xs font-semibold uppercase tracking-widest text-[var(--ink-muted)] mb-2.5">
                                Related Entries
                              </h4>
                              <div className="flex flex-wrap gap-2">
                                {entry.relatedIds.map((rid) => {
                                  const rel = ALMANAC_ENTRIES.find((e) => e.id === rid);
                                  if (!rel) return null;
                                  return (
                                    <button
                                      key={rid}
                                      type="button"
                                      onClick={() => jumpToEntry(rid)}
                                      className="font-sans text-xs underline decoration-[var(--accent-gold)] underline-offset-4 text-[var(--ink-primary)] hover:text-[var(--house-primary)] cursor-pointer"
                                    >
                                      {rel.title}
                                    </button>
                                  );
                                })}
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                    )}
                  </article>
                );
              })}
            </div>
          )}
        </RevealOnScroll>
      </section>

      {/* 1b. Relics of the Four Founders Gallery */}
      <section className="mx-auto max-w-6xl px-5 sm:px-8 py-14 border-t border-[var(--border-subtle)]">
        <RevealOnScroll className="space-y-10">
          <div className="space-y-2">
            <h2 className="font-display text-4xl sm:text-5xl font-semibold text-[var(--ink-primary)] leading-none">
              Relics of the Four Founders
            </h2>
            <p className="font-serif text-lg text-[var(--ink-secondary)]">
              The four heirloom artefacts forged by—or for—the founders of Hogwarts. Select any relic to read its full history.
            </p>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 lg:divide-x divide-[var(--border-subtle)] border-t border-b border-[var(--border-subtle)]">
            {HOUSE_ORDER.map((hId) => {
              const meta = HOUSES[hId];
              const relic = HOUSE_DOSSIERS[hId].relic;
              return (
                <Link
                  key={hId}
                  href={`/houses/${hId}#relic`}
                  className="group py-8 px-4 sm:px-6 flex flex-col items-center text-center space-y-4 cursor-pointer"
                >
                  <div className="relative h-44 sm:h-48 w-full flex items-center justify-center">
                    <div
                      aria-hidden="true"
                      className="pointer-events-none h-32 w-32 rounded-full opacity-25 transition-opacity group-hover:opacity-45"
                      style={{ background: `radial-gradient(circle, ${meta.secondary} 0%, transparent 72%)` }}
                    />
                    <img
                      src={assetPath(relic.imagePath)}
                      alt={relic.name}
                      className="absolute h-44 sm:h-48 w-auto object-contain select-none transition-transform duration-500 ease-out group-hover:scale-[1.06] group-hover:-translate-y-1"
                      draggable={false}
                    />
                  </div>
                  <div className="space-y-1">
                    <p className="font-sans text-[0.7rem] uppercase tracking-[0.14em] text-[var(--accent-gold)]">
                      {meta.founder}
                    </p>
                    <h3 className="font-display text-xl sm:text-2xl font-semibold text-[var(--ink-primary)] group-hover:text-[var(--house-primary)] leading-snug">
                      {relic.name}
                    </h3>
                  </div>
                </Link>
              );
            })}
          </div>
        </RevealOnScroll>
      </section>

      {/* 2. Wizarding Chronology */}
      <section className="mx-auto max-w-5xl px-5 sm:px-8 py-14">
        <RevealOnScroll className="space-y-10">
          <h2 className="font-display text-4xl sm:text-5xl font-semibold text-[var(--ink-primary)] leading-none">
            Wizarding Chronology
          </h2>

          <ol className="relative border-l border-[var(--border-strong)] ml-2 sm:ml-4 space-y-10 pl-7 sm:pl-10">
            {WIZARDING_TIMELINE.map((event) => (
              <li key={event.year} className="relative">
                <span
                  aria-hidden="true"
                  className="absolute -left-[33px] sm:-left-[45px] top-1.5 h-2.5 w-2.5 rounded-full bg-[var(--accent-gold)]"
                />
                <p className="font-display text-2xl font-bold text-[var(--accent-gold)] leading-none">
                  {event.year}
                </p>
                <h3 className="font-display text-2xl font-semibold text-[var(--ink-primary)] mt-1">
                  {event.title}
                </h3>
                <p className="font-serif text-lg text-[var(--ink-secondary)] mt-1.5 max-w-2xl leading-relaxed">
                  {event.description}
                </p>
              </li>
            ))}
          </ol>
        </RevealOnScroll>
      </section>

      {/* 3. About Section with Hogwarts Crest Medallion */}
      <section
        id="about"
        className="mx-auto max-w-5xl px-5 sm:px-8 pt-12 pb-8 border-t border-[var(--border-subtle)]"
      >
        <RevealOnScroll className="grid grid-cols-1 md:grid-cols-12 gap-10">
          <div className="md:col-span-5 space-y-5">
            <div className="flex items-center gap-4">
              <img
                src={assetPath('/emblems/hogwarts-crest.png')}
                alt="Hogwarts School Baroque shield crest"
                className="h-24 w-auto shrink-0 select-none"
                draggable={false}
              />
              <h2 className="font-display text-4xl sm:text-5xl font-semibold text-[var(--ink-primary)] leading-none">
                About
              </h2>
            </div>
            <p className="font-serif text-lg text-[var(--ink-secondary)] leading-relaxed">
              The Wizarding Examinations Authority is a fan-made interactive archive built for readers who care about the small details—from bronze eagles and purple wax seals to the warming foam on a proper mug of Butterbeer.
            </p>
          </div>

          <div className="md:col-span-7 space-y-8 font-serif text-lg text-[var(--ink-secondary)] leading-relaxed">
            <div>
              <h3 className="font-display text-2xl font-semibold text-[var(--ink-primary)] mb-2">
                What Lives Here
              </h3>
              <p>
                Sit forty-five Ordinary Wizarding Level questions across all seven Hogwarts subjects, untangle rumours in the Quick-Quotes Quill, test your memory on memorable lines, track the House Cup across the four hourglasses, explore all four Houses in detail, try home Butterbeer recipes and crafts, and download holographic Hogwarts Express tickets and O.W.L. results parchments.
              </p>
            </div>

            <div>
              <h3 className="font-display text-2xl font-semibold text-[var(--ink-primary)] mb-2">
                House Points &amp; Saving
              </h3>
              <p>
                Every exam score, Eagle Knocker riddle, and caught Golden Snitch records points directly to your chosen House. Progress is saved automatically right in your browser with zero login required—and if connected to a Supabase project, scores sync seamlessly across the Great Hall ledger.
              </p>
            </div>

            <div className="pt-4 border-t border-[var(--border-subtle)] space-y-3 text-xs font-sans text-[var(--ink-muted)] leading-relaxed">
              <p className="inline-flex items-start gap-1.5">
                <Sparkles className="h-3.5 w-3.5 text-[var(--accent-gold)] shrink-0 mt-0.5" />
                <span>
                  Unofficial non-commercial fan project. All wizarding characters and world elements belong to their respective owners.
                </span>
              </p>
              <p>
                Landmark hero photography via Wikimedia Commons: Duke Humfrey’s Library, Bodleian Library by Diliff (CC BY-SA 3.0); Gloucester Cathedral Cloisters (CC BY-SA 4.0); Leadenhall Market (CC BY-SA 4.0); Glenfinnan Viaduct &amp; Durham Cathedral Cloisters (Wikimedia Commons).
              </p>
              <div>
                <Link
                  href="/trunk"
                  className="underline decoration-[var(--accent-gold)] underline-offset-4 text-[var(--ink-primary)] hover:text-[var(--house-primary)] whitespace-nowrap"
                >
                  Visit your Trunk
                </Link>
              </div>
            </div>
          </div>
        </RevealOnScroll>
      </section>
    </div>
  );
}
