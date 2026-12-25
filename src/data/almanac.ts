export type AlmanacCategory =
  | 'places'
  | 'houses'
  | 'objects'
  | 'creatures'
  | 'ministry';

export interface RealWorldLink {
  place: string;
  location: string;
  note: string;
}

export interface AlmanacEntry {
  id: string;
  title: string;
  category: AlmanacCategory;
  categoryLabel: string;
  eraOrLocation: string;
  summary: string;
  details: [string, string];
  quickFacts: [string, string, string];
  quirks: string[];
  realWorld?: RealWorldLink;
  relatedIds: string[];
}

export interface TimelineEvent {
  year: string;
  title: string;
  description: string;
}

export const ALMANAC_CATEGORIES: Array<{ id: AlmanacCategory | 'all'; label: string }> = [
  { id: 'all', label: 'All Entries' },
  { id: 'places', label: 'Places & Castle' },
  { id: 'houses', label: 'Houses & Founders' },
  { id: 'objects', label: 'Objects' },
  { id: 'creatures', label: 'Creatures' },
  { id: 'ministry', label: 'Ministry & Exams' },
];

export const ALMANAC_ENTRIES: AlmanacEntry[] = [
  // Places & Castle
  {
    id: 'hogwarts-castle',
    title: 'Hogwarts Castle',
    category: 'places',
    categoryLabel: 'Places & Castle',
    eraOrLocation: 'Scottish Highlands • Founded c. 990',
    summary:
      'A sprawling, deeply enchanted castle overlooking the Great Lake, home to Britain’s premier school of witchcraft and wizardry.',
    details: [
      'Protected by centuries of concealment charms, Hogwarts appears to Muggles as an abandoned ruin marked with a sign warning of danger. Its layout refuses to stay entirely still: staircases swing to different landings on Fridays, hidden passages lurk behind tapestries, and doors only yield to tickling or polite knocking.',
      'Beyond its four House common rooms, the castle encompasses the Great Hall beneath an enchanted ceiling mirroring the sky outside, the Astronomy Tower, the owlery, cavernous dungeons for Potions, and sprawling greenhouses bordering the Forbidden Forest.',
    ],
    quickFacts: [
      'Unplottable and shielded against Apparition on its grounds',
      'Motto: Draco Dormiens Nunquam Titillandus',
      'First term opens every year on 1 September',
    ],
    quirks: [
      'Hogwarts did not originally have plumbing—until Muggle bathrooms were added in the 18th century, witches and wizards simply Vanished the evidence on the spot.',
      'Its poltergeist, Peeves, is not a ghost at all but an indestructible spirit of chaos born from centuries of student mischief.',
      'The castle hosts 142 staircases—some wide and sweeping, others with a vanishing step halfway up that traps students who forget to jump.',
    ],
    realWorld: {
      place: 'Alnwick Castle, Durham & Gloucester Cathedrals, Lacock Abbey',
      location: 'Northumberland, Durham, Gloucester & Wiltshire, UK',
      note: 'Film interiors and exteriors stitched together real British heritage sites—Alnwick hosted the first broomstick lesson, Gloucester and Durham supplied the vaulted cloisters, and Christ Church Hall inspired the Great Hall.',
    },
    relatedIds: ['room-of-requirement', 'hogwarts-express', 'godric-gryffindor'],
  },
  {
    id: 'hogwarts-express',
    title: 'Platform 9¾ & the Hogwarts Express',
    category: 'places',
    categoryLabel: 'Places & Castle',
    eraOrLocation: 'King’s Cross, London to Hogsmeade Station',
    summary:
      'The scarlet steam engine that departs sharply at eleven o’clock every first of September from a concealed platform between nine and ten.',
    details: [
      'Before the Ministry of Magic adopted the train in the nineteenth century, students reached Scotland by broomstick, enchanted carriage, or whatever portkey their families could secure. The Muggle-built locomotive was requisitioned and modified to carry the entire student body discreetly across Britain.',
      'Boarding requires walking briskly through the solid stone barrier dividing platforms nine and ten at King’s Cross. Along the northward journey, a witch wheels a trolley laden with Chocolate Frogs, Cauldron Cakes, and Pumpkin Pasties.',
    ],
    quickFacts: [
      'Departs King’s Cross at 11:00 a.m. on 1 September',
      'One-way railway authority tickets stamped for Platform 9¾',
      'Terminates at Hogsmeade Station overlooking the lake',
    ],
    quirks: [
      'The steam train actually was built by Muggles in Crewe—wizards simply borrowed it under a colossal Memory Charm orchestrated by Minister Ottaline Gambol.',
      'Ministry officials quietly linger around King’s Cross each September to Obliviate any Muggle who happens to notice an owl in a birdcage vanish into brickwork.',
    ],
    realWorld: {
      place: 'King’s Cross Station & Glenfinnan Viaduct',
      location: 'London & Lochaber, Scottish Highlands',
      note: 'Filming actually used the brick arch between Platforms 4 and 5 at King’s Cross (the modern half-trolley wall sits on the western concourse). Northbound, the real Jacobite Steam Train still crosses the 21-arch Glenfinnan Viaduct every summer.',
    },
    relatedIds: ['hogwarts-castle', 'hogsmeade', 'ministry-of-magic'],
  },
  {
    id: 'room-of-requirement',
    title: 'The Room of Requirement',
    category: 'places',
    categoryLabel: 'Places & Castle',
    eraOrLocation: 'Seventh Floor, Hogwarts Castle',
    summary:
      'A secret chamber on the seventh floor opposite the tapestry of Barnabas the Barmy that manifests only when a witch or wizard truly needs it.',
    details: [
      'Known to the castle’s house-elves as the Come and Go Room, its door appears solely after a seeker paces three times past the blank stretch of stone while concentrating clearly on their need. Whatever the room supplies—from a cupboard of chamber pots to a well-stocked duelling hall—remains completely unplottable even on the Marauder’s Map.',
      'Over the centuries, students have used the vast, labyrinthine version known as the Room of Hidden Things to conceal banned potions, broken instruments, and forgotten heirlooms—including one legendary diadem.',
    ],
    quickFacts: [
      'Opposite the tapestry of Barnabas the Barmy teaching trolls ballet',
      'Requires pacing past the wall three times with focused intent',
      'Cannot produce food, one of Gamp’s Five Principal Exceptions',
    ],
    quirks: [
      'Albus Dumbledore stumbled across the room accidentally at 5:30 a.m. needing a lavatory—and found a chamber full of magnificent chamber pots, only to lose the door again the next morning.',
      'Dobby used it to let a sleep-deprived Winky sober up safely with an antidote tray and a roaring hearth.',
    ],
    relatedIds: ['hogwarts-castle', 'marauders-map', 'rowena-ravenclaw'],
  },
  {
    id: 'diagon-alley',
    title: 'Diagon Alley & Gringotts',
    category: 'places',
    categoryLabel: 'Places & Castle',
    eraOrLocation: 'Charing Cross Road, London',
    summary:
      'London’s bustling cobblestoned wizarding high street, entered through a tapped brick archway behind the Leaky Cauldron.',
    details: [
      'Everything a new Hogwarts pupil needs waits along its crooked storefronts: pewter cauldrons, Eeylops Owl Emporium, Flourish and Blotts, Madam Malkin’s Robes, and Ollivanders—makers of fine wands since 382 B.C. Shadowy Knockturn Alley branches off to the side for patrons of darker wares.',
      'Towering above the crook of the street stands Gringotts Wizarding Bank, a snow-white marble fortress run by goblins whose subterranean vaults are reached by rattling stone carts deep beneath London.',
    ],
    quickFacts: [
      'Accessed via the courtyard wall behind the Leaky Cauldron',
      'Currency: 17 Sickles to a Galleon, 29 Knuts to a Sickle',
      'Gringotts vaults are guarded by goblins and enchanted defences',
    ],
    quirks: [
      'The street names are quiet puns: “Diagon Alley” sounds like “diagonally,” and “Knockturn Alley” echoes “nocturnally.”',
      'Wizarding currency deliberately avoids base-10 arithmetic—1 Galleon equals 493 Knuts (17 × 29, both prime numbers!).',
    ],
    realWorld: {
      place: 'Leadenhall Market, Australia House, The Shambles & Victoria Street',
      location: 'London, York & Edinburgh',
      note: 'The blue door in Bull’s Head Passage inside London’s Victorian Leadenhall Market played the Leaky Cauldron entrance. Gringotts’ gleaming marble interior was filmed inside Australia House on the Strand, while Edinburgh’s curving Victoria Street and York’s Shambles inspired the crooked storefronts.',
    },
    relatedIds: ['hogwarts-express', 'hogsmeade', 'elder-wand'],
  },
  {
    id: 'hogsmeade',
    title: 'Hogsmeade & the Three Broomsticks',
    category: 'places',
    categoryLabel: 'Places & Castle',
    eraOrLocation: 'Scottish Highlands, beside Hogwarts',
    summary:
      'The only entirely non-Muggle village in Britain, celebrated for its thatched cottages, sweet shops, and warming tankards of Butterbeer.',
    details: [
      'Third-year students and older may visit on designated weekends with a signed permission slip. Its High Street hosts Honeydukes, Zonko’s Joke Shop, Scrivenshaft’s Quill Shop, and Gladrags Wizardwear, while the Shrieking Shack looms just beyond the edge of the lane.',
      'At the heart of the village sits Madam Rosmerta’s Three Broomsticks—a smoky, welcoming tavern crowded with students after chilly Quidditch matches and teachers unwinding beside the hearth.',
    ],
    quickFacts: [
      'Founded by Hengist of Woodcroft in the Middle Ages',
      'Home to the Three Broomsticks and the Hog’s Head Inn',
      'Open to Hogwarts students from third year onward',
    ],
    quirks: [
      'The Hog’s Head Inn—run by Dumbledore’s brother Aberforth—smells permanently of goats and serves drinks in glasses so grimy no sensible student asks how they’re washed.',
      'Honeydukes sells Acid Pops that literally burn holes right through unsuspecting tongues.',
    ],
    realWorld: {
      place: 'Goathland Station (North Yorkshire Moors Railway)',
      location: 'North Yorkshire, England',
      note: 'Built in 1865, Goathland’s picturesque sandstone heritage station doubled as Hogsmeade Station in the early films—still running working vintage steam trains across the moors.',
    },
    relatedIds: ['hogwarts-castle', 'hogwarts-express', 'marauders-map'],
  },

  // Houses & Founders
  {
    id: 'godric-gryffindor',
    title: 'Godric Gryffindor',
    category: 'houses',
    categoryLabel: 'Houses & Founders',
    eraOrLocation: 'Godric’s Hollow • c. 10th Century',
    summary:
      'The lion-hearted founder of Gryffindor House, remembered as the finest duellist of his age and a steadfast champion of Muggle-born witches and wizards.',
    details: [
      'Born in the West Country village later named in his honour, Godric prized courage, chivalry, and nerve above lineage. It was Gryffindor who enchanted his own battered pointed hat with the combined brains of all four founders so future generations would continue to be sorted fairly after their deaths.',
      'His ruby-encrusted silver sword, forged by goblins under King Ragnuk the First, bears his name beneath the hilt and presents itself only to a true Gryffindor in dire need.',
    ],
    quickFacts: [
      'House emblem: Gold lion on scarlet',
      'Relics: The Sorting Hat and the Sword of Gryffindor',
      'House ghost: Sir Nicholas de Mimsy-Porpington',
    ],
    quirks: [
      'Goblins still insist King Ragnuk I never truly *sold* the sword—claiming Godric “stole” it under their very different rules of craftsmanship ownership.',
      'Gryffindor Tower’s girls’ dormitory staircase turns into a smooth slide if boys attempt to climb it; the boys’ staircase carries no such safeguard.',
    ],
    realWorld: {
      place: 'De Vere House, Lavenham',
      location: 'Suffolk, England',
      note: 'One of England’s best-preserved medieval timber-framed villages, Lavenham supplied the exterior of Godric’s Hollow—including the Potters’ cottage.',
    },
    relatedIds: ['sorting-hat', 'salazar-slytherin', 'phoenix'],
  },
  {
    id: 'rowena-ravenclaw',
    title: 'Rowena Ravenclaw',
    category: 'houses',
    categoryLabel: 'Houses & Founders',
    eraOrLocation: 'Scottish Glens • c. 10th Century',
    summary:
      'The brilliant Scottish founder of Ravenclaw House, revered for devising Hogwarts’ ever-shifting floor plan and valuing sharp wit and curiosity.',
    details: [
      'Legend credits Rowena with choosing the very site and name of the school after dreaming of a warty hog leading her to a cliff above a dark lake. Her house emblem is the bronze eagle soaring upon a field of sapphire blue—a detail preserved on the ornate bronze knocker that guards Ravenclaw Tower.',
      'Unlike the other three common rooms, entry to Ravenclaw requires no static password; students must answer a fresh philosophical riddle spoken aloud by the eagle knocker.',
    ],
    quickFacts: [
      'House emblem: Bronze eagle on blue',
      'Relic: Rowena Ravenclaw’s Lost Diadem',
      'House ghost: Helena Ravenclaw, the Grey Lady',
    ],
    quirks: [
      'Because the knocker asks a brand-new riddle each time, locked-out students often gather on the landing debating philosophy together—making Ravenclaw arguably the least secretive common room.',
      'Her portrait-bearing marble statue in the common room still wears the very diadem lost in Albania.',
    ],
    realWorld: {
      place: 'Duke Humfrey’s Library, Bodleian Library',
      location: 'University of Oxford, England',
      note: 'Opened in 1488, Oxford’s oldest reading room still locks its rarest medieval manuscripts away—just like Hogwarts’ Restricted Section—and bans open flames entirely.',
    },
    relatedIds: ['room-of-requirement', 'sorting-hat', 'godric-gryffindor'],
  },
  {
    id: 'helga-hufflepuff',
    title: 'Helga Hufflepuff',
    category: 'houses',
    categoryLabel: 'Houses & Founders',
    eraOrLocation: 'Welsh Valleys • c. 10th Century',
    summary:
      'The warm, industrious founder who declared she would teach all students equally, without favouring lineage, bravado, or cleverness alone.',
    details: [
      'Helga possessed an unrivalled gift for food-related charms, and many recipes served at Hogwarts banquets remain hers today. She brought house-elves to the castle kitchens specifically to offer them safe, respectful employment free from cruelty.',
      'The Hufflepuff common room lies just off the kitchen corridor, tucked inside a low-ceilinged cellar reached by tapping the right barrel in the rhythm of “Helga Hufflepuff”—a secret entrance never breached by an outsider in a thousand years.',
    ],
    quickFacts: [
      'House emblem: Black badger on yellow',
      'Relic: A finely worked two-handled golden cup',
      'House ghost: The Fat Friar',
    ],
    quirks: [
      'Tapping the wrong barrel in the entrance stack triggers a lid pop that drenches the unlucky wizard in vinegar.',
      'Hufflepuff has produced the fewest dark witches and wizards of any House in Hogwarts’ thousand-year history.',
    ],
    relatedIds: ['house-elves', 'hogwarts-castle', 'sorting-hat'],
  },
  {
    id: 'salazar-slytherin',
    title: 'Salazar Slytherin',
    category: 'houses',
    categoryLabel: 'Houses & Founders',
    eraOrLocation: 'The Fens • c. 10th Century',
    summary:
      'A gifted Parselmouth and accomplished Legilimens who championed cunning and ambition before parting bitterly from the other founders.',
    details: [
      'Slytherin’s insistence on restricting admission to pure-blood families ignited the defining rift of Hogwarts’ earliest decades. Unable to sway Godric, Rowena, and Helga, he abandoned the castle—leaving behind a secret chamber deep beneath the dungeons sealed to all but his heir.',
      'Beneath the Great Lake sits the Slytherin common room, lit with greenish lamps and rough-hewn stone windows gazing out into the submerged depths of the water.',
    ],
    quickFacts: [
      'House emblem: Silver serpent on green',
      'Relic: A heavy gold locket etched with a serpentine S',
      'House ghost: The Bloody Baron',
    ],
    quirks: [
      'Merlin himself was sorted into Slytherin—which is why the Order of Merlin’s prestigious First Class ribbon is emerald green.',
      'Slytherin’s submerged windows routinely give students passing glances of the Giant Squid drifting through kelp at twilight.',
    ],
    relatedIds: ['godric-gryffindor', 'hogwarts-castle', 'sorting-hat'],
  },

  // Objects
  {
    id: 'sorting-hat',
    title: 'The Sorting Hat',
    category: 'objects',
    categoryLabel: 'Objects',
    eraOrLocation: 'Headmaster’s Office, Hogwarts',
    summary:
      'A patched, frayed, remarkably sentient wizard’s hat that composes an annual warning song and sorts every incoming first year.',
    details: [
      'Originally belonging to Godric Gryffindor, the hat is skilled in low-level Legilimency, quietly reading each student’s temperament, aspirations, and fears when slipped over their eyes. Crucially, it weighs the wearer’s own choices heavily alongside innate traits.',
      'In moments of crisis or deadlock it may spend more than five minutes deliberating—a rare phenomenon known as a Hatstall—as it once did for both Minerva McGonagall and Peter Pettigrew.',
    ],
    quickFacts: [
      'Rests on a wooden three-legged stool at the Welcoming Feast',
      'Composes a brand-new song each year before Sorting',
      'Hatstalls occur when deliberation exceeds five minutes',
    ],
    quirks: [
      'The Hat spends nearly the entire year sitting silently on a shelf in the Headmaster’s office composing next September’s verses in its head.',
      'It stubbornly refuses to admit it has ever made a mistake—even after Dumbledore gently suggested Hogwarts sometimes Sorts too soon.',
    ],
    relatedIds: ['godric-gryffindor', 'rowena-ravenclaw', 'helga-hufflepuff'],
  },
  {
    id: 'marauders-map',
    title: 'The Marauder’s Map',
    category: 'objects',
    categoryLabel: 'Objects',
    eraOrLocation: 'Created c. 1975–1978, Hogwarts',
    summary:
      'An innocent-looking square of parchment that blooms into a living floor plan of Hogwarts, tracking every soul and secret passage within.',
    details: [
      'Crafted by Moony, Wormtail, Padfoot, and Prongs during their school years, the map defeats Invisibility Cloaks, Polyjuice Potion, and Animagus disguises alike. Even ghosts appear wandering their habitual corridors.',
      'It responds strictly to the spoken incantation “I solemnly swear that I am up to no good” and returns to blank parchment with “Mischief managed.” Anyone attempting to probe it unlawfully receives sharply tailored insults.',
    ],
    quickFacts: [
      'Homonculous Charm tracks real-time footsteps across the grounds',
      'Shows seven secret passages leading out of Hogwarts',
      'Unable to display the interior of the Room of Requirement',
    ],
    quirks: [
      'When Snape demanded the parchment reveal its secrets, “Mr. Moony” politely asked him to keep his abnormally large nose out of other people’s business.',
      'Fred and George Weasley pinched the Map from Argus Filch’s office drawer labeled “Confiscated and Highly Dangerous.”',
    ],
    relatedIds: ['room-of-requirement', 'hogsmeade', 'hogwarts-castle'],
  },
  {
    id: 'pensieve',
    title: 'The Pensieve',
    category: 'objects',
    categoryLabel: 'Objects',
    eraOrLocation: 'Headmaster’s Office, Hogwarts',
    summary:
      'A shallow stone basin etched with Saxon runes used to draw out excess thoughts and review memories in crisp three-dimensional detail.',
    details: [
      'Because a Pensieve replays objective details rather than flawed recollection, a wizard stepping inside can observe conversations, background figures, and tiny clues they never consciously noticed the first time.',
      'The Hogwarts Pensieve was discovered half-buried in the ground by the school’s founders and carries an aura of profound antiquity. Memories are siphoned from the temple on the tip of a wand and stored inside stoppered glass phials.',
    ],
    quickFacts: [
      'Carved from ancient stone lined with enigmatic runes',
      'Stores silvery wisps resembling luminous liquid gas',
      'Preserves objective details even if the owner forgot them',
    ],
    quirks: [
      'The word “Pensieve” blends “pensive” (deeply thoughtful) with “sieve”—literally a basin for sifting stray thoughts.',
      'Stepping in too eagerly feels like tipping headfirst into ice-cold moonlight.',
    ],
    relatedIds: ['hogwarts-castle', 'time-turner', 'ministry-of-magic'],
  },
  {
    id: 'time-turner',
    title: 'Time-Turners',
    category: 'objects',
    categoryLabel: 'Objects',
    eraOrLocation: 'Department of Mysteries, London',
    summary:
      'Delicate miniature hourglasses mounted inside spinning concentric gold rings that allow brief, tightly regulated journeys into the recent past.',
    details: [
      'Each full rotation carries the wearer roughly one hour backward. Because the laws of time magic carry catastrophic risks—witches and wizards have been known to un-live centuries of descendants after meddling carelessly—the Ministry confines every Time-Turner to the Department of Mysteries.',
      'Special dispensation is exceptionally rare; even the finest scholars must keep their use strictly hidden and avoid crossing paths with their earlier selves.',
    ],
    quickFacts: [
      'One spin equals approximately one hour in the past',
      'Governed by the Department of Mysteries Time Room',
      'Safe limit for travel is strictly around five hours',
    ],
    quirks: [
      'In 1899, Unspeakable Eloise Mintumble accidentally stayed trapped in 1402 for five days; on returning, she aged five centuries instantaneously and erased twenty-five descendants from history.',
      'Every known Ministry Time-Turner was smashed during the 1996 Department of Mysteries skirmish—ending Hermione’s chaotic double-booked timetables forever.',
    ],
    relatedIds: ['ministry-of-magic', 'pensieve', 'owl-exams'],
  },
  {
    id: 'elder-wand',
    title: 'The Deathly Hallows',
    category: 'objects',
    categoryLabel: 'Objects',
    eraOrLocation: 'Folk Tale of the Three Brothers',
    summary:
      'Three legendary artefacts—the Elder Wand, the Resurrection Stone, and the Cloak of Invisibility—celebrated in The Tales of Beedle the Bard.',
    details: [
      'Though many dismiss the tale as a children’s fable, wizarding historians trace all three objects to the gifted medieval Peverell brothers. The Elder Wand, crafted from elder wood with a Thestral tail-hair core, passes its true allegiance only when its current master is disarmed or defeated.',
      'Unlike ordinary charm-coated travelling cloaks that fade over time, Ignotus Peverell’s Cloak of Invisibility endures across generations without fraying, shielding its wearer from sight and spells alike.',
    ],
    quickFacts: [
      'Symbol: A triangle, circle, and vertical line',
      'Elder Wand core: A single tail hair of a Thestral',
      'Cloak resists wear, Summoning Charms, and ordinary fading',
    ],
    quirks: [
      'Old wandlore superstition warns “Wand of elder, never prosper”—yet the Elder Wand remained faithful whenever a wizard simply disarmed its prior master, no bloodshed required.',
      'Albus Dumbledore used the Deathly Hallows glyph as a young man before learning its darker association with Gellert Grindelwald.',
    ],
    relatedIds: ['thestral', 'diagon-alley', 'godric-gryffindor'],
  },

  // Creatures
  {
    id: 'phoenix',
    title: 'Phoenix',
    category: 'creatures',
    categoryLabel: 'Creatures',
    eraOrLocation: 'Mountain Peaks • Classification XXXX',
    summary:
      'A magnificent crimson-and-gold bird renowned for healing tears, immense lifting strength, and periodic rebirth from its own ashes.',
    details: [
      'Gentle herbivores by nature, phoenixes remain fiercely loyal once domesticated. Their haunting, otherworldly song is said to bolster courage in the pure of heart and strike unease into those of ill intent.',
      'On their Burning Day, the bird bursts suddenly into flame and drops to the floor as a wrinkled fledgling—granting it effective immortality, alongside an innate immunity to many dark curses.',
    ],
    quickFacts: [
      'Tears possess potent restorative healing properties',
      'Can carry loads vastly heavier than its own body weight',
      'Vanishes and reappears instantaneously in bursts of flame',
    ],
    quirks: [
      'Just before Burning Day, a phoenix looks utterly miserable—shedding patchy feathers and giving off tiny coughs of smoke.',
      'Fawkes donated precisely two tail feathers to Garrick Ollivander: one inside Harry Potter’s holly wand, the other inside Tom Riddle’s yew wand.',
    ],
    relatedIds: ['godric-gryffindor', 'thestral', 'hippogriff'],
  },
  {
    id: 'thestral',
    title: 'Thestral',
    category: 'creatures',
    categoryLabel: 'Creatures',
    eraOrLocation: 'Forbidden Forest • Classification XXXX',
    summary:
      'Skeletal, bat-winged black horses visible solely to those who have witnessed death and truly comprehended its meaning.',
    details: [
      'Long maligned as omens of misfortune, Thestrals are in truth remarkably gentle, intelligent creatures with an uncanny sense of direction. Speak a destination aloud and a tamed Thestral will fly straight toward it across hundreds of miles.',
      'Hogwarts maintains one of the largest domesticated herds in Britain, housed within the Forbidden Forest to pull the horseless carriages between Hogsmeade Station and the castle gates.',
    ],
    quickFacts: [
      'Pulls the Hogwarts carriages from Hogsmeade Station',
      'Remarkable sense of homing across vast distances',
      'Tail hair serves as the core of the Elder Wand',
    ],
    quirks: [
      'Because Harry was only an infant when his parents died and hadn’t comprehended death, he couldn’t see the carriage-pulling Thestrals until his fifth year after witnessing Cedric Diggory’s death.',
      'They adore raw dragon liver and poultry scraps—and Hagrid proudly insists his herd is completely harmless.',
    ],
    relatedIds: ['elder-wand', 'hippogriff', 'hogwarts-castle'],
  },
  {
    id: 'hippogriff',
    title: 'Hippogriff',
    category: 'creatures',
    categoryLabel: 'Creatures',
    eraOrLocation: 'Worldwide • Classification XXX',
    summary:
      'A proud winged beast combining the head, talons, and broad wings of a giant eagle with the muscular hindquarters of a horse.',
    details: [
      'Approach requires unwavering etiquette: maintain steady eye contact without blinking, then offer a deep bow. Only if the Hippogriff sinks back on its scaly front legs is it safe to step closer or gently pat its beak.',
      'Insulting a Hippogriff invites immediate retaliation with razor-sharp talons, yet one whose respect is earned proves fiercely devoted and exhilarating to ride.',
    ],
    quickFacts: [
      'Diet consists largely of insects, birds, and small mammals',
      'Eye contact and a bow are essential before approaching',
      'Lays a single fragile, large egg hatching in twenty-four hours',
    ],
    quirks: [
      'While hiding from the Ministry under Sirius Black’s care, Buckbeak went under the cheerful pseudonym “Witherwings” and happily snacked on dead ferrets.',
      'Their name originates from ancient Italian poetry (*Orlando Furioso*) depicting a beast supposedly born of a griffin and a mare.',
    ],
    relatedIds: ['thestral', 'phoenix', 'hogwarts-castle'],
  },
  {
    id: 'house-elves',
    title: 'House-Elves',
    category: 'creatures',
    categoryLabel: 'Creatures',
    eraOrLocation: 'Wizarding Households & Hogwarts Kitchens',
    summary:
      'Small, devoted magical beings wielding a unique brand of wandless magic capable of bypassing wards designed against wizards.',
    details: [
      'Though traditionally bound to serve wizarding families until presented with clothing, house-elves possess formidable innate power: they can Apparate cleanly even inside Hogwarts’ heavily protected grounds and deflect powerful spells with a snap of their fingers.',
      'More than a hundred house-elves work happily in the vast subterranean kitchen beneath the Great Hall, setting four matching tables above each evening so feasts appear instantly at the snap of the Headmaster’s hand.',
    ],
    quickFacts: [
      'Magic operates independently of wands or Apparition wards',
      'Over one hundred elves tend the kitchens of Hogwarts',
      'Freed immediately if handed an item of clothing by their master',
    ],
    quirks: [
      'After gaining freedom, Dobby cheerfully insisted on mismatched socks—wearing a bright red sock alongside a mustard-striped one as a badge of independence.',
      'The kitchen portrait painting features a bowl of fruit; tickling the green pear makes it giggle and turn into a door handle.',
    ],
    relatedIds: ['helga-hufflepuff', 'hogwarts-castle', 'ministry-of-magic'],
  },

  // Ministry & Exams
  {
    id: 'ministry-of-magic',
    title: 'Ministry of Magic & Official Seals',
    category: 'ministry',
    categoryLabel: 'Ministry & Exams',
    eraOrLocation: 'Whitehall, Subterranean London',
    summary:
      'The governing authority of the British wizarding community, overseeing seven departments beneath a deep-purple wax and gold seal.',
    details: [
      'Entered by visitors via a disused red telephone box on a side street off Whitehall—dialling 62442 (“MAGIC”) drops the booth silently into the polished Atrium. Its vast Fountain of Magical Brethren anchors nine subterranean levels, culminating in the Wizengamot courtrooms and the Department of Mysteries.',
      'Official correspondence from both Hogwarts and Ministry authorities carries heavy embossed purple wax sealed with a crowned serif monogram—a tradition marking formal decrees, acceptance letters, and examination parchments.',
    ],
    quickFacts: [
      'Founded in 1707 to replace the older Wizards’ Council',
      'Visitors’ code: 62442 (spells MAGIC on the keypad)',
      'Formal decrees and Hogwarts letters bear deep purple wax seals',
    ],
    quirks: [
      'Interdepartmental owls grew so messy inside the lift shafts that the Ministry switched to enchanted pale-violet paper aeroplanes that zoom silently down corridors.',
      'Flushing yourself down a public toilet in Whitehall is literally how employees report for work during the morning rush—using brass tokens shaped like coins.',
    ],
    realWorld: {
      place: 'Scotland Place & Great Scotland Yard',
      location: 'Off Whitehall, Westminster, London',
      note: 'The iconic red phone-box visitor entrance scene was filmed right on Scotland Place—nestled beside the real Ministry of Defence and a stone’s throw from Trafalgar Square. (The box itself was a movie prop, though genuine K6 red booths stand nearby.)',
    },
    relatedIds: ['owl-exams', 'time-turner', 'hogwarts-express'],
  },
  {
    id: 'owl-exams',
    title: 'O.W.L.s & N.E.W.T.s',
    category: 'ministry',
    categoryLabel: 'Ministry & Exams',
    eraOrLocation: 'Wizarding Examinations Authority',
    summary:
      'Standardised national tests administered at Hogwarts during a student’s fifth and seventh years to certify readiness for wizarding careers.',
    details: [
      'Ordinary Wizarding Levels (O.W.L.s) blend written parchment papers in the Great Hall with practical assessments overseen by visiting examiners—including the elderly Griselda Marchbanks and Professor Tofty. Results arrive by owl later in the summer stamped with the Authority’s official seal.',
      'Pass grades are Outstanding (O), Exceeds Expectations (E), and Acceptable (A); failing marks are Poor (P), Dreadful (D), and Troll (T). Earning strong O.W.L.s grants entry into N.E.W.T.-level classes for the final two years.',
    ],
    quickFacts: [
      'Pass: O, E, A  •  Fail: P, D, T',
      'Exam quills are charmed with Anti-Cheating spells',
      'Higher marks unlock N.E.W.T. tracks for Aurors, Healers, and more',
    ],
    quirks: [
      'During the 1996 Astronomy practical, Fred and George’s fireworks memory still lingered so vividly that everyone spent half the night watching Professor McGonagall race across the lawn defending Hagrid.',
      'The acronyms gently parody Britain’s historical O-Levels and A-Levels (Ordinary and Advanced).',
    ],
    realWorld: {
      place: 'Divinity School & Duke Humfrey’s Library',
      location: 'Bodleian Library, Oxford, England',
      note: 'Oxford’s medieval examination hall, the 15th-century Divinity School, doubled for both the Hogwarts Infirmary and Professor McGonagall’s Yule Ball dance classroom.',
    },
    relatedIds: ['ministry-of-magic', 'time-turner', 'pensieve'],
  },
];

