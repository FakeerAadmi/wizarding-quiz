'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Moon, Sun, Volume2, VolumeX, KeyRound, Menu, X } from 'lucide-react';
import { useWizarding } from '@/context/WizardingContext';
import { HOUSES } from '@/data/inUniverse';
import { HouseCrest } from './HouseCrest';
import { MaraudersCover } from './MaraudersCover';
import { GoldenSnitch } from './GoldenSnitch';
import { RavenclawKnockerDialog } from './RavenclawKnockerDialog';
import { AuthDialog } from './AuthDialog';
import { SpellSparks } from './SpellSparks';

const NAV_ITEMS = [
  { href: '/', label: 'Great Hall' },
  { href: '/exams', label: 'Exams' },
  { href: '/skeeter', label: 'Quill' },
  { href: '/quotes', label: 'Quotes' },
  { href: '/house-cup', label: 'House Cup' },
  { href: '/apothecary', label: 'Brews & Crafts' },
  { href: '/trunk', label: 'Trunk' },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const {
    profile,
    soundEnabled,
    toggleSound,
    openMap,
    setAuthDialogOpen,
    setKnockerDialogOpen,
    toasts,
    dismissToast,
  } = useWizarding();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  // Scroll tracking for floating dock frost transition + progress beam fallback
  useEffect(() => {
    const supportsScrollAnim =
      typeof CSS !== 'undefined' &&
      CSS.supports('(animation-timeline: scroll()) and (animation-range: 0% 100%)');

    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 54);
      if (!supportsScrollAnim) {
        const docH = document.documentElement.scrollHeight - window.innerHeight;
        const pct = docH > 0 ? Math.max(0, Math.min(1, y / docH)) : 0;
        document.documentElement.style.setProperty('--scroll-progress', pct.toFixed(4));
      }
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Subtle wand-tip candlelight cursor tracking for Nox mode
  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      document.documentElement.style.setProperty('--wand-x', `${e.clientX}px`);
      document.documentElement.style.setProperty('--wand-y', `${e.clientY}px`);
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => window.removeEventListener('pointermove', onMove);
  }, []);

  // Cross-tab color-scheme sync per Modern Web Guidance
  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key !== 'color-scheme') return;
      const meta = document.querySelector<HTMLMetaElement>('meta[name="color-scheme"]');
      if (meta) {
        meta.content = e.newValue === 'light' || e.newValue === 'dark' ? e.newValue : 'light dark';
      }
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  const toggleLumosNox = () => {
    const meta = document.querySelector<HTMLMetaElement>('meta[name="color-scheme"]');
    if (!meta) return;
    const systemDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    const stored = (() => {
      try {
        return localStorage.getItem('color-scheme');
      } catch {
        return null;
      }
    })();
    const currentlyRenderedDark =
      stored === 'dark' ? true : stored === 'light' ? false : systemDark;
    const targetDark = !currentlyRenderedDark;
    const targetScheme = targetDark ? 'dark' : 'light';
    if (targetDark === systemDark) {
      meta.content = 'light dark';
      try { localStorage.removeItem('color-scheme'); } catch { /* ignore */ }
    } else {
      meta.content = targetScheme;
      try { localStorage.setItem('color-scheme', targetScheme); } catch { /* ignore */ }
    }
  };

  const isActive = (href: string) =>
    href === '/' ? pathname === '/' : pathname.startsWith(href);

  const houseMeta = HOUSES[profile.house];

  return (
    <div className="relative min-h-dvh flex flex-col">
      <div className="scroll-progress-beam no-print" aria-hidden="true" />
      <div className="wand-glow" aria-hidden="true" />
      <SpellSparks />
      <MaraudersCover />
      <GoldenSnitch />
      <RavenclawKnockerDialog />
      <AuthDialog />

      {/* Modern Floating Frosted-Glass Pill Navigation Dock */}
      <header className="no-print fixed top-0 left-0 right-0 z-50 px-3 sm:px-5 pt-3 sm:pt-4 pointer-events-none">
        <div
          data-scrolled={scrolled ? 'true' : 'false'}
          className={`floating-nav-dock pointer-events-auto mx-auto max-w-[1160px] rounded-full flex items-center justify-between gap-2 sm:gap-4 transition-all ${
            scrolled ? 'px-3 sm:px-4 py-1.5 mt-0' : 'px-3.5 sm:px-5 py-2 mt-0.5'
          }`}
        >
          {/* Left brand badge with intricate book-canon medallion */}
          <Link href="/" className="flex items-center gap-2.5 shrink-0 pr-1">
            <HouseCrest house={profile.house} size={scrolled ? 28 : 32} />
            <div className="leading-none">
              <p className="font-display font-bold text-lg tracking-wide whitespace-nowrap">
                Wizarding Exams
              </p>
              <p
                className={`font-sans text-[0.62rem] mt-0.5 hidden xl:block whitespace-nowrap ${
                  scrolled ? 'text-[var(--ink-muted)]' : 'text-[#F6ECD6]/72'
                }`}
              >
                {houseMeta.name} • {profile.housePoints} pts
              </p>
            </div>
          </Link>

          {/* Center pill navigation */}
          <nav aria-label="Primary" className="hidden lg:flex items-center gap-0.5">
            {NAV_ITEMS.map((item) => {
              const active = isActive(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`px-3 py-1.5 rounded-full font-sans text-[0.78rem] tracking-wide whitespace-nowrap transition-all ${
                    active
                      ? 'nav-pill-active font-semibold opacity-100'
                      : 'opacity-78 hover:opacity-100'
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          {/* Right compact glass utility cluster */}
          <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => setKnockerDialogOpen(true)}
              title="Ravenclaw Bronze Eagle Knocker (+25 pts)"
              aria-label="Open Ravenclaw Eagle Knocker riddle"
              className="rounded-full p-1.5 opacity-82 hover:opacity-100 transition-opacity cursor-pointer"
            >
              <KeyRound className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={toggleSound}
              title={soundEnabled ? 'Mute chimes' : 'Enable subtle chimes'}
              aria-label={soundEnabled ? 'Mute sound' : 'Enable sound'}
              aria-pressed={soundEnabled}
              className="rounded-full p-1.5 opacity-82 hover:opacity-100 transition-opacity cursor-pointer"
            >
              {soundEnabled ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
            </button>

            <button
              type="button"
              onClick={toggleLumosNox}
              className={`rounded-full px-2.5 py-1 font-sans text-[0.72rem] border cursor-pointer ${
                scrolled
                  ? 'border-[var(--border-strong)] text-[var(--ink-primary)] hover:bg-[var(--accent-gold-soft)]'
                  : 'border-[#F6ECD6]/30 text-[#F6ECD6] hover:border-[#E3B85A] bg-white/5'
              }`}
              aria-label="Toggle Lumos light mode and Nox dark mode"
            >
              <span className="theme-icon-moon">
                <Moon className="h-3 w-3" />
                <span className="hidden sm:inline">Nox</span>
              </span>
              <span className="theme-icon-sun">
                <Sun className="h-3 w-3" />
                <span className="hidden sm:inline">Lumos</span>
              </span>
            </button>

            <button
              type="button"
              onClick={() => setAuthDialogOpen(true)}
              className={`hidden sm:inline-flex items-center rounded-full px-3.5 py-1.5 font-sans text-xs font-semibold cursor-pointer transition-all ${
                scrolled
                  ? 'btn-crimson'
                  : 'bg-[#E7C266] text-[#21120B] hover:bg-[#F3D583]'
              }`}
            >
              {profile.sorted ? profile.wizardName.split(' ')[0] : 'Sign in'}
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label="Toggle navigation menu"
              className="lg:hidden rounded-full p-1.5 cursor-pointer"
            >
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Mobile dropdown glass panel */}
        {mobileMenuOpen && (
          <nav
            aria-label="Mobile navigation"
            className="pointer-events-auto lg:hidden mx-auto max-w-md mt-2 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]/95 backdrop-blur-xl px-4 py-3 space-y-1 shadow-2xl text-[var(--ink-primary)]"
          >
            {NAV_ITEMS.map((item) => {
              const active = isActive(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`block px-3.5 py-2 rounded-xl font-sans text-sm ${
                    active
                      ? 'bg-[var(--house-tint)] text-[var(--house-primary)] font-semibold'
                      : 'text-[var(--ink-secondary)]'
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                setAuthDialogOpen(true);
              }}
              className="mt-2 w-full btn-crimson rounded-xl px-3.5 py-2.5 text-sm cursor-pointer"
            >
              {profile.sorted ? `${profile.wizardName} — Account` : 'Sign in / Set Wizard Name'}
            </button>
          </nav>
        )}
      </header>

      {/* Edge-to-edge Main Canvas */}
      <main className="relative flex-1 w-full">
        {children}
      </main>

      {/* Toast stack */}
      {toasts.length > 0 && (
        <div
          aria-live="polite"
          className="no-print fixed bottom-5 right-5 z-50 flex flex-col gap-2 max-w-sm"
        >
          {toasts.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => dismissToast(t.id)}
              className="bg-[var(--bg-surface)] border-l-4 border-[var(--accent-gold)] px-4 py-3 text-left cursor-pointer shadow-2xl"
            >
              <p className="font-sans font-semibold text-sm text-[var(--ink-primary)]">{t.title}</p>
              {t.detail && <p className="text-xs text-[var(--ink-muted)] mt-0.5">{t.detail}</p>}
            </button>
          ))}
        </div>
      )}

      {/* Quiet Editorial Footer */}
      <footer className="no-print relative border-t border-[var(--border-subtle)] mt-20">
        <div className="mx-auto max-w-6xl px-5 sm:px-8 py-10 flex flex-col sm:flex-row items-center justify-between gap-5 text-sm text-[var(--ink-muted)]">
          <div className="text-center sm:text-left">
            <p className="font-serif italic text-base text-[var(--ink-secondary)]">
              Celebration of UK Book Canon, Film, Pottermore, Hogwarts Legacy &amp; Fantastic Beasts.
            </p>
            <p className="font-sans text-xs mt-1">
              All four House emblems are custom book-canon illustrations (blue &amp; bronze eagle for Ravenclaw).
            </p>
          </div>
          <div className="flex items-center gap-5 shrink-0">
            <Link
              href="/apothecary"
              className="font-sans text-xs underline decoration-[var(--accent-gold)] underline-offset-4 hover:text-[var(--ink-primary)]"
            >
              Butterbeer &amp; Crafts
            </Link>
            <button
              type="button"
              onClick={() => setKnockerDialogOpen(true)}
              className="font-sans text-xs underline decoration-[var(--accent-gold)] underline-offset-4 hover:text-[var(--ink-primary)] cursor-pointer"
            >
              Eagle Knocker
            </button>
            <button
              type="button"
              onClick={openMap}
              className="font-sans text-xs underline decoration-[var(--accent-gold)] underline-offset-4 hover:text-[var(--ink-primary)] cursor-pointer"
            >
              Mischief managed
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
