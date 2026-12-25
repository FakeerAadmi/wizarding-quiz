'use client';

import React, { useMemo, useState } from 'react';
import { QUOTE_QUESTIONS } from '@/data/quotes';
import type { CanonSource } from '@/data/types';
import { useWizarding } from '@/context/WizardingContext';
import { CanonBadge, CanonFilterBar } from '@/components/CanonFilterBar';
import { PageHero } from '@/components/PageHero';
import { PageLoreSection } from '@/components/PageLoreSection';
import { playChime } from '@/lib/soundscape';
import { MessageSquareQuote, CheckCircle2, XCircle, RotateCcw } from 'lucide-react';

const ALL_SOURCES: CanonSource[] = ['book', 'film', 'pottermore', 'hogwarts-legacy', 'fantastic-beasts'];

export default function QuotesPage() {
  const { awardPoints, soundEnabled, pushToast } = useWizarding();

  const [strictBookOnly, setStrictBookOnly] = useState(false);
  const [enabledSources, setEnabledSources] = useState<CanonSource[]>(ALL_SOURCES);
  const [idx, setIdx] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);
  const [awarded, setAwarded] = useState(0);

  const deck = useMemo(() => {
    const sources = strictBookOnly ? (['book'] as CanonSource[]) : enabledSources;
    return QUOTE_QUESTIONS.filter((q) => sources.includes(q.canonSource));
  }, [enabledSources, strictBookOnly]);

  const reset = () => {
    setIdx(0);
    setSelected(null);
    setScore(0);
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

  const choose = (optIdx: number) => {
    if (selected !== null || !current) return;
    setSelected(optIdx);
    if (optIdx === current.correctIndex) {
      setScore((s) => s + 1);
      playChime(soundEnabled, 'correct');
    } else {
      playChime(soundEnabled, 'wrong');
    }
  };

  const next = async () => {
    if (idx + 1 < deck.length) {
      setIdx(idx + 1);
      setSelected(null);
      return;
    }
    const pts = score * 9;
    const earned = await awardPoints({
      points: pts,
      reason: `Identified ${score}/${deck.length} wizarding quotations`,
      sourceKind: 'quotes',
      score,
      total: deck.length,
    });
    setAwarded(earned);
    setFinished(true);
    pushToast(`+${earned} House Points!`, 'Your ear for wizarding voices is remarkable.', 'house');
  };

  return (
    <div>
      <PageHero
        variant="compact"
        imageSrc="/art/hero-gloucester-cloisters.jpg"
        imageAlt="Medieval fan-vaulted stone cloisters of Gloucester Cathedral"
        title="Who Said It?"
        subtitle="Test your ear for the voices of Hogwarts, Diagon Alley, the Forbidden Forest, and beyond."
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
            <MessageSquareQuote className="h-10 w-10 mx-auto text-[var(--accent-gold)]" />
            <h2 className="font-display text-3xl font-bold text-[var(--ink-primary)]">Roll Complete</h2>
            <p className="text-xl text-[var(--ink-secondary)]">
              You recognized <strong>{score}</strong> of <strong>{deck.length}</strong> speakers and earned{' '}
              <strong className="text-[var(--accent-gold)]">+{awarded} House Points</strong>.
            </p>
            <button type="button" onClick={reset} className="btn-crimson rounded-full px-6 py-2.5 text-sm inline-flex items-center gap-2 cursor-pointer">
              <RotateCcw className="h-4 w-4" /> Play Again
            </button>
          </div>
        ) : current ? (
          <article className="folio-sheet px-6 sm:px-10 py-8 sm:py-10 space-y-7">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-sans text-[var(--ink-muted)]">
              <div className="flex items-center gap-2">
                <CanonBadge source={current.canonSource} />
                <span>Quote {idx + 1} of {deck.length}</span>
              </div>
              <span>Score: {score}</span>
            </div>

            <blockquote className="border-l-2 border-[var(--accent-crimson)] pl-6 py-1 font-display text-2xl sm:text-4xl italic leading-snug text-[var(--ink-primary)]">
              “{current.quote}”
            </blockquote>

            <div className="divide-y divide-[var(--border-subtle)] border-t border-b border-[var(--border-subtle)]">
              {current.options.map((speaker, i) => {
                const picked = selected === i;
                const right = i === current.correctIndex;
                let cls = 'hover:bg-[var(--accent-gold-soft)]';
                if (selected !== null) {
                  if (right) cls = 'bg-emerald-500/12';
                  else if (picked) cls = 'bg-red-500/12';
                  else cls = 'opacity-50';
                }
                return (
                  <button
                    key={speaker}
                    type="button"
                    disabled={selected !== null}
                    onClick={() => choose(i)}
                    className={`w-full py-3.5 px-3 -mx-3 text-left font-serif text-lg flex items-center justify-between gap-2 cursor-pointer disabled:cursor-default transition-colors ${cls}`}
                  >
                    <span>{speaker}</span>
                    {selected !== null && right && (
                      <CheckCircle2 className="h-4 w-4 text-emerald-700 dark:text-emerald-400 shrink-0" />
                    )}
                    {selected !== null && picked && !right && (
                      <XCircle className="h-4 w-4 text-red-700 dark:text-red-400 shrink-0" />
                    )}
                  </button>
                );
              })}
            </div>

            {selected !== null && (
              <div className="parchment-inset px-5 py-4 space-y-1">
                <p className="font-sans text-sm font-semibold text-[var(--ink-primary)]">
                  {selected === current.correctIndex
                    ? `Correct — ${current.options[current.correctIndex]}.`
                    : `Spoken by ${current.options[current.correctIndex]}.`}
                </p>
                <p className="text-base text-[var(--ink-secondary)]">{current.context}</p>
                <p className="font-sans text-xs italic text-[var(--ink-muted)]">{current.citation}</p>
              </div>
            )}

            {selected !== null && (
              <div className="flex justify-end">
                <button type="button" onClick={next} className="btn-crimson rounded-full px-6 py-2.5 text-sm cursor-pointer">
                  {idx + 1 < deck.length ? 'Next Quotation' : 'See Final Score'}
                </button>
              </div>
            )}
          </article>
        ) : null}
      </div>

      <PageLoreSection
        title="About Voices & Portraits"
        intro="In the wizarding world, words linger long after they are spoken—imprinted onto moving portraits, bottled in silvery strands inside a Pensieve, and repeated down echoing stone corridors."
        facts={[
          {
            label: 'Portrait Imprints',
            text: 'Hogwarts Headmasters tutor their own portraits over decades so the painted figure faithfully preserves their mannerisms, sharp opinions, and favorite phrases.',
          },
          {
            label: 'Pensieve Memories',
            text: 'Unlike ordinary recall, a Pensieve replays every word spoken within earshot—even whispered asides the memory’s owner never consciously noticed.',
          },
          {
            label: 'Howlers',
            text: 'Enchanted scarlet envelopes that wait patiently until torn open, then bellow a relative’s words at shattering volume before bursting into ashes.',
          },
          {
            label: 'Real-World Counterpart',
            text: 'Pictured above: the 14th-century fan-vaulted cloisters of Gloucester Cathedral, where numerous Hogwarts corridor scenes were filmed.',
          },
        ]}
      />
    </div>
  );
}
