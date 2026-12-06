// Overworld layout for the Zebonkia map (assets/z_map.png, 1180 x 787).
// Node x/y are in map pixels. Paths unlock when their `from` level is
// cleared through the named exit ('normal' or 'secret'), like Super Mario World.
// Each biome has five levels (assets/levels/<biome>-<n>.json) in a chain;
// the chain's last level opens the next biomes, so every level in a biome
// has been played before the next one opens. See docs/guides/map.md.

export const MAP_W = 1180;
export const MAP_H = 787;

export const START_NODE = 'dorsal-1';

// The one level in each area with a bonus level door (the user, 2026-12-06:
// "pick a level in each biome ... That level always has the door"). Which
// door is open, and to which room: src/bonusCycle.js.
export const BONUS_DOOR_LEVEL = 3;

export const BIOMES = {
  dorsal: {
    name: 'Dorsal Cove',
    zebonky: { id: 'sharmadillo', who: 'Shaan', name: 'Sharmadillo' },   // the cove's Zebonky (the user, 2026-10-24)
    x: 232, y: 545,
    kind: 'level',
    hasSecret: false,
    color: 0x3d8fb5,
    items: [
      { id: 'pearl', name: 'Fin-Rock Pearl' },
      { id: 'shell', name: 'Waterfall Shell' },
      { id: 'basket', name: 'Grubberry Basket' },
      { id: 'tooth', name: 'Shark Tooth' },
      { id: 'starfish', name: 'Sandy Starfish' },
    ],
  },
  cumulus: {
    name: 'Cumulus Rainforest',
    zebonky: { id: 'chimpanzeetah', who: 'Charlie', name: 'Chimpanzeetah' }, // Charlie lives here
    x: 612, y: 432,
    kind: 'level',
    // Plays this saved drawing (assets/levels/<layout>.json) from the map.
    layout: 'long-test-level',
    hasSecret: true, // the door at the top of the waterfall
    color: 0x4d9e76,
    items: [
      { id: 'feather', name: 'Cloud Feather' },
      { id: 'spark', name: 'Static Spark' },
      { id: 'leaf', name: 'Canopy Leaf' },
      { id: 'blossom', name: 'Cloud Blossom' },
      { id: 'raindrop', name: 'Raindrop Gem' },
    ],
  },
  // Storm Canopy, Ricky's home: the treetops over the rainforest, in the
  // same part of the map (the user, 2026-12-01: "make a 5th level for the
  // rainforest and then 5 for the storm canopy. they are in the same map
  // area"; asked, they made it Ricky's own home: its own badge, treasures,
  // questions and companion). It opens after Rainforest 5.
  canopy: {
    name: 'Storm Canopy',
    zebonky: { id: 'raccatoo', who: 'Ricky', name: 'Raccatoo' },
    x: 595, y: 473,
    kind: 'level',
    hasSecret: false,
    // shares the rainforest's map layer and zoom box (closeups.json)
    mapArea: 'cumulus',
    color: 0x5b6f8f,
    items: [
      { id: 'plume', name: 'Storm Plume' },
      { id: 'lightningseed', name: 'Lightning Seed' },
      { id: 'rumbledrum', name: 'Rumble Drum' },
      { id: 'crestcharm', name: 'Crest Charm' },
      { id: 'thunderberry', name: 'Thunder Berry' },
    ],
  },
  seafoam: {
    name: 'Seafoam Shores',
    zebonky: { id: 'axolotter', who: 'Axel', name: 'Axolotter' },         // home of the Axolotters
    x: 950, y: 455,
    kind: 'level',
    hasSecret: false,
    color: 0x5cc2b0,
    items: [
      { id: 'bubble', name: 'Foam Bubble' },
      { id: 'glowstone', name: 'Tide Glowstone' },
      { id: 'pawprint', name: 'Mystery Paw Print' },
      { id: 'otterstone', name: 'Otter Stone' },
      { id: 'kelp', name: 'Kelp Ribbon' },
    ],
  },
  bamboo: {
    name: 'Bamboo Dunes',
    x: 945, y: 236,
    kind: 'level',
    hasSecret: true,
    color: 0xd9a441,
    items: [
      { id: 'flask', name: 'Oasis Flask' },
      { id: 'diamond', name: 'Diamond Sand' },
      { id: 'starchart', name: 'Star Chart' },
      { id: 'flute', name: 'Bamboo Flute' },
      { id: 'sunstone', name: 'Sunstone' },
    ],
  },
  squvannahs: {
    name: 'Squvannahs',
    zebonky: { id: 'squffalo', who: 'Sofia', name: 'Squffalo' },           // named after the Squffalo
    x: 528, y: 340,
    kind: 'level',
    hasSecret: false,
    color: 0x9bb84a,
    items: [
      { id: 'haycorn', name: 'Golden Haycorn' },
      { id: 'seed', name: 'Loosestrife Seed' },
      { id: 'riverstone', name: 'Royal River Stone' },
      { id: 'acorn', name: 'Acorn Cap' },
      { id: 'prairiefeather', name: 'Prairie Feather' },
    ],
  },
  magenta: {
    name: 'Magenta Mountains',
    zebonky: { id: 'unicorpion', who: 'Unity', name: 'Unicorpion' },       // Unity and her cuddleherd live in the Crystal Caverns, deep in the Magenta Mountains (the user)
    x: 272, y: 240,
    kind: 'level',
    hasSecret: true,
    color: 0x8a5cc2,
    items: [
      { id: 'tanzanite', name: 'Tanzanite Shard' },
      { id: 'moonflower', name: 'Moonflower' },
      { id: 'healing', name: 'Healing Crystal' },
      { id: 'glowpebble', name: 'Glow Pebble' },
      { id: 'mountainmap', name: 'Mountain Map' },
    ],
  },
  volcano: {
    name: 'Z-Cave Volcano',
    x: 668, y: 232,
    kind: 'final',
    hasSecret: false,
    color: 0xc8553d,
    items: [
      { id: 'zstone1', name: 'Z-Stone Piece' },
      { id: 'zstone2', name: 'Z-Stone Piece' },
      { id: 'zstone3', name: 'Z-Stone Piece' },
      { id: 'zstone4', name: 'Z-Stone Piece' },
      { id: 'zstone5', name: 'Z-Stone Piece' },
    ],
  },
  unchartedW: {
    name: 'Uncharted West',
    x: 150, y: 420,
    kind: 'bonus',
    hasSecret: false,
    color: 0x7a6a55,
    items: [
      { id: 'scrapW1', name: 'Map Scrap' },
      { id: 'scrapW2', name: 'Map Scrap' },
      { id: 'scrapW3', name: 'Map Scrap' },
      { id: 'scrapW4', name: 'Map Scrap' },
      { id: 'scrapW5', name: 'Map Scrap' },
    ],
  },
  unchartedE: {
    name: 'Uncharted East',
    x: 1100, y: 215,
    kind: 'bonus',
    hasSecret: false,
    color: 0x7a6a55,
    items: [
      { id: 'scrapE1', name: 'Map Scrap' },
      { id: 'scrapE2', name: 'Map Scrap' },
      { id: 'scrapE3', name: 'Map Scrap' },
      { id: 'scrapE4', name: 'Map Scrap' },
      { id: 'scrapE5', name: 'Map Scrap' },
    ],
  },
};

