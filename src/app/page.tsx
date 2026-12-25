'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowRight, ChevronDown, Trophy } from 'lucide-react';
import { useWizarding } from '@/context/WizardingContext';
import { HOUSES, HOUSE_ORDER } from '@/data/inUniverse';
import { HouseHourglasses } from '@/components/HouseHourglasses';
import { HouseCrest } from '@/components/HouseCrest';
import { PageHero } from '@/components/PageHero';
import { PageLoreSection } from '@/components/PageLoreSection';
import { RevealOnScroll } from '@/components/RevealOnScroll';
import { KineticRibbon } from '@/components/KineticRibbon';
import { MagneticButton } from '@/components/MagneticButton';
import { assetPath } from '@/lib/assetPath';

const EXAM_INDEX = [
  {
    num: 'I',
    href: '/exams',
    title: 'O.W.L.s Examination Hall',
    subtitle: 'Forty-five questions across all seven Hogwarts subjects, graded O through T.',
  },
  {
    num: 'II',
    href: '/skeeter',
    title: 'Quick-Quotes Quill',
    subtitle: 'Separate fact from Rita Skeeter’s fabrications and wizarding rumours.',
  },
  {
    num: 'III',
    href: '/quotes',
    title: 'Who Said It?',
    subtitle: 'Identify the speaker behind iconic lines across the novels and expanded lore.',
  },
  {
    num: 'IV',
    href: '/apothecary',
    title: 'Three Broomsticks & Crafts',
    subtitle: 'Brew Butterbeer at home, bake treacle tart, craft props, and browse the spellbook.',
  },
  {
    num: 'V',
    href: '/almanac',
    title: 'Wizarding Almanac & About',
    subtitle: 'Searchable encyclopedia of Hogwarts, founders, artefacts, creatures, and chronology.',
  },
];

