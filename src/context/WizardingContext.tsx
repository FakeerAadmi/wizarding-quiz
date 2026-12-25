'use client';

import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  BASE_HOUSE_TOTALS,
  SEED_LEADERBOARD,
  SEED_LEDGER,
} from '@/data/inUniverse';
import {
  GRADE_RANK,
  type HouseId,
  type LeaderboardRow,
  type LedgerEntry,
  type OwlGrade,
  type SubjectId,
} from '@/data/types';
import { getSupabaseClient, isSupabaseConfigured } from '@/lib/supabase';
import { playChime } from '@/lib/soundscape';

export interface WizardProfile {
  id: string;
  wizardName: string;
  house: HouseId;
  sorted: boolean;
  wand: string;
  patronus: string;
  housePoints: number;
  bestGrades: Partial<Record<SubjectId, OwlGrade>>;
  ticketNumber: string;
  compartment: string;
  email?: string;
}

interface ToastMessage {
  id: string;
  title: string;
  detail?: string;
  tone?: 'gold' | 'house' | 'muted';
}

interface AwardOptions {
  points: number;
  reason: string;
  sourceKind: LedgerEntry['sourceKind'];
  subject?: SubjectId;
  difficulty?: string;
  score?: number;
  total?: number;
  grade?: OwlGrade;
}

interface WizardingContextValue {
  hydrated: boolean;
  supabaseEnabled: boolean;
  isAuthenticated: boolean;
  profile: WizardProfile;
  houseTotals: Record<HouseId, number>;
  leaderboard: LeaderboardRow[];
  ledger: LedgerEntry[];
  soundEnabled: boolean;
  toggleSound: () => void;
  mapOpen: boolean;
  openMap: () => void;
  closeMap: () => void;
  snitchCaught: boolean;
  catchSnitch: () => void;
  solvedRiddles: string[];
  markRiddleSolved: (id: string, title: string) => Promise<void>;
  updateProfile: (patch: Partial<Pick<WizardProfile, 'wizardName' | 'house' | 'sorted' | 'wand' | 'patronus'>>) => Promise<void>;
  awardPoints: (opts: AwardOptions) => Promise<number>;
  signIn: (email: string, password: string) => Promise<{ error?: string }>;
  signUp: (email: string, password: string, wizardName: string) => Promise<{ error?: string }>;
  signOut: () => Promise<void>;
  authDialogOpen: boolean;
  setAuthDialogOpen: (open: boolean) => void;
  knockerDialogOpen: boolean;
  setKnockerDialogOpen: (open: boolean) => void;
  toasts: ToastMessage[];
  pushToast: (title: string, detail?: string, tone?: ToastMessage['tone']) => void;
  dismissToast: (id: string) => void;
}

const STORAGE_PROFILE_KEY = 'wea_local_profile_v1';
const STORAGE_LEDGER_KEY = 'wea_local_ledger_v1';
const STORAGE_SOUND_KEY = 'wea_sound_enabled_v1';
const STORAGE_RIDDLES_KEY = 'wea_solved_riddles_v1';
const SESSION_MAP_KEY = 'wea_map_unfurl_v1';
const SESSION_SNITCH_KEY = 'wea_snitch_caught_v1';

const DEFAULT_PROFILE: WizardProfile = {
  id: 'local-wizard',
  wizardName: 'Visiting Student',
  house: 'gryffindor',
  sorted: false,
  wand: 'Holly, 11", phoenix feather',
  patronus: 'Undiscovered',
  housePoints: 0,
  bestGrades: {},
  ticketNumber: '257',
  compartment: 'C-4',
};

const WizardingContext = createContext<WizardingContextValue | null>(null);

function deterministicTicketMeta(seed: string): { ticketNumber: string; compartment: string } {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i++) {
    h ^= seed.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  const num = 100 + (Math.abs(h) % 899);
  const letters = ['A', 'B', 'C', 'D', 'E', 'F'];
  const compLetter = letters[Math.abs(h >> 4) % letters.length];
  const compNum = 1 + (Math.abs(h >> 8) % 9);
  return { ticketNumber: String(num), compartment: `${compLetter}-${compNum}` };
}

