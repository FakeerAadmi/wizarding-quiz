import type { HouseId } from './types';

export interface HouseHistoryEvent {
  era: string;
  title: string;
  detail: string;
}

export interface HouseNotable {
  name: string;
  era: string;
  role: string;
  quirk: string;
}

export interface HouseDossier {
  id: HouseId;
  founderTitle: string;
  founderOrigin: string;
  founderBio: [string, string];
  relic: {
    name: string;
    maker: string;
    history: string;
    imagePath: string;
  };
  historyTimeline: HouseHistoryEvent[];
  commonRoom: {
    location: string;
    entrance: string;
    description: string;
    atmosphere: string;
  };
  headsOfHouse: string[];
  famousMembers: HouseNotable[];
  quirksAndFacts: string[];
}

export const HOUSE_DOSSIERS: Record<HouseId, HouseDossier> = {
  gryffindor: {
    id: 'gryffindor',
    founderTitle: 'Godric Gryffindor — Champion of Courage',
    founderOrigin: 'Godric’s Hollow, West Country • c. 10th Century',
    founderBio: [
      'Remembered as the most accomplished duellist of his era, Godric Gryffindor championed bravery, chivalry, and daring without regard to blood status. Alongside Rowena Ravenclaw, Helga Hufflepuff, and Salazar Slytherin, he founded Hogwarts around 990 A.D. as a refuge where young witches and wizards could learn free from Muggle persecution.',
      'It was Godric who broke the founders’ deadlock over how to select students after their deaths: he pulled his own pointed hat from his head and—with the combined intellect of all four founders—bewitched it to read each first year’s temperament. His rift with Salazar Slytherin over admitting Muggle-borns became the defining fracture of the school’s earliest century.',
    ],
    relic: {
      name: 'The Sword of Gryffindor',
      maker: 'Forged by goblins under King Ragnuk the First',
      imagePath: '/relics/sword-of-gryffindor.png',
      history:
        'Wrought in gleaming pure goblin silver studded with egg-sized rubies and engraved with Godric’s name beneath the hilt. Because goblin-made silver absorbs only what makes it stronger, the blade grew capable of destroying Horcruxes after Harry Potter plunged it into the Basilisk’s roof of the mouth. It presents itself out of the Sorting Hat solely to a true Gryffindor in dire need.',
    },
    historyTimeline: [
      {
        era: 'c. 990',
        title: 'Founding of the Castle & Sorting Hat',
        detail:
          'Godric claims the high west tower for Gryffindor House and enchants his battered hat to preserve the four founders’ judgement across centuries.',
      },
      {
        era: '11th Century',
        title: 'Parting with Salazar Slytherin',
        detail:
          'After bitter disputes over Muggle-born admissions, Salazar departs Hogwarts—sparking a friendly (and occasionally fierce) rivalry between scarlet and emerald that endures a millennium.',
      },
      {
        era: '1492',
        title: 'Execution of Sir Nicholas',
        detail:
          'Gryffindor’s jovial future ghost suffers forty-five hacks with a blunt axe, leaving half an inch of skin and sinew—forever denying him entry to the Headless Hunt.',
      },
      {
        era: '1892–1945',
        title: 'Era of Albus Dumbledore',
        detail:
          'Sorted into Gryffindor in 1892, Albus Dumbledore rises from brilliant pupil to Transfiguration master and defeats Gellert Grindelwald in 1945.',
      },
      {
        era: '1991–1998',
        title: 'From Seven-Year Cup Drought to the Battle of Hogwarts',
        detail:
          'After ending Slytherin’s six-year House Cup streak in 1992, Gryffindors rally Dumbledore’s Army, defend the castle in May 1998, and see Neville Longbottom draw Godric’s sword to fell Nagini.',
      },
      {
        era: 'Present Day',
        title: 'A New Generation Under the Lion Banner',
        detail:
          'With Minerva McGonagall ascending to Headmistress after the war, Gryffindor remains defined less by recklessness than by loyalty under pressure—welcoming students who choose what is right over what is easy.',
      },
    ],
    commonRoom: {
      location: 'Gryffindor Tower, Seventh Floor',
      entrance: 'Spoken password to the portrait of the Fat Lady (who has a soft spot for sherry).',
      description:
        'A warm, circular haven stuffed with squashy scarlet armchairs, tall arched windows overlooking the grounds, and a generous stone hearth where students toast bread and wrestle with Potions essays.',
      atmosphere:
        'Lively and crackling with firelight—dormitories spiral upward in separate turrets, where the boys’ staircase famously turns into a smooth stone slide whenever a girl attempts to climb it.',
    },
    headsOfHouse: [
      'Albus Dumbledore (c. 1927–1956)',
      'Minerva McGonagall (1956–1998)',
      'Successor appointed under Headmistress McGonagall (post-1998)',
    ],
    famousMembers: [
      { name: 'Albus Dumbledore', era: '1892–1899', role: 'Headmaster & Order of Merlin (1st Class)', quirk: 'Keeps a weakness for sherbet lemons and tenpin bowling.' },
      { name: 'Minerva McGonagall', era: '1947–1954', role: 'Headmistress & Animagus', quirk: 'A true Hatstall—the Sorting Hat took 5½ minutes choosing between Gryffindor and Ravenclaw.' },
      { name: 'Harry Potter', era: '1991–1998', role: 'Head of Auror Office', quirk: 'The youngest Seeker in a century and master of the Patronus Charm at age thirteen.' },
      { name: 'Hermione Granger', era: '1991–1998', role: 'Minister for Magic (post-war)', quirk: 'Nearly a Hatstall herself; earned ten O.W.L.s—nine Outstandings and one Exceeds Expectations.' },
      { name: 'Ronald Weasley', era: '1991–1998', role: 'Co-owner, Weasleys’ Wizard Wheezes', quirk: 'Ended up on a Chocolate Frog Card—the moment he considered his proudest achievement.' },
      { name: 'Neville Longbottom', era: '1991–1998', role: 'Professor of Herbology', quirk: 'Killed Nagini with Godric’s sword after pulling it from the burning Sorting Hat.' },
      { name: 'Sirius Black', era: '1971–1978', role: 'Marauder (“Padfoot”)', quirk: 'The sole member of the staunchly Slytherin Black family sorted into Gryffindor.' },
      { name: 'Celestina Warbeck', era: 'c. 1928–1935', role: '“The Singing Sorceress”', quirk: 'Performed alongside a chorus of banshees on the Wizarding Wireless Network.' },
    ],
    quirksAndFacts: [
      'The founders charmed the girls’ dormitory staircase to flatten into a slide if boys try to climb it—trusting girls far more than boys to behave themselves.',
      'Nearly Headless Nick waited roughly 500 years to celebrate his Deathday Party in a chilly dungeon filled with rotting banquet food.',
      'The Fat Lady once fled her portrait for days after Sir Cadogan let a furious Sirius Black past, forcing the knight to annoy students with impossibly shifting passwords.',
      'Gryffindor and Slytherin share the longest and loudest Quidditch rivalry in Hogwarts history, regularly turning simple matches into mid-air spectacles.',
      'Before Harry arrived in 1991, Gryffindor had gone six straight years without winning either the House Cup or the Quidditch Cup.',
      'The village of Godric’s Hollow took its name from Godric himself, making it a quiet pilgrimage spot for wizarding historians.',
    ],
  },

  ravenclaw: {
    id: 'ravenclaw',
    founderTitle: 'Rowena Ravenclaw — Architect of Hogwarts',
    founderOrigin: 'Scottish Glens • c. 10th Century',
    founderBio: [
      'Celebrated across Britain as the most brilliant witch of her age, Rowena Ravenclaw prized curiosity, originality, and keen wit. Tradition credits her with choosing both Hogwarts’ location and its unlikely name after dreaming that a warty hog led her to a cliff rising above the Great Lake.',
      'Rowena also designed the castle’s ever-shifting floor plan—including staircases that refuse to keep the same destination on Fridays. Her heart was broken late in life when her own daughter, Helena, stole her wisdom-granting diadem and fled to Albania; tormented by guilt, Rowena fell fatally ill and sent the Bloody Baron to fetch Helena simply to see her once more.',
    ],
    relic: {
      name: 'Rowena Ravenclaw’s Lost Diadem',
      maker: 'Forged & enchanted by Rowena Ravenclaw',
      imagePath: '/relics/ravenclaw-diadem.png',
      history:
        'A delicate silver tiara etched with Rowena’s motto, “Wit beyond measure is man’s greatest treasure,” reputed to sharpen the intelligence of its wearer. Hidden inside a hollow tree in Albania by Helena, it was discovered centuries later by Tom Riddle, turned into a Horcrux, concealed in the Room of Hidden Things, and destroyed by Fiendfyre in 1998.',
    },
    historyTimeline: [
      {
        era: 'c. 990',
        title: 'Design of the Shifting Castle',
        detail:
          'Rowena maps the soaring towers and changing stairways of Hogwarts and sets the bronze eagle—never a raven—as her House emblem.',
      },
      {
        era: '11th Century',
        title: 'The Theft of the Diadem',
        detail:
          'Helena steals the diadem and flees to the forests of Albania. The tragedy gives both Ravenclaw and Slytherin their House ghosts: the Grey Lady and the Bloody Baron.',
      },
      {
        era: '13th–16th Century',
        title: 'Invention of Floo Powder & Wandmaking Mastery',
        detail:
          'Alumnus Ignatia Wildsmith invents Floo Powder, forever transforming wizarding travel across Britain’s hearths.',
      },
      {
        era: '1890',
        title: 'Scholars of the Late Victorian Castle',
        detail:
          'Ravenclaw Tower flourishes as a lively debate salon where astronomy charts, ancient runes, and spell theory stretch past midnight.',
      },
      {
        era: '1991–1998',
        title: 'The Riddle at the Eagle Door',
        detail:
          'During the Battle of Hogwarts, Luna Lovegood answers the bronze eagle’s riddle (“A circle has no beginning”) and helps Harry recover the location of the lost diadem from the Grey Lady.',
      },
      {
        era: 'Present Day',
        title: 'Home of Innovators & Eccentrics',
        detail:
          'Ravenclaw continues to celebrate unusual thinkers—from spell inventors and arithmancers to readers of The Quibbler who look where no one else thinks to look.',
      },
    ],
    commonRoom: {
      location: 'Ravenclaw Tower, Western Side of Hogwarts',
      entrance: 'No password—answer a fresh philosophical riddle spoken by the bronze eagle knocker.',
      description:
        'An airy, circular chamber draped in sapphire silk and bronze accents beneath a vaulted ceiling painted with golden stars. The midnight-blue carpet mirrors those very constellations underfoot, framing a towering white-marble statue of Rowena wearing her diadem.',
      atmosphere:
        'Hushed, sunlit, and breezily dramatic—students often gather happily outside on the landing debating tricky riddles together when the knocker stumps someone.',
    },
    headsOfHouse: [
      'Rowena Ravenclaw (Founder)',
      'Filius Flitwick (late 20th century – post-1998)',
    ],
    famousMembers: [
      { name: 'Filius Flitwick', era: 'c. 1930s', role: 'Charms Master & Former Duelling Champion', quirk: 'Another near-Hatstall who balanced Ravenclaw brilliance with Gryffindor nerve.' },
      { name: 'Garrick Ollivander', era: 'c. 1920s', role: 'Master Wandmaker', quirk: 'Remembers every single wand he has ever sold—wood, core, length, and owner.' },
      { name: 'Luna Lovegood', era: '1992–1999', role: 'Magizoologist & Naturalist', quirk: 'Married Rolf Scamander, grandson of Newt Scamander, and discovered many new species.' },
      { name: 'Ignatia Wildsmith', era: '1227–1320', role: 'Inventor of Floo Powder', quirk: 'Its exact recipe remains a jealously guarded trade secret seven centuries later.' },
      { name: 'Laverne de Montmorency', era: '1823–1893', role: 'Pioneer of Love Potions', quirk: 'Advanced modern brewing techniques while keeping her own potions fiercely secret.' },
      { name: 'Cho Chang', era: '1990–1997', role: 'Ravenclaw Quidditch Seeker', quirk: 'Flew a Comet Two Sixty and helped unite Dumbledore’s Army across Houses.' },
      { name: 'Gilderoy Lockhart', era: '1975–1982', role: 'Author & Disgraced DADA Professor', quirk: 'A reminder that cleverness without integrity can still land in Ravenclaw.' },
      { name: 'Uric the Oddball', era: 'Medieval', role: 'Eccentric Wizard', quirk: 'Famously wore a jellyfish as a hat and slept in a room of fifty pet Augureys.' },
    ],
    quirksAndFacts: [
      'Ravenclaw’s actual House animal is the **eagle** and its colours are **blue and bronze**—not a silver raven, despite the House’s name.',
      'Getting locked out teaches patience: if you fail the eagle’s riddle, you simply wait until another Ravenclaw solves it on their way up.',
      'Because the tower boasts panoramic views of the Forbidden Forest, Great Lake, and Quidditch pitch, it is widely regarded as Hogwarts’ best storm-watching room.',
      'Ravenclaw has produced more wandmakers, potion pioneers, and Department of Mysteries researchers than any other House.',
      'Rowena’s motto—“Wit beyond measure is man’s greatest treasure”—is carved straight onto her lost diadem.',
      'Professor Flitwick stands upon a neat stack of textbooks behind his lectern so he can see over every Charms desk.',
      'Moaning Myrtle was also a Ravenclaw pupil before her tragic encounter in the second-floor girls’ bathroom.',
    ],
  },

  hufflepuff: {
    id: 'hufflepuff',
    founderTitle: 'Helga Hufflepuff — Heart of Hogwarts',
    founderOrigin: 'Broad Welsh Valleys • c. 10th Century',
    founderBio: [
      'Kind, industrious, and fiercely egalitarian, Helga Hufflepuff vowed to “teach the lot, and treat them just the same”—rejecting Slytherin’s obsession with pedigree, Gryffindor’s focus on heroics, and Ravenclaw’s worship of cleverness alone. Her open-hearted philosophy anchored Hogwarts whenever disputes threatened to tear it apart.',
      'Helga possessed an unmatched talent for food-related charms, and many recipes served in the Great Hall today trace straight back to her handwritten notes. She also brought house-elves to work in the castle kitchens specifically to give them secure, respectful refuge free from abusive masters.',
    ],
    relic: {
      name: 'Helga Hufflepuff’s Cup',
      maker: 'Crafted in hammered antique gold',
      imagePath: '/relics/hufflepuff-cup.png',
      history:
        'A small two-handled golden chalice engraved with a neat badger emblem, said to possess subtle magical properties long prized by Helga’s descendants. Passed down to wealthy witch Hepzibah Smith, it was stolen by Tom Riddle, turned into a Horcrux, locked in the Lestrange vault at Gringotts, and destroyed in the Chamber of Secrets by Hermione Granger with a Basilisk fang.',
    },
    historyTimeline: [
      {
        era: 'c. 990',
        title: 'Founding of the Kitchens & Basement',
        detail:
          'Helga builds the cosy barrel-lined common room right off the kitchen corridor and drafts the original Great Hall feast recipes.',
      },
      {
        era: '16th–18th Century',
        title: 'Masters of Herbology & Beasts',
        detail:
          'Generations of Hufflepuff scholars shape modern Herbology—with alumni like Bowman Wright also forging the very first Golden Snitch.',
      },
      {
        era: '1908–1915',
        title: 'Newt Scamander’s Hogwarts Years',
        detail:
          'Though technically expelled after taking blame for a classmate’s Jarvey incident, Newt earns lasting loyalty from Dumbledore and goes on to author Fantastic Beasts and Where to Find Them.',
      },
      {
        era: '1994–1995',
        title: 'Hogwarts’ True Champion',
        detail:
          'Cedric Diggory is selected by the Goblet of Fire as Hogwarts’ rightful Triwizard Champion—demonstrating fairness by tipping Harry off to the second task’s golden egg clue.',
      },
      {
        era: '2 May 1998',
        title: 'Stand at the Battle of Hogwarts',
        detail:
          'Second only to Gryffindor, nearly every of-age Hufflepuff stays behind to defend the castle—answering Ernie Macmillan’s shout of “We want to stay!”',
      },
      {
        era: 'Present Day',
        title: 'One Thousand Years Unbreached',
        detail:
          'True to its humble resilience, the Hufflepuff basement remains the only common room at Hogwarts never entered by an outsider in over a millennium.',
      },
    ],
    commonRoom: {
      location: 'Basement Corridor, beside the Hogwarts Kitchens',
      entrance: 'Tap the barrel two from the bottom, middle of the second row, in the rhythm of “Helga Hufflepuff.”',
      description:
        'A sunlit, honey-warm subterranean haven resembling an inviting badger sett. Round wooden doors lead to cosy dormitories, copper lamps glow over burnished honey-toned panelling, and cascading trailing plants droop from ceiling hooks and windowsills.',
      atmosphere:
        'Earthy, peaceful, and wonderfully welcoming—perpetually carrying faint hints of fresh bread, treacle tart, and roasted herbs wafting from the kitchens next door.',
    },
    headsOfHouse: [
      'Helga Hufflepuff (Founder)',
      'Pomona Sprout (late 20th century – post-1998)',
      'Neville Longbottom teaches Herbology post-war (Gryffindor); successor Head oversees the badger sett',
    ],
    famousMembers: [
      { name: 'Newt Scamander', era: '1908–1915', role: 'Magizoologist & Author', quirk: 'His battered leather case contains an entire sanctuary of rare magical habitats.' },
      { name: 'Cedric Diggory', era: '1989–1995', role: 'Triwizard Champion & Seeker', quirk: 'Refused to accept a flawed Quidditch victory after Harry fell from his broom.' },
      { name: 'Nymphadora Tonks', era: '1984–1991', role: 'Auror & Metamorphmagus', quirk: 'Preferred simply “Tonks” and cycled her hair through bubblegum pink on good days.' },
      { name: 'Pomona Sprout', era: 'c. 1940s', role: 'Head of Herbology', quirk: 'Protected Hogwarts with Devil’s Snare and Mandrake drafts in the 1998 Battle.' },
      { name: 'Bowman Wright', era: '1492–1560', role: 'Metalsmith of Godric’s Hollow', quirk: 'Forged the very first winged Golden Snitch—forever changing Quidditch.' },
      { name: 'Bridget Wenlock', era: '1202–1285', role: 'Arithmancer', quirk: 'First wizard to prove the magical properties of the number seven.' },
      { name: 'Grogan Stump', era: '1770–1884', role: 'Minister for Magic', quirk: 'Resolved centuries of chaos by formally defining “Being” versus “Beast.”' },
      { name: 'Ernie Macmillan', era: '1991–1998', role: 'Prefect & DA Member', quirk: 'First student to rally Hufflepuffs to stay and fight at the Battle of Hogwarts.' },
    ],
    quirksAndFacts: [
      'Tap the wrong barrel—or lose the rhythm of “Helga Hufflepuff”—and the barrel lid pops open to **drench the intruder in vinegar**.',
      'Not a single witch or wizard from another House has ever breached the Hufflepuff common room in over 1,000 years.',
      'Hufflepuff boasts the **lowest rate of dark wizards** of any Hogwarts House in recorded history.',
      'The common room’s windows look out directly at grass, daisies, and dandelions at ground level—giving underground chambers surprisingly sunny mornings.',
      'The Fat Friar was executed by fellow churchmen who grew suspicious of his harmless habit of pulling rabbits out of the communion cup.',
      'When Neville wasn’t yet chosen by the Hat, Hufflepuff remained the quiet backbone of the Herbology greenhouses for decades.',
      'Hufflepuff’s kitchen proximity means late-night cocoa runs are practically an unspoken House tradition.',
    ],
  },

  slytherin: {
    id: 'slytherin',
    founderTitle: 'Salazar Slytherin — Lord of Ambition',
    founderOrigin: 'The Misty Fens of Eastern England • c. 10th Century',
    founderBio: [
      'Gifted in Parseltongue and formidable in Legilimency, Salazar Slytherin prized sharp resourcefulness, ambition, and unwavering self-preservation. He helped raise Hogwarts Castle and trained some of medieval Britain’s most celebrated minds—most famously Merlin himself.',
      'Yet Salazar’s belief that magical instruction should be restricted strictly to pure-blood families fractured his friendship with Godric, Rowena, and Helga. Defeated by the other three founders, he departed Hogwarts—quietly sealing a hidden Chamber beneath the dungeons designed to remain dormant until his true heir returned.',
    ],
    relic: {
      name: 'Salazar Slytherin’s Locket',
      maker: 'Forged in heavy antique gold',
      imagePath: '/relics/slytherin-locket.png',
      history:
        'A chunky gold locket inlaid with tiny emeralds forming a serpentine “S”, opening only to a spoken command in Parseltongue. Sold cheaply to Borgin & Burkes by Merope Gaunt, later purchased by Hepzibah Smith and turned into a Horcrux by Tom Riddle, it was secretly replaced in the seaside cave by Regulus Black (“R.A.B.”) and finally shattered by Ron Weasley with the Sword of Gryffindor.',
    },
    historyTimeline: [
      {
        era: 'c. 990',
        title: 'Founding & the Dungeon Chambers',
        detail:
          'Salazar carves the cool stone common room directly beneath the Black Lake and instils an ethos of strategy, discretion, and excellence.',
      },
      {
        era: 'c. 11th Century',
        title: 'Merlin Sorted into Slytherin',
        detail:
          'Britain’s most celebrated wizard wears emerald and silver—giving rise to the Order of Merlin’s green ribbon and a fierce advocacy for Muggle tolerance.',
      },
      {
        era: '1890s',
        title: 'Reputation for Cunning & Diplomacy',
        detail:
          'Slytherin turns out generations of influential Ministry officials, potion masters, and quiet strategists—alongside fiercely loyal friendships behind closed doors.',
      },
      {
        era: '1979',
        title: 'Regulus Black’s Secret Defiance',
        detail:
          'Still a teenager, Slytherin alumnus Regulus Black uncovers Voldemort’s Horcrux secret and sacrifices his life in the crystal cave to steal Salazar’s locket.',
      },
      {
        era: '1985–1991',
        title: 'Six Straight House Cups',
        detail:
          'Backed by Severus Snape’s sharp discipline and formidable Quidditch teams, Slytherin claims six consecutive House Cups prior to Harry Potter’s first year.',
      },
      {
        era: 'Post-1998',
        title: 'Rebirth Beneath the Lake',
        detail:
          'Following the Battle of Hogwarts—in which Horace Slughorn leads reinforcements back to fight Voldemort—Slytherin becomes far less rigid about blood status, reclaiming its ancient heritage of ambition without prejudice.',
      },
    ],
    commonRoom: {
      location: 'The Dungeons, directly beneath the Great Lake',
      entrance: 'Spoken password to an unmarked stretch of damp stone wall (which glides open seamlessly).',
      description:
        'A long, low subterranean hall built of rough-hewn stone with glowing greenish-tinted lamps suspended by iron chains from the ceiling. Dark leather armchairs flank a carved fireplace, while tall thick windows reveal the swaying kelp and shadowed depths of the lake.',
      atmosphere:
        'Cool, serene, and underwater-still—ripples of pale emerald light play across the stone walls whenever the Giant Squid glides past.',
    },
    headsOfHouse: [
      'Salazar Slytherin (Founder)',
      'Phineas Nigellus Black (Headmaster & alumnus)',
      'Horace Slughorn (1940s–1981; returned 1997–post-1998)',
      'Severus Snape (1981–1997)',
    ],
    famousMembers: [
      { name: 'Merlin', era: 'c. 11th Century', role: 'Britain’s Greatest Wizard', quirk: 'Advocated Muggle rights; his Slytherin heritage is why the Order of Merlin’s ribbon is green.' },
      { name: 'Severus Snape', era: '1971–1978', role: 'Potions Master & Double Agent', quirk: 'Rewrote his sixth-year Potions textbook (“Half-Blood Prince”) and invented Sectumsempra and Levicorpus.' },
      { name: 'Regulus Black', era: '1972–1979', role: 'Seeker & “R.A.B.”', quirk: 'Stole Slytherin’s locket at age eighteen to undermine Voldemort from within.' },
      { name: 'Horace Slughorn', era: 'c. 1900s', role: 'Potions Master & Slug Club Host', quirk: 'Could disguise himself instantaneously as a plush velvet armchair.' },
      { name: 'Andromeda Tonks', era: 'c. 1964–1971', role: 'Black Family Rebel', quirk: 'Mother of Nymphadora Tonks; blasted off the Black family tapestry for marrying Ted Tonks.' },
      { name: 'Draco Malfoy', era: '1991–1998', role: 'Seeker & Later Collector', quirk: 'Lowered his wand at the Astronomy Tower and quietly grew past his family’s prejudices.' },
      { name: 'Leta Lestrange', era: '1909–1916', role: 'Ministry Researcher', quirk: 'Carved her loyalty alongside Newt Scamander despite a troubled family legacy.' },
      { name: 'Tom Riddle', era: '1938–1945', role: 'Model Student Turned Dark Lord', quirk: 'Won the Award for Special Services to the School—its trophy still polished decades later.' },
    ],
    quirksAndFacts: [
      'Merlin’s time in Slytherin is the real reason the **Order of Merlin, First Class ribbon is green**.',
      'From inside the submerged common room windows, students regularly watch the **Giant Squid** swim past at dusk.',
      'Slytherin is the only House whose common room passwords changed reliably every fortnight—and famously included “Pure-blood” in 1992.',
      'Because the Slytherin dormitories lie beneath the lake, students describe hearing the muted lull of water gently tapping the glass at night.',
      'Before its post-war reform, Slytherin still welcomed brilliant half-bloods such as Severus Snape and Tom Riddle—rarely enforcing its mythically pure-blood reputation as strictly as claimed.',
      'The Bloody Baron carries heavy iron chains forever as penance for slaying Helena Ravenclaw in Albania centuries ago—making him the only soul who can truly silence Peeves.',
      'Horace Slughorn’s Slug Club bridged every House—inviting Ginny Weasley, Hermione Granger, and Harry Potter alongside Slytherin students.',
    ],
  },
};
