'use client';

import React, { useState } from 'react';
import { RAVENCLAW_RIDDLES } from '@/data/inUniverse';
import { useWizarding } from '@/context/WizardingContext';
import { WizardingDialog } from './WizardingDialog';
import { CheckCircle2, KeyRound } from 'lucide-react';

export function RavenclawKnockerDialog() {
  const {
    knockerDialogOpen,
    setKnockerDialogOpen,
    solvedRiddles,
    markRiddleSolved,
  } = useWizarding();

  const [riddleIdx, setRiddleIdx] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);

  const riddle = RAVENCLAW_RIDDLES[riddleIdx];
  const alreadySolved = solvedRiddles.includes(riddle.id);
  const isCorrect = selected === riddle.correctIndex;

  const choose = async (idx: number) => {
    setSelected(idx);
    if (idx === riddle.correctIndex && !alreadySolved) {
      await markRiddleSolved(riddle.id, `Riddle ${riddleIdx + 1}`);
    }
  };

  const nextRiddle = () => {
    setSelected(null);
    setRiddleIdx((i) => (i + 1) % RAVENCLAW_RIDDLES.length);
  };

  return (
    <WizardingDialog
      open={knockerDialogOpen}
      onClose={() => {
        setKnockerDialogOpen(false);
        setSelected(null);
      }}
      title="The Bronze Eagle Knocker"
      subtitle="Answer Ravenclaw Tower’s riddle to earn +25 House Points."
    >
      <div className="space-y-4">
        <div className="flex items-center justify-between text-xs font-sans text-[var(--ink-muted)]">
          <span>
            Riddle {riddleIdx + 1} of {RAVENCLAW_RIDDLES.length}
          </span>
          {alreadySolved && (
            <span className="inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-400 font-semibold">
              <CheckCircle2 className="h-3.5 w-3.5" /> Answered
            </span>
          )}
        </div>

        <blockquote className="parchment-inset rounded-lg p-4 border-l-4 border-[#16325C] dark:border-[#6B9FE8] text-xl italic text-[var(--ink-primary)] leading-snug">
          “{riddle.question}”
        </blockquote>

        <div className="space-y-2.5">
          {riddle.options.map((opt, idx) => {
            const picked = selected === idx;
            const correct = idx === riddle.correctIndex;
            let stateClass =
              'border-[var(--border-subtle)] hover:border-[var(--accent-gold)] hover:bg-[var(--accent-gold-soft)]';
            if (selected !== null) {
              if (correct) {
                stateClass = 'border-emerald-700 bg-emerald-500/12 text-[var(--ink-primary)]';
              } else if (picked) {
                stateClass = 'border-red-700 bg-red-500/12 text-[var(--ink-primary)]';
              }
            }
            return (
              <button
                key={idx}
                type="button"
                onClick={() => choose(idx)}
                className={`w-full text-left rounded-md border px-4 py-3 text-base font-serif transition-colors cursor-pointer ${stateClass}`}
              >
                {opt}
              </button>
            );
          })}
        </div>

        {selected !== null && (
          <div className="parchment-inset rounded-md p-3.5 text-sm space-y-1">
            <p className="font-sans font-semibold text-[var(--ink-primary)] flex items-center gap-1.5">
              <KeyRound className="h-4 w-4 text-[var(--accent-gold)]" />
              {isCorrect ? '“Nicely phrased,” replied the bronze eagle.' : 'The eagle remains shut—reason carefully and try again.'}
            </p>
            <p className="text-[var(--ink-secondary)]">{riddle.secretNote}</p>
            <p className="text-xs italic text-[var(--ink-muted)]">{riddle.citation}</p>
          </div>
        )}

        <div className="flex justify-end gap-2 pt-2">
          <button type="button" onClick={nextRiddle} className="btn-outline rounded-md px-4 py-2 text-sm cursor-pointer">
            Another riddle
          </button>
          <button
            type="button"
            onClick={() => setKnockerDialogOpen(false)}
            className="btn-crimson rounded-md px-4 py-2 text-sm cursor-pointer"
          >
            Done
          </button>
        </div>
      </div>
    </WizardingDialog>
  );
}
