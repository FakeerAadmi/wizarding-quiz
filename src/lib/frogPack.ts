import type { CardRarity, ChocolateFrogCard } from '@/data/chocolateFrogCards';

export const FROG_COLLECTION_STORAGE_KEY = 'wea_frog_collection_v1';

export interface FrogCollectionState {
  counts: Record<string, number>;
  boxesOpened: number;
  bonusBoxes: number;
  recentPulls: Array<{ cardId: string; pulledAt: string }>;
}

export const EMPTY_FROG_COLLECTION: FrogCollectionState = {
  counts: {},
  boxesOpened: 0,
  bonusBoxes: 0,
  recentPulls: [],
};

/** Canon-weighted tier odds honoring Philosopher's Stone Ch. 6. */
export const PACK_TIER_WEIGHTS: Record<CardRarity, number> = {
  common: 0.55,
  uncommon: 0.27,
  rare: 0.13,
  ultra_rare: 0.05,
};

function canUseStorage(): boolean {
  return typeof window !== 'undefined' && typeof window.localStorage !== 'undefined';
}

export function loadFrogCollection(): FrogCollectionState {
  if (!canUseStorage()) return { ...EMPTY_FROG_COLLECTION };
  try {
    const raw = window.localStorage.getItem(FROG_COLLECTION_STORAGE_KEY);
    if (!raw) return { ...EMPTY_FROG_COLLECTION };
    const parsed = JSON.parse(raw) as Partial<FrogCollectionState>;
    return {
      counts: parsed.counts && typeof parsed.counts === 'object' ? { ...parsed.counts } : {},
      boxesOpened: typeof parsed.boxesOpened === 'number' ? parsed.boxesOpened : 0,
      bonusBoxes: typeof parsed.bonusBoxes === 'number' ? parsed.bonusBoxes : 0,
      recentPulls: Array.isArray(parsed.recentPulls) ? parsed.recentPulls.slice(0, 20) : [],
    };
  } catch {
    return { ...EMPTY_FROG_COLLECTION };
  }
}

export function saveFrogCollection(state: FrogCollectionState): void {
  if (!canUseStorage()) return;
  try {
    window.localStorage.setItem(FROG_COLLECTION_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors
  }
}

/**
 * Draws one card from the illustrated pool using canon-weighted tier odds.
 * Dumbledore (#42) receives a 1.6x weight inside Common, nodding to Ron's "about six".
 */
export function rollChocolateFrogCard(readyCards: ChocolateFrogCard[]): ChocolateFrogCard {
  const pool = readyCards.filter((c) => c.status === 'ready');
  const activePool = pool.length > 0 ? pool : readyCards;

  const byTier: Record<CardRarity, ChocolateFrogCard[]> = {
    common: [],
    uncommon: [],
    rare: [],
    ultra_rare: [],
  };
  for (const card of activePool) {
    byTier[card.rarity].push(card);
  }

  const availableTiers = (Object.keys(PACK_TIER_WEIGHTS) as CardRarity[]).filter(
    (t) => byTier[t].length > 0
  );
  const totalWeight = availableTiers.reduce((sum, t) => sum + PACK_TIER_WEIGHTS[t], 0);
  let r = Math.random() * totalWeight;
  let chosenTier: CardRarity = availableTiers[0];

  for (const tier of availableTiers) {
    r -= PACK_TIER_WEIGHTS[tier];
    if (r <= 0) {
      chosenTier = tier;
      break;
    }
  }

  const tierCards = byTier[chosenTier];
  const cardWeights = tierCards.map((c) => (c.id === 'albus-dumbledore' ? 1.6 : 1));
  const cardTotal = cardWeights.reduce((sum, w) => sum + w, 0);
  let pick = Math.random() * cardTotal;
  for (let i = 0; i < tierCards.length; i++) {
    pick -= cardWeights[i];
    if (pick <= 0) return tierCards[i];
  }
  return tierCards[tierCards.length - 1];
}

export function recordCardPull(cardId: string): {
  nextState: FrogCollectionState;
  isNew: boolean;
  ownedCount: number;
} {
  const current = loadFrogCollection();
  const prevCount = current.counts[cardId] ?? 0;
  const nextCount = prevCount + 1;
  const nextState: FrogCollectionState = {
    counts: {
      ...current.counts,
      [cardId]: nextCount,
    },
    boxesOpened: current.boxesOpened + 1,
    bonusBoxes: Math.max(0, current.bonusBoxes - 1),
    recentPulls: [
      { cardId, pulledAt: new Date().toISOString() },
      ...current.recentPulls,
    ].slice(0, 20),
  };
  saveFrogCollection(nextState);
  return {
    nextState,
    isNew: prevCount === 0,
    ownedCount: nextCount,
  };
}

export function grantBonusFrogBox(count = 1): FrogCollectionState {
  const current = loadFrogCollection();
  const nextState: FrogCollectionState = {
    ...current,
    bonusBoxes: current.bonusBoxes + count,
  };
  saveFrogCollection(nextState);
  return nextState;
}

export function getPullQuip(
  card: ChocolateFrogCard,
  ownedCount: number,
  isNew: boolean
): string {
  if (card.id === 'albus-dumbledore') {
    if (ownedCount >= 6) {
      return `That’s ${ownedCount} Albus Dumbledores—you’ve officially tied Ron Weasley’s satchel.`;
    }
    if (!isNew) {
      return `Another Dumbledore (#${ownedCount})! Ron swears he has about six of these already.`;
    }
    return 'Your very first card—and just like Harry on the Hogwarts Express, it’s Dumbledore.';
  }

  if (card.rarity === 'ultra_rare') {
    return isNew
      ? 'An extraordinary pull—millennium-old Founder editions seldom leave the foil tray!'
      : `A duplicate Founder card (×${ownedCount})—collectors in Hogsmeade would trade heavily for this.`;
  }

  if (card.rarity === 'rare') {
    return isNew
      ? 'Rare foil shimmer! Most first-years open twenty boxes before spotting one of these.'
      : `Rare duplicate secured (×${ownedCount})—keep it dry inside your prized folio.`;
  }

  if (isNew) {
    return 'Freshly unsealed from the Honeydukes blister tray and logged in your personal folio.';
  }

  return `Duplicate pull (×${ownedCount})—always handy to swap for Agrippa or Ptolemy.`;
}
