export type HouseId = 'gryffindor' | 'slytherin' | 'ravenclaw' | 'hufflepuff';

export type CanonSource =
  | 'book'
  | 'film'
  | 'pottermore'
  | 'hogwarts-legacy'
  | 'fantastic-beasts';

export type Difficulty =
  | 'first-year'
  | 'owl'
  | 'newt'
  | 'order-of-merlin';

export type OwlGrade = 'O' | 'E' | 'A' | 'P' | 'D' | 'T';

export type SubjectId =
  | 'potions'
  | 'dada'
  | 'charms'
  | 'transfiguration'
  | 'creatures'
  | 'history'
  | 'herbology'
  | 'mixed';

export interface QuizQuestion {
  id: string;
  subject: Exclude<SubjectId, 'mixed'>;
  difficulty: Difficulty;
  canonSource: CanonSource;
  question: string;
  options: [string, string, string, string];
  correctIndex: 0 | 1 | 2 | 3;
  citation: string;
  explanation: string;
}

export interface SkeeterStatement {
  id: string;
  canonSource: CanonSource;
  difficulty: Difficulty;
  statement: string;
  isCanonFact: boolean;
  citation: string;
  explanation: string;
}

export interface QuoteQuestion {
  id: string;
  canonSource: CanonSource;
  difficulty: Difficulty;
  quote: string;
  options: [string, string, string, string];
  correctIndex: 0 | 1 | 2 | 3;
  citation: string;
  context: string;
}

export interface HouseMeta {
  id: HouseId;
  name: string;
  founder: string;
  colorsLabel: string;
  primary: string;
  secondary: string;
  gemColor: string;
  gemHighlight: string;
  animal: string;
  element: string;
  ghost: string;
  commonRoom: string;
  motto: string;
  traits: string;
}

export interface LedgerEntry {
  id: string;
  wizardName: string;
  house: HouseId;
  points: number;
  reason: string;
  sourceKind: 'owl' | 'skeeter' | 'quotes' | 'snitch' | 'riddle' | 'sorting' | 'bonus';
  createdAt: string;
}

export interface LeaderboardRow {
  id: string;
  wizardName: string;
  house: HouseId;
  housePoints: number;
  wand?: string;
  patronus?: string;
  isCurrentUser?: boolean;
}

export const OWL_GRADE_META: Record<OwlGrade, { label: string; pass: boolean; desc: string }> = {
  O: { label: 'Outstanding', pass: true, desc: 'Top mark in the Wizarding Examinations Authority.' },
  E: { label: 'Exceeds Expectations', pass: true, desc: 'Sufficient for N.E.W.T. study in most departments.' },
  A: { label: 'Acceptable', pass: true, desc: 'A solid passing grade on the parchment.' },
  P: { label: 'Poor', pass: false, desc: 'Below passing mark; further library revision advised.' },
  D: { label: 'Dreadful', pass: false, desc: 'A severe disappointment to the Head of House.' },
  T: { label: 'Troll', pass: false, desc: 'Even Professor Binns would have woken up.' },
};

export const GRADE_RANK: Record<OwlGrade, number> = { O: 6, E: 5, A: 4, P: 3, D: 2, T: 1 };

export function computeOwlGrade(score: number, total: number): OwlGrade {
  if (total <= 0) return 'T';
  const pct = (score / total) * 100;
  if (pct >= 90) return 'O';
  if (pct >= 75) return 'E';
  if (pct >= 60) return 'A';
  if (pct >= 45) return 'P';
  if (pct >= 30) return 'D';
  return 'T';
}

export const CANON_META: Record<CanonSource, { label: string; shortLabel: string; badgeClass: string }> = {
  book: { label: 'UK Book Canon', shortLabel: 'Book Canon', badgeClass: 'badge-book' },
  film: { label: 'Film Adaptation', shortLabel: 'Film', badgeClass: 'badge-film' },
  pottermore: { label: 'Wizarding World / Pottermore', shortLabel: 'Pottermore', badgeClass: 'badge-pottermore' },
  'hogwarts-legacy': { label: 'Hogwarts Legacy (1890)', shortLabel: 'Hogwarts Legacy', badgeClass: 'badge-legacy' },
  'fantastic-beasts': { label: 'Fantastic Beasts', shortLabel: 'Fantastic Beasts', badgeClass: 'badge-beasts' },
};

export const SUBJECT_META: Record<SubjectId, { label: string; shortLabel: string }> = {
  mixed: { label: 'Full O.W.L. Sitting (All Subjects)', shortLabel: 'Full Sitting' },
  potions: { label: 'Potions', shortLabel: 'Potions' },
  dada: { label: 'Defence Against the Dark Arts', shortLabel: 'D.A.D.A.' },
  charms: { label: 'Charms', shortLabel: 'Charms' },
  transfiguration: { label: 'Transfiguration', shortLabel: 'Transfiguration' },
  creatures: { label: 'Care of Magical Creatures', shortLabel: 'Magical Creatures' },
  history: { label: 'History of Magic', shortLabel: 'History of Magic' },
  herbology: { label: 'Herbology', shortLabel: 'Herbology' },
};

export const DIFFICULTY_META: Record<Difficulty, { label: string; pointMultiplier: number }> = {
  'first-year': { label: 'First-Year', pointMultiplier: 1.0 },
  owl: { label: 'O.W.L.', pointMultiplier: 1.4 },
  newt: { label: 'N.E.W.T.', pointMultiplier: 1.8 },
  'order-of-merlin': { label: 'Order of Merlin', pointMultiplier: 2.3 },
};
