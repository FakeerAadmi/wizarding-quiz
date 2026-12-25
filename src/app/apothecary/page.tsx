'use client';

import React, { useMemo, useState } from 'react';
import {
  BUTTERBEER_VARIANTS,
  DIY_CRAFTS,
  KITCHEN_RECIPES,
  SPELL_COMPENDIUM,
  type SpellEntry,
} from '@/data/apothecary';
import { useWizarding } from '@/context/WizardingContext';
import { PageHero } from '@/components/PageHero';
import { PageLoreSection } from '@/components/PageLoreSection';
import { RevealOnScroll } from '@/components/RevealOnScroll';
import { playChime } from '@/lib/soundscape';
import { Check, Clock, Flame, Search, Sparkles, Wand2 } from 'lucide-react';

function fmtAmount(value: number): string {
  if (Number.isInteger(value)) return String(value);
  const rounded = Math.round(value * 100) / 100;
  if (Math.abs(rounded - 0.25) < 0.02) return '¼';
  if (Math.abs(rounded - 0.5) < 0.02) return '½';
  if (Math.abs(rounded - 0.75) < 0.02) return '¾';
  if (Math.abs(rounded - 1.5) < 0.02) return '1½';
  if (Math.abs(rounded - 2.5) < 0.02) return '2½';
  return rounded.toFixed(1).replace(/\.0$/, '');
}

type TabId = 'butterbeer' | 'recipes' | 'crafts' | 'spells';

const TABS: Array<{ id: TabId; label: string }> = [
  { id: 'butterbeer', label: 'Butterbeer at Home' },
  { id: 'recipes', label: 'Feast & Trolley Recipes' },
  { id: 'crafts', label: 'DIY Props & Crafts' },
  { id: 'spells', label: 'Spell Compendium' },
];

