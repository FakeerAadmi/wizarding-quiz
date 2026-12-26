import rawCards from './chocolateFrogCards.json';

export type CardRarity = 'common' | 'uncommon' | 'rare' | 'ultra_rare';

export const RARITY_META: Record<
  CardRarity,
  { label: string; color: string; dotColor: string; order: number }
> = {
  common: {
    label: 'Common',
    color: 'light-dark(#8C6214, #D9B066)',
    dotColor: 'light-dark(#A6761C, #D9B066)',
    order: 0,
  },
  uncommon: {
    label: 'Uncommon',
    color: 'light-dark(#1B6B4A, #52CC94)',
    dotColor: 'light-dark(#228058, #52CC94)',
    order: 1,
  },
  rare: {
    label: 'Rare',
    color: 'light-dark(#1F4F96, #6DAEFF)',
    dotColor: 'light-dark(#265EB0, #6DAEFF)',
    order: 2,
  },
  ultra_rare: {
    label: 'Ultra Rare',
    color: 'light-dark(#9E1D2F, #F06D7E)',
    dotColor: 'light-dark(#B82438, #F06D7E)',
    order: 3,
  },
};

export interface ChocolateFrogCard {
  id: string;
  cardNumber: number;
  name: string;
  years: string;
  title: string;
  house: string;
  distinction: string;
  patronus: string;
  rarity: CardRarity;
  rarityLore: string;
  portraitQuirk: string;
  bio: string;
  notableFacts: string[];
  portraitPath?: string;
  accentHex: string;
  status: 'ready' | 'queued';
}

export const CHOCOLATE_FROG_CARDS: ChocolateFrogCard[] = rawCards as ChocolateFrogCard[];