export const WIZARDING_TIMELINE: TimelineEvent[] = [
  {
    year: '382 B.C.',
    title: 'Ollivanders Opens in London',
    description:
      'The Ollivander family establishes their wandmaking craft, pairing rare cores with fine wand woods for British wizards.',
  },
  {
    year: 'c. 990',
    title: 'Founding of Hogwarts',
    description:
      'Godric Gryffindor, Rowena Ravenclaw, Helga Hufflepuff, and Salazar Slytherin build Hogwarts Castle in the Scottish Highlands.',
  },
  {
    year: '1612',
    title: 'Goblin Rebellion of 1612',
    description:
      'Centered around Hogsmeade, the inn that later served as the rebellion’s headquarters becomes part of every History of Magic exam.',
  },
  {
    year: '1689–1692',
    title: 'International Statute of Secrecy',
    description:
      'Signed in 1689 and fully enforced three years later, separating the wizarding world permanently from Muggle oversight.',
  },
  {
    year: '1707',
    title: 'Ministry of Magic Established',
    description:
      'Britain’s wizarding governing body forms beneath Whitehall, introducing the seven-department structure still used today.',
  },
  {
    year: '1945',
    title: 'Dumbledore Defeats Grindelwald',
    description:
      'Albus Dumbledore prevails in a legendary duel, ending Gellert Grindelwald’s reign across continental Europe.',
  },
  {
    year: '1981',
    title: 'Halloween at Godric’s Hollow',
    description:
      'A rebounding curse marks the first downfall of Lord Voldemort and opens a fragile era of peace.',
  },
  {
    year: '1991–1998',
    title: 'The Second Wizarding War',
    description:
      'Seven tumultuous school years culminate in the Battle of Hogwarts on 2 May 1998.',
  },
];
