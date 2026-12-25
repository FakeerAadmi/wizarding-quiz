'use client';

import React, { useState } from 'react';
import { HOUSES, HOUSE_ORDER, SORTING_QUESTIONS } from '@/data/inUniverse';
import type { HouseId } from '@/data/types';
import { useWizarding } from '@/context/WizardingContext';
import { HouseCrest } from './HouseCrest';
import { playChime } from '@/lib/soundscape';

export function SortingCeremony({ onSorted }: { onSorted?: () => void }) {
  const { profile, updateProfile, awardPoints, soundEnabled, pushToast } = useWizarding();
  const [step, setStep] = useState<'intro' | 'quiz' | 'result'>('intro');
  const [qIdx, setQIdx] = useState(0);
  const [scores, setScores] = useState<Record<HouseId, number>>({
    gryffindor: 0,
    slytherin: 0,
    ravenclaw: 0,
    hufflepuff: 0,
  });
  const [recommended, setRecommended] = useState<HouseId>(profile.house);

  const chooseDirect = async (house: HouseId) => {
    const firstSort = !profile.sorted;
    await updateProfile({ house, sorted: true });
    playChime(soundEnabled, 'correct');
    if (firstSort) {
      await awardPoints({
        points: 20,
        reason: `Sorted into ${HOUSES[house].name} House`,
        sourceKind: 'sorting',
      });
      pushToast(`Welcome to ${HOUSES[house].name}!`, '+20 welcoming House Points awarded.', 'house');
    } else {
      pushToast(`House updated to ${HOUSES[house].name}`, 'Your House Cup accent & keepsakes updated.', 'house');
    }
    onSorted?.();
  };

  const handleAnswer = (weights: Partial<Record<HouseId, number>>) => {
    const nextScores = { ...scores };
    for (const [k, v] of Object.entries(weights) as Array<[HouseId, number]>) {
      nextScores[k] = (nextScores[k] || 0) + v;
    }
    setScores(nextScores);
    playChime(soundEnabled, 'quill');

    if (qIdx + 1 < SORTING_QUESTIONS.length) {
      setQIdx(qIdx + 1);
    } else {
      const winner = [...HOUSE_ORDER].sort((a, b) => nextScores[b] - nextScores[a])[0];
      setRecommended(winner);
      setStep('result');
    }
  };

  if (step === 'intro') {
    return (
      <div className="space-y-6">
        <div>
          <h2 className="font-display text-3xl font-semibold text-[var(--ink-primary)]">
            The Sorting Ceremony
          </h2>
          <p className="mt-1 text-[var(--ink-secondary)]">
            Take six brief in-universe prompts—or pledge straight to your House if the Sorting Hat already knows your mind.
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-[var(--border-subtle)] border-t border-b border-[var(--border-subtle)]">
          {HOUSE_ORDER.map((hId) => {
            const meta = HOUSES[hId];
            const active = profile.house === hId && profile.sorted;
            return (
              <button
                key={hId}
                type="button"
                onClick={() => chooseDirect(hId)}
                className={`py-5 px-3 text-center transition-colors cursor-pointer ${
                  active
                    ? 'bg-[var(--house-tint)]'
                    : 'hover:bg-[var(--accent-gold-soft)]'
                }`}
              >
                <HouseCrest house={hId} size={46} className="mx-auto" />
                <p className="mt-2.5 font-display font-bold text-xl text-[var(--ink-primary)]">
                  {meta.name}
                </p>
                <p className="font-sans text-[0.7rem] text-[var(--ink-muted)]">
                  {active ? 'Your House' : meta.colorsLabel}
                </p>
              </button>
            );
          })}
        </div>

        <button
          type="button"
          data-spell-spark
          onClick={() => {
            setScores({ gryffindor: 0, slytherin: 0, ravenclaw: 0, hufflepuff: 0 });
            setQIdx(0);
            setStep('quiz');
          }}
          className="btn-crimson rounded-full px-6 py-2.5 text-sm cursor-pointer"
        >
          Sit under the Sorting Hat (6 questions)
        </button>
      </div>
    );
  }

  if (step === 'quiz') {
    const q = SORTING_QUESTIONS[qIdx];
    return (
      <div className="folio-sheet px-6 sm:px-9 py-8 space-y-6">
        <div className="flex items-center justify-between text-xs font-sans text-[var(--ink-muted)]">
          <span>Question {qIdx + 1} of {SORTING_QUESTIONS.length}</span>
          <button
            type="button"
            onClick={() => setStep('intro')}
            className="underline cursor-pointer"
          >
            Cancel
          </button>
        </div>

        <h3 className="font-display text-2xl sm:text-3xl font-semibold leading-snug text-[var(--ink-primary)]">
          {q.prompt}
        </h3>

        <div className="divide-y divide-[var(--border-subtle)] border-t border-b border-[var(--border-subtle)]">
          {q.answers.map((ans, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => handleAnswer(ans.weights)}
              className="w-full text-left py-4 px-2 text-lg font-serif hover:bg-[var(--accent-gold-soft)] transition-colors cursor-pointer"
            >
              {ans.label}
            </button>
          ))}
        </div>
      </div>
    );
  }

  const meta = HOUSES[recommended];
  return (
    <div className="folio-sheet px-6 sm:px-9 py-10 text-center space-y-5">
      <HouseCrest house={recommended} size={84} className="mx-auto" />
      <div>
        <p className="font-sans text-xs text-[var(--ink-muted)]">The Sorting Hat calls out…</p>
        <h2 className="mt-1 font-seal text-3xl sm:text-4xl text-[var(--ink-primary)]">
          {meta.name}!
        </h2>
        <p className="mt-2 italic text-lg text-[var(--ink-secondary)]">“{meta.motto}”</p>
        <p className="mt-1 text-sm text-[var(--ink-muted)]">
          {meta.colorsLabel} • {meta.animal} • Common Room: {meta.commonRoom}
        </p>
      </div>

      <div className="flex flex-wrap justify-center gap-3">
        <button
          type="button"
          onClick={async () => {
            await chooseDirect(recommended);
            setStep('intro');
          }}
          className="btn-crimson rounded-md px-6 py-2.5 text-sm cursor-pointer"
        >
          Accept {meta.name}
        </button>
        <button
          type="button"
          onClick={() => setStep('intro')}
          className="btn-outline rounded-md px-5 py-2.5 text-sm cursor-pointer"
        >
          Choose a different House
        </button>
      </div>
    </div>
  );
}
