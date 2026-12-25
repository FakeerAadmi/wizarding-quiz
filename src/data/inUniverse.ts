import type { HouseId, HouseMeta, LeaderboardRow, LedgerEntry } from './types';

export const HOUSES: Record<HouseId, HouseMeta> = {
  gryffindor: {
    id: 'gryffindor',
    name: 'Gryffindor',
    founder: 'Godric Gryffindor',
    colorsLabel: 'Scarlet & Gold',
    primary: '#7D111E',
    secondary: '#D4A138',
    gemColor: '#B81D2B',
    gemHighlight: '#F0717E',
    animal: 'Lion',
    element: 'Fire',
    ghost: 'Nearly Headless Nick (Sir Nicholas de Mimsy-Porpington)',
    commonRoom: 'Gryffindor Tower, seventh floor behind the Fat Lady portrait',
    motto: 'Where dwell the brave at heart.',
    traits: 'Courage, nerve, chivalry, and daring.',
  },
  slytherin: {
    id: 'slytherin',
    name: 'Slytherin',
    founder: 'Salazar Slytherin',
    colorsLabel: 'Emerald Green & Silver',
    primary: '#164A32',
    secondary: '#B8C2C8',
    gemColor: '#1E7A4E',
    gemHighlight: '#7CE0AE',
    animal: 'Serpent',
    element: 'Water',
    ghost: 'The Bloody Baron',
    commonRoom: 'The Dungeons, behind a bare stretch of damp stone wall beneath the Black Lake',
    motto: 'Those cunning folk use any means to achieve their ends.',
    traits: 'Resourcefulness, ambition, determination, and self-preservation.',
  },
  ravenclaw: {
    id: 'ravenclaw',
    name: 'Ravenclaw',
    founder: 'Rowena Ravenclaw',
    colorsLabel: 'Blue & Bronze',
    primary: '#16325C',
    secondary: '#A56A3A',
    gemColor: '#1E4C9A',
    gemHighlight: '#85B4F5',
    animal: 'Eagle',
    element: 'Air',
    ghost: 'The Grey Lady (Helena Ravenclaw)',
    commonRoom: 'Ravenclaw Tower, western side behind a bronze eagle-shaped knocker',
    motto: 'Wit beyond measure is man’s greatest treasure.',
    traits: 'Intelligence, wit, wisdom, curiosity, and originality.',
  },
  hufflepuff: {
    id: 'hufflepuff',
    name: 'Hufflepuff',
    founder: 'Helga Hufflepuff',
    colorsLabel: 'Yellow & Black',
    primary: '#C49317',
    secondary: '#24201E',
    gemColor: '#E3B226',
    gemHighlight: '#FCE288',
    animal: 'Badger',
    element: 'Earth',
    ghost: 'The Fat Friar',
    commonRoom: 'Basement corridor near the kitchens, entered by tapping the Helga Hufflepuff barrel',
    motto: 'Those patient Hufflepuffs are true and unafraid of toil.',
    traits: 'Hard work, patience, justice, dedication, and loyalty.',
  },
};

export const HOUSE_ORDER: HouseId[] = ['gryffindor', 'ravenclaw', 'hufflepuff', 'slytherin'];

export interface SortingQuestion {
  id: string;
  prompt: string;
  answers: Array<{ label: string; weights: Partial<Record<HouseId, number>> }>;
}

