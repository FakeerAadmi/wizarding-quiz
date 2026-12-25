export interface ScaledIngredient {
  amount: number;
  unit: string;
  item: string;
  note?: string;
}

export interface KitchenRecipe {
  id: string;
  title: string;
  subtitle: string;
  citation: string;
  prepTime: string;
  baseServings: number;
  ingredients: ScaledIngredient[];
  steps: string[];
  tip: string;
}

export interface ButterbeerVariant {
  id: 'hot' | 'cold' | 'oat';
  label: string;
  tagline: string;
  prepTime: string;
  citation: string;
  ingredients: ScaledIngredient[];
  foamIngredients: ScaledIngredient[];
  steps: string[];
  tastingNote: string;
}

export interface CraftGuide {
  id: string;
  title: string;
  difficulty: 'Easy' | 'Weekend Project';
  time: string;
  materials: string[];
  steps: string[];
  finishTip: string;
}

export interface SpellEntry {
  incantation: string;
  pronunciation: string;
  latinRoot: string;
  category: 'Charm' | 'Defence' | 'Healing' | 'Transfiguration' | 'Utility';
  wandMovement: string;
  effect: string;
  citation: string;
}

export const BUTTERBEER_VARIANTS: ButterbeerVariant[] = [
  {
    id: 'hot',
    label: 'Hot Three Broomsticks Classic',
    tagline: 'Rich, warming, and served steaming straight from Madam Rosmerta’s hearth.',
    prepTime: '15 min',
    citation: 'Prisoner of Azkaban, Ch. 10 — “The Marauder’s Map”',
    ingredients: [
      { amount: 240, unit: 'ml', item: 'whole milk (or half-and-half)' },
      { amount: 2, unit: 'tbsp', item: 'brown sugar, packed' },
      { amount: 15, unit: 'g', item: 'unsalted butter' },
      { amount: 0.5, unit: 'tsp', item: 'pure vanilla extract' },
      { amount: 0.25, unit: 'tsp', item: 'ground cinnamon + a tiny pinch of nutmeg' },
      { amount: 1, unit: 'pinch', item: 'flaky sea salt (balances sweetness!)' },
      { amount: 60, unit: 'ml', item: 'butterscotch topping (or warm caramel)' },
    ],
    foamIngredients: [
      { amount: 60, unit: 'ml', item: 'cold heavy whipping cream' },
      { amount: 1, unit: 'tbsp', item: 'butterscotch sauce' },
      { amount: 1, unit: 'pinch', item: 'salt' },
    ],
    steps: [
      'Gently melt the butter and brown sugar together in a small saucepan over medium-low heat until glossy and fragrant (about 2 minutes—do not burn).',
      'Whisk in the milk, cinnamon, nutmeg, salt, and butterscotch topping. Warm until steaming with tiny edge bubbles (do not bring to a hard boil).',
      'Take off the heat and stir in the pure vanilla extract.',
      'For the signature Three Broomsticks foam moustache, whisk cold heavy cream, butterscotch, and a pinch of salt until soft, pourable peaks form (30–45 seconds).',
      'Pour hot butterbeer into pre-warmed glass tankards or thick ceramic mugs, then gently spoon the butterscotch foam high on top.',
    ],
    tastingNote: 'Tastes like less-sickly melted butterscotch and warm spiced shortbread—genuine Hogwarts winter magic.',
  },
  {
    id: 'cold',
    label: 'Cold Frothy Cream-Soda',
    tagline: 'Chilled, sparkling golden fizz topped with thick salted butterscotch cream.',
    prepTime: '8 min',
    citation: 'Hogsmeade Tavern Inspired (Non-Alcoholic)',
    ingredients: [
      { amount: 250, unit: 'ml', item: 'chilled clear cream soda' },
      { amount: 1.5, unit: 'tbsp', item: 'butterscotch syrup or sauce' },
      { amount: 0.25, unit: 'tsp', item: 'butter extract (optional, for authentic aroma)' },
      { amount: 0.25, unit: 'tsp', item: 'vanilla extract' },
      { amount: 1, unit: 'pinch', item: 'fine salt' },
    ],
    foamIngredients: [
      { amount: 60, unit: 'ml', item: 'cold heavy whipping cream' },
      { amount: 1, unit: 'tbsp', item: 'butterscotch sauce' },
      { amount: 0.5, unit: 'tbsp', item: 'powdered sugar' },
    ],
    steps: [
      'Chill your glass tankard in the freezer for 10 minutes so the foam holds taller.',
      'Stir butterscotch syrup, butter extract, vanilla, and salt in the bottom of the glass until smooth.',
      'Slowly pour in cold cream soda down the inside edge of the glass to preserve the sparkle.',
      'Whip the cold cream, butterscotch, and powdered sugar until thick yet still gently pourable.',
      'Float the foam generously over the soda and serve straightaway—no straw needed!',
    ],
    tastingNote: 'Crisp carbonation lifts the velvety butterscotch cap, making it ideal for movie marathons and summer parties.',
  },
  {
    id: 'oat',
    label: 'Dairy-Free Oat Butterbeer',
    tagline: 'Plant-based spiced oat & maple caramel brew with frothy whipped coconut cream.',
    prepTime: '12 min',
    citation: 'Kitchen Adaptation — Zero Dairy',
    ingredients: [
      { amount: 240, unit: 'ml', item: 'barista-style oat milk' },
      { amount: 1.5, unit: 'tbsp', item: 'pure maple syrup' },
      { amount: 1.5, unit: 'tbsp', item: 'dark brown sugar' },
      { amount: 1, unit: 'tbsp', item: 'vegan butter (or refined coconut oil)' },
      { amount: 0.5, unit: 'tsp', item: 'vanilla extract' },
      { amount: 0.25, unit: 'tsp', item: 'cinnamon + pinch of ginger & salt' },
    ],
    foamIngredients: [
      { amount: 60, unit: 'ml', item: 'chilled full-fat coconut cream' },
      { amount: 1, unit: 'tbsp', item: 'maple syrup' },
    ],
    steps: [
      'Caramelise the vegan butter, brown sugar, and maple syrup in a saucepan for 90 seconds over low heat.',
      'Whisk in oat milk, cinnamon, ginger, and salt until velvety and steaming.',
      'Stir in vanilla off the heat.',
      'Froth the chilled coconut cream and maple syrup briskly with a whisk or milk frother.',
      'Pour into warm mugs and crown with the spiced cream.',
    ],
    tastingNote: 'Toasted oat notes actually amplify the classic butterscotch profile with zero heaviness.',
  },
];