export default function ApothecaryPage() {
  const { soundEnabled, pushToast } = useWizarding();
  const [tab, setTab] = useState<TabId>('butterbeer');

  // Butterbeer state
  const [variantId, setVariantId] = useState<'hot' | 'cold' | 'oat'>('hot');
  const [servings, setServings] = useState<number>(2);
  const [checked, setChecked] = useState<Record<string, boolean>>({});

  // Kitchen recipe scaler
  const [recipeServings, setRecipeServings] = useState<Record<string, number>>({});

  // Spellbook search & filter
  const [query, setQuery] = useState('');
  const [spellCat, setSpellCat] = useState<'All' | SpellEntry['category']>('All');

  const activeBeer = BUTTERBEER_VARIANTS.find((v) => v.id === variantId) ?? BUTTERBEER_VARIANTS[0];

  const toggleCheck = (key: string) => {
    setChecked((prev) => ({ ...prev, [key]: !prev[key] }));
    playChime(soundEnabled, 'quill');
  };

  const filteredSpells = useMemo(() => {
    const q = query.trim().toLowerCase();
    return SPELL_COMPENDIUM.filter((s) => {
      if (spellCat !== 'All' && s.category !== spellCat) return false;
      if (!q) return true;
      return (
        s.incantation.toLowerCase().includes(q) ||
        s.effect.toLowerCase().includes(q) ||
        s.latinRoot.toLowerCase().includes(q)
      );
    });
  }, [query, spellCat]);

  return (
    <div>
      <PageHero
        variant="compact"
        imageSrc="/art/hero-tavern.jpg"
        imageAlt="Historic stone arches and courtyard cloisters of Durham Cathedral"
        title="Three Broomsticks & Crafts"
        subtitle="Brew authentic homemade Butterbeer, bake Mrs. Weasley’s treacle tart, craft your own wand & letter, and browse the spellbook."
      />

      <div className="mx-auto max-w-5xl px-5 sm:px-8 pt-10 space-y-12">
        {/* Clean open underline tab bar */}
        <div
          role="tablist"
          aria-label="Apothecary sections"
          className="flex flex-wrap gap-x-7 gap-y-3 border-b border-[var(--border-subtle)]"
        >
          {TABS.map((t) => {
            const active = tab === t.id;
            return (
              <button
                key={t.id}
                role="tab"
                type="button"
                aria-selected={active}
                onClick={() => setTab(t.id)}
                className={`pb-3 font-display text-xl sm:text-2xl font-semibold border-b-2 transition-colors cursor-pointer ${
                  active
                    ? 'border-[var(--accent-gold)] text-[var(--accent-gold)]'
                    : 'border-transparent text-[var(--ink-muted)] hover:text-[var(--ink-primary)]'
                }`}
              >
                {t.label}
              </button>
            );
          })}
        </div>

        {/* ===================== TAB 1: BUTTERBEER AT HOME ===================== */}
        {tab === 'butterbeer' && (
          <RevealOnScroll className="space-y-10">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex flex-wrap gap-2">
                {BUTTERBEER_VARIANTS.map((v) => (
                  <button
                    key={v.id}
                    type="button"
                    onClick={() => {
                      setVariantId(v.id);
                      setChecked({});
                    }}
                    className={`rounded-full px-4 py-2 font-sans text-xs font-semibold border transition-colors cursor-pointer ${
                      variantId === v.id
                        ? 'bg-[var(--house-primary)] text-[#FAF2DF] border-[var(--house-primary)]'
                        : 'border-[var(--border-subtle)] text-[var(--ink-secondary)] hover:border-[var(--accent-gold)]'
                    }`}
                  >
                    {v.label}
                  </button>
                ))}
              </div>

              {/* Dynamic serving scaler */}
              <div className="flex items-center gap-2 font-sans text-xs text-[var(--ink-muted)]">
                <span>Tankards:</span>
                {[1, 2, 4, 8].map((n) => (
                  <button
                    key={n}
                    type="button"
                    onClick={() => setServings(n)}
                    className={`w-8 h-8 rounded-full border font-semibold cursor-pointer transition-colors ${
                      servings === n
                        ? 'bg-[var(--accent-crimson)] text-[#FAF2DF] border-[var(--accent-crimson)]'
                        : 'border-[var(--border-subtle)] text-[var(--ink-primary)] hover:border-[var(--accent-gold)]'
                    }`}
                  >
                    {n}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2 border-b border-[var(--border-subtle)] pb-6">
              <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[var(--ink-primary)]">
                {activeBeer.label}
              </h2>
              <p className="font-serif text-lg italic text-[var(--ink-secondary)]">
                {activeBeer.tagline}
              </p>
              <div className="flex flex-wrap items-center gap-4 pt-1 font-sans text-xs text-[var(--ink-muted)]">
                <span className="inline-flex items-center gap-1">
                  <Clock className="h-3.5 w-3.5 text-[var(--accent-gold)]" />
                  {activeBeer.prepTime}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-12 gap-10">
              {/* Scalable interactive checklist */}
              <div className="md:col-span-5 space-y-6">
                <div>
                  <h3 className="font-display text-2xl font-semibold text-[var(--ink-primary)] mb-3">
                    The Brew ({servings} {servings === 1 ? 'tankard' : 'tankards'})
                  </h3>
                  <ul className="divide-y divide-[var(--border-subtle)]">
                    {activeBeer.ingredients.map((ing, i) => {
                      const key = `${activeBeer.id}-b-${i}`;
                      const done = Boolean(checked[key]);
                      return (
                        <li key={key}>
                          <button
                            type="button"
                            onClick={() => toggleCheck(key)}
                            className="w-full py-2.5 flex items-start gap-3 text-left cursor-pointer group"
                          >
                            <span
                              className={`mt-1 w-4 h-4 rounded-sm border flex items-center justify-center shrink-0 transition-colors ${
                                done
                                  ? 'bg-[var(--accent-gold)] border-[var(--accent-gold)] text-[#21120B]'
                                  : 'border-[var(--border-strong)] group-hover:border-[var(--accent-gold)]'
                              }`}
                            >
                              {done && <Check className="h-3 w-3" />}
                            </span>
                            <span className={`font-serif text-base ${done ? 'line-through opacity-50' : 'text-[var(--ink-primary)]'}`}>
                              <strong>
                                {fmtAmount(ing.amount * servings)} {ing.unit}
                              </strong>{' '}
                              {ing.item}
                            </span>
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                </div>

                <div>
                  <h3 className="font-display text-2xl font-semibold text-[var(--ink-primary)] mb-3">
                    Butterscotch Foam Top
                  </h3>
                  <ul className="divide-y divide-[var(--border-subtle)]">
                    {activeBeer.foamIngredients.map((ing, i) => {
                      const key = `${activeBeer.id}-f-${i}`;
                      const done = Boolean(checked[key]);
                      return (
                        <li key={key}>
                          <button
                            type="button"
                            onClick={() => toggleCheck(key)}
                            className="w-full py-2.5 flex items-start gap-3 text-left cursor-pointer group"
                          >
                            <span
                              className={`mt-1 w-4 h-4 rounded-sm border flex items-center justify-center shrink-0 transition-colors ${
                                done
                                  ? 'bg-[var(--accent-gold)] border-[var(--accent-gold)] text-[#21120B]'
                                  : 'border-[var(--border-strong)] group-hover:border-[var(--accent-gold)]'
                              }`}
                            >
                              {done && <Check className="h-3 w-3" />}
                            </span>
                            <span className={`font-serif text-base ${done ? 'line-through opacity-50' : 'text-[var(--ink-primary)]'}`}>
                              <strong>
                                {fmtAmount(ing.amount * servings)} {ing.unit}
                              </strong>{' '}
                              {ing.item}
                            </span>
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              </div>

              {/* Method */}
              <div className="md:col-span-7 space-y-6">
                <h3 className="font-display text-2xl font-semibold text-[var(--ink-primary)]">
                  Step-by-Step Brewing
                </h3>
                <ol className="space-y-5">
                  {activeBeer.steps.map((step, idx) => (
                    <li key={idx} className="flex items-start gap-4">
                      <span className="font-display italic text-2xl text-[var(--accent-gold)] w-6 shrink-0 leading-none pt-0.5">
                        {idx + 1}.
                      </span>
                      <p className="font-serif text-lg leading-relaxed text-[var(--ink-primary)]">
                        {step}
                      </p>
                    </li>
                  ))}
                </ol>

                <div className="parchment-inset px-5 py-4 space-y-1">
                  <p className="font-sans text-xs font-semibold text-[var(--ink-primary)] inline-flex items-center gap-1.5">
                    <Flame className="h-3.5 w-3.5 text-[var(--accent-gold)]" /> Madam Rosmerta’s Tasting Note
                  </p>
                  <p className="font-serif italic text-base text-[var(--ink-secondary)]">
                    {activeBeer.tastingNote}
                  </p>
                </div>
              </div>
            </div>
          </RevealOnScroll>
        )}

        {/* ===================== TAB 2: FEAST & TROLLEY RECIPES ===================== */}
        {tab === 'recipes' && (
          <div className="divide-y divide-[var(--border-subtle)]">
            {KITCHEN_RECIPES.map((r) => {
              const s = recipeServings[r.id] ?? r.baseServings;
              const ratio = s / r.baseServings;
              return (
                <article key={r.id} className="py-10 first:pt-2 space-y-6">
                  <div className="flex flex-wrap items-end justify-between gap-4">
                    <div>
                      <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[var(--ink-primary)]">
                        {r.title}
                      </h2>
                      <p className="mt-1 font-serif text-lg italic text-[var(--ink-secondary)]">
                        {r.subtitle}
                      </p>
                      <p className="mt-1 font-sans text-xs text-[var(--ink-muted)]">
                        {r.prepTime} • {r.citation}
                      </p>
                    </div>
                    <div className="flex items-center gap-2 font-sans text-xs text-[var(--ink-muted)]">
                      <span>Servings:</span>
                      {[2, 4, 8].map((n) => (
                        <button
                          key={n}
                          type="button"
                          onClick={() => setRecipeServings((p) => ({ ...p, [r.id]: n }))}
                          className={`w-8 h-8 rounded-full border font-semibold cursor-pointer ${
                            s === n
                              ? 'bg-[var(--accent-crimson)] text-[#FAF2DF] border-[var(--accent-crimson)]'
                              : 'border-[var(--border-subtle)] text-[var(--ink-primary)]'
                          }`}
                        >
                          {n}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
                    <ul className="md:col-span-5 space-y-2 border-l border-[var(--border-subtle)] pl-5">
                      {r.ingredients.map((ing, i) => (
                        <li key={i} className="font-serif text-base text-[var(--ink-primary)]">
                          <strong>
                            {fmtAmount(ing.amount * ratio)} {ing.unit}
                          </strong>{' '}
                          {ing.item}
                        </li>
                      ))}
                    </ul>
                    <div className="md:col-span-7 space-y-4">
                      <ol className="space-y-3">
                        {r.steps.map((st, idx) => (
                          <li key={idx} className="flex gap-3 font-serif text-base leading-relaxed text-[var(--ink-primary)]">
                            <span className="font-display italic text-xl text-[var(--accent-gold)] shrink-0">
                              {idx + 1}.
                            </span>
                            <span>{st}</span>
                          </li>
                        ))}
                      </ol>
                      <p className="font-serif italic text-sm text-[var(--ink-muted)]">
                        Tip: {r.tip}
                      </p>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}

        {/* ===================== TAB 3: DIY PROPS & CRAFTS ===================== */}
        {tab === 'crafts' && (
          <div className="divide-y divide-[var(--border-subtle)]">
            {DIY_CRAFTS.map((c, cIdx) => (
              <article key={c.id} className="py-10 first:pt-2 space-y-6">
                <div className="flex flex-wrap items-baseline justify-between gap-3">
                  <div className="flex items-baseline gap-4">
                    <span className="font-display italic text-2xl text-[var(--accent-gold)]">
                      {['I', 'II', 'III'][cIdx]}
                    </span>
                    <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[var(--ink-primary)]">
                      {c.title}
                    </h2>
                  </div>
                  <span className="font-sans text-xs text-[var(--ink-muted)]">
                    {c.difficulty} • {c.time}
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
                  <div className="md:col-span-5 space-y-2.5">
                    <h3 className="font-sans text-xs font-semibold uppercase tracking-[0.14em] text-[var(--ink-muted)]">
                      Materials
                    </h3>
                    <ul className="space-y-2 border-l-2 border-[var(--accent-gold)] pl-4">
                      {c.materials.map((m, i) => (
                        <li key={i} className="font-serif text-base text-[var(--ink-primary)]">
                          {m}
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="md:col-span-7 space-y-4">
                    <ol className="space-y-3">
                      {c.steps.map((st, idx) => (
                        <li key={idx} className="flex gap-3 font-serif text-base leading-relaxed text-[var(--ink-primary)]">
                          <span className="font-display italic text-xl text-[var(--accent-gold)] shrink-0">
                            {idx + 1}.
                          </span>
                          <span>{st}</span>
                        </li>
                      ))}
                    </ol>
                    <p className="parchment-inset px-4 py-3 font-serif italic text-sm text-[var(--ink-secondary)]">
                      <Sparkles className="inline h-3.5 w-3.5 text-[var(--accent-gold)] mr-1" />
                      {c.finishTip}
                    </p>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}

        {/* ===================== TAB 4: SPELL COMPENDIUM ===================== */}
        {tab === 'spells' && (
          <div className="space-y-7">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--border-subtle)] pb-5">
              <label className="relative flex-1 min-w-[220px] max-w-sm">
                <Search className="h-4 w-4 absolute left-0 top-1/2 -translate-y-1/2 text-[var(--ink-muted)]" />
                <input
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search incantation, effect, or Latin root…"
                  className="w-full bg-transparent border-b border-[var(--border-strong)] pl-6 py-2 font-serif text-base focus:outline-none focus:border-[var(--accent-gold)]"
                />
              </label>

              <div className="flex flex-wrap gap-2">
                {(['All', 'Charm', 'Defence', 'Healing', 'Transfiguration', 'Utility'] as const).map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setSpellCat(cat)}
                    className={`rounded-full border px-3 py-1 font-sans text-xs cursor-pointer ${
                      spellCat === cat
                        ? 'bg-[var(--accent-crimson)] text-[#FAF2DF] border-[var(--accent-crimson)] font-semibold'
                        : 'border-[var(--border-subtle)] text-[var(--ink-muted)] hover:border-[var(--accent-gold)]'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            <div className="divide-y divide-[var(--border-subtle)]">
              {filteredSpells.map((s) => (
                <button
                  key={s.incantation}
                  type="button"
                  data-spell-spark
                  onClick={() => {
                    playChime(soundEnabled, 'correct');
                    pushToast(s.incantation, `${s.pronunciation} — ${s.wandMovement}`, 'gold');
                  }}
                  className="w-full text-left py-5 px-2 -mx-2 grid grid-cols-1 md:grid-cols-12 gap-2 md:gap-6 items-baseline hover:bg-[var(--accent-gold-soft)] transition-colors cursor-pointer"
                >
                  <div className="md:col-span-4 flex items-center gap-2.5">
                    <Wand2 className="h-4 w-4 text-[var(--accent-gold)] shrink-0" />
                    <div>
                      <p className="font-display text-2xl font-bold text-[var(--ink-primary)] leading-none">
                        {s.incantation}
                      </p>
                      <p className="font-sans text-[0.7rem] text-[var(--ink-muted)] mt-1 italic">
                        {s.pronunciation}
                      </p>
                    </div>
                  </div>
                  <p className="md:col-span-5 font-serif text-base text-[var(--ink-secondary)]">
                    {s.effect} <span className="italic text-[var(--ink-muted)]">({s.wandMovement})</span>
                  </p>
                  <div className="md:col-span-3 md:text-right font-sans text-xs text-[var(--ink-muted)]">
                    <p className="font-semibold text-[var(--house-primary)]">{s.category}</p>
                    <p className="mt-0.5 italic">{s.citation}</p>
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      <PageLoreSection
        title="About the Three Broomsticks & Kitchens"
        intro="Owned and poured by the warm, sharp-witted Madam Rosmerta, the Three Broomsticks is Hogsmeade’s liveliest gathering inn—famous for foaming Butterbeer on frosty weekends."
        facts={[
          {
            label: 'Real Butterbeer Strength',
            text: 'In the novels, Butterbeer carries a faint touch of alcohol—barely noticed by wizards, yet potent enough to leave house-elves like Winky utterly tipsy.',
          },
          {
            label: 'Hot or Cold',
            text: 'Students sip steaming tankards in snowy Hogsmeade after Quidditch matches, though chilled foaming bottles are popular during warmer terms.',
          },
          {
            label: 'Helga’s Recipes',
            text: 'Nearly every staple of the Hogwarts feast—treacle tart, roast beef, pumpkin pasties, and steak-and-kidney pudding—traces back to Helga Hufflepuff.',
          },
          {
            label: 'Real-World Counterpart',
            text: 'Pictured above: Durham Cathedral’s stone cloister quadrangle, where Harry released Hedwig into the snowy sky and Ron’s slug-belching scene was filmed.',
          },
        ]}
      />
    </div>
  );
}
