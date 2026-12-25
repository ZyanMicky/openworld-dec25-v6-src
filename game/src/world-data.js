// world-data.js — the Ember Atlas world: 8 biomes, 72 named landmarks, 12 sky-beacons,
// 48 quests, 24 rides, 400 star pearls and 96 folk, all generated deterministically.
'use strict';
const OW = window.OW = {};
OW.WORLD_W = 5200; OW.WORLD_H = 3900;
OW.TITLE = 'EMBER ATLAS';
OW.TAGLINE = 'Ignite 12 Sky-Beacons to Burn Back the Gloom';

// Seeded RNG so every visit (and every screenshot) sees the same atlas.
OW.makeRng = function makeRng(seed) {
  let s = seed >>> 0;
  return function rng() {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
};
OW.clamp = (v, a, b) => Math.max(a, Math.min(b, v));
OW.dist = (ax, ay, bx, by) => Math.hypot(ax - bx, ay - by);
OW.lerp = (a, b, t) => a + (b - a) * t;

// The 8 biomes, laid out as great regions of the atlas.
OW.BIOMES = [
  { id: 'emberfields', name: 'Emberfields',   ground: '#7fae4c', ground2: '#67953c', tree: '#2e6b34', accent: '#ffb347' },
  { id: 'lanternwood', name: 'Lanternwood',   ground: '#4d8a52', ground2: '#3c7142', tree: '#1d5230', accent: '#ffd97a' },
  { id: 'tidewrack',   name: 'Tidewrack Coast', ground: '#e3cf96', ground2: '#d4ba7c', tree: '#3f8a6b', accent: '#39c2c9' },
  { id: 'frostmere',   name: 'Frostmere',     ground: '#dfeaf2', ground2: '#c3d8e8', tree: '#5d7f8c', accent: '#9fd8ff' },
  { id: 'cinderstep',  name: 'Cinderstep',    ground: '#b08a5e', ground2: '#97744c', tree: '#6b5433', accent: '#ff7a45' },
  { id: 'violetmoor',  name: 'Violetmoor',    ground: '#7a6aa8', ground2: '#655691', tree: '#584a86', accent: '#c99aff' },
  { id: 'goldenreach', name: 'Goldenreach',   ground: '#c9b458', ground2: '#b09c42', tree: '#7a7a2e', accent: '#ffe066' },
  { id: 'deepwater',   name: 'The Deepwater', ground: '#2a7fa8', ground2: '#1f6a91', tree: '#175d7d', accent: '#7ae0ff' },
];

// Biome of any world point: latitude bands bent by a sine, sea to the south-east.
OW.biomeAt = function biomeAt(x, y) {
  // Wobbled coordinates so biome borders meander like real country, never ruler-straight.
  const u = x / OW.WORLD_W + 0.028 * Math.sin(y * 0.0021 + x * 0.0006);
  const v = y / OW.WORLD_H + 0.028 * Math.sin(x * 0.0019 - y * 0.0008);
  if (v > 0.80 - 0.10 * Math.sin(u * 5.1) && u > 0.30) return OW.BIOMES[7]; // Deepwater sea
  if (v > 0.70 - 0.06 * Math.sin(u * 7.3)) return OW.BIOMES[2];              // Tidewrack coast
  if (v < 0.20 + 0.05 * Math.sin(u * 6.0)) return OW.BIOMES[3];              // Frostmere north
  if (u < 0.26) return OW.BIOMES[1];                                          // Lanternwood west
  if (u > 0.74 && v < 0.55) return OW.BIOMES[4];                              // Cinderstep east
  if (u > 0.58 && v >= 0.45) return OW.BIOMES[6];                             // Goldenreach
  if (v > 0.48 && u < 0.45) return OW.BIOMES[5];                              // Violetmoor
  return OW.BIOMES[0];                                                        // Emberfields heart
};
OW.isWater = (x, y) => OW.biomeAt(x, y).id === 'deepwater';

// Rivers: two great rivers carved as polylines, drawn over the land.
OW.RIVERS = [
  [[1500, 0], [1700, 700], [1550, 1400], [1850, 2100], [2100, 2900], [2350, 3900]],
  [[3900, 300], [3650, 1100], [3850, 1900], [3500, 2600], [3300, 3900]],
];

// 72 named landmarks: 9 per biome, each with a kind the renderer knows how to draw.
const LM_FIRST = ['Amber', 'Bramble', 'Cinder', 'Dawn', 'Elder', 'Fen', 'Glimmer', 'Hollow', 'Iron', 'Juniper',
  'Kestrel', 'Lantern', 'Mistral', 'Night', 'Oaken', 'Pale', 'Quarry', 'Raven', 'Saffron', 'Thorn',
  'Umbral', 'Velvet', 'Willow', 'Yonder'];
const LM_KIND = [
  ['tower', 'Watchtower'], ['village', 'Village'], ['shrine', 'Shrine'], ['ruin', 'Ruins'],
  ['bridge', 'Bridge'], ['market', 'Market'], ['falls', 'Falls'], ['grove', 'Grove'],
  ['harbor', 'Harbor'], ['spire', 'Spire'], ['mill', 'Mill'], ['gate', 'Gate'],
];
OW.buildLandmarks = function buildLandmarks() {
  const rng = OW.makeRng(20261225);
  const out = [];
  for (let b = 0; b < 8; b++) {
    for (let i = 0; i < 9; i++) {
      let x = 0, y = 0, tries = 0;
      do { x = 260 + rng() * (OW.WORLD_W - 520); y = 260 + rng() * (OW.WORLD_H - 520); tries++; }
      while (OW.biomeAt(x, y) !== OW.BIOMES[b] && tries < 400);
      const idx = b * 9 + i;
      const [kind, label] = LM_KIND[(idx * 5 + Math.floor(idx / 24)) % LM_KIND.length];
      out.push({
        id: out.length, x, y, kind, biome: OW.BIOMES[b].name,
        // 24 first-names x shifting kinds = all 72 landmark names unique.
        name: LM_FIRST[idx % LM_FIRST.length] + ' ' + label,
        seed: Math.floor(rng() * 1e9),
      });
    }
  }
  return out;
};

// The 12 sky-beacons: great lantern towers. Igniting one (F) fires a beam to the next
// beacon, raises a bridge of light across the dark, and burns the Gloom back around it.
OW.buildBeacons = function buildBeacons() {
  const spots = [
    [2600, 2050], [1900, 1500], [1200, 950], [700, 1900], [1100, 2750], [2050, 3200],
    [3050, 3300], [3950, 2850], [4500, 2050], [4300, 1150], [3500, 650], [2650, 900],
  ];
  const names = ['First Ember', 'Dawnspire', 'Frost Lantern', 'Woodheart', 'Moorlight', 'Tide Lantern',
    'Golden Beacon', 'Harbor Flame', 'Cinder Crown', 'Ember Watch', 'North Star', 'Atlas Heart'];
  return spots.map(([x, y], i) => ({ id: i, x, y, name: names[i], lit: false, litAt: -99 }));
};

// 24 rides: sailboats on the water, karts on the roads, balloons and a sky-train on the wind.
OW.buildRides = function buildRides(landmarks) {
  const rng = OW.makeRng(777001);
  const kinds = ['sailboat', 'kart', 'balloon', 'skytrain'];
  const out = [];
  for (let i = 0; i < 24; i++) {
    const kind = kinds[i % 4];
    let x, y;
    if (kind === 'sailboat') { x = 2200 + rng() * 2700; y = 3150 + rng() * 550; }
    else { const lm = landmarks[(i * 3) % landmarks.length]; x = lm.x + 90 + rng() * 60; y = lm.y + 70 + rng() * 60; }
    out.push({ id: i, kind, x, y, angle: rng() * Math.PI * 2, speed: 0, hue: Math.floor(rng() * 360) });
  }
  return out;
};

// 400 star pearls scattered for the collecting.
OW.buildPearls = function buildPearls() {
  const rng = OW.makeRng(424242);
  const out = [];
  for (let i = 0; i < 400; i++) {
    out.push({ id: i, x: 120 + rng() * (OW.WORLD_W - 240), y: 120 + rng() * (OW.WORLD_H - 240), taken: false, hue: [45, 190, 320, 130][i % 4] });
  }
  return out;
};

// 96 folk who live in the atlas and wander their home landmark.
OW.buildFolk = function buildFolk(landmarks) {
  const rng = OW.makeRng(909090);
  const names = ['Mira', 'Tobias', 'Wren', 'Alba', 'Corin', 'Sable', 'Fenwick', 'Odessa', 'Rurik', 'Luma',
    'Bram', 'Isolde', 'Kite', 'Noor', 'Pell', 'Vesper'];
  const out = [];
  for (let i = 0; i < 96; i++) {
    const home = landmarks[i % landmarks.length];
    out.push({
      id: i, name: names[i % names.length], home: home.id,
      x: home.x + (rng() - 0.5) * 260, y: home.y + (rng() - 0.5) * 200,
      tx: home.x, ty: home.y, hue: Math.floor(rng() * 360), phase: rng() * 9,
    });
  }
  return out;
};

// Scatter: trees, rocks, flowers, houses — the dressing that makes terrain readable.
OW.buildScatter = function buildScatter(landmarks) {
  const rng = OW.makeRng(1357911);
  const trees = [], rocks = [], flowers = [], houses = [];
  for (let i = 0; i < 2600; i++) {
    const x = rng() * OW.WORLD_W, y = rng() * OW.WORLD_H;
    if (!OW.isWater(x, y)) trees.push({ x, y, s: 0.7 + rng() * 0.9, seed: rng() });
  }
  for (let i = 0; i < 700; i++) {
    const x = rng() * OW.WORLD_W, y = rng() * OW.WORLD_H;
    if (!OW.isWater(x, y)) rocks.push({ x, y, s: 0.6 + rng() * 1.1, seed: rng() });
  }
  for (let i = 0; i < 1500; i++) {
    const x = rng() * OW.WORLD_W, y = rng() * OW.WORLD_H;
    if (!OW.isWater(x, y)) flowers.push({ x, y, hue: [45, 330, 200, 0, 280][i % 5] });
  }
  // Houses cluster around villages, markets and harbors: real little towns.
  for (const lm of landmarks) {
    if (!['village', 'market', 'harbor'].includes(lm.kind)) continue;
    const n = 7 + Math.floor(rng() * 6);
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + rng() * 0.5, r = 80 + rng() * 150;
      houses.push({ x: lm.x + Math.cos(a) * r, y: lm.y + Math.sin(a) * r * 0.72, w: 46 + rng() * 30, hue: Math.floor(rng() * 360), seed: rng() });
    }
  }
  return { trees, rocks, flowers, houses };
};

// Roads join every landmark to its two nearest neighbours: the route network.
OW.buildRoads = function buildRoads(landmarks) {
  const seen = new Set(), roads = [];
  for (const a of landmarks) {
    const near = landmarks.filter(b => b !== a)
      .sort((p, q) => OW.dist(a.x, a.y, p.x, p.y) - OW.dist(a.x, a.y, q.x, q.y)).slice(0, 2);
    for (const b of near) {
      const key = Math.min(a.id, b.id) + '-' + Math.max(a.id, b.id);
      if (seen.has(key)) continue;
      seen.add(key);
      roads.push([a, b]);
    }
  }
  return roads;
};

OW.buildWorld = function buildWorld() {
  const landmarks = OW.buildLandmarks();
  return {
    landmarks,
    beacons: OW.buildBeacons(),
    rides: OW.buildRides(landmarks),
    pearls: OW.buildPearls(),
    folk: OW.buildFolk(landmarks),
    scatter: OW.buildScatter(landmarks),
    roads: OW.buildRoads(landmarks),
  };
};