export const KITCHEN_RECIPES: KitchenRecipe[] = [
  {
    id: 'treacle-tart',
    title: 'Mrs. Weasley’s Treacle Tart',
    subtitle: 'Harry’s unmistakable favourite Hogwarts feast dessert—crisp pastry filled with bright golden-syrup lemon crumb.',
    citation: 'Philosopher’s Stone, Ch. 7 & Goblet of Fire, Ch. 29',
    prepTime: '45 min',
    baseServings: 4,
    ingredients: [
      { amount: 200, unit: 'g', item: 'Golden Syrup (Lyle’s if you can find it!)' },
      { amount: 75, unit: 'g', item: 'fresh white breadcrumbs' },
      { amount: 1, unit: 'tbsp', item: 'fresh lemon juice + zest of ½ lemon' },
      { amount: 1, unit: 'sheet', item: 'shortcrust pastry (or homemade pâte sucrée)' },
      { amount: 1, unit: 'pinch', item: 'ground ginger' },
    ],
    steps: [
      'Preheat oven to 190°C (375°F). Line a shallow fluted tart tin with chilled shortcrust pastry and prick the base gently.',
      'Warm the Golden Syrup slightly so it flows easily, then fold in fresh breadcrumbs, lemon zest, lemon juice, and ginger.',
      'Pour into the pastry shell, smooth flat, and top with thin diagonal lattice strips if desired.',
      'Bake 22–26 minutes until deeply golden and gently set. Rest 15 minutes before slicing—serve with thick clotted cream.',
    ],
    tip: 'Lemon juice is the secret! It keeps Golden Syrup bright and tangy instead of cloying—just like a proper British boarding-school tart.',
  },
  {
    id: 'pumpkin-pasties',
    title: 'Hogwarts Express Pumpkin Pasties',
    subtitle: 'Flaky spiced hand-pies sold straight from the smiling trolley witch’s cart.',
    citation: 'Philosopher’s Stone, Ch. 6 — “The Journey from Platform Nine and Three-Quarters”',
    prepTime: '40 min',
    baseServings: 4,
    ingredients: [
      { amount: 180, unit: 'g', item: 'roasted pumpkin or canned pumpkin purée' },
      { amount: 2, unit: 'tbsp', item: 'light brown sugar' },
      { amount: 0.75, unit: 'tsp', item: 'cinnamon + ¼ tsp nutmeg + pinch cloves' },
      { amount: 1, unit: 'sheet', item: 'all-butter puff pastry, thawed cold' },
      { amount: 1, unit: 'egg', item: 'beaten with 1 tbsp milk for egg wash' },
    ],
    steps: [
      'Mix pumpkin purée, brown sugar, and warm spices until thick and fragrant.',
      'Cut puff pastry into crisp rounds (about 10 cm across). Spoon 1–2 tbsp filling onto one half, leaving a clean edge.',
      'Brush edges lightly with egg wash, fold into half-moons, crimp firmly with fork tines, and cut two tiny steam vents.',
      'Brush tops with egg wash and bake at 200°C (400°F) for 18–20 minutes until deeply bronzed and crisp.',
    ],
    tip: 'Dust warm pasties lightly with demerara sugar for that gleaming railway-cart crunch.',
  },
  {
    id: 'cauldron-cakes',
    title: 'Honeydukes Cauldron Cakes',
    subtitle: 'Rich dark-chocolate sponge cups hollowed slightly and crowned with creamy marshmallow foam.',
    citation: 'Philosopher’s Stone, Ch. 6',
    prepTime: '35 min',
    baseServings: 4,
    ingredients: [
      { amount: 100, unit: 'g', item: 'dark chocolate, finely chopped' },
      { amount: 90, unit: 'g', item: 'unsalted butter + 100g caster sugar' },
      { amount: 1, unit: 'egg', item: 'room temperature + 1 tsp vanilla' },
      { amount: 75, unit: 'g', item: 'plain flour + 20g cocoa powder' },
      { amount: 60, unit: 'g', item: 'white marshmallow fluff (bubbling foam top)' },
    ],
    steps: [
      'Melt dark chocolate and butter together; let cool slightly before whisking in sugar, egg, and vanilla.',
      'Fold in flour and cocoa just until combined; divide into dark cupcake liners or greased tin.',
      'Bake at 180°C (350°F) for 16–18 minutes until springy. Scoop a tiny shallow hollow in each cooled center.',
      'Fill with thick chocolate ganache or marshmallow fluff and bend a thin licorice strip into a cauldron handle.',
    ],
    tip: 'A tiny pinch of espresso powder in the batter deepens the dark chocolate flavour without tasting of coffee.',
  },
];