// The five levels of each playable biome: title (from its level file) and
// where its dot sits on the map, in play order. Bamboo Dunes, the volcano
// and Uncharted East are off limits for now. Storm Canopy comes last here
// so the save link's level order (savecode.js) keeps the first 25 where
// they were.
const CHAINS = {
  dorsal: [
    ['First Steps', 128, 515], ['Tide Pools', 180, 560], ['Cliff Steps', 240, 565],
    ['Ride the Falls', 300, 545], ['Fin Rock', 345, 500],
  ],
  magenta: [
    ['Foothills', 420, 260], ['Crystal Caverns', 345, 240], ['Underground River', 275, 230],
    ['Switchback', 200, 265], ['Mt. Tanzan', 235, 345],
  ],
  squvannahs: [
    ['Tall Grass', 620, 385], ['Royal River', 560, 350], ['Bison Plains', 500, 355],
    ['Flood Season', 440, 335], ['Loosestrife Bloom', 420, 400],
  ],
  seafoam: [
    ['Sandbar Hop', 865, 595], ['Shell Cove Swim', 925, 575], ['Night Waves', 990, 585],
    ['Foam Mounds', 1050, 555], ['Low Tide', 960, 450],
  ],
  cumulus: [
    ['Forest Floor', 440, 505], ['Root Tangle', 520, 550], ['Misty Falls', 610, 555],
    ['The Vine Wall', 700, 545], ['The Great Tree', 750, 555],
  ],
  // In the treetops over the floor, right to left (the floor ends on the
  // right, at the great tree).
  canopy: [
    ['Storm Canopy', 735, 470], ['Branch Runner', 665, 478], ['Thunder Leaves', 595, 470],
    ['Raccatoo Roost', 525, 478], ['Thunderhead Crown', 455, 470],
  ],
};

// The playable biomes, in the order the map lists them, and their level ids.
export const PLAY_BIOMES = Object.keys(CHAINS);
export const biomeLevels = (b) => CHAINS[b].map((_, i) => `${b}-${i + 1}`);

export const LEVELS = {};
Object.entries(CHAINS).forEach(([biome, chain]) => {
  const b = BIOMES[biome];
  chain.forEach(([title, x, y], i) => {
    const n = i + 1;
    const id = `${biome}-${n}`;
    LEVELS[id] = {
      biome, n, title, x, y,
      name: `${b.name} ${n}`,
      kind: 'level',
      layout: id,
      hasSecret: n === BONUS_DOOR_LEVEL, // the area's bonus level door (src/bonusCycle.js)
      color: b.color,
      items: b.items,
    };
  });
});
// (The Uncharted West's dot and its route from the top of Mt. Tanzan came
// off the map on 2026-12-06, the user: "We don't have the uncharted west
// yet". Its BIOMES entry stays for later.)

// A level id to play. Demos, designer tests and older files name a whole
// biome ('cumulus', 'dorsal'): that means the biome's first level.
export function playableLevelId(id) {
  if (LEVELS[id]) return id;
  if (LEVELS[`${id}-1`]) return `${id}-1`;
  return START_NODE;
}

// `bend` pushes the curve's midpoint sideways (in px) so routes arc
// across the parchment instead of running ruler-straight.
export const PATHS = [];
Object.entries(CHAINS).forEach(([biome, chain]) => {
  for (let n = 1; n < chain.length; n++) {
    PATHS.push({ from: `${biome}-${n}`, to: `${biome}-${n + 1}`, exit: 'normal', bend: n % 2 ? 10 : -10 });
  }
});
PATHS.push(
  // The cove leads into the rainforest, the rainforest up into the
  // canopy, and the canopy's last level fans out to the other three
  // biomes, in any order.
  { from: 'dorsal-5', to: 'cumulus-1', exit: 'normal', bend: 15 },
  { from: 'cumulus-5', to: 'canopy-1', exit: 'normal', bend: 10 },
  { from: 'canopy-5', to: 'squvannahs-1', exit: 'normal', bend: 10 },
  { from: 'canopy-5', to: 'magenta-1', exit: 'normal', bend: 60 },
  { from: 'canopy-5', to: 'seafoam-1', exit: 'normal', bend: -40 },
);
