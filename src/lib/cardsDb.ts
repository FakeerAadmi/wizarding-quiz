import {
  CHOCOLATE_FROG_CARDS,
  RARITY_META,
  type CardRarity,
  type ChocolateFrogCard,
} from '@/data/chocolateFrogCards';
import { getSupabaseClient, isSupabaseConfigured } from './supabase';

export type CardSortBy = 'illustrated' | 'number' | 'rarity' | 'name';

interface SupabaseCardRow {
  id: string;
  card_number: number;
  name: string;
  years: string;
  title: string;
  house: string;
  distinction: string;
  patronus: string;
  rarity: CardRarity;
  rarity_lore: string;
  portrait_quirk: string;
  bio: string;
  notable_facts: string[] | null;
  portrait_path: string | null;
  accent_hex: string;
  status: 'ready' | 'queued';
}

function mapRow(row: SupabaseCardRow): ChocolateFrogCard {
  return {
    id: row.id,
    cardNumber: row.card_number,
    name: row.name,
    years: row.years,
    title: row.title,
    house: row.house,
    distinction: row.distinction,
    patronus: row.patronus,
    rarity: row.rarity,
    rarityLore: row.rarity_lore,
    portraitQuirk: row.portrait_quirk,
    bio: row.bio,
    notableFacts: Array.isArray(row.notable_facts) ? row.notable_facts : [],
    portraitPath: row.portrait_path ?? undefined,
    accentHex: row.accent_hex,
    status: row.status,
  };
}

/** Instant synchronous fallback from the bundled JSON card database. */
export function getLocalCards(): ChocolateFrogCard[] {
  return CHOCOLATE_FROG_CARDS;
}

/**
 * Loads the Chocolate Frog card catalog from Supabase when configured,
 * falling back transparently to the bundled JSON catalog on static export
 * or if the table has not yet been seeded.
 */
export async function fetchChocolateFrogCards(): Promise<ChocolateFrogCard[]> {
  if (!isSupabaseConfigured) return getLocalCards();
  const client = getSupabaseClient();
  if (!client) return getLocalCards();

  try {
    const { data, error } = await client
      .from('chocolate_frog_cards')
      .select(
        'id, card_number, name, years, title, house, distinction, patronus, rarity, rarity_lore, portrait_quirk, bio, notable_facts, portrait_path, accent_hex, status'
      )
      .order('card_number', { ascending: true });

    if (error || !data || data.length === 0) return getLocalCards();
    return (data as SupabaseCardRow[]).map(mapRow);
  } catch {
    return getLocalCards();
  }
}

export function filterAndSortCards(
  cards: ChocolateFrogCard[],
  options: { rarity?: 'all' | CardRarity; sortBy?: CardSortBy; search?: string } = {}
): ChocolateFrogCard[] {
  const { rarity = 'all', sortBy = 'illustrated', search = '' } = options;
  const query = search.trim().toLowerCase().replace(/^#/, '');

  const filtered = cards.filter((c) => {
    if (rarity !== 'all' && c.rarity !== rarity) return false;
    if (!query) return true;
    return (
      c.name.toLowerCase().includes(query) ||
      c.title.toLowerCase().includes(query) ||
      c.house.toLowerCase().includes(query) ||
      String(c.cardNumber).includes(query)
    );
  });

  filtered.sort((a, b) => {
    if (sortBy === 'illustrated') {
      if (a.status !== b.status) return a.status === 'ready' ? -1 : 1;
      return a.cardNumber - b.cardNumber;
    }
    if (sortBy === 'rarity') {
      const diff = RARITY_META[b.rarity].order - RARITY_META[a.rarity].order;
      if (diff !== 0) return diff;
      return a.cardNumber - b.cardNumber;
    }
    if (sortBy === 'name') {
      return a.name.localeCompare(b.name);
    }
    return a.cardNumber - b.cardNumber;
  });

  return filtered;
}