export const DIY_CRAFTS: CraftGuide[] = [
  {
    id: 'craft-letter',
    title: 'Tea-Aged & Wax-Sealed Acceptance Letter',
    difficulty: 'Easy',
    time: '35 min (+ drying)',
    materials: [
      '100–120 gsm cream printer paper',
      '2 strong black tea bags + shallow baking tray',
      'Deep emerald green ink or gel pen (canonical UK letter ink!)',
      'Deep burgundy sealing wax sticks & brass stamp (or hot glue + painted gold/red)',
    ],
    steps: [
      'Steep two black tea bags in 300 ml boiling water for 5 minutes and let cool slightly.',
      'Lay sheets flat in a tray and lightly dab with a damp tea bag—darker around the edges for natural parchment depth.',
      'Air-dry flat (or press briefly between clean towels under heavy books so edges stay crisp rather than rippled).',
      'Print or hand-letter in emerald-green ink, fold into a classic tri-fold envelope, and seal warmly with deep crimson wax.',
    ],
    finishTip: 'Remember book canon: the envelope is addressed in *emerald green ink* to the exact room in the house (“The Cupboard under the Stairs”).',
  },
  {
    id: 'craft-wand',
    title: 'Hand-Sculpted Ollivander Display Wand',
    difficulty: 'Weekend Project',
    time: '90 min',
    materials: [
      '30–35 cm wooden dowel or straight fallen twig (birch, hazel, or oak)',
      'Low-temperature hot glue gun (for sculpted rings & root handle)',
      'Matte acrylic paints (walnut, espresso, warm ochre, subtle bronze)',
      'Matte varnish seal (never glossy plastic finish)',
    ],
    steps: [
      'Sand the wood lightly with 180-grit paper, tapering subtly toward the tip.',
      'Slowly rotate the shaft while piping organic ridges, spiral grips, or bark knots using hot glue.',
      'Paint the entire wand dark espresso, then gently dry-brush warm walnut and tiny highlights of antique bronze over raised ridges.',
      'Finish with two thin coats of matte varnish and tuck it beside your framed Hogwarts Express ticket.',
    ],
    finishTip: 'True wizarding wands look carved from living wood, not dipped in lacquer—dry-brushing the high spots makes cheap glue look like aged mahogany.',
  },
  {
    id: 'craft-ticket-frame',
    title: 'Framing Your Epson L3250 Hogwarts Ticket',
    difficulty: 'Easy',
    time: '20 min',
    materials: [
      'Your printed PDF from hogwarts-ticket/ (220–260 gsm matte cardstock)',
      'Metal ruler + sharp craft blade + cutting mat',
      'Sakura Gelly Roll Metallic Gold pen (optional foil highlight)',
      '5×7" or A5 double-glass float frame in walnut or antique brass',
    ],
    steps: [
      'Let the printed sheet rest flat 15–20 minutes after leaving your Epson L3250 so dye inks cure cleanly.',
      'Align a metal straightedge between opposite outer black hairline crop marks—cut right through the bleed, never across the inner artwork.',
      'Run a dark burgundy or brown brush marker faintly around the white cut paper core edge so it looks dyed all the way through.',
      'Optionally kiss just the four corner stars with metallic gold gel ink, then float-mount inside double glass.',
    ],
    finishTip: 'Float framing keeps the edges visible and casts a subtle museum shadow behind the ticket—it genuinely looks like a MinaLima prop.',
  },
];