export default function GreatHallPage() {
  const { profile, houseTotals, ledger, setKnockerDialogOpen, openMap } =
    useWizarding();

  const handleRowPointer = (e: React.PointerEvent<HTMLAnchorElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty('--row-x', `${e.clientX - rect.left}px`);
    e.currentTarget.style.setProperty('--row-y', `${e.clientY - rect.top}px`);
  };

  return (
    <div>
      {/* 1. Full-Bleed Dual-Parallax Hero */}
      <PageHero
        variant="home"
        imageSrc="/art/hero-great-hall.jpg"
        imageAlt="Candlelit gothic Great Hall ceiling under an enchanted twilight sky"
        title={profile.sorted ? `Welcome back, ${profile.wizardName}` : 'Enter the Great Hall'}
        subtitle="Test your knowledge across the halls of Hogwarts, earn points for your House, and brew a warm tankard of Butterbeer at home."
      >
        <div className="flex flex-wrap items-center gap-3.5">
          <MagneticButton>
            <Link
              href="/exams"
              data-spell-spark
              className="btn-hero-primary rounded-full px-7 py-3.5 text-sm inline-flex items-center gap-2"
            >
              Sit an O.W.L. Exam <ArrowRight className="h-4 w-4" />
            </Link>
          </MagneticButton>
          <MagneticButton strength={3}>
            <Link
              href="/apothecary"
              className="btn-hero-ghost rounded-full px-6 py-3.5 text-sm inline-flex items-center gap-2"
            >
              Brew Butterbeer
            </Link>
          </MagneticButton>
        </div>

        <div className="mt-10 pt-5 border-t border-[#F6ECD6]/20 flex items-center justify-end gap-6 text-xs font-sans text-[#F6ECD6]/80">
          <button
            type="button"
            onClick={() => setKnockerDialogOpen(true)}
            className="underline decoration-[#E3B85A]/70 underline-offset-4 hover:text-white cursor-pointer"
          >
            Eagle Knocker
          </button>
          <button
            type="button"
            onClick={openMap}
            className="underline decoration-[#E3B85A]/70 underline-offset-4 hover:text-white cursor-pointer"
          >
            Marauder’s Map
          </button>
          <ChevronDown className="h-4 w-4 scroll-bob hidden sm:block" aria-hidden="true" />
        </div>
      </PageHero>

      {/* 2. Open House Cup Hourglass Alcove */}
      <section className="mx-auto max-w-6xl px-5 sm:px-8 pt-20 pb-16">
        <RevealOnScroll className="space-y-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <h2 className="font-display text-4xl sm:text-5xl font-semibold text-[var(--ink-primary)] leading-none">
              The House Cup
            </h2>
            <Link
              href="/house-cup"
              className="font-sans text-sm font-medium text-[var(--accent-crimson)] inline-flex items-center gap-1.5 hover:underline underline-offset-4"
            >
              Full standings <Trophy className="h-3.5 w-3.5" />
            </Link>
          </div>

          <HouseHourglasses
            totals={houseTotals}
            activeHouse={profile.sorted ? profile.house : undefined}
          />
        </RevealOnScroll>
      </section>

      {/* 3. Web3-Grade Counter-Scrolling Kinetic Typography Ribbon */}
      <KineticRibbon />

      {/* 4. The Four Houses (clickable dossiers) + Hogwarts Crest Medallion */}
      <section className="mx-auto max-w-6xl px-5 sm:px-8 pt-20 pb-12">
        <RevealOnScroll className="space-y-10">
          <div className="flex flex-wrap items-center justify-between gap-6">
            <div className="space-y-2">
              <h2 className="font-display text-4xl sm:text-5xl font-semibold text-[var(--ink-primary)] leading-none">
                The Four Houses
              </h2>
              <p className="font-serif text-lg text-[var(--ink-secondary)]">
                Select any House to explore its founder, centuries-long history, common room, notable alumni, and quirks.
              </p>
            </div>
            <div className="flex items-center gap-3.5 shrink-0">
              <span
                className="relative inline-flex w-16 h-16 items-center justify-center rounded-full overflow-hidden shrink-0"
                style={{ boxShadow: '0 10px 26px -8px rgba(0,0,0,0.48), inset 0 0 0 1px rgba(244,218,138,0.45)' }}
                title="Hogwarts Crest — Lion, Serpent, Eagle & Badger around H"
              >
                <img
                  src={assetPath('/emblems/hogwarts-crest.jpg')}
                  alt="Hogwarts School crest medallion featuring the lion, serpent, eagle, and badger surrounding a gold H"
                  className="w-full h-full object-cover scale-[1.39]"
                  draggable={false}
                />
              </span>
              <div className="text-left">
                <p className="font-display text-xl font-semibold text-[var(--ink-primary)] leading-none">
                  Hogwarts
                </p>
                <p className="font-serif italic text-xs text-[var(--ink-muted)] mt-1">
                  Draco Dormiens Nunquam Titillandus
                </p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 sm:gap-10">
            {HOUSE_ORDER.map((hId) => {
              const meta = HOUSES[hId];
              return (
                <Link
                  key={hId}
                  href={`/houses/${hId}`}
                  className="group flex flex-col items-center text-center space-y-3 cursor-pointer"
                >
                  <div className="transition-transform duration-500 ease-out group-hover:scale-[1.06] group-hover:-translate-y-1">
                    <HouseCrest house={hId} size={136} />
                  </div>
                  <h3 className="font-display text-2xl font-bold text-[var(--ink-primary)] group-hover:text-[var(--house-primary)]">
                    {meta.name}
                  </h3>
                  <span className="font-sans text-xs text-[var(--accent-gold)] opacity-80 group-hover:opacity-100 inline-flex items-center gap-1">
                    Read history <ArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-0.5" />
                  </span>
                </Link>
              );
            })}
          </div>
        </RevealOnScroll>
      </section>

      {/* 5. Editorial Examination & Apothecary Index (Cursor-tracked spotlight rows!) */}
      <section className="mx-auto max-w-6xl px-5 sm:px-8 py-12">
        <RevealOnScroll className="space-y-4">
          <h2 className="font-display text-4xl sm:text-5xl font-semibold text-[var(--ink-primary)] pb-4">
            Choose Your Trial
          </h2>

          <div className="divide-y divide-[var(--border-subtle)] border-t border-b border-[var(--border-subtle)]">
            {EXAM_INDEX.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                data-spell-spark
                onPointerMove={handleRowPointer}
                className="spotlight-row group grid grid-cols-1 md:grid-cols-12 gap-3 md:gap-6 items-baseline py-8 px-3 -mx-3 transition-colors"
              >
                <span className="relative z-10 md:col-span-1 font-display italic text-2xl text-[var(--accent-gold)]">
                  {item.num}
                </span>
                <h3 className="relative z-10 md:col-span-4 font-display text-3xl sm:text-4xl font-semibold text-[var(--ink-primary)] leading-tight group-hover:text-[var(--house-primary)] transition-colors">
                  {item.title}
                </h3>
                <p className="relative z-10 md:col-span-5 font-serif text-lg text-[var(--ink-secondary)] leading-relaxed">
                  {item.subtitle}
                </p>
                <div className="relative z-10 md:col-span-2 flex md:justify-end">
                  <span className="inline-flex items-center gap-1 font-sans text-sm font-semibold text-[var(--house-primary)] transition-transform group-hover:translate-x-1">
                    Enter <ArrowRight className="h-3.5 w-3.5" />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </RevealOnScroll>
      </section>

      {/* 6. Mid-Page Full-Bleed Real-Photo Parallax Window (Glenfinnan Viaduct) */}
      <div className="mt-14">
        <PageHero
          variant="window"
          align="center"
          imageSrc="/art/hero-glenfinnan.jpg"
          imagePosition="object-[50%_16%]"
          imageAlt="The crimson Jacobite steam train crossing the curved stone arches of Glenfinnan Viaduct in the Scottish Highlands"
          title="“It is our choices, Harry, that show what we truly are, far more than our abilities.”"
          subtitle="Chamber of Secrets, Chapter 18 — Albus Dumbledore"
        >
          <div className="flex justify-center">
            <Link
              href="/trunk"
              className="btn-hero-ghost rounded-full px-6 py-2.5 text-sm inline-flex items-center gap-2"
            >
              Claim your Hogwarts Express ticket <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </PageHero>
      </div>

      {/* 6b. About the Great Hall */}
      <PageLoreSection
        title="About the Great Hall"
        intro="Modeled on the cavernous dining halls of medieval Oxford colleges, the Great Hall serves as Hogwarts’ communal heart—hosting the Sorting Ceremony, daily Owl Post, O.W.L. exams, and every end-of-year feast."
        facts={[
          {
            label: 'Enchanted Ceiling',
            text: 'Bewitched to mirror the exact weather outside—clear stars, thunderclouds, or falling snow—as noted in Hogwarts: A History.',
          },
          {
            label: 'Floating Candles',
            text: 'Hundreds of wax candles drift silently above four long oak House tables and the raised High Table for staff.',
          },
          {
            label: 'The Kitchens Below',
            text: 'Directly beneath the flagstones sits an identical hall where over a hundred house-elves send dishes straight up through the floor.',
          },
          {
            label: 'Real-World Counterpart',
            text: 'The films’ Great Hall set was directly inspired by Christ Church Hall in Oxford, founded in 1546.',
          },
        ]}
      />

      {/* 7. Open Archival Dispatch Ledger */}
      <section className="mx-auto max-w-6xl px-5 sm:px-8 pt-16 pb-4">
        <RevealOnScroll className="space-y-6">
          <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[var(--ink-primary)]">
            Great Hall Dispatch
          </h2>

          <ul className="divide-y divide-[var(--border-subtle)] border-t border-b border-[var(--border-subtle)]">
            {ledger.slice(0, 6).map((entry) => (
              <li
                key={entry.id}
                className="py-4 flex items-center justify-between gap-4"
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <HouseCrest house={entry.house} size={26} className="shrink-0" />
                  <p className="text-base sm:text-lg text-[var(--ink-primary)] truncate">
                    <span className="font-semibold">{entry.wizardName}</span>{' '}
                    <span className="text-[var(--ink-secondary)]">— {entry.reason}</span>
                  </p>
                </div>
                <span className="font-display font-bold text-xl tabular-nums text-[var(--accent-gold)] shrink-0">
                  +{entry.points}
                </span>
              </li>
            ))}
          </ul>
        </RevealOnScroll>
      </section>
    </div>
  );
}
