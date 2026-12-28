'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { QUIZ_QUESTIONS } from '@/data/questions';
import {
  DIFFICULTY_META,
  OWL_GRADE_META,
  SUBJECT_META,
  computeOwlGrade,
  type CanonSource,
  type Difficulty,
  type QuizQuestion,
  type SubjectId,
} from '@/data/types';
import { useWizarding } from '@/context/WizardingContext';
import { CanonBadge, CanonFilterBar } from '@/components/CanonFilterBar';
import { PageHero } from '@/components/PageHero';
import { PageLoreSection } from '@/components/PageLoreSection';
import { playChime } from '@/lib/soundscape';
import { grantBonusFrogBox } from '@/lib/frogPack';
import { CheckCircle2, XCircle, RotateCcw, Award, PackageOpen } from 'lucide-react';

const ALL_SOURCES: CanonSource[] = ['book', 'film', 'pottermore', 'hogwarts-legacy', 'fantastic-beasts'];
const SUBJECT_LIST: SubjectId[] = [
  'mixed',
  'potions',
  'dada',
  'charms',
  'transfiguration',
  'creatures',
  'history',
  'herbology',
];

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export default function ExamsPage() {
  const { awardPoints, soundEnabled, pushToast } = useWizarding();

  const [subject, setSubject] = useState<SubjectId>('mixed');
  const [difficulty, setDifficulty] = useState<Difficulty | 'all'>('all');
  const [strictBookOnly, setStrictBookOnly] = useState(false);
  const [enabledSources, setEnabledSources] = useState<CanonSource[]>(ALL_SOURCES);
  const [desiredCount, setDesiredCount] = useState<number>(10);

  const [phase, setPhase] = useState<'setup' | 'running' | 'summary'>('setup');
  const [deck, setDeck] = useState<QuizQuestion[]>([]);
  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);
  const [awarded, setAwarded] = useState(0);

  const toggleSource = (src: CanonSource) => {
    setEnabledSources((prev) =>
      prev.includes(src)
        ? prev.length > 1
          ? prev.filter((s) => s !== src)
          : prev
        : [...prev, src]
    );
  };

  const availablePool = useMemo(() => {
    const sources = strictBookOnly ? (['book'] as CanonSource[]) : enabledSources;
    return QUIZ_QUESTIONS.filter((q) => {
      if (subject !== 'mixed' && q.subject !== subject) return false;
      if (difficulty !== 'all' && q.difficulty !== difficulty) return false;
      if (!sources.includes(q.canonSource)) return false;
      return true;
    });
  }, [difficulty, enabledSources, strictBookOnly, subject]);

  const startExam = () => {
    const picked = shuffle(availablePool).slice(0, Math.min(desiredCount, availablePool.length));
    if (picked.length === 0) return;
    setDeck(picked);
    setIndex(0);
    setSelected(null);
    setScore(0);
    setStreak(0);
    setBestStreak(0);
    setAwarded(0);
    setPhase('running');
    playChime(soundEnabled, 'quill');
  };

  const handleChoose = (optIdx: number) => {
    if (selected !== null) return;
    setSelected(optIdx);
    const q = deck[index];
    if (optIdx === q.correctIndex) {
      setScore((s) => s + 1);
      setStreak((st) => {
        const next = st + 1;
        setBestStreak((b) => Math.max(b, next));
        return next;
      });
      playChime(soundEnabled, 'correct');
    } else {
      setStreak(0);
      playChime(soundEnabled, 'wrong');
    }
  };

  const handleNext = async () => {
    if (index + 1 < deck.length) {
      setIndex(index + 1);
      setSelected(null);
      return;
    }
    const grade = computeOwlGrade(score, deck.length);
    const mult = difficulty === 'all' ? 1.25 : DIFFICULTY_META[difficulty].pointMultiplier;
    const rawPts = Math.round(score * 10 * mult + bestStreak * 4);
    const earned = await awardPoints({
      points: rawPts,
      reason: `Earned ${grade} (${OWL_GRADE_META[grade].label}) in ${SUBJECT_META[subject].shortLabel}`,
      sourceKind: 'owl',
      subject: subject === 'mixed' ? undefined : subject,
      difficulty,
      score,
      total: deck.length,
      grade,
    });
    setAwarded(earned);
    if (grade === 'O' || grade === 'E' || grade === 'A') {
      grantBonusFrogBox(1);
    }
    setPhase('summary');
    if (earned > 0) {
      pushToast(`+${earned} House Points!`, `Final grade: ${grade} — ${OWL_GRADE_META[grade].label}`, 'gold');
    }
  };

  return (
    <div>
      <PageHero
        variant="compact"
        imageSrc="/art/hero-bodleian.jpg"
        imageAlt="Duke Humfrey's Library inside the Bodleian Library, Oxford"
        title="O.W.L.s Examination Hall"
        subtitle="Sit a single subject paper or the full seven-subject examination. Every answer cites its exact chapter or source."
      />

      <div className="mx-auto max-w-3xl px-5 sm:px-8 pt-10 pb-8">
        {phase === 'setup' && (
          <div className="space-y-9">
            <CanonFilterBar
              strictBookOnly={strictBookOnly}
              onToggleStrict={setStrictBookOnly}
              enabledSources={enabledSources}
              onToggleSource={toggleSource}
            />

            {/* Open subject tabs — no enclosing box */}
            <div className="space-y-3">
              <h2 className="font-display text-2xl font-semibold text-[var(--ink-primary)]">
                Examination Subject
              </h2>
              <div className="flex flex-wrap gap-x-6 gap-y-2.5 border-b border-[var(--border-subtle)] pb-4">
                {SUBJECT_LIST.map((s) => {
                  const active = subject === s;
                  return (
                    <button
                      key={s}
                      type="button"
                      onClick={() => setSubject(s)}
                      className={`pb-1 font-serif text-lg border-b-2 transition-colors cursor-pointer ${
                        active
                          ? 'border-[var(--house-primary)] text-[var(--house-primary)] font-semibold'
                          : 'border-transparent text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
                      }`}
                    >
                      {SUBJECT_META[s].shortLabel}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
              <div className="space-y-2.5">
                <h2 className="font-display text-xl font-semibold text-[var(--ink-primary)]">
                  Difficulty Tier
                </h2>
                <div className="flex flex-wrap gap-2">
                  {(['all', 'first-year', 'owl', 'newt', 'order-of-merlin'] as const).map((d) => (
                    <button
                      key={d}
                      type="button"
                      onClick={() => setDifficulty(d)}
                      className={`rounded-full border px-3.5 py-1.5 font-sans text-xs cursor-pointer transition-colors ${
                        difficulty === d
                          ? 'bg-[var(--accent-crimson)] text-[#FAF2DF] border-[var(--accent-crimson)] font-semibold'
                          : 'border-[var(--border-subtle)] text-[var(--ink-secondary)] hover:border-[var(--accent-gold)]'
                      }`}
                    >
                      {d === 'all' ? 'All Tiers' : DIFFICULTY_META[d].label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2.5">
                <h2 className="font-display text-xl font-semibold text-[var(--ink-primary)]">
                  Paper Length
                </h2>
                <div className="flex gap-2">
                  {[5, 10, 15].map((n) => (
                    <button
                      key={n}
                      type="button"
                      onClick={() => setDesiredCount(n)}
                      className={`rounded-full border px-4 py-1.5 font-sans text-xs cursor-pointer transition-colors ${
                        desiredCount === n
                          ? 'bg-[var(--accent-crimson)] text-[#FAF2DF] border-[var(--accent-crimson)] font-semibold'
                          : 'border-[var(--border-subtle)] text-[var(--ink-secondary)] hover:border-[var(--accent-gold)]'
                      }`}
                    >
                      {n} questions
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="editorial-rule" />

            <div className="flex flex-wrap items-center justify-between gap-4">
              <p className="font-sans text-sm text-[var(--ink-muted)]">
                {availablePool.length} verified question{availablePool.length === 1 ? '' : 's'} ready on this parchment.
              </p>
              <button
                type="button"
                disabled={availablePool.length === 0}
                onClick={startExam}
                data-spell-spark
                className="btn-crimson rounded-full px-7 py-3 text-sm cursor-pointer disabled:opacity-45"
              >
                Unseal Examination Paper
              </button>
            </div>
          </div>
        )}

        {phase === 'running' && (() => {
          const q = deck[index];
          const isCorrect = selected === q.correctIndex;
          const progressPct = ((index + (selected !== null ? 1 : 0)) / deck.length) * 100;

          return (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-3 text-sm font-sans text-[var(--ink-muted)]">
                <span>
                  Question {index + 1} of {deck.length} • {SUBJECT_META[q.subject].label}
                </span>
                <span>
                  Score: <strong className="text-[var(--ink-primary)]">{score}</strong>
                  {streak >= 2 && <span className="ml-2 text-[var(--accent-gold)]">• {streak} streak</span>}
                </span>
              </div>

              <div className="h-[2px] bg-[var(--border-subtle)] overflow-hidden">
                <div
                  className="h-full bg-[var(--house-primary)] transition-all duration-300"
                  style={{ width: `${progressPct}%` }}
                />
              </div>

              {/* Single authentic examination folio sheet */}
              <article className="folio-sheet px-6 sm:px-10 py-8 sm:py-10 space-y-7">
                <div className="flex flex-wrap items-center gap-2">
                  <CanonBadge source={q.canonSource} />
                  <span className="font-sans text-xs text-[var(--ink-muted)]">
                    {DIFFICULTY_META[q.difficulty].label}
                  </span>
                </div>

                <h2 className="font-display text-2xl sm:text-3xl font-semibold leading-snug text-[var(--ink-primary)]">
                  {q.question}
                </h2>

                <div className="divide-y divide-[var(--border-subtle)] border-t border-b border-[var(--border-subtle)]">
                  {q.options.map((opt, idx) => {
                    const picked = selected === idx;
                    const right = idx === q.correctIndex;
                    let cls = 'hover:bg-[var(--accent-gold-soft)]';
                    if (selected !== null) {
                      if (right) cls = 'bg-emerald-500/12';
                      else if (picked) cls = 'bg-red-500/12';
                      else cls = 'opacity-50';
                    }
                    return (
                      <button
                        key={idx}
                        type="button"
                        disabled={selected !== null}
                        onClick={() => handleChoose(idx)}
                        className={`w-full text-left py-4 px-3 -mx-3 flex items-start gap-4 transition-colors cursor-pointer disabled:cursor-default ${cls}`}
                      >
                        <span className="font-display italic text-lg text-[var(--ink-muted)] shrink-0 w-5">
                          {String.fromCharCode(65 + idx)}.
                        </span>
                        <span className="font-serif text-lg leading-snug text-[var(--ink-primary)] flex-1">
                          {opt}
                        </span>
                        {selected !== null && right && (
                          <CheckCircle2 className="h-5 w-5 text-emerald-700 dark:text-emerald-400 shrink-0 mt-0.5" />
                        )}
                        {selected !== null && picked && !right && (
                          <XCircle className="h-5 w-5 text-red-700 dark:text-red-400 shrink-0 mt-0.5" />
                        )}
                      </button>
                    );
                  })}
                </div>

                {selected !== null && (
                  <div className="parchment-inset px-5 py-4 space-y-1.5">
                    <p className="font-sans text-sm font-semibold text-[var(--ink-primary)]">
                      {isCorrect ? 'Correct — splendid spellwork!' : 'Not quite — mark this on your revision parchment.'}
                    </p>
                    <p className="font-serif text-base text-[var(--ink-secondary)] leading-relaxed">
                      {q.explanation}
                    </p>
                    <p className="font-sans text-xs italic text-[var(--ink-muted)]">
                      Source: {q.citation}
                    </p>
                  </div>
                )}

                {selected !== null && (
                  <div className="flex justify-end">
                    <button
                      type="button"
                      onClick={handleNext}
                      className="btn-crimson rounded-full px-6 py-2.5 text-sm cursor-pointer"
                    >
                      {index + 1 < deck.length ? 'Next Question' : 'Submit Parchment for Marking'}
                    </button>
                  </div>
                )}
              </article>
            </div>
          );
        })()}

        {phase === 'summary' && (() => {
          const grade = computeOwlGrade(score, deck.length);
          const gMeta = OWL_GRADE_META[grade];

          return (
            <div className="folio-sheet px-7 sm:px-10 py-10 text-center space-y-6">
              <Award className="h-11 w-11 mx-auto text-[var(--accent-gold)]" />
              <div>
                <p className="font-sans text-xs tracking-[0.16em] uppercase text-[var(--ink-muted)]">
                  Official Result • {SUBJECT_META[subject].shortLabel}
                </p>
                <h2 className="mt-2 font-seal text-6xl text-[var(--house-primary)]">{grade}</h2>
                <p className="font-display text-3xl font-bold text-[var(--ink-primary)] mt-1">
                  {gMeta.label}
                </p>
                <p className="mt-2 text-lg text-[var(--ink-secondary)]">{gMeta.desc}</p>
              </div>

              <dl className="grid grid-cols-3 gap-4 border-t border-b border-[var(--border-subtle)] py-5">
                <div>
                  <dt className="font-sans text-xs text-[var(--ink-muted)]">Score</dt>
                  <dd className="font-display text-3xl font-bold tabular-nums">{score}/{deck.length}</dd>
                </div>
                <div>
                  <dt className="font-sans text-xs text-[var(--ink-muted)]">Best Streak</dt>
                  <dd className="font-display text-3xl font-bold tabular-nums">{bestStreak}</dd>
                </div>
                <div>
                  <dt className="font-sans text-xs text-[var(--ink-muted)]">House Points</dt>
                  <dd className="font-display text-3xl font-bold tabular-nums text-[var(--accent-gold)]">+{awarded}</dd>
                </div>
              </dl>

              {(grade === 'O' || grade === 'E' || grade === 'A') && (
                <div className="parchment-inset px-5 py-3.5 flex flex-wrap items-center justify-between gap-3 text-left">
                  <p className="font-serif text-base text-[var(--ink-primary)] inline-flex items-center gap-2">
                    <PackageOpen className="h-4 w-4 text-[var(--accent-gold)] shrink-0" aria-hidden="true" />
                    <span>Honeydukes Reward: <strong>+1 Chocolate Frog Box</strong> earned for passing!</span>
                  </p>
                  <Link
                    href="/cards/?openPack=1"
                    className="font-sans text-xs tracking-[0.12em] uppercase font-semibold text-[var(--accent-gold)] hover:underline underline-offset-4 whitespace-nowrap"
                  >
                    Open Now →
                  </Link>
                </div>
              )}

              <div className="flex flex-wrap justify-center gap-3">
                <button
                  type="button"
                  onClick={() => setPhase('setup')}
                  className="btn-outline rounded-full px-5 py-2.5 text-sm inline-flex items-center gap-2 cursor-pointer"
                >
                  <RotateCcw className="h-4 w-4" /> Sit Another Paper
                </button>
                <Link href="/trunk" className="btn-crimson rounded-full px-6 py-2.5 text-sm">
                  View Certificate &amp; Ticket
                </Link>
              </div>
            </div>
          );
        })()}
      </div>

      <PageLoreSection
        title="About O.W.L. Examinations"
        intro="Ordinary Wizarding Levels are sat in a student’s fifth year at Hogwarts and determine which subjects continue into N.E.W.T. level—administered by the independent Wizarding Examinations Authority."
        facts={[
          {
            label: 'Anti-Cheating Quills',
            text: 'Every parchment exam is taken with Ministry-issued quills charmed to reject concealed crib notes and Auto-Answer spells.',
          },
          {
            label: 'The Six Grades',
            text: 'Passing grades are Outstanding (O), Exceeds Expectations (E), and Acceptable (A); failing marks are Poor (P), Dreadful (D), and Troll (T).',
          },
          {
            label: 'Visiting Examiners',
            text: 'Chief Examiner Griselda Marchbanks oversaw Albus Dumbledore’s own N.E.W.T.s—recalling he “did things with a wand I’d never seen before.”',
          },
          {
            label: 'Real-World Counterpart',
            text: 'Pictured above: Duke Humfrey’s Library at Oxford’s Bodleian Library, which served as the real Hogwarts Library in the films.',
          },
        ]}
      />
    </div>
  );
}