export const SORTING_QUESTIONS: SortingQuestion[] = [
  {
    id: 'sort-1',
    prompt: 'A sealed envelope bearing a Ministry wax stamp lies unattended on a quiet corridor bench in the castle.',
    answers: [
      { label: 'Deliver it directly to the Head of House without breaking the seal.', weights: { hufflepuff: 3, gryffindor: 1 } },
      { label: 'Study the sigil and wax composition to deduce who wrote it before acting.', weights: { ravenclaw: 3, slytherin: 1 } },
      { label: 'Open it only if a classmate is plainly in immediate danger.', weights: { gryffindor: 3, hufflepuff: 1 } },
      { label: 'Pocket the knowledge of its sender and destination—leverage is rarely wasted.', weights: { slytherin: 3, ravenclaw: 1 } },
    ],
  },
  {
    id: 'sort-2',
    prompt: 'Which scent calls to you most strongly from an open cauldron of Amortentia?',
    answers: [
      { label: 'Crisp winter air, crackling hearth wood, and well-worn leather.', weights: { gryffindor: 3 } },
      { label: 'Fresh parchment, ink bottles, and rain on ancient stone towers.', weights: { ravenclaw: 3 } },
      { label: 'Warm treacle tart, damp greenhouse earth, and freshly cut grass.', weights: { hufflepuff: 3 } },
      { label: 'Dark river water, crushed eucalyptus, and faint woodsmoke.', weights: { slytherin: 3 } },
    ],
  },
  {
    id: 'sort-3',
    prompt: 'Before sitting a formidable N.E.W.T. practical, you have one free afternoon. How do you spend it?',
    answers: [
      { label: 'Helping a nervous classmate practise the counter-curse until they land it.', weights: { hufflepuff: 3, gryffindor: 1 } },
      { label: 'Reading the footnotes of an out-of-print treatise in the Restricted Section.', weights: { ravenclaw: 3 } },
      { label: 'Testing the trickiest wand movement live in an empty classroom.', weights: { gryffindor: 2, slytherin: 2 } },
      { label: 'Mastering the exact rubric and the examiner’s known blind spots.', weights: { slytherin: 3, ravenclaw: 1 } },
    ],
  },
  {
    id: 'sort-4',
    prompt: 'Four goblets stand on a dark wooden table in a quiet cellar. Which do you reach for?',
    answers: [
      { label: 'The foaming, golden liquid that smells of summer lightning and spice.', weights: { gryffindor: 3 } },
      { label: 'The silvery, translucent draught swirling as though containing liquid light.', weights: { ravenclaw: 3 } },
      { label: 'The thick, amber cup smelling of cinnamon, honey, and toasted oats.', weights: { hufflepuff: 3 } },
      { label: 'The obsidian liquid gleaming like polished glass with a curl of pale mist.', weights: { slytherin: 3 } },
    ],
  },
  {
    id: 'sort-5',
    prompt: 'If someone whispers your name fifty years after you leave Hogwarts, what do you want them to recall?',
    answers: [
      { label: 'The bold choice I made when everyone else hesitated.', weights: { gryffindor: 3 } },
      { label: 'The elegant spellwork or theory that changed how magic is taught.', weights: { ravenclaw: 3 } },
      { label: 'That I was dependable, fair, and never abandoned a friend.', weights: { hufflepuff: 3 } },
      { label: 'The influence and legacy I built against every odd.', weights: { slytherin: 3 } },
    ],
  },
  {
    id: 'sort-6',
    prompt: 'You discover an unmarked doorway on the seventh floor that appears only when you pace past it thrice.',
    answers: [
      { label: 'March straight through, wand drawn, ready for whatever waits inside.', weights: { gryffindor: 3 } },
      { label: 'Sketch the stone joints and ask for a calm, well-lit study chamber.', weights: { ravenclaw: 3 } },
      { label: 'Use it as a hidden common space where every House can sit together.', weights: { hufflepuff: 3 } },
      { label: 'Keep its existence strictly to yourself for future necessity.', weights: { slytherin: 3 } },
    ],
  },
];

export interface KnockerRiddle {
  id: string;
  question: string;
  options: [string, string, string, string];
  correctIndex: 0 | 1 | 2 | 3;
  citation: string;
  secretNote: string;
}

export const RAVENCLAW_RIDDLES: KnockerRiddle[] = [
  {
    id: 'rid-phoenix',
    question: 'Which came first, the phoenix or the flame?',
    options: [
      'A circle has no beginning.',
      'The flame, for from ashes all rebirth starts.',
      'The phoenix, for nothing burns without a maker.',
      'Neither; both appeared when the first wand was carved.',
    ],
    correctIndex: 0,
    citation: 'Deathly Hallows, Ch. 29 — “The Lost Diadem”',
    secretNote: 'Nicely reasoned. Luna Lovegood answered this exact riddle to admit Harry into Ravenclaw Tower.',
  },
  {
    id: 'rid-vanished',
    question: 'Where do Vanished objects go?',
    options: [
      'Into non-being, which is to say, everything.',
      'Into the Department of Mysteries’ locked archives.',
      'Beneath the Black Lake until re-summoned.',
      'Into the pockets of the wizard who vanished them.',
    ],
    correctIndex: 0,
    citation: 'Deathly Hallows, Ch. 29 — “The Lost Diadem”',
    secretNote: '“Nicely phrased,” the eagle replied to Professor McGonagall—who needed no second attempt.',
  },
  {
    id: 'rid-mirror',
    question: 'I show not your face, but your heart’s desire. What do the letters along my frame reveal when read backwards?',
    options: [
      'I show not your face but your heart’s desire.',
      'Look not too long lest sorrow bind you.',
      'Truth lies beneath the glass of memory.',
      'Every wish holds its own quiet price.',
    ],
    correctIndex: 0,
    citation: 'Philosopher’s Stone, Ch. 12 — “The Mirror of Erised”',
    secretNote: '“Erised stra ehru oyt ube cafru oyt on wohsi” reads cleanly in reverse.',
  },
  {
    id: 'rid-silent',
    question: 'Speak my name and you break my nature; keep me unbroken and the castle sleeps in peace.',
    options: ['Silence.', 'A Disillusionment Charm.', 'A Memory Charm.', 'A password.'],
    correctIndex: 0,
    citation: 'Ravenclaw Tower Entrance Practice',
    secretNote: 'The bronze eagle yields gently—though Peeves rarely respects the answer.',
  },
];

