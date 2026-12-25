'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowRight, ChevronDown, Trophy } from 'lucide-react';
import { useWizarding } from '@/context/WizardingContext';
import { HOUSES, HOUSE_ORDER } from '@/data/inUniverse';
import { HouseHourglasses } from '@/components/HouseHourglasses';
import { HouseCrest } from '@/components/HouseCrest';
import { PageHero } from '@/components/PageHero';
import { RevealOnScroll } from '@/components/RevealOnScroll';
import { KineticRibbon } from '@/components/KineticRibbon';
import { MagneticButton } from '@/components/MagneticButton';

const EXAM_INDEX = [
  {
    num: 'I',
    href: '/exams',
    title: 'O.W.L.s Examination Hall',
    subtitle: '45 verified questions across all seven subjects, graded O through T with exact book & chapter citations.',
    meta: '7 subjects • Strict Book Canon toggle',
  },
  {
    num: 'II',
    href: '/skeeter',
    title: 'Quick-Quotes Quill',
    subtitle: 'Separate authentic canon from Rita Skeeter’s fabrications and popular film-vs-book myths.',
    meta: '16 fact-checks • Rapid streak',
  },
  {
    num: 'III',
    href: '/quotes',
    title: 'Who Said It?',
    subtitle: 'From Phineas Nigellus and Peeves to Newt Scamander and Luna Lovegood—identify the voice behind each line.',
    meta: '14 quotes • Multi-canon',
  },
  {
    num: 'IV',
    href: '/apothecary',
    title: 'Three Broomsticks & Crafts',
    subtitle: 'Brew hot or cold Butterbeer at home, bake Mrs. Weasley’s treacle tart, craft props, and search the spellbook.',
    meta: 'Recipes • DIY • Spellbook',
  },
];

export default function GreatHallPage() {
  const { profile, houseTotals, ledger, setKnockerDialogOpen, openMap, supabaseEnabled } =
    useWizarding();
  const houseMeta = HOUSES[profile.house];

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
        subtitle="A canon-verified wizarding archive for fans who know Ravenclaw’s bronze eagle, Dobby’s Gillyweed, and how to brew a proper mug of Butterbeer."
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

        <div className="mt-10 pt-5 border-t border-[#F6ECD6]/20 flex flex-wrap items-center justify-between gap-4 text-xs font-sans text-[#F6ECD6]/80">
          <div className="flex flex-wrap items-center gap-x-5 gap-y-1">
            <span>
              {profile.sorted ? `${houseMeta.name} • ${houseMeta.colorsLabel}` : 'Unassigned First-Year'}
            </span>
            <span className="tabular-nums">{profile.housePoints} House points</span>
            <span>
              {Object.values(profile.bestGrades).filter((g) => g === 'O' || g === 'E' || g === 'A').length} / 7 O.W.L.s passed
            </span>
          </div>

          <div className="flex items-center gap-5">
            <button
              type="button"
              onClick={() => setKnockerDialogOpen(true)}
              className="underline decoration-[#E3B85A]/70 underline-offset-4 hover:text-white cursor-pointer"
            >
              Eagle Knocker riddle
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
        </div>
      </PageHero>

      {/* 2. Open House Cup Hourglass Alcove */}
      <section className="mx-auto max-w-6xl px-5 sm:px-8 pt-20 pb-16">
        <RevealOnScroll className="space-y-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="space-y-2">
              <h2 className="font-display text-4xl sm:text-5xl font-semibold text-[var(--ink-primary)] leading-none">
                The House Cup
              </h2>
              <p className="font-serif text-lg text-[var(--ink-secondary)]">
                Every exam, myth exposed, quote, riddle, and Golden Snitch fills the glass below.
              </p>
            </div>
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

      {/* 4. Bespoke Book-Canon Heraldry Strip */}
      <section className="mx-auto max-w-6xl px-5 sm:px-8 pt-20 pb-12">
        <RevealOnScroll className="space-y-10">
          <div className="max-w-2xl space-y-2">
            <h2 className="font-display text-4xl sm:text-5xl font-semibold text-[var(--ink-primary)] leading-none">
              Original Book-Canon Heraldry
            </h2>
            <p className="font-serif text-lg text-[var(--ink-secondary)]">
              Illustrated from the novels rather than film merchandise—note Ravenclaw’s burnished bronze eagle on royal blue.
            </p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 sm:gap-10">
            {HOUSE_ORDER.map((hId) => {
              const meta = HOUSES[hId];
              return (
                <div key={hId} className="group flex flex-col items-center text-center space-y-3">
                  <div className="transition-transform duration-500 ease-out group-hover:scale-[1.06] group-hover:-translate-y-1">
                    <HouseCrest house={hId} size={136} />
                  </div>
                  <div>
                    <h3 className="font-display text-2xl font-bold text-[var(--ink-primary)]">
                      {meta.name}
                    </h3>
                    <p className="font-sans text-xs text-[var(--ink-muted)] mt-0.5">
                      {meta.colorsLabel} • {meta.animal}
                    </p>
                  </div>
                </div>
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
                <div className="relative z-10 md:col-span-2 flex md:flex-col md:items-end justify-between gap-2 text-right">
                  <span className="font-sans text-xs text-[var(--ink-muted)]">{item.meta}</span>
                  <span className="inline-flex items-center gap-1 font-sans text-sm font-semibold text-[var(--house-primary)] transition-transform group-hover:translate-x-1">
                    Enter <ArrowRight className="h-3.5 w-3.5" />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </RevealOnScroll>
      </section>

      {/* 6. Mid-Page Full-Bleed Parallax Express Window */}
      <div className="mt-14">
        <PageHero
          variant="window"
          align="center"
          imageSrc="/art/hero-express-viaduct.jpg"
          imageAlt="Crimson steam locomotive crossing a misty Scottish stone viaduct at twilight"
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

      {/* 7. Open Archival Dispatch Ledger */}
      <section className="mx-auto max-w-6xl px-5 sm:px-8 pt-16 pb-4">
        <RevealOnScroll className="space-y-6">
          <div className="flex flex-wrap items-baseline justify-between gap-3">
            <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[var(--ink-primary)]">
              Great Hall Dispatch
            </h2>
            <span className="font-sans text-xs text-[var(--ink-muted)]">
              {supabaseEnabled ? 'Live via Supabase Realtime' : 'Local archive ledger'}
            </span>
          </div>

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
