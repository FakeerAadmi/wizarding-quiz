'use client';

import React, { useState } from 'react';
import { useWizarding } from '@/context/WizardingContext';
import { WizardingDialog } from './WizardingDialog';
import Link from 'next/link';

export function AuthDialog() {
  const {
    authDialogOpen,
    setAuthDialogOpen,
    supabaseEnabled,
    isAuthenticated,
    profile,
    updateProfile,
    signIn,
    signUp,
    signOut,
  } = useWizarding();

  const [tab, setTab] = useState<'signin' | 'signup'>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [wizardName, setWizardName] = useState(profile.wizardName);
  const [status, setStatus] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const handleLocalSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!wizardName.trim()) {
      setStatus('Please enter a wizard or witch name.');
      return;
    }
    await updateProfile({ wizardName: wizardName.trim().slice(0, 40) });
    setAuthDialogOpen(false);
  };

  const handleRemoteSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setStatus(null);
    const res =
      tab === 'signin'
        ? await signIn(email, password)
        : await signUp(email, password, wizardName);
    setBusy(false);
    if (res.error) {
      setStatus(res.error);
    } else {
      setAuthDialogOpen(false);
    }
  };

  return (
    <WizardingDialog
      open={authDialogOpen}
      onClose={() => {
        setAuthDialogOpen(false);
        setStatus(null);
      }}
      title={supabaseEnabled ? 'Ministry Registry Account' : 'Wizard Trunk Profile'}
      subtitle={
        supabaseEnabled
          ? 'Sync your House Points and O.W.L. grades across the live global House Cup.'
          : 'Running in zero-config Local Mode. Your progress saves automatically in this browser.'
      }
    >
      {supabaseEnabled && isAuthenticated ? (
        <div className="space-y-4">
          <div className="parchment-inset rounded-md p-4">
            <p className="font-sans text-xs text-[var(--ink-muted)]">Signed in as</p>
            <p className="font-display text-2xl font-bold text-[var(--ink-primary)]">
              {profile.wizardName}
            </p>
            <p className="text-sm text-[var(--ink-secondary)]">{profile.email}</p>
          </div>
          <div className="flex flex-wrap justify-between gap-2">
            <Link
              href="/trunk"
              onClick={() => setAuthDialogOpen(false)}
              className="btn-crimson rounded-md px-4 py-2 text-sm"
            >
              Open My Trunk
            </Link>
            <button
              type="button"
              onClick={async () => {
                await signOut();
                setAuthDialogOpen(false);
              }}
              className="btn-outline rounded-md px-4 py-2 text-sm cursor-pointer"
            >
              Sign out
            </button>
          </div>
        </div>
      ) : supabaseEnabled ? (
        <form onSubmit={handleRemoteSubmit} className="space-y-4">
          <div className="flex gap-2 border-b border-[var(--border-subtle)] pb-2">
            <button
              type="button"
              onClick={() => setTab('signin')}
              className={`font-sans text-sm px-3 py-1 rounded cursor-pointer ${
                tab === 'signin' ? 'btn-crimson' : 'text-[var(--ink-muted)]'
              }`}
            >
              Sign in
            </button>
            <button
              type="button"
              onClick={() => setTab('signup')}
              className={`font-sans text-sm px-3 py-1 rounded cursor-pointer ${
                tab === 'signup' ? 'btn-crimson' : 'text-[var(--ink-muted)]'
              }`}
            >
              Create account
            </button>
          </div>

          {tab === 'signup' && (
            <label className="block space-y-1">
              <span className="font-sans text-sm font-medium text-[var(--ink-secondary)]">
                Wizard or witch name
              </span>
              <input
                type="text"
                required
                maxLength={40}
                value={wizardName}
                onChange={(e) => setWizardName(e.target.value)}
                className="w-full rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)] px-3 py-2 font-serif text-base"
                placeholder="e.g., Hermione Granger"
              />
            </label>
          )}

          <label className="block space-y-1">
            <span className="font-sans text-sm font-medium text-[var(--ink-secondary)]">
              Owl-post email
            </span>
            <input
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)] px-3 py-2 font-sans text-sm"
            />
          </label>

          <label className="block space-y-1">
            <span className="font-sans text-sm font-medium text-[var(--ink-secondary)]">
              Password
            </span>
            <input
              type="password"
              required
              minLength={6}
              autoComplete={tab === 'signin' ? 'current-password' : 'new-password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)] px-3 py-2 font-sans text-sm"
            />
          </label>

          {status && (
            <p className="font-sans text-sm text-red-700 dark:text-red-400">{status}</p>
          )}

          <button
            type="submit"
            disabled={busy}
            className="btn-crimson w-full rounded-md px-4 py-2.5 text-sm cursor-pointer disabled:opacity-60"
          >
            {busy ? 'Consulting the Registry…' : tab === 'signin' ? 'Sign in' : 'Enroll at Hogwarts'}
          </button>
        </form>
      ) : (
        <form onSubmit={handleLocalSave} className="space-y-4">
          <label className="block space-y-1.5">
            <span className="font-sans text-sm font-medium text-[var(--ink-secondary)]">
              Your name (appears on your O.W.L. Certificate &amp; Ticket)
            </span>
            <input
              type="text"
              required
              maxLength={40}
              autoFocus
              value={wizardName}
              onChange={(e) => setWizardName(e.target.value)}
              className="w-full rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)] px-3 py-2 font-serif text-lg"
              placeholder="e.g., Shreyas"
            />
          </label>
          {status && (
            <p className="font-sans text-sm text-red-700 dark:text-red-400">{status}</p>
          )}
          <div className="parchment-inset rounded-md p-3 text-xs font-sans text-[var(--ink-muted)] leading-relaxed">
            Want real cloud accounts &amp; a multi-user live global leaderboard? Copy{' '}
            <code>.env.example</code> to <code>.env.local</code>, add your free Supabase keys, and
            run <code>supabase/schema.sql</code>.
          </div>
          <div className="flex justify-end gap-2">
            <Link
              href="/trunk"
              onClick={() => setAuthDialogOpen(false)}
              className="btn-outline rounded-md px-4 py-2 text-sm"
            >
              Sorting &amp; Keepsakes
            </Link>
            <button type="submit" className="btn-crimson rounded-md px-5 py-2 text-sm cursor-pointer">
              Save name
            </button>
          </div>
        </form>
      )}
    </WizardingDialog>
  );
}
