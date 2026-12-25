'use client';

import React, { useEffect, useState } from 'react';
import { HOUSES, PATRONUS_OPTIONS, WAND_CORES, WAND_WOODS } from '@/data/inUniverse';
import { useWizarding } from '@/context/WizardingContext';
import { SortingCeremony } from '@/components/SortingCeremony';
import { OwlCertificate } from '@/components/OwlCertificate';
import { PersonalizedTicket } from '@/components/PersonalizedTicket';
import { FoilTiltStage } from '@/components/FoilTiltStage';
import { PageHero } from '@/components/PageHero';
import { RevealOnScroll } from '@/components/RevealOnScroll';
import { Database } from 'lucide-react';

export default function TrunkPage() {
  const {
    profile,
    updateProfile,
    supabaseEnabled,
    isAuthenticated,
    setAuthDialogOpen,
    signOut,
    pushToast,
  } = useWizarding();

  const [nameDraft, setNameDraft] = useState(profile.wizardName);
  const [wandWood, setWandWood] = useState('Holly');
  const [wandCore, setWandCore] = useState('Phoenix feather');
  const [wandLength, setWandLength] = useState('11"');
  const [patronus, setPatronus] = useState(profile.patronus);

  useEffect(() => {
    setNameDraft(profile.wizardName);
    setPatronus(profile.patronus);
  }, [profile.patronus, profile.wizardName]);

  const meta = HOUSES[profile.house];

  const handleSaveDetails = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = nameDraft.trim().slice(0, 40) || 'Visiting Student';
    const wandStr = `${wandWood}, ${wandLength}, ${wandCore.toLowerCase()}`;
    await updateProfile({
      wizardName: cleaned,
      wand: wandStr,
      patronus,
    });
    pushToast('Trunk details updated', 'Your certificate and ticket now reflect your name & wand.', 'house');
  };

  return (
    <div>
      <PageHero
        variant="compact"
        imageSrc="/art/hero-express-viaduct.jpg"
        imageAlt="Crimson steam locomotive crossing a misty Scottish stone viaduct at dusk"
        title="My Hogwarts Trunk"
        subtitle={`${profile.wizardName} • ${profile.sorted ? meta.name : 'Not yet sorted'} • ${profile.housePoints} House Points`}
      >
        <div className="no-print">
          {supabaseEnabled && isAuthenticated ? (
            <button type="button" onClick={signOut} className="btn-hero-ghost rounded-full px-4 py-1.5 text-xs cursor-pointer">
              Sign out
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setAuthDialogOpen(true)}
              className="btn-hero-ghost rounded-full px-4 py-1.5 text-xs cursor-pointer"
            >
              {supabaseEnabled ? 'Sign in / Create account' : 'Edit display name'}
            </button>
          )}
        </div>
      </PageHero>

      <div className="mx-auto max-w-5xl px-5 sm:px-8 pt-12 space-y-16">
        {/* Open Wizard Registry Form (zero card box!) */}
        <form onSubmit={handleSaveDetails} className="no-print space-y-5 border-b border-[var(--border-subtle)] pb-12">
          <h2 className="font-display text-3xl font-semibold text-[var(--ink-primary)]">
            Wizard Registry &amp; Wandlore
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            <label className="lg:col-span-2 block space-y-1">
              <span className="font-sans text-xs text-[var(--ink-muted)]">
                Full Name (Certificate &amp; Ticket)
              </span>
              <input
                type="text"
                maxLength={40}
                value={nameDraft}
                onChange={(e) => setNameDraft(e.target.value)}
                className="w-full border-b border-[var(--border-strong)] bg-transparent px-1 py-2 font-serif text-xl focus:outline-none focus:border-[var(--accent-gold)]"
              />
            </label>

            <label className="block space-y-1">
              <span className="font-sans text-xs text-[var(--ink-muted)]">Wand Wood</span>
              <select
                value={wandWood}
                onChange={(e) => setWandWood(e.target.value)}
                className="w-full border-b border-[var(--border-strong)] bg-transparent px-1 py-2 font-sans text-sm focus:outline-none"
              >
                {WAND_WOODS.map((w) => (
                  <option key={w} value={w}>{w}</option>
                ))}
              </select>
            </label>

            <label className="block space-y-1">
              <span className="font-sans text-xs text-[var(--ink-muted)]">Supreme Core</span>
              <select
                value={wandCore}
                onChange={(e) => setWandCore(e.target.value)}
                className="w-full border-b border-[var(--border-strong)] bg-transparent px-1 py-2 font-sans text-sm focus:outline-none"
              >
                {WAND_CORES.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </label>

            <label className="block space-y-1">
              <span className="font-sans text-xs text-[var(--ink-muted)]">Length</span>
              <select
                value={wandLength}
                onChange={(e) => setWandLength(e.target.value)}
                className="w-full border-b border-[var(--border-strong)] bg-transparent px-1 py-2 font-sans text-sm focus:outline-none"
              >
                {['9½"', '10¼"', '10¾"', '11"', '11½"', '12"', '12½"', '13"', '14"'].map((l) => (
                  <option key={l} value={l}>{l}</option>
                ))}
              </select>
            </label>
          </div>

          <div className="flex flex-wrap items-end justify-between gap-4 pt-2">
            <label className="block space-y-1 w-full sm:w-64">
              <span className="font-sans text-xs text-[var(--ink-muted)]">Patronus</span>
              <select
                value={patronus}
                onChange={(e) => setPatronus(e.target.value)}
                className="w-full border-b border-[var(--border-strong)] bg-transparent px-1 py-2 font-sans text-sm focus:outline-none"
              >
                <option value="Undiscovered">Undiscovered</option>
                {PATRONUS_OPTIONS.map((p) => (
                  <option key={p} value={p}>{p}</option>
                ))}
              </select>
            </label>

            <button type="submit" className="btn-crimson rounded-full px-6 py-2.5 text-sm cursor-pointer">
              Save Registry Details
            </button>
          </div>
        </form>

        {/* Sorting Ceremony */}
        <RevealOnScroll className="no-print border-b border-[var(--border-subtle)] pb-14">
          <SortingCeremony />
        </RevealOnScroll>

        {/* Personalized Hogwarts Express Ticket with 3D foil tilt & gold shimmer */}
        <RevealOnScroll>
          <FoilTiltStage>
            <PersonalizedTicket />
          </FoilTiltStage>
        </RevealOnScroll>

        {/* Downloadable O.W.L. Certificate with subtle 3D foil sheen */}
        <RevealOnScroll>
          <FoilTiltStage maxTilt={2.5}>
            <OwlCertificate />
          </FoilTiltStage>
        </RevealOnScroll>

        {/* Quiet collapsible backend note */}
        <details className="no-print border-t border-[var(--border-subtle)] pt-6 text-sm">
          <summary className="font-sans font-medium text-[var(--ink-secondary)] cursor-pointer flex items-center gap-2">
            <Database className="h-4 w-4 text-[var(--accent-gold)]" />
            Backend Status: {supabaseEnabled ? 'Connected to Supabase Cloud' : 'Zero-Config Local Mode (ready for free cloud sync)'}
          </summary>
          <div className="mt-3 space-y-2 text-[var(--ink-muted)] leading-relaxed font-sans text-xs max-w-2xl">
            <p>
              To enable real email/password accounts, persistent cross-device transcripts, and a live global House Cup:
            </p>
            <ol className="list-decimal list-inside space-y-1">
              <li>Create a free project at <strong>supabase.com</strong>.</li>
              <li>Paste <code>supabase/schema.sql</code> into the SQL Editor and click Run.</li>
              <li>Copy <code>.env.example</code> to <code>.env.local</code> with your Project URL &amp; Anon Key.</li>
              <li>Deploy free to <strong>Vercel</strong> with those same two environment variables.</li>
            </ol>
          </div>
        </details>
      </div>
    </div>
  );
}
