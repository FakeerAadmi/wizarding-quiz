'use client';

import React, { useMemo, useState } from 'react';
import { HOUSES, HOUSE_ORDER } from '@/data/inUniverse';
import type { HouseId } from '@/data/types';
import { useWizarding } from '@/context/WizardingContext';
import { HouseHourglasses } from '@/components/HouseHourglasses';
import { HouseCrest } from '@/components/HouseCrest';
import { PageHero } from '@/components/PageHero';
import { PageLoreSection } from '@/components/PageLoreSection';
import { RevealOnScroll } from '@/components/RevealOnScroll';

export default function HouseCupPage() {
  const { houseTotals, leaderboard, ledger, profile } = useWizarding();
  const [filterHouse, setFilterHouse] = useState<HouseId | 'all'>('all');

  const leader = [...HOUSE_ORDER].sort((a, b) => houseTotals[b] - houseTotals[a])[0];
  const filteredRows = useMemo(
    () => (filterHouse === 'all' ? leaderboard : leaderboard.filter((r) => r.house === filterHouse)),
    [filterHouse, leaderboard]
  );

  return (
    <div>
      <PageHero
        variant="compact"
        imageSrc="/art/hero-gloucester-cloisters.jpg"
        imageAlt="Medieval fan-vaulted stone cloisters of Gloucester Cathedral"
        title="The House Cup Hall"
        subtitle={`${HOUSES[leader].name} leads with ${houseTotals[leader].toLocaleString()} points.`}
      />

      <div className="mx-auto max-w-6xl px-5 sm:px-8 pt-12 space-y-16">
        <HouseHourglasses totals={houseTotals} activeHouse={profile.sorted ? profile.house : undefined} />

        <RevealOnScroll className="grid grid-cols-1 lg:grid-cols-12 gap-12">
          {/* Open Leaderboard Table */}
          <section className="lg:col-span-7 space-y-5">
            <div className="flex flex-wrap items-baseline justify-between gap-3">
              <h2 className="font-display text-3xl font-semibold text-[var(--ink-primary)]">
                Top Witches &amp; Wizards
              </h2>
              <div className="flex flex-wrap gap-3 text-xs font-sans">
                {(['all', ...HOUSE_ORDER] as const).map((h) => (
                  <button
                    key={h}
                    type="button"
                    onClick={() => setFilterHouse(h)}
                    className={`pb-0.5 border-b cursor-pointer transition-colors ${
                      filterHouse === h
                        ? 'border-[var(--house-primary)] text-[var(--ink-primary)] font-semibold'
                        : 'border-transparent text-[var(--ink-muted)] hover:text-[var(--ink-primary)]'
                    }`}
                  >
                    {h === 'all' ? 'All' : HOUSES[h].name}
                  </button>
                ))}
              </div>
            </div>

            <div className="overflow-x-auto border-t border-[var(--border-subtle)]">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[var(--border-subtle)] font-sans text-xs text-[var(--ink-muted)]">
                    <th className="py-3 pr-2">#</th>
                    <th className="py-3 pr-3">Wizard</th>
                    <th className="py-3 pr-3 hidden sm:table-cell">House</th>
                    <th className="py-3 text-right">Points</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-subtle)]">
                  {filteredRows.map((row, idx) => (
                    <tr
                      key={row.id}
                      className={row.isCurrentUser ? 'bg-[var(--house-tint)] font-semibold' : ''}
                    >
                      <td className="py-3 pr-2 font-display italic text-lg tabular-nums text-[var(--ink-muted)]">
                        {idx + 1}
                      </td>
                      <td className="py-3 pr-3">
                        <div className="flex items-center gap-2.5">
                          <HouseCrest house={row.house} size={22} className="shrink-0" />
                          <span className="font-serif text-lg text-[var(--ink-primary)]">
                            {row.wizardName}
                            {row.isCurrentUser && (
                              <span className="ml-1.5 font-sans text-[0.68rem] text-[var(--accent-gold)]">
                                (You)
                              </span>
                            )}
                          </span>
                        </div>
                      </td>
                      <td className="py-3 pr-3 font-sans text-xs text-[var(--ink-muted)] hidden sm:table-cell">
                        {HOUSES[row.house].name}
                      </td>
                      <td className="py-3 text-right font-display font-bold text-xl tabular-nums text-[var(--ink-primary)]">
                        {row.housePoints.toLocaleString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {/* Open Points Ledger */}
          <section className="lg:col-span-5 space-y-5">
            <h2 className="font-display text-3xl font-semibold text-[var(--ink-primary)]">
              Recent Ledger
            </h2>
            <ul className="divide-y divide-[var(--border-subtle)] border-t border-[var(--border-subtle)] max-h-[460px] overflow-y-auto pr-1">
              {ledger.map((entry) => (
                <li key={entry.id} className="py-3.5 flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="font-serif text-base text-[var(--ink-primary)] leading-snug">
                      <strong>{entry.wizardName}</strong> — {entry.reason}
                    </p>
                    <p className="font-sans text-[0.7rem] text-[var(--ink-muted)] mt-0.5">
                      {HOUSES[entry.house].name}
                    </p>
                  </div>
                  <span className="font-display font-bold text-lg tabular-nums text-[var(--accent-gold)] shrink-0">
                    +{entry.points}
                  </span>
                </li>
              ))}
            </ul>
          </section>
        </RevealOnScroll>
      </div>

      <PageLoreSection
        title="About the House Cup"
        intro="Awarded at the Leaving Feast every June, the House Cup honours whichever of Hogwarts’ four Houses earns the highest point tally across academics, courage, and Quidditch."
        facts={[
          {
            label: 'Entrance Hall Hourglasses',
            text: 'Four giant enchanted hourglasses measure points instantaneously using rubies (Gryffindor), sapphires (Ravenclaw), yellow diamonds (Hufflepuff), and emeralds (Slytherin).',
          },
          {
            label: 'Prefect Authority',
            text: 'Ordinary prefects may deduct points from classmates—except other prefects—a loophole that briefly rattled Hermione in fifth year.',
          },
          {
            label: 'The 1992 Turnaround',
            text: 'Slytherin held a six-year winning streak until Dumbledore’s last-minute points to Harry, Ron, Hermione, and Neville tipped the Cup to Gryffindor.',
          },
          {
            label: 'Real-World Counterpart',
            text: 'The house-point tradition mirrors British boarding-school systems where academic diligence and sportsmanship feed a shared annual trophy.',
          },
        ]}
      />
    </div>
  );
}