export function WizardingProvider({ children }: { children: React.ReactNode }) {
  const [hydrated, setHydrated] = useState(false);
  const [profile, setProfile] = useState<WizardProfile>(DEFAULT_PROFILE);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [remoteHouseTotals, setRemoteHouseTotals] = useState<Record<HouseId, number> | null>(null);
  const [remoteLeaderboard, setRemoteLeaderboard] = useState<LeaderboardRow[] | null>(null);
  const [localLedger, setLocalLedger] = useState<LedgerEntry[]>(SEED_LEDGER);
  const [remoteLedger, setRemoteLedger] = useState<LedgerEntry[] | null>(null);
  const [soundEnabled, setSoundEnabled] = useState(false);
  const [mapOpen, setMapOpen] = useState(false);
  const [snitchCaught, setSnitchCaught] = useState(false);
  const [solvedRiddles, setSolvedRiddles] = useState<string[]>([]);
  const [authDialogOpen, setAuthDialogOpen] = useState(false);
  const [knockerDialogOpen, setKnockerDialogOpen] = useState(false);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const pushToast = useCallback(
    (title: string, detail?: string, tone: ToastMessage['tone'] = 'gold') => {
      const id = `t-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      setToasts((prev) => [...prev.slice(-3), { id, title, detail, tone }]);
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 4800);
    },
    []
  );

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  // Load persisted client preferences & local state after mount (SSR-safe)
  useEffect(() => {
    try {
      const savedProfile = localStorage.getItem(STORAGE_PROFILE_KEY);
      if (savedProfile) {
        const parsed = JSON.parse(savedProfile) as Partial<WizardProfile>;
        setProfile((prev) => ({
          ...prev,
          ...parsed,
          bestGrades: parsed.bestGrades ?? {},
        }));
      }
      const savedLedger = localStorage.getItem(STORAGE_LEDGER_KEY);
      if (savedLedger) {
        const parsed = JSON.parse(savedLedger) as LedgerEntry[];
        if (Array.isArray(parsed) && parsed.length > 0) setLocalLedger(parsed);
      }
      const savedSound = localStorage.getItem(STORAGE_SOUND_KEY);
      if (savedSound === 'true') setSoundEnabled(true);
      const savedRiddles = localStorage.getItem(STORAGE_RIDDLES_KEY);
      if (savedRiddles) setSolvedRiddles(JSON.parse(savedRiddles) as string[]);

      // Let visitors land straight on the full-bleed Great Hall parallax hero;
      // the Marauder's Map cover can be summoned anytime from the header/footer.
      if (sessionStorage.getItem(SESSION_SNITCH_KEY) === 'true') setSnitchCaught(true);
    } catch {
      // Ignore storage errors in restricted browsing contexts
    }
    setHydrated(true);
  }, []);

  // Sync active House attribute onto <html> for book-accurate accent variables
  useEffect(() => {
    document.documentElement.dataset.house = profile.house;
  }, [profile.house]);

  // Fetch global House Cup data when Supabase is configured
  const refreshRemoteData = useCallback(async () => {
    const supabase = getSupabaseClient();
    if (!supabase) return;

    const [{ data: totalsData }, { data: profilesData }, { data: ledgerData }] = await Promise.all([
      supabase.from('house_totals').select('house, total_points'),
      supabase
        .from('profiles')
        .select('id, wizard_name, house, house_points, wand, patronus')
        .order('house_points', { ascending: false })
        .limit(25),
      supabase
        .from('house_points_ledger')
        .select('id, wizard_name, house, points, reason, source_kind, created_at')
        .order('created_at', { ascending: false })
        .limit(30),
    ]);

    if (totalsData && totalsData.length > 0) {
      const next: Record<HouseId, number> = {
        gryffindor: 0,
        ravenclaw: 0,
        hufflepuff: 0,
        slytherin: 0,
      };
      for (const row of totalsData as Array<{ house: HouseId; total_points: number }>) {
        next[row.house] = Number(row.total_points) || 0;
      }
      setRemoteHouseTotals(next);
    }

    if (profilesData) {
      setRemoteLeaderboard(
        (profilesData as Array<{
          id: string;
          wizard_name: string;
          house: HouseId;
          house_points: number;
          wand?: string;
          patronus?: string;
        }>).map((r) => ({
          id: r.id,
          wizardName: r.wizard_name,
          house: r.house,
          housePoints: r.house_points,
          wand: r.wand,
          patronus: r.patronus,
        }))
      );
    }

    if (ledgerData) {
      setRemoteLedger(
        (ledgerData as Array<{
          id: string;
          wizard_name: string;
          house: HouseId;
          points: number;
          reason: string;
          source_kind: LedgerEntry['sourceKind'];
          created_at: string;
        }>).map((l) => ({
          id: l.id,
          wizardName: l.wizard_name,
          house: l.house,
          points: l.points,
          reason: l.reason,
          sourceKind: l.source_kind,
          createdAt: l.created_at,
        }))
      );
    }
  }, []);

  // Load Supabase session + Realtime subscription when configured
  useEffect(() => {
    const supabase = getSupabaseClient();
    if (!supabase) return;

    const loadUserProfile = async (userId: string, email?: string) => {
      const { data } = await supabase
        .from('profiles')
        .select('id, wizard_name, house, sorted, wand, patronus, house_points, best_grades')
        .eq('id', userId)
        .single();
      if (data) {
        const meta = deterministicTicketMeta(data.id);
        setProfile({
          id: data.id,
          wizardName: data.wizard_name,
          house: data.house as HouseId,
          sorted: Boolean(data.sorted),
          wand: data.wand,
          patronus: data.patronus,
          housePoints: data.house_points,
          bestGrades: (data.best_grades as Partial<Record<SubjectId, OwlGrade>>) || {},
          ticketNumber: meta.ticketNumber,
          compartment: meta.compartment,
          email,
        });
      }
    };

    supabase.auth.getSession().then(({ data }) => {
      if (data.session?.user) {
        setIsAuthenticated(true);
        loadUserProfile(data.session.user.id, data.session.user.email);
      }
    });

    const { data: authSub } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session?.user) {
        setIsAuthenticated(true);
        loadUserProfile(session.user.id, session.user.email);
      } else {
        setIsAuthenticated(false);
      }
    });

    refreshRemoteData();

    const channel = supabase
      .channel('house-cup-live')
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'house_points_ledger' },
        () => {
          refreshRemoteData();
        }
      )
      .subscribe();

    return () => {
      authSub.subscription.unsubscribe();
      supabase.removeChannel(channel);
    };
  }, [refreshRemoteData]);

  // Persist local profile & ledger in Local Mode
  const persistLocalProfile = useCallback((next: WizardProfile) => {
    setProfile(next);
    try {
      localStorage.setItem(STORAGE_PROFILE_KEY, JSON.stringify(next));
    } catch {
      // ignore
    }
  }, []);

  const toggleSound = useCallback(() => {
    setSoundEnabled((prev) => {
      const next = !prev;
      try {
        localStorage.setItem(STORAGE_SOUND_KEY, String(next));
      } catch {
        // ignore
      }
      if (next) playChime(true, 'owl');
      return next;
    });
  }, []);

  const openMap = useCallback(() => {
    setMapOpen(true);
    try {
      sessionStorage.removeItem(SESSION_MAP_KEY);
    } catch {
      // ignore
    }
  }, []);

  const closeMap = useCallback(() => {
    setMapOpen(false);
    playChime(soundEnabled, 'quill');
    try {
      sessionStorage.setItem(SESSION_MAP_KEY, 'unfurled');
    } catch {
      // ignore
    }
  }, [soundEnabled]);

  const updateProfile = useCallback(
    async (patch: Partial<Pick<WizardProfile, 'wizardName' | 'house' | 'sorted' | 'wand' | 'patronus'>>) => {
      const nextName = patch.wizardName ?? profile.wizardName;
      const meta = deterministicTicketMeta(`${profile.id}-${nextName}`);
      const next: WizardProfile = {
        ...profile,
        ...patch,
        ticketNumber: isAuthenticated ? profile.ticketNumber : meta.ticketNumber,
        compartment: isAuthenticated ? profile.compartment : meta.compartment,
      };

      const supabase = getSupabaseClient();
      if (supabase && isAuthenticated) {
        const { error } = await supabase
          .from('profiles')
          .update({
            wizard_name: next.wizardName,
            house: next.house,
            sorted: next.sorted,
            wand: next.wand,
            patronus: next.patronus,
          })
          .eq('id', profile.id);
        if (error) {
          pushToast('Could not update profile', error.message, 'muted');
          return;
        }
        setProfile(next);
        await refreshRemoteData();
      } else {
        persistLocalProfile(next);
      }
    },
    [isAuthenticated, persistLocalProfile, profile, pushToast, refreshRemoteData]
  );

  const awardPoints = useCallback(
    async (opts: AwardOptions): Promise<number> => {
      const capped = Math.max(0, Math.min(200, Math.round(opts.points)));
      if (capped <= 0) return 0;

      const supabase = getSupabaseClient();
      if (supabase && isAuthenticated) {
        const { data, error } = await supabase.rpc('award_house_points', {
          p_points: capped,
          p_reason: opts.reason,
          p_source_kind: opts.sourceKind,
          p_subject: opts.subject ?? null,
          p_difficulty: opts.difficulty ?? null,
          p_score: opts.score ?? null,
          p_total: opts.total ?? null,
          p_grade: opts.grade ?? null,
        });
        if (!error && data) {
          const nextGrades = { ...profile.bestGrades };
          if (opts.subject && opts.grade) {
            const prev = nextGrades[opts.subject];
            if (!prev || GRADE_RANK[opts.grade] > GRADE_RANK[prev]) {
              nextGrades[opts.subject] = opts.grade;
            }
          }
          setProfile((p) => ({
            ...p,
            housePoints: Number((data as { new_total?: number }).new_total ?? p.housePoints + capped),
            bestGrades: nextGrades,
          }));
          await refreshRemoteData();
          return capped;
        }
      }

      // Local Mode fallback (or unauthenticated guest sitting)
      const nextGrades = { ...profile.bestGrades };
      if (opts.subject && opts.grade) {
        const prev = nextGrades[opts.subject];
        if (!prev || GRADE_RANK[opts.grade] > GRADE_RANK[prev]) {
          nextGrades[opts.subject] = opts.grade;
        }
      }
      const updatedProfile: WizardProfile = {
        ...profile,
        housePoints: profile.housePoints + capped,
        bestGrades: nextGrades,
      };
      persistLocalProfile(updatedProfile);

      const newEntry: LedgerEntry = {
        id: `local-${Date.now()}`,
        wizardName: updatedProfile.wizardName,
        house: updatedProfile.house,
        points: capped,
        reason: opts.reason,
        sourceKind: opts.sourceKind,
        createdAt: new Date().toISOString(),
      };
      setLocalLedger((prev) => {
        const merged = [newEntry, ...prev].slice(0, 30);
        try {
          localStorage.setItem(STORAGE_LEDGER_KEY, JSON.stringify(merged));
        } catch {
          // ignore
        }
        return merged;
      });
      return capped;
    },
    [isAuthenticated, persistLocalProfile, profile, refreshRemoteData]
  );

  const catchSnitch = useCallback(() => {
    if (snitchCaught) return;
    setSnitchCaught(true);
    playChime(soundEnabled, 'snitch');
    try {
      sessionStorage.setItem(SESSION_SNITCH_KEY, 'true');
    } catch {
      // ignore
    }
    awardPoints({
      points: 150,
      reason: 'Caught the Golden Snitch drifting past the margins!',
      sourceKind: 'snitch',
    });
    pushToast('+150 points to your House!', 'You caught the Golden Snitch.', 'gold');
  }, [awardPoints, pushToast, snitchCaught, soundEnabled]);

  const markRiddleSolved = useCallback(
    async (id: string, title: string) => {
      if (solvedRiddles.includes(id)) return;
      const next = [...solvedRiddles, id];
      setSolvedRiddles(next);
      try {
        localStorage.setItem(STORAGE_RIDDLES_KEY, JSON.stringify(next));
      } catch {
        // ignore
      }
      playChime(soundEnabled, 'correct');
      await awardPoints({
        points: 25,
        reason: `Answered the Ravenclaw Eagle Knocker (${title})`,
        sourceKind: 'riddle',
      });
      pushToast('+25 House Points!', 'The bronze eagle knocker swung open cleanly.', 'house');
    },
    [awardPoints, pushToast, solvedRiddles, soundEnabled]
  );

  const signIn = useCallback(async (email: string, password: string) => {
    const supabase = getSupabaseClient();
    if (!supabase) return { error: 'Supabase is not configured yet. Add keys in .env.local to enable cloud accounts.' };
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) return { error: error.message };
    pushToast('Welcome back to Hogwarts', `Signed in as ${email}`, 'house');
    return {};
  }, [pushToast]);

  const signUp = useCallback(async (email: string, password: string, wizardName: string) => {
    const supabase = getSupabaseClient();
    if (!supabase) return { error: 'Supabase is not configured yet. Add keys in .env.local to enable cloud accounts.' };
    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { wizard_name: wizardName.trim() || 'New Student' } },
    });
    if (error) return { error: error.message };
    pushToast('Acceptance Owl Sent', 'Check your inbox if email confirmation is enabled.', 'gold');
    return {};
  }, [pushToast]);

  const signOut = useCallback(async () => {
    const supabase = getSupabaseClient();
    if (supabase) await supabase.auth.signOut();
    setIsAuthenticated(false);
    pushToast('Signed out', 'Continuing in local wizarding archive mode.', 'muted');
  }, [pushToast]);

  // Derived House Totals (merge remote if available; else base + user's local ledger additions)
  const houseTotals = useMemo<Record<HouseId, number>>(() => {
    if (remoteHouseTotals) return remoteHouseTotals;
    const totals: Record<HouseId, number> = { ...BASE_HOUSE_TOTALS };
    for (const entry of localLedger) {
      if (entry.id.startsWith('local-')) {
        totals[entry.house] = (totals[entry.house] || 0) + entry.points;
      }
    }
    return totals;
  }, [localLedger, remoteHouseTotals]);

  const leaderboard = useMemo<LeaderboardRow[]>(() => {
    const base = remoteLeaderboard ?? SEED_LEADERBOARD;
    const hasMe = base.some((r) => r.id === profile.id);
    const merged: LeaderboardRow[] = hasMe
      ? base.map((r) => (r.id === profile.id ? { ...r, isCurrentUser: true } : r))
      : [
          ...base,
          {
            id: profile.id,
            wizardName: profile.wizardName,
            house: profile.house,
            housePoints: profile.housePoints,
            wand: profile.wand,
            patronus: profile.patronus,
            isCurrentUser: true,
          },
        ];
    return merged.sort((a, b) => b.housePoints - a.housePoints);
  }, [profile, remoteLeaderboard]);

  const ledger = remoteLedger ?? localLedger;

  const value: WizardingContextValue = {
    hydrated,
    supabaseEnabled: isSupabaseConfigured,
    isAuthenticated,
    profile,
    houseTotals,
    leaderboard,
    ledger,
    soundEnabled,
    toggleSound,
    mapOpen,
    openMap,
    closeMap,
    snitchCaught,
    catchSnitch,
    solvedRiddles,
    markRiddleSolved,
    updateProfile,
    awardPoints,
    signIn,
    signUp,
    signOut,
    authDialogOpen,
    setAuthDialogOpen,
    knockerDialogOpen,
    setKnockerDialogOpen,
    toasts,
    pushToast,
    dismissToast,
  };

  return <WizardingContext.Provider value={value}>{children}</WizardingContext.Provider>;
}

export function useWizarding() {
  const ctx = useContext(WizardingContext);
  if (!ctx) throw new Error('useWizarding must be used inside WizardingProvider');
  return ctx;
}