export const WAND_WOODS = [
  'Holly',
  'Yew',
  'Elder',
  'Hawthorn',
  'Vine',
  'Willow',
  'Oak',
  'Rowan',
  'Cypress',
  'Blackthorn',
  'Alder',
  'Cedar',
];

export const WAND_CORES = [
  'Phoenix feather',
  'Dragon heartstring',
  'Unicorn tail hair',
];

export const PATRONUS_OPTIONS = [
  'Stag',
  'Otter',
  'Doe',
  'Phoenix',
  'Hare',
  'Wolf',
  'Snowy Owl',
  'Badger',
  'Swan',
  'Lynx',
  'Terrier',
  'Hedgehog',
  'Horse',
  'Fox',
];

export const SEED_LEADERBOARD: LeaderboardRow[] = [
  { id: 'seed-1', wizardName: 'Hermione_Granger_91', house: 'gryffindor', housePoints: 620, wand: 'Vine, 10¾", dragon heartstring', patronus: 'Otter' },
  { id: 'seed-2', wizardName: 'EagleKnocker', house: 'ravenclaw', housePoints: 585, wand: 'Rowan, 12¼", unicorn tail hair', patronus: 'Snowy Owl' },
  { id: 'seed-3', wizardName: 'PrinceOfPotions', house: 'slytherin', housePoints: 540, wand: 'Blackthorn, 13", dragon heartstring', patronus: 'Doe' },
  { id: 'seed-4', wizardName: 'BadgerHerbologist', house: 'hufflepuff', housePoints: 515, wand: 'Cedar, 11½", unicorn tail hair', patronus: 'Badger' },
  { id: 'seed-5', wizardName: 'Neville_Longbottom', house: 'gryffindor', housePoints: 460, wand: 'Cherry, 13", unicorn tail hair', patronus: 'Non-corporeal' },
  { id: 'seed-6', wizardName: 'OminisGaunt_1890', house: 'slytherin', housePoints: 445, wand: 'Hawthorn, 12", dragon heartstring', patronus: 'Wolf' },
  { id: 'seed-7', wizardName: 'Luna_Quibbler', house: 'ravenclaw', housePoints: 420, wand: 'Alder, 11", phoenix feather', patronus: 'Hare' },
  { id: 'seed-8', wizardName: 'Newt_Scamander', house: 'hufflepuff', housePoints: 410, wand: 'Lime, 14", unicorn tail hair', patronus: 'Kelpie' },
];

export const SEED_LEDGER: LedgerEntry[] = [
  { id: 'l-1', wizardName: 'EagleKnocker', house: 'ravenclaw', points: 85, reason: 'Earned Outstanding (O) in Full O.W.L. Sitting', sourceKind: 'owl', createdAt: '2026-12-25T11:42:00Z' },
  { id: 'l-2', wizardName: 'Hermione_Granger_91', house: 'gryffindor', points: 90, reason: 'Earned Outstanding (O) in Potions (Order of Merlin)', sourceKind: 'owl', createdAt: '2026-12-25T11:18:00Z' },
  { id: 'l-3', wizardName: 'PrinceOfPotions', house: 'slytherin', points: 55, reason: 'Exposed Rita Skeeter across 6 myths', sourceKind: 'skeeter', createdAt: '2026-12-25T10:55:00Z' },
  { id: 'l-4', wizardName: 'BadgerHerbologist', house: 'hufflepuff', points: 75, reason: 'Earned Outstanding (O) in Herbology', sourceKind: 'owl', createdAt: '2026-12-25T10:20:00Z' },
  { id: 'l-5', wizardName: 'Newt_Scamander', house: 'hufflepuff', points: 45, reason: 'Identified 5 Care of Magical Creatures quotes', sourceKind: 'quotes', createdAt: '2026-12-25T09:44:00Z' },
  { id: 'l-6', wizardName: 'OminisGaunt_1890', house: 'slytherin', points: 25, reason: 'Solved the Ravenclaw Eagle Knocker riddle', sourceKind: 'riddle', createdAt: '2026-12-25T09:12:00Z' },
];

export const BASE_HOUSE_TOTALS: Record<HouseId, number> = {
  gryffindor: 1420,
  ravenclaw: 1395,
  hufflepuff: 1340,
  slytherin: 1370,
};
