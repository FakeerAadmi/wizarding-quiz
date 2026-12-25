'use client';

import React, { useMemo, useState } from 'react';
import { SKEETER_STATEMENTS } from '@/data/skeeter';
import type { CanonSource } from '@/data/types';
import { useWizarding } from '@/context/WizardingContext';
import { CanonBadge, CanonFilterBar } from '@/components/CanonFilterBar';
import { PageHero } from '@/components/PageHero';
import { PageLoreSection } from '@/components/PageLoreSection';
import { playChime } from '@/lib/soundscape';
import { Feather, Check, X, RotateCcw } from 'lucide-react';

const ALL_SOURCES: CanonSource[] = ['book', 'film', 'pottermore', 'hogwarts-legacy', 'fantastic-beasts'];

export default function SkeeterPage() {
  const { awardPoints, soundEnabled, pushToast } = useWizarding();

  const [strictBookOnly, setStrictBookOnly] = useState(false);
  const [enabledSources, setEnabledSources] = useState<CanonSource[]>(ALL_SOURCES);
  const [idx, setIdx] = useState(0);
  const [guess, setGuess] = useState<boolean | null>(null);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [finished, setFinished] = useState(false);
  const [awarded, setAwarded] = useState(0);

  const deck = useMemo(() => {
    const sources = strictBookOnly ? (['book'] as CanonSource[]) : enabledSources;
    return SKEETER_STATEMENTS.filter((s) => sources.includes(s.canonSource));
  }, [enabledSources, strictBookOnly]);

  const reset = () => {
    setIdx(0);
    setGuess(null);
    setScore(0);
    setStreak(0);
    setFinished(false);
    setAwarded(0);
  };

  const toggleSource = (src: CanonSource) => {
    setEnabledSources((prev) =>
      prev.includes(src)
        ? prev.length > 1
          ? prev.filter((s) => s !== src)
          : prev
        : [...prev, src]
    );
    reset();
  };

  const current = deck[Math.min(idx, Math.max(deck.length - 1, 0))];

  const answer = (claimedCanon: boolean) => {
    if (guess !== null || !current) return;
    setGuess(claimedCanon);
    if (claimedCanon === current.isCanonFact) {
      setScore((s) => s + 1);
      setStreak((st) => st + 1);
      playChime(soundEnabled, 'correct');
    } else {
      setStreak(0);
      playChime(soundEnabled, 'wrong');
    }
  };

  const next = async () => {
    if (idx + 1 < deck.length) {
      setIdx(idx + 1);
      setGuess(null);
      return;
    }
    const pts = score * 8 + streak * 3;
    const earned = await awardPoints({
      points: pts,
      reason: `Fact-checked ${score}/${deck.length} Quick-Quotes Quill claims`,
      sourceKind: 'skeeter',
      score,
      total: deck.length,
    });
    setAwarded(earned);
    setFinished(true);
    pushToast(`+${earned} House Points!`, 'Rita Skeeter’s ink bottle has been confiscated.', 'gold');
  };

  return (
    <div>
      <PageHero
        variant="compact"
        imageSrc="/art/hero-leadenhall.jpg"
        imageAlt="Victorian glass-roofed arcade of Leadenhall Market in London"
        title="Quick-Quotes Quill"
        subtitle="Audit sensational claims and expose where Rita Skeeter—and Hollywood—rewrote the books."
      />

      <div className="mx-auto max-w-3xl px-5 sm:px-8 pt-10 space-y-8">
        <CanonFilterBar
          strictBookOnly={strictBookOnly}
          onToggleStrict={(v) => {
            setStrictBookOnly(v);
            reset();
          }}
          enabledSources={enabledSources}
          onToggleSource={toggleSource}
        />

        {finished ? (
          <div className="folio-sheet px-8 py-10 text-center space-y-5">
            <Feather className="h-10 w-10 mx-auto text-[var(--accent-gold)]" />
            <h2 className="font-display text-3xl font-bold text-[var(--ink-primary)]">
              Edition Fact-Checked
            </h2>
            <p className="text-xl text-[var(--ink-secondary)]">
              You judged <strong>{score}</strong> of <strong>{deck.length}</strong> claims accurately and earned{' '}
              <strong className="text-[var(--accent-gold)]">+{awarded} House Points</strong>.
            </p>
            <button type="button" onClick={reset} className="btn-crimson rounded-full px-6 py-2.5 text-sm inline-flex items-center gap-2 cursor-pointer">
              <RotateCcw className="h-4 w-4" /> Fact-Check Again
            </button>
          </div>
        ) : current ? (
          <article className="folio-sheet px-6 sm:px-10 py-8 sm:py-10 space-y-7">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-sans text-[var(--ink-muted)]">
              <div className="flex items-center gap-2">
                <CanonBadge source={current.canonSource} />
                <span>Claim {idx + 1} of {deck.length}</span>
              </div>
              <span>Score: {score} {streak >= 2 ? `• ${streak} streak` : ''}</span>
            </div>

            <blockquote className="font-display text-2xl sm:text-4xl italic font-medium leading-snug text-[var(--ink-primary)]">
              “{current.statement}”
            </blockquote>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
              <button
                type="button"
                disabled={guess !== null}
                onClick={() => answer(true)}
                className={`rounded-full border px-5 py-3.5 font-sans font-semibold text-sm flex items-center justify-center gap-2 cursor-pointer transition-colors ${
                  guess !== null && current.isCanonFact
                    ? 'border-emerald-700 bg-emerald-500/14'
                    : guess === true && !current.isCanonFact
                    ? 'border-red-700 bg-red-500/14'
                    : 'border-[var(--border-strong)] hover:bg-[var(--accent-gold-soft)]'
                }`}
              >
                <Check className="h-4 w-4" /> Genuine Canon Fact
              </button>

              <button
                type="button"
                disabled={guess !== null}
                onClick={() => answer(false)}
                className={`rounded-full border px-5 py-3.5 font-sans font-semibold text-sm flex items-center justify-center gap-2 cursor-pointer transition-colors ${
                  guess !== null && !current.isCanonFact
                    ? 'border-emerald-700 bg-emerald-500/14'
                    : guess === false && current.isCanonFact
                    ? 'border-red-700 bg-red-500/14'
                    : 'border-[var(--border-strong)] hover:bg-[var(--accent-gold-soft)]'
                }`}
              >
                <X className="h-4 w-4" /> Rita’s Quick-Quotes Quill
              </button>
            </div>

            {guess !== null && (
              <div className="parchment-inset px-5 py-4 space-y-1.5">
                <p className="font-sans text-sm font-semibold text-[var(--ink-primary)]">
                  {guess === current.isCanonFact
                    ? current.isCanonFact
                      ? 'Spot on — genuine canon!'
                      : 'Caught! Pure Quick-Quotes embellishment.'
                    : current.isCanonFact
                    ? 'Surprisingly, this one is genuine canon!'
                    : 'Tricked by the acid-green quill!'}
                </p>
                <p className="text-base text-[var(--ink-secondary)]">{current.explanation}</p>
                <p className="font-sans text-xs italic text-[var(--ink-muted)]">Source: {current.citation}</p>
              </div>
            )}

            {guess !== null && (
              <div className="flex justify-end">
                <button type="button" onClick={next} className="btn-crimson rounded-full px-6 py-2.5 text-sm cursor-pointer">
                  {idx + 1 < deck.length ? 'Next Claim' : 'Finish Audit'}
                </button>
              </div>
            )}
          </article>
        ) : null}
      </div>

      <PageLoreSection
        title="About the Quick-Quotes Quill"
        intro="A long, pointed, acid-green quill favored by Daily Prophet correspondent Rita Skeeter. Once sucked briefly, it races across parchment turning dry truth into breathless scandal."
        facts={[
          {
            label: 'Unregistered Animagus',
            text: 'Rita Skeeter secretly transformed into a tiny black beetle with glasses-shaped markings around her eyes to eavesdrop on private conversations.',
          },
          {
            label: 'The Jar Incident',
            text: 'Hermione Granger trapped Rita inside an unbreakable glass jar lined with twigs and threatened to expose her unless she stopped writing for a year.',
          },
          {
            label: 'The Quibbler Rival',
            text: 'While the Prophet chases sensational headlines, Xenophilius Lovegood’s Quibbler famously prints Crumple-Horned Snorkack sightings alongside uncomfortable truths.',
          },
          {
            label: 'Real-World Counterpart',
            text: 'Pictured above: London’s ornate Victorian Leadenhall Market, whose Bull’s Head Passage blue door served as the Leaky Cauldron entrance.',
          },
        ]}
      />
    </div>
  );
}