export const SPELL_COMPENDIUM: SpellEntry[] = [
  { incantation: 'Wingardium Leviosa', pronunciation: 'wing-GAR-dee-um lev-ee-OH-sa', latinRoot: 'wing + arduus + levis', category: 'Charm', wandMovement: 'Swish and flick', effect: 'Levitates objects gracefully through the air.', citation: 'Philosopher’s Stone, Ch. 10' },
  { incantation: 'Expecto Patronum', pronunciation: 'ek-SPEK-toh pa-TROH-num', latinRoot: 'I await a guardian', category: 'Defence', wandMovement: 'Upward sweeping arc', effect: 'Conjures a silver Patronus shield against Dementors and Lethifolds.', citation: 'Prisoner of Azkaban, Ch. 12' },
  { incantation: 'Expelliarmus', pronunciation: 'ek-spel-ee-AR-mus', latinRoot: 'expellere + arma (drive out weapons)', category: 'Defence', wandMovement: 'Quick flick toward opponent', effect: 'Disarms the target—Harry’s unmistakable signature spell.', citation: 'Chamber of Secrets, Ch. 11' },
  { incantation: 'Vulnera Sanentur', pronunciation: 'vul-NEH-ra sah-NEN-toor', latinRoot: 'May wounds be healed', category: 'Healing', wandMovement: 'Tracing cleanly along the wound', effect: 'Song-like counter-curse capable of knitting Sectumsempra wounds.', citation: 'Half-Blood Prince, Ch. 24' },
  { incantation: 'Riddikulus', pronunciation: 'ri-DIK-yoo-lus', latinRoot: 'ridiculus (laughable)', category: 'Defence', wandMovement: 'Sharp flick', effect: 'Transforms a Boggart into a comical figure so laughter finishes it.', citation: 'Prisoner of Azkaban, Ch. 7' },
  { incantation: 'Impervius', pronunciation: 'im-PUR-vee-us', latinRoot: 'impassable / impervious', category: 'Charm', wandMovement: 'Quick tap', effect: 'Renders glasses, cloaks, or shields waterproof against driving rain.', citation: 'Prisoner of Azkaban, Ch. 9' },
  { incantation: 'Evanesco', pronunciation: 'ev-uh-NES-koh', latinRoot: 'evanescere (fade away)', category: 'Transfiguration', wandMovement: 'Smooth downward sweep', effect: 'Vanishes objects “into non-being, which is to say, everything.”', citation: 'Order of the Phoenix, Ch. 13' },
  { incantation: 'Prior Incantato', pronunciation: 'PRY-or in-kan-TAH-toh', latinRoot: 'prior incantatio (previous spell)', category: 'Utility', wandMovement: 'Point directly at wand tip', effect: 'Reveals a ghostly echo of the last spell cast by a wand.', citation: 'Goblet of Fire, Ch. 9' },
  { incantation: 'Muffliato', pronunciation: 'muf-lee-AH-toh', latinRoot: 'muffle (Prince’s invention)', category: 'Charm', wandMovement: 'Circular wave around ears', effect: 'Fills nearby listeners’ ears with an unidentifiable buzzing so conversations stay private.', citation: 'Half-Blood Prince, Ch. 12' },
  { incantation: 'Capacious Extremis', pronunciation: 'ka-PAY-shus ek-STREE-mus', latinRoot: 'capacious + extremus', category: 'Charm', wandMovement: 'Tap firmly on opening', effect: 'Undetectable Extension Charm—expands interior volume without adding weight.', citation: 'Deathly Hallows, Ch. 9' },
  { incantation: 'Episkey', pronunciation: 'eh-PIS-kee', latinRoot: 'Greek episkeui (repair)', category: 'Healing', wandMovement: 'Tap injured area', effect: 'Mends minor injuries such as broken noses or split lips.', citation: 'Half-Blood Prince, Ch. 8' },
  { incantation: 'Protego Totalum', pronunciation: 'pro-TAY-go toh-TAH-lum', latinRoot: 'I protect everything', category: 'Defence', wandMovement: 'Wide perimeter sweep', effect: 'Raises a broad protective barrier around a camp or dwelling.', citation: 'Deathly Hallows, Ch. 14' },
  { incantation: 'Cave Inimicum', pronunciation: 'KAH-vay ih-NIH-mih-kum', latinRoot: 'Beware the enemy', category: 'Defence', wandMovement: 'Perimeter arc', effect: 'Strengthens defensive enchantments against outsiders spotting a camp.', citation: 'Deathly Hallows, Ch. 14' },
  { incantation: 'Lumos / Nox', pronunciation: 'LOO-mos / NOKS', latinRoot: 'lumen (light) / nox (night)', category: 'Utility', wandMovement: 'Short steady tap', effect: 'Ignites and extinguishes a warm guiding beam from the wand tip.', citation: 'Chamber of Secrets, Ch. 15' },
  { incantation: 'Reparo', pronunciation: 'reh-PAH-roh', latinRoot: 'reparare (restore)', category: 'Charm', wandMovement: 'Tap broken seam', effect: 'Seamlessly mends shattered glass, spectacles, or pottery.', citation: 'Philosopher’s Stone, Ch. 6' },
  { incantation: 'Finite Incantatem', pronunciation: 'fi-NEE-tay in-kan-TAH-tem', latinRoot: 'end the incantation', category: 'Defence', wandMovement: 'Sharp cutting motion', effect: 'Terminates ongoing hexes, jinxes, or rogue charms in a wide radius.', citation: 'Chamber of Secrets, Ch. 11' },
];
