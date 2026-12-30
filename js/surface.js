// "Standing on the surface" views. Each world gets a small hand-built scene:
// ground (or a cloud deck for gas giants), a sky, its sun, and whatever else
// would really be hanging in that sky. Lava, volcanoes and aliens are added
// where the config asks for them.
import * as THREE from 'three';
import { buildSurfaceTexture } from './textures.js?v=20261230a';
import { allBodies } from './data.js?v=20261230a';

const SUN_DEG = 0.53;          // how wide the Sun looks from Earth, in degrees
const SKY_D = 5000;            // distance at which sky bodies are drawn
const DEG = Math.PI / 180;

// ---------------------------------------------------------------------------
// World settings. Angles: az 0 is straight ahead at the start, alt is height
// above the horizon. `deg` is the real angular width as seen from the ground.
// ---------------------------------------------------------------------------
const sunAt = (au, extra = {}) => ({ deg: SUN_DEG / au, az: -38, alt: 28, color: 0xfff4dc, intensity: 2.6, name: 'The Sun', ...extra });

export const SURFACES = {
  mercury: {
    title: 'On the surface of Mercury',
    note: 'No air, so the sky is black even in daytime. The Sun looks more than twice as wide as it does from Earth. Venus and Earth shine like bright stars.',
    sky: { top: 0x000000, horizon: 0x000000, stars: true },
    ground: { colors: [0x4a4642, 0x7d766e, 0xa59c92], amp: 5, freq: 0.02, craters: 26, rocks: 260, rockColor: 0x6a645e },
    sun: sunAt(0.39),
    bodies: [
      { kind: 'point', name: 'Venus', color: 0xfff2c8, az: 24, alt: 30 },
      { kind: 'point', name: 'Earth', color: 0x9cc8ff, az: 48, alt: 18 }
    ]
  },
  venus: {
    title: 'On the surface of Venus',
    note: 'About 465 °C under crushing, thick clouds. The Sun is never seen, only a dim orange glow, and no stars or planets show through. The glowing lava is a guess: Venus has volcanoes and there are signs some are still active.',
    sky: { top: 0x8a5a20, horizon: 0xd09a48 },
    fog: [0xc48f44, 30, 300],
    ground: { colors: [0x3a2414, 0x6e4a26, 0x94683a], amp: 4, freq: 0.022, rocks: 420, rockColor: 0x4a3018, slabs: true },
    sun: sunAt(0.72, { visible: false, color: 0xffb060, intensity: 1.3, alt: 60 }),
    ambient: [0xd8904a, 1.5],
    lava: { level: -1.9 },
    bodies: []
  },
  earth: {
    title: 'On the surface of Earth',
    note: 'Home. Blue sky, green hills, and the Moon up in the daytime sky.',
    sky: { top: 0x2f6fd8, horizon: 0xbfdcff },
    fog: [0xbfdcff, 120, 900],
    ground: { colors: [0x3f7a2c, 0x5c9a3a, 0x8fae5a], amp: 7, freq: 0.012, rocks: 40, rockColor: 0x8a8a84 },
    sun: sunAt(1),
    ambient: [0xbcd8ff, 1.2],
    trees: { n: 26, trunk: 0x6a4a2a, leaf: 0x2f7a2a },
    bodies: [{ kind: 'body', id: 'moon', name: 'The Moon', deg: 0.52, az: 26, alt: 34 }]
  },
  moon: {
    title: 'On the surface of the Moon',
    note: 'Grey dust and craters under a black sky. Earth hangs in the same spot all the time and looks nearly four times as wide as the Moon does from Earth.',
    sky: { top: 0x000000, horizon: 0x000000, stars: true },
    ground: { colors: [0x56544f, 0x8c8a84, 0xb9b6ae], amp: 4, freq: 0.018, craters: 30, rocks: 200, rockColor: 0x7a7872 },
    sun: sunAt(1),
    bodies: [{ kind: 'body', id: 'earth', name: 'Earth', deg: 1.9, az: 22, alt: 36 }]
  },
  theia: {
    title: 'On the surface of Theia',
    note: 'Imagined! Theia was destroyed 4.5 billion years ago, so nobody knows what it looked like. This is a guess: a young, hot world of dark rock with lava still glowing in the cracks. The bright blue-white dot is the young Earth, which has no Moon yet. The Moon will be made when these two worlds crash.',
    sky: { top: 0x1a1210, horizon: 0x6a3a24 },
    fog: [0x5a3020, 80, 700],
    ground: { colors: [0x2a1a16, 0x5a3426, 0x8a5238], amp: 7, freq: 0.013, craters: 6, rocks: 480, rockColor: 0x3a2420 },
    lava: { level: -3.2 },
    volcano: { az: 150, dist: 260 },
    sun: sunAt(1),
    ambient: [0xe0a080, 0.9],
    bodies: [
      { kind: 'point', name: 'Earth (no Moon yet)', color: 0xbfe0ff, az: -14, alt: 20 }
    ]
  },
  mars: {
    title: 'On the surface of Mars',
    note: 'Rusty dust and rocks under a butterscotch sky. The Sun looks about two-thirds as wide as from Earth. Its two small moons cross the sky, and Earth is a blue evening star.',
    sky: { top: 0x9a7448, horizon: 0xe0b888 },
    fog: [0xdcb284, 80, 700],
    ground: { colors: [0x6e3418, 0xa8552a, 0xc98250], amp: 6, freq: 0.014, craters: 5, rocks: 520, rockColor: 0x7a3c20 },
    sun: sunAt(1.52),
    ambient: [0xe0b080, 1.0],
    bodies: [
      { kind: 'body', id: 'phobos', name: 'Phobos', deg: 0.2, az: 18, alt: 40 },
      { kind: 'body', id: 'deimos', name: 'Deimos', deg: 0.04, az: 44, alt: 55 },
      { kind: 'point', name: 'Earth', color: 0x9cc8ff, az: -12, alt: 16 }
    ]
  },
  jupiter: {
    title: 'Floating in the cloud tops of Jupiter',
    note: 'Jupiter has no ground to stand on, so this is the view from a balloon among the clouds. The Sun is five times smaller than from Earth, and the four big moons are in the sky.',
    sky: { top: 0x3a4a78, horizon: 0xe8cfa4 },
    fog: [0xe2c79c, 100, 1100],
    ground: { kind: 'cloud', colors: [0x9a6a40, 0xd8b88a, 0xf2e0bc], amp: 22, freq: 0.006 },
    sun: sunAt(5.2),
    ambient: [0xf0d8b0, 1.4],
    bodies: [
      { kind: 'body', id: 'io', name: 'Io', deg: 0.6, az: 10, alt: 34 },
      { kind: 'body', id: 'europa', name: 'Europa', deg: 0.3, az: 30, alt: 48 },
      { kind: 'body', id: 'ganymede', name: 'Ganymede', deg: 0.3, az: 52, alt: 30 },
      { kind: 'body', id: 'callisto', name: 'Callisto', deg: 0.15, az: 72, alt: 44 }
    ]
  },
  saturn: {
    title: 'Floating in the cloud tops of Saturn',
    note: 'No ground here either. From among the clouds the rings arch right across the sky. Titan, the biggest moon, is a small orange dot.',
    sky: { top: 0x3c4a6a, horizon: 0xf0dcae },
    fog: [0xecd8a8, 100, 1100],
    ground: { kind: 'cloud', colors: [0xb8a070, 0xe6d2a0, 0xf6ecc8], amp: 18, freq: 0.006 },
    sun: sunAt(9.5, { az: -60, alt: 22 }),
    ambient: [0xf4e4b8, 1.4],
    rings: true,
    lookAz: 0, lookAlt: 24,
    bodies: [{ kind: 'body', id: 'titan', name: 'Titan', deg: 0.25, az: 34, alt: 58 }]
  },
  uranus: {
    title: 'Floating in the cloud tops of Uranus',
    note: 'A cold, pale blue-green haze with no ground. The Sun is a tiny, bright dot. Its moons are dim specks.',
    sky: { top: 0x1c4a5a, horizon: 0xa8e0e0 },
    fog: [0xa4dcdc, 80, 900],
    ground: { kind: 'cloud', colors: [0x6ab8c0, 0x9cd8dc, 0xd0f0f0], amp: 12, freq: 0.005 },
    sun: sunAt(19.2),
    ambient: [0xb8e8e8, 1.5],
    bodies: [
      { kind: 'body', id: 'titania', name: 'Titania', deg: 0.21, az: 16, alt: 36 },
      { kind: 'body', id: 'ariel', name: 'Ariel', deg: 0.35, az: 40, alt: 26 }
    ]
  },
  neptune: {
    title: 'Floating in the cloud tops of Neptune',
    note: 'Deep blue, freezing and stormy, with the fastest winds in the Solar System. The Sun is just a very bright star. Triton is the moon in the sky.',
    sky: { top: 0x0a1a4a, horizon: 0x5a8ae0 },
    fog: [0x5484d8, 80, 900],
    ground: { kind: 'cloud', colors: [0x1c3c9a, 0x3c68d0, 0xa8c8f8], amp: 20, freq: 0.006 },
    sun: sunAt(30),
    ambient: [0x88aaf0, 1.5],
    bodies: [{ kind: 'body', id: 'triton', name: 'Triton', deg: 0.47, az: 22, alt: 34 }]
  },
  pluto: {
    title: 'On the surface of Pluto',
    note: 'Frozen nitrogen plains and water-ice mountains in a dim twilight. The Sun is only a dazzling star. Charon never moves from its place in the sky and looks about seven times as wide as our Moon.',
    sky: { top: 0x000004, horizon: 0x0c1830, stars: true },
    ground: { colors: [0x8a7458, 0xc8b89c, 0xf0e8dc], amp: 9, freq: 0.012, craters: 4, rocks: 120, rockColor: 0xb0a590 },
    sun: sunAt(39.5, { intensity: 1.5 }),
    ambient: [0x8090b0, 0.5],
    bodies: [{ kind: 'body', id: 'charon', name: 'Charon', deg: 3.8, az: 20, alt: 34 }]
  },
  titan: {
    title: 'On the surface of Titan',
    note: 'The only moon with thick air. A dim orange smog hides the Sun, Saturn and the stars, so nothing shows in the sky. The ground is dark sand and ice pebbles, and the lakes are real: they are liquid methane, not water.',
    sky: { top: 0x6a4a1c, horizon: 0xc89a48 },
    fog: [0xc09040, 40, 420],
    ground: { colors: [0x3a2a14, 0x7a5a2c, 0xa8884a], amp: 4, freq: 0.014, rocks: 380, rockColor: 0x6a5a3a },
    sun: sunAt(9.5, { visible: false, color: 0xffc070, intensity: 1.0, alt: 50 }),
    ambient: [0xd8a050, 1.2],
    liquid: { level: -1.3, color: 0x1a1208 },
    bodies: []
  },
  io: {
    title: 'On the surface of Io',
    note: 'The most volcanic place in the Solar System: yellow sulphur ground, lakes of real lava and volcanoes that shoot plumes hundreds of kilometres high. Jupiter fills a huge patch of sky.',
    sky: { top: 0x000000, horizon: 0x100800, stars: true },
    ground: { colors: [0x5a4410, 0xc8a428, 0xe8d870], amp: 6, freq: 0.016, rocks: 180, rockColor: 0x8a7420 },
    sun: sunAt(5.2, { az: -70, alt: 24, intensity: 2.2 }),
    ambient: [0xffb060, 0.5],
    lava: { level: -1.5 },
    volcano: { az: -22, dist: 190 },
    bodies: [{ kind: 'body', id: 'jupiter', name: 'Jupiter', deg: 19.5, az: 24, alt: 32 }]
  },
  kepler452b: {
    title: 'On the surface of Kepler-452b',
    note: 'Pure imagination! Nobody knows what Kepler-452b is like or whether anything lives there. If it does have land, air and friendly locals, it might look a bit like this. Its star would look almost exactly like our Sun.',
    sky: { top: 0x2a78c8, horizon: 0xc8e8f0 },
    fog: [0xc8e8f0, 120, 900],
    ground: { colors: [0x2a7a4a, 0x58a850, 0xa8c868], amp: 6, freq: 0.012, rocks: 40, rockColor: 0x8a8a90 },
    sun: sunAt(1, { deg: 0.56, name: 'Kepler-452' }),
    ambient: [0xc0e0ff, 1.2],
    trees: { n: 22, trunk: 0x5a3a6a, leaf: 0x28a8a0 },
    aliens: { colors: [0x58d868, 0x38c8d8, 0xf0d040, 0xf07ab0], n: 7 },
    houses: 4,
    saucer: true,
    bodies: []
  },
  l9859f: {
    title: 'On the surface of L 98-59 f',
    note: 'Pure imagination! Planet f sits in the habitable zone, but its size and surface are unknown. Its small red star would look about three times as wide as our Sun, and the sister planets would be bright lights in a pinkish sky.',
    sky: { top: 0x5a3458, horizon: 0xf0b0a0 },
    fog: [0xe8a898, 110, 800],
    ground: { colors: [0x5a2a4a, 0x9a4a6a, 0xd890a0], amp: 6, freq: 0.012, rocks: 60, rockColor: 0x6a4a5a },
    sun: sunAt(1, { deg: 1.53, color: 0xff9a6a, intensity: 2.2, name: 'L 98-59' }),
    ambient: [0xffb0a0, 1.1],
    trees: { n: 20, trunk: 0x3a2a4a, leaf: 0x2a2a3a },
    aliens: { colors: [0xb070f0, 0xf06090, 0x60b0f0, 0xf0b050], n: 7 },
    houses: 3,
    saucer: true,
    bodies: [
      { kind: 'body', id: 'l9859e', name: 'Planet e', deg: 0.2, az: 16, alt: 38 },
      { kind: 'body', id: 'l9859d', name: 'Planet d', deg: 0.14, az: 36, alt: 50 },
      { kind: 'point', name: 'Planet c', color: 0xffe0c0, az: 54, alt: 30 },
      { kind: 'point', name: 'Planet b', color: 0xffc0a0, az: 68, alt: 20 }
    ]
  },
  proximaB: {
    title: 'On the surface of Proxima b',
    note: 'Pure imagination! Proxima b is in its star\'s habitable zone, but nobody knows if it has air or water. Its red dwarf star would look three times as wide as our Sun, and the two bright stars of Alpha Centauri would shine nearby.',
    sky: { top: 0x3a1c2a, horizon: 0xd88a68 },
    fog: [0xd08462, 110, 800],
    ground: { colors: [0x3a2a22, 0x7a5a40, 0xb89868], amp: 6, freq: 0.013, rocks: 160, rockColor: 0x4a3a30 },
    sun: sunAt(1, { deg: 1.5, color: 0xff7a4a, intensity: 2.0, name: 'Proxima Centauri' }),
    ambient: [0xff9a78, 1.0],
    trees: { n: 14, trunk: 0x2a2020, leaf: 0x181818 },
    aliens: { colors: [0xf0a030, 0xe05858, 0x70d890, 0xd8d8f0], n: 6 },
    houses: 2,
    saucer: true,
    bodies: [
      { kind: 'point', name: 'Alpha Centauri A', color: 0xfff4d0, az: 22, alt: 42, big: true },
      { kind: 'point', name: 'Alpha Centauri B', color: 0xffd8a0, az: 26, alt: 45, big: true }
    ]
  },
  l9859b: {
    title: 'On the surface of L 98-59 b',
    note: 'A guess at a lava world. Planet b is squeezed by its star and neighbours and may be covered in volcanoes. The red star would look about fourteen times as wide as our Sun, and planet c would pass by looking bigger than our Moon.',
    sky: { top: 0x140404, horizon: 0x6a1c08 },
    fog: [0x5a1808, 60, 600],
    ground: { colors: [0x180c08, 0x3a2018, 0x6a4030], amp: 6, freq: 0.016, rocks: 300, rockColor: 0x201410 },
    sun: sunAt(1, { deg: 7.2, color: 0xff7a40, intensity: 2.4, az: -46, alt: 30, name: 'L 98-59' }),
    ambient: [0xff7030, 0.9],
    lava: { level: -1.2 },
    volcano: { az: 18, dist: 170 },
    bodies: [
      { kind: 'body', id: 'l9859c', name: 'Planet c', deg: 0.57, az: 46, alt: 40 },
      { kind: 'body', id: 'l9859d', name: 'Planet d', deg: 0.3, az: 66, alt: 28 }
    ]
  },
  wasp121b: {
    title: 'Floating in the clouds of WASP-121b',
    note: 'A gas giant with no ground, glowing at about 2,500 °C. The clouds here are made of vaporised metal and its star fills nearly a third of the sky. Nothing could survive this, so it is an artist\'s guess.',
    sky: { top: 0x3a0a04, horizon: 0xff8a30 },
    fog: [0xf07a28, 60, 800],
    ground: { kind: 'cloud', colors: [0x8a1404, 0xe8500c, 0xffc040], amp: 24, freq: 0.007, glow: [0xff4a08, 0.75] },
    sun: sunAt(1, { deg: 31, color: 0xfff0d0, intensity: 3.0, az: 14, alt: 30, name: 'WASP-121' }),
    ambient: [0xff8a40, 1.6],
    embers: true,
    bodies: []
  }
};

// ---------------------------------------------------------------------------
// Every other planet, dwarf planet and moon gets a view worked out from its
// data: what the ground is made of, how big its sun looks, and which bodies
// (its planet, its moons, its sister moons) would hang in the sky.
// ---------------------------------------------------------------------------
const BODIES = new Map(allBodies().map((b) => [b.id, b]));
const CLOUDS = {
  jupiter: [0x9a6a40, 0xd8b88a, 0xf2e0bc],
  saturn: [0xb8a070, 0xe6d2a0, 0xf6ecc8],
  uranus: [0x6ab8c0, 0x9cd8dc, 0xd0f0f0],
  neptune: [0x1c3c9a, 0x3c68d0, 0xa8c8f8],
  venusian: [0x8a6a30, 0xd8b878, 0xf4e4b8]
};
const angDeg = (radiusKm, distKm) => 2 * Math.atan(radiusKm / Math.max(distKm, radiusKm * 1.02)) / DEG;
const shade = (hex, k) => new THREE.Color(hex).multiplyScalar(k).getHex();
const tint = (hex, toHex, k) => new THREE.Color(hex).lerp(new THREE.Color(toHex), k).getHex();
const times = (x) => (x >= 10 ? Math.round(x) : x >= 2 ? x.toFixed(1).replace(/\.0$/, '') : x.toFixed(1));
const isStarLike = (b) => /star|black hole/i.test(b.type || '');

// Just for fun: "standing" on a star, on its seething top layer of glowing gas.
function starSurface(b) {
  const color = b.color || 0xffd27a;
  const parent = b.parent ? BODIES.get(b.parent) : null;
  const notes = ['Just for fun! A star has no solid ground and is thousands of degrees hot, so nobody could ever stand here. This is its bubbling, glowing top layer of gas.'];
  const k = b.radiusKm / 696340;
  if (b.id !== 'sun') {
    notes.push(k >= 1.5 ? `${b.name} is about ${times(k)} times as wide as our Sun.`
      : k <= 0.67 ? `${b.name} is about ${times(1 / k)} times smaller than our Sun.` : `${b.name} is about the same size as our Sun.`);
  }
  const bodies = [], slots = [[8, 36], [30, 50], [52, 32], [74, 46], [-16, 52]];
  if (b.id === 'sun') {
    [['Mercury', 0xd8d0c8], ['Venus', 0xfff2c8], ['Earth', 0x9cc8ff], ['Jupiter', 0xf0d8b0]].forEach(([name, c], i) =>
      bodies.push({ kind: 'point', name, color: c, az: slots[i][0], alt: slots[i][1] }));
    notes.push('From here the planets are only tiny points of light.');
  }
  if (parent) {
    const kind = /black hole/i.test(parent.type || '') ? 'blackhole' : 'star';
    bodies.push({ kind, name: parent.name, color: parent.color, deg: Math.max(1.2, Math.min(40, angDeg(parent.radiusKm, b.distanceKm))), az: 14, alt: 38 });
    notes.push(`${parent.name} hangs in the sky.`);
  }
  (b.moons || []).slice(0, 5).forEach((m, i) => {
    const deg = Math.min(30, angDeg(m.radiusKm, m.distanceKm || 1e12));
    if (/black hole/i.test(m.type || '')) return;
    if (m.type === 'Star') bodies.push({ kind: 'star', name: m.name, color: m.color, deg: Math.max(0.4, deg), az: slots[i][0], alt: slots[i][1] });
    else bodies.push({ kind: 'body', id: m.id, name: m.name, deg, az: slots[i][0], alt: slots[i][1] });
  });
  if ((b.moons || []).length) notes.push(`${b.moons.slice(0, 5).map((m) => m.name).join(', ')} can be seen in the sky.`);
  return {
    title: `On the surface of ${b.id === 'sun' ? 'the Sun' : b.name}`,
    note: notes.join(' '),
    sky: { top: shade(color, 0.1), horizon: shade(color, 0.7) },
    fog: [shade(color, 0.8), 70, 900],
    ground: { kind: 'cloud', colors: [shade(color, 0.45), color, tint(color, 0xffffff, 0.7)], amp: 9, freq: 0.014, glow: [color, 0.85], hover: 7 },
    sun: sunAt(1, { visible: false, color, intensity: 1.4, alt: 70 }),
    ambient: [color, 1.5],
    embers: tint(color, 0xffffff, 0.4),
    prominences: tint(color, 0xffffff, 0.25),
    bodies, auto: true
  };
}

// Just for fun: hovering over the glowing disc of gas around a black hole.
function blackHoleSurface(b) {
  const c = b.discColor || 0xffb060;
  const bodies = [{ kind: 'blackhole', name: b.name, color: c, deg: 46, az: 0, alt: 31 }];
  (b.moons || []).forEach((m) => bodies.push({ kind: 'star', name: m.name, color: m.color, deg: b.dormant ? 1.2 : 16, az: 72, alt: 30 }));
  if (b.dormant) {
    // nothing is falling in, so there is no bright disc: only darkness and bent starlight
    bodies[0].color = 0xbcd0ff;
    return {
      title: `Hovering beside ${b.name}`,
      note: 'Just for fun! This black hole is asleep: nothing is falling into it, so there is no glowing disc, only a perfectly black circle with a thin ring of bent starlight around it. The faint mist below is made up so you have something to fly over. Its companion star shines safely in the distance.',
      sky: { top: 0x000000, horizon: 0x000000, stars: true },
      fog: [0x000000, 250, 1500],
      ground: { kind: 'cloud', colors: [0x04060a, 0x0c1220, 0x1c2840], amp: 5, freq: 0.004, glow: [0x1c2840, 0.5], hover: 16 },
      sun: sunAt(1, { visible: false, color: 0xbcd0ff, intensity: 0.4, alt: 60 }),
      ambient: [0x8090c0, 0.4],
      lookAz: 0, lookAlt: 20,
      bodies, auto: true
    };
  }
  return {
    title: `Hovering over the disc of ${b.name}`,
    note: 'Just for fun! Nothing could survive here. The glowing floor is the accretion disc: gas spiralling in at close to the speed of light and heated to millions of degrees. The black circle ahead is the event horizon, the edge that nothing, not even light, can come back from. A black hole has no surface to land on.',
    sky: { top: 0x000000, horizon: 0x000000, stars: true },
    fog: [0x0a0402, 250, 1500],
    ground: { kind: 'cloud', colors: [shade(c, 0.35), c, tint(c, 0xffffff, 0.8)], amp: 5, freq: 0.004, glow: [c, 0.8], hover: 16, swirl: true },
    sun: sunAt(1, { visible: false, color: c, intensity: 0.9, alt: 60 }),
    ambient: [c, 0.9],
    embers: tint(c, 0xffffff, 0.5),
    lookAz: 0, lookAlt: 20,
    bodies, auto: true
  };
}

function autoSurface(b) {
  if (!b) return null;
  if (/black hole/i.test(b.type || '')) return blackHoleSurface(b);
  if (b.type === 'Star') return starSurface(b);
  const parent = b.parent ? BODIES.get(b.parent) : null;
  if (parent && /black hole/i.test(parent.type || '')) return null;
  const host = parent && parent.type === 'Star' ? parent : null;       // planet of another star
  const planet = parent && !host ? parent : null;                      // this is a moon
  const rogue = b.type === 'Rogue planet';
  const gas = !!CLOUDS[b.surface] || /giant|jupiter|ringed/i.test(b.type || '');
  const notes = [];

  // --- its sun
  let sun, sunName = 'The Sun';
  if (host) {
    sunName = host.name;
    const deg = angDeg(host.radiusKm, b.distanceKm);
    sun = sunAt(1, { deg, color: host.color || 0xfff4dc, intensity: 2.3 });
    const k = deg / SUN_DEG;
    notes.push(k < 0.8 ? `${host.name} looks about ${times(1 / k)} times smaller than our Sun does from Earth.`
      : `${host.name} looks about ${times(k)} times as wide as our Sun does from Earth.`);
  } else {
    const au = (planet || b).distanceAU || 1;
    sun = sunAt(au, { intensity: Math.min(2.6, Math.max(1.0, 2.6 * Math.pow(Math.min(1, 1 / au), 0.2))) });
    if (au > 60) notes.push(`From ${Math.round(au)} times Earth's distance, the Sun is only the brightest star in the sky.`);
    else if (au > 1.3) notes.push(`The Sun looks about ${times(au)} times smaller than it does from Earth.`);
    else if (au < 0.8) notes.push(`The Sun looks about ${times(1 / au)} times wider than it does from Earth.`);
  }
  sun.name = sunName;
  if (rogue) {
    Object.assign(sun, { visible: false, intensity: 0.35 });
    notes.length = 0;
    notes.push('A real rogue planet drifts between the stars with no sun at all, so its sky is nothing but starlight.');
  }

  // --- what else is in its sky
  const bodies = [], slots = [[10, 34], [30, 48], [50, 30], [70, 44]];
  if (planet) {
    const deg = angDeg(planet.radiusKm, b.distanceKm);
    const w = shownDeg(deg);
    bodies.push({ kind: 'body', id: planet.id, name: planet.name, deg, az: 20, alt: Math.max(32, w / 2 + 10) });
    notes.push(`${planet.name} looks about ${times(deg / 0.52)} times as wide as our Moon does from Earth.`);
    const sibs = (planet.moons || []).filter((m) => m.id !== b.id && !isStarLike(m))
      .sort((p, q) => q.radiusKm - p.radiusKm).slice(0, 3);
    sibs.forEach((m, i) => bodies.push({
      kind: 'body', id: m.id, name: m.name,
      deg: Math.min(3, angDeg(m.radiusKm, Math.abs(m.distanceKm - b.distanceKm))),
      az: 20 + (w / 2 + 14 + i * 16), alt: [24, 42, 30][i]
    }));
  } else {
    const moons = (b.moons || []).filter((m) => !isStarLike(m)).sort((p, q) => q.radiusKm - p.radiusKm).slice(0, 4);
    moons.forEach((m, i) => bodies.push({
      kind: 'body', id: m.id, name: m.name,
      deg: angDeg(m.radiusKm, Math.max(m.distanceKm - b.radiusKm, m.radiusKm * 2)), az: slots[i][0], alt: slots[i][1]
    }));
    if (moons.length) notes.push(`${moons.map((m) => m.name).join(', ')} ${moons.length > 1 ? 'are' : 'is'} in the sky.`);
  }
  if (host) {
    const sibs = (host.moons || []).filter((m) => m.id !== b.id && !isStarLike(m))
      .sort((p, q) => Math.abs(p.distanceKm - b.distanceKm) - Math.abs(q.distanceKm - b.distanceKm)).slice(0, 3);
    sibs.forEach((m, i) => bodies.push({
      kind: 'body', id: m.id, name: m.name,
      deg: Math.min(3, angDeg(m.radiusKm, Math.abs(m.distanceKm - b.distanceKm))), az: slots[i][0], alt: slots[i][1]
    }));
    if (sibs.length) notes.push('Its sister planets pass by as bright discs.');
  }

  // --- the ground, or clouds
  let ground, sky, fog, ambient, title;
  if (gas) {
    const c = CLOUDS[b.surface] || [shade(b.color, 0.55), b.color, tint(b.color, 0xffffff, 0.5)];
    ground = { kind: 'cloud', colors: c, amp: 18, freq: 0.006 };
    sky = { top: shade(c[0], 0.45), horizon: c[2] };
    fog = [tint(c[2], c[1], 0.3), 100, 1000];
    ambient = [c[2], 1.4];
    title = `Floating in the clouds of ${b.name}`;
    notes.unshift('A gas world with no ground to stand on, so this is the view from among its clouds.');
    if (b.fiery) {                 // scorching gas giant: the clouds themselves glow
      ground.colors = [0x8a1404, 0xe8500c, 0xffc040];
      ground.glow = [0xff4a08, 0.75];
      ground.amp = 24;
      sky = { top: 0x3a0a04, horizon: 0xff8a30 };
      fog = [0xf07a28, 60, 800];
      ambient = [0xff8a40, 1.6];
      notes.unshift('So hot that the clouds glow and sparks of vaporised metal drift past. Nothing could survive here.');
    }
  } else {
    const base = b.color || 0x888888;
    const icy = b.surface === 'icy' || b.surface === 'enceladus';
    let colors;
    if (b.surface === 'mars') colors = [0x6e3418, 0xa8552a, 0xc98250];
    else if (b.surface === 'pluto') colors = [0x8a7458, 0xc8b89c, 0xf0e8dc];
    else if (b.surface === 'enceladus') colors = [0xa8c0d8, 0xe4eef8, 0xffffff];
    else if (icy) colors = [tint(0x6a7684, base, 0.35), tint(0xbcc8d4, base, 0.35), tint(0xf2f6fa, base, 0.15)];
    else colors = [shade(base, 0.42), shade(base, 0.82), tint(base, 0xffffff, 0.35)];
    const small = b.radiusKm < 120;
    ground = {
      colors, amp: small ? 9 : icy ? 4 : 5.5, freq: small ? 0.022 : 0.016,
      craters: b.surface === 'enceladus' ? 3 : icy ? 10 : 24, rocks: small ? 420 : 220, rockColor: shade(colors[1], 0.8)
    };
    sky = { top: 0x000000, horizon: 0x000000, stars: true };
    title = `On the surface of ${b.name}`;
    const frozen = icy || (!host && ((planet || b).distanceAU || 1) > 4);   // everything out past Jupiter is deep-frozen
    notes.unshift(frozen ? 'Frozen ice and rock under a black, airless sky.' : 'Bare rock and dust under a black, airless sky.');
  }
  let life = null;
  if (!gas && b.cityLights) {
    // An imagined living world: green hills, blue sky and friendly locals.
    ground = { colors: [0x2a6a5a, 0x4aa060, 0xb0c870], amp: 6, freq: 0.012, rocks: 50, rockColor: 0x8a8a90 };
    sky = { top: 0x2a68c0, horizon: 0xc0e0f0 };
    fog = [0xc0e0f0, 120, 900];
    ambient = [0xc0e0ff, 1.2];
    life = { trees: { n: 22, trunk: 0x6a4a3a, leaf: 0xd86a8a }, aliens: { colors: [0x60c8f0, 0xf08050, 0xa0e060, 0xe070d0], n: 7 }, houses: 4, saucer: true };
    notes.length = 0;
    notes.push(`Pure imagination! Nobody knows what ${b.name} is like or whether anything lives there. If it has land, air and friendly locals, it might look a bit like this.`);
  }
  if (b.type === 'Hypothetical planet') notes.unshift('This planet has never been seen and may not exist.');
  if (life) return { title, note: notes.join(' '), sky, fog, ground, sun, ambient, bodies, ...life, auto: true };
  notes.push('The view is an artist\'s guess based on what is known.');
  return { title, note: notes.join(' '), sky, fog, ground, sun, ambient, bodies, embers: gas && b.fiery ? true : undefined, auto: true };
}

// Surface gravity compared with Earth's, so jumps feel right on each world.
// Measured values where they are known; otherwise estimated from size and
// what the body is made of.
const GRAVITY = {
  theia: 0.38, mercury: 0.38, venus: 0.9, earth: 1, moon: 0.166, mars: 0.38, jupiter: 2.53, saturn: 1.06, uranus: 0.89, neptune: 1.14,
  pluto: 0.063, charon: 0.029, ceres: 0.029, vesta: 0.025, eris: 0.084, io: 0.183, europa: 0.134, ganymede: 0.146,
  callisto: 0.126, titan: 0.138, triton: 0.079, enceladus: 0.0115, mimas: 0.0065, rhea: 0.027, iapetus: 0.023,
  dione: 0.024, tethys: 0.015, titania: 0.038, oberon: 0.035, ariel: 0.027, umbriel: 0.023, miranda: 0.008,
  kepler452b: 1.9, proximaB: 1.1, l9859b: 0.65, l9859c: 1.1, l9859d: 0.6, l9859f: 1.3, l9859e: 1.3,
  wasp121b: 0.95, kelt9b: 2.0, hd20794d: 1.6
};
export function gravityOf(id) {
  if (GRAVITY[id] !== undefined) return GRAVITY[id];
  const b = BODIES.get(id);
  if (!b || isStarLike(b)) return 1;                       // stars and black holes: just for fun, Earth-like hops
  const density = (b.surface === 'icy' || b.surface === 'enceladus' || (b.distanceAU || 0) > 4) ? 1.8 : 3.0;
  return Math.max(0.0005, (b.radiusKm / 6371) * (density / 5.51));
}

const _auto = new Map();
export function getSurface(id) {
  if (SURFACES[id]) return SURFACES[id];
  if (!_auto.has(id)) _auto.set(id, autoSurface(BODIES.get(id)));
  return _auto.get(id);
}
export const landableIds = () => [...BODIES.keys()].filter((id) => getSurface(id));

// ---------------------------------------------------------------------------
// Small helpers
// ---------------------------------------------------------------------------
function rng(seed) {
  let s = seed >>> 0;
  return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
}
function hash2(x, y, seed) {
  let h = (x * 374761393 + y * 668265263 + seed * 1442695041) | 0;
  h = (h ^ (h >>> 13)) * 1274126177 | 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}
function vnoise(x, y, seed) {
  const xi = Math.floor(x), yi = Math.floor(y);
  const fx = x - xi, fy = y - yi;
  const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
  const a = hash2(xi, yi, seed), b = hash2(xi + 1, yi, seed);
  const c = hash2(xi, yi + 1, seed), d = hash2(xi + 1, yi + 1, seed);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}
function fbm(x, y, seed, oct = 5) {
  let amp = 0.5, f = 1, sum = 0, norm = 0;
  for (let i = 0; i < oct; i++) {
    sum += amp * vnoise(x * f, y * f, seed + i * 17);
    norm += amp; amp *= 0.5; f *= 2.03;
  }
  return sum / norm;                         // 0..1
}
const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
function dirFrom(az, alt) {
  const a = az * DEG, e = alt * DEG;
  return new THREE.Vector3(Math.cos(e) * Math.sin(a), Math.sin(e), -Math.cos(e) * Math.cos(a));
}
// Sky objects are drawn about three times their true width so they can be
// made out on a small screen; things that are already huge are left alone.
const shownDeg = (deg) => (deg < 2 ? Math.max(0.5, deg * 3) : Math.min(50, deg < 6 ? 6 + (deg - 2) * 0.6 : deg));

let _glowTex = null;
function glowTexture() {
  if (_glowTex) return _glowTex;
  const cv = document.createElement('canvas');
  cv.width = cv.height = 128;
  const ctx = cv.getContext('2d');
  const g = ctx.createRadialGradient(64, 64, 2, 64, 64, 64);
  g.addColorStop(0, 'rgba(255,255,255,1)');
  g.addColorStop(0.2, 'rgba(255,255,255,0.75)');
  g.addColorStop(0.5, 'rgba(255,255,255,0.18)');
  g.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  return (_glowTex = new THREE.CanvasTexture(cv));
}
let _haloTex = null;
function haloTexture() {            // bright ring of bent light hugging a black hole
  if (_haloTex) return _haloTex;
  const cv = document.createElement('canvas');
  cv.width = cv.height = 512;
  const ctx = cv.getContext('2d'), r0 = 256 / 1.9;
  const g = ctx.createRadialGradient(256, 256, r0, 256, 256, 256);
  g.addColorStop(0, 'rgba(255,255,255,0)');
  g.addColorStop(0.03, 'rgba(255,255,255,1)');
  g.addColorStop(0.15, 'rgba(255,255,255,0.85)');
  g.addColorStop(0.45, 'rgba(255,255,255,0.4)');
  g.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 512, 512);
  return (_haloTex = new THREE.CanvasTexture(cv));
}
function labelSprite(text) {
  const cv = document.createElement('canvas');
  cv.width = 512; cv.height = 96;
  const ctx = cv.getContext('2d');
  ctx.font = '700 54px system-ui, -apple-system, sans-serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.shadowColor = 'rgba(0,0,0,0.9)'; ctx.shadowBlur = 10;
  ctx.fillStyle = '#ffffff';
  ctx.fillText(text, 256, 48);
  ctx.fillText(text, 256, 48);
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false, depthWrite: false, fog: false }));
  sp.scale.set(SKY_D * 0.3, SKY_D * 0.3 * 96 / 512, 1);
  sp.renderOrder = 20;
  return sp;
}

// ---------------------------------------------------------------------------
export class SurfaceView {
  constructor(canvas, id, opts = {}) {
    this.opts = opts;
    this.sound = opts.onSound || (() => {});
    this.cfg = getSurface(id);
    this.id = id;
    this.canvas = canvas;
    this.getData = (bid) => BODIES.get(bid);
    this.t = 0;
    this.anim = [];                       // per-frame callbacks
    this.move = { x: 0, y: 0 };           // walking pad: x = sideways, y = back(+)/forward(-)
    this.px = 0; this.pz = 0;
    this.jumpY = 0; this.vy = 0;
    // very weak gravity is capped so a jump still comes back down in a few seconds
    this.gravity = gravityOf(id);
    this.g = 9.8 * Math.max(0.06, this.gravity);
    this.skyGroup = new THREE.Group();    // everything in the sky travels with the walker
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(this.cfg.sky.horizon);
    this.camera = new THREE.PerspectiveCamera(65, 1, 0.1, 80000);
    this.camera.rotation.order = 'YXZ';
    this.yaw = -(this.cfg.lookAz ?? 14) * DEG; this.pitch = (this.cfg.lookAlt ?? 13) * DEG;
    this.seed = [...id].reduce((a, c) => a * 31 + c.charCodeAt(0), 7) >>> 0;
    this.rand = rng(this.seed);

    const cfg = this.cfg;
    if (cfg.fog) this.scene.fog = new THREE.Fog(cfg.fog[0], cfg.fog[1], cfg.fog[2]);
    this._buildSky();
    this._buildLights();
    this._buildGround();
    this.scene.add(this.skyGroup);
    this.skyGroup.position.set(0, this.eyeY, 0);
    if (cfg.lava) this._buildLava();
    if (cfg.liquid) this._buildLiquid();
    if (cfg.volcano) this._buildVolcano();
    if (cfg.embers) this._buildEmbers();
    if (cfg.prominences) this._buildProminences();
    if (cfg.rings) this._buildRings();
    if (cfg.trees) this._buildTrees();
    if (cfg.houses) this._buildHouses();
    if (cfg.aliens) this._buildAliens();
    if (cfg.saucer) this._buildSaucer();
    if (cfg.aliens) this._buildBall();
    this._buildSkyBodies();
    this._bindLook();
  }

  // ---- terrain ------------------------------------------------------------
  height(x, z) {
    const g = this.cfg.ground, s = this.seed % 1000;
    if (g.kind === 'cloud') {
      return g.amp * (fbm(x * g.freq, z * g.freq, s, 4) - 0.5) * 2;
    }
    const dist = Math.hypot(x, z);
    let h = g.amp * (fbm(x * g.freq, z * g.freq, s) - 0.5) * 2;
    h += g.amp * 0.12 * (fbm(x * g.freq * 7, z * g.freq * 7, s + 91, 3) - 0.5);
    // far-off hills so the horizon isn't a ruler line
    h += g.amp * 5 * smooth(140, 340, dist) * fbm(x * 0.006 + 40, z * 0.006, s + 5, 4);
    for (const c of this.craters || []) {
      const d = Math.hypot(x - c.x, z - c.z) / c.r;
      if (d < 1.5) {
        if (d < 1) h -= c.r * 0.2 * (1 - d * d);
        h += c.r * 0.07 * Math.exp(-Math.pow((d - 1) / 0.16, 2));   // raised rim
      }
    }
    // a level patch to stand on
    return h * smooth(2, 22, dist) + 0.0;
  }

  _buildGround() {
    const g = this.cfg.ground, r = this.rand;
    this.craters = [];
    for (let i = 0; i < (g.craters || 0); i++) {
      const a = r() * Math.PI * 2, d = 18 + r() * 240;
      this.craters.push({ x: Math.cos(a) * d, z: Math.sin(a) * d, r: 4 + r() * r() * 34 });
    }
    const cloud = g.kind === 'cloud';
    const SIZE = cloud ? 2400 : 760, SEG = 170;
    const geo = new THREE.PlaneGeometry(SIZE, SIZE, SEG, SEG);
    geo.rotateX(-Math.PI / 2);
    const pos = geo.attributes.position;
    const col = new Float32Array(pos.count * 3);
    const c0 = new THREE.Color(g.colors[0]), c1 = new THREE.Color(g.colors[1]), c2 = new THREE.Color(g.colors[2]);
    const tmp = new THREE.Color(), lavaLevel = this.cfg.lava ? this.cfg.lava.level : null;
    const wetLevel = lavaLevel ?? (this.cfg.liquid ? this.cfg.liquid.level : null);
    this.wetLevel = wetLevel;
    const s = this.seed % 1000;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i), z = pos.getZ(i);
      const h = this.height(x, z);
      pos.setY(i, h);
      let t;
      if (cloud) t = 0.5 + h / (g.amp * 2) + (vnoise(x * 0.004, z * 0.03, s + 3) - 0.5) * 0.5;   // streaky bands
      else t = 0.5 + h / (g.amp * 2.4) + (fbm(x * 0.05, z * 0.05, s + 44, 3) - 0.5) * 0.7;
      t = Math.min(1, Math.max(0, t));
      if (t < 0.5) tmp.copy(c0).lerp(c1, t * 2); else tmp.copy(c1).lerp(c2, (t - 0.5) * 2);
      if (lavaLevel !== null) {
        // scorched black crust around the lava, with a hot rim right at its edge
        const k = smooth(lavaLevel + 2.2, lavaLevel + 0.2, h);
        tmp.lerp(new THREE.Color(0x120806), k * 0.85);
        tmp.lerp(new THREE.Color(0xff5a10), smooth(lavaLevel + 0.5, lavaLevel, h) * 0.6);
      }
      col[i * 3] = tmp.r; col[i * 3 + 1] = tmp.g; col[i * 3 + 2] = tmp.b;
    }
    geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
    geo.computeVertexNormals();
    const mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, metalness: 0 });
    if (g.glow) { mat.emissive = new THREE.Color(g.glow[0]); mat.emissiveIntensity = g.glow[1]; }
    const ground = new THREE.Mesh(geo, mat);
    this.scene.add(ground);

    if (cloud) {
      // drift the cloud deck slowly and hover well above it
      this.eyeY = g.amp + (g.hover ?? 14);
      if (g.swirl) this.anim.push((t) => { ground.position.x = -((t * 40) % 300); });   // gas racing past
      else this.anim.push((t) => { ground.position.x = Math.sin(t * 0.02) * 60; });
    } else {
      this.eyeY = this.height(0, 0) + 1.7;
    }
    this.camera.position.set(0, this.eyeY, 0);

    if (g.rocks) {
      const rockGeo = new THREE.DodecahedronGeometry(1, 0);
      const rocks = new THREE.InstancedMesh(rockGeo, new THREE.MeshStandardMaterial({ color: g.rockColor, roughness: 1, flatShading: true }), g.rocks);
      const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), sc = new THREE.Vector3(), p = new THREE.Vector3();
      for (let i = 0; i < g.rocks; i++) {
        const a = r() * Math.PI * 2, d = 3 + Math.pow(r(), 1.6) * 150;
        const x = Math.cos(a) * d, z = Math.sin(a) * d;
        const big = r() < 0.06 ? 2.5 : 1;
        const base = (0.12 + r() * r() * 0.9) * big;
        sc.set(base * (0.7 + r() * 0.8), base * (g.slabs ? 0.25 : 0.5 + r() * 0.6), base * (0.7 + r() * 0.8));
        e.set(r() * 0.6, r() * 6.28, r() * 0.6);
        q.setFromEuler(e);
        p.set(x, this.height(x, z) + sc.y * 0.3, z);
        if (wetLevel !== null && p.y < wetLevel + 0.4) sc.setScalar(0.0001);   // no rocks floating on lava
        m.compose(p, q, sc);
        rocks.setMatrixAt(i, m);
      }
      this.scene.add(rocks);
    }
  }

  // ---- sky ---------------------------------------------------------------
  _buildSky() {
    const { top, horizon, stars } = this.cfg.sky;
    const R = 40000;
    const geo = new THREE.SphereGeometry(R, 32, 24);
    const pos = geo.attributes.position, col = new Float32Array(pos.count * 3);
    const ct = new THREE.Color(top), ch = new THREE.Color(horizon), tmp = new THREE.Color();
    for (let i = 0; i < pos.count; i++) {
      const t = Math.pow(Math.max(0, pos.getY(i) / R), 0.55);
      tmp.copy(ch).lerp(ct, t);
      col[i * 3] = tmp.r; col[i * 3 + 1] = tmp.g; col[i * 3 + 2] = tmp.b;
    }
    geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
    const dome = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide, fog: false, depthWrite: false }));
    dome.renderOrder = -10;
    this.scene.add(dome);
    this.dome = dome;

    if (stars) {
      const n = 1800, p = new Float32Array(n * 3), r = rng(99);
      for (let i = 0; i < n; i++) {
        const u = r() * 2 - 1, a = r() * Math.PI * 2, s = Math.sqrt(1 - u * u);
        p[i * 3] = s * Math.cos(a) * 30000; p[i * 3 + 1] = Math.abs(u) * 30000; p[i * 3 + 2] = s * Math.sin(a) * 30000;
      }
      const sg = new THREE.BufferGeometry();
      sg.setAttribute('position', new THREE.BufferAttribute(p, 3));
      const pts = new THREE.Points(sg, new THREE.PointsMaterial({ color: 0xffffff, size: 2.2, sizeAttenuation: false, fog: false, depthWrite: false }));
      pts.renderOrder = -9;
      this.scene.add(pts);
    }
  }

  _buildLights() {
    const cfg = this.cfg, sun = cfg.sun;
    this.sunDir = dirFrom(sun.az, sun.alt);
    const light = new THREE.DirectionalLight(sun.color, sun.intensity);
    light.position.copy(this.sunDir).multiplyScalar(100);
    this.scene.add(light);
    const amb = cfg.ambient || [0x8090a0, 0.12];
    this.scene.add(new THREE.HemisphereLight(amb[0], this.cfg.ground.colors[0], amb[1]));
  }

  _placeSky(obj, dir, dist = SKY_D) {
    obj.position.copy(dir).multiplyScalar(dist);
    this.skyGroup.add(obj);
  }

  _buildSkyBodies() {
    const sun = this.cfg.sun;
    if (sun.visible !== false) {
      const w = shownDeg(sun.deg);
      const rad = SKY_D * Math.tan(w * DEG / 2);
      const disc = new THREE.Mesh(new THREE.SphereGeometry(rad, 32, 24), new THREE.MeshBasicMaterial({ color: sun.color, fog: false, toneMapped: false }));
      this._placeSky(disc, this.sunDir);
      const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTexture(), color: sun.color, transparent: true, depthWrite: false, fog: false, blending: THREE.AdditiveBlending }));
      const gs = Math.max(rad * 5, SKY_D * 0.16);
      glow.scale.set(gs, gs, 1);
      this._placeSky(glow, this.sunDir, SKY_D * 1.01);
      this._placeSky(labelSprite(sun.name || 'The Sun'), dirFrom(sun.az, sun.alt - w / 2 - 2.2));
    }
    for (const b of this.cfg.bodies || []) {
      const dir = dirFrom(b.az, b.alt);
      let w;
      if (b.kind === 'point') {
        w = b.big ? 1.6 : 1.0;
        const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTexture(), color: b.color, transparent: true, depthWrite: false, fog: false, blending: THREE.AdditiveBlending }));
        const s = SKY_D * Math.tan(w * 2.2 * DEG);
        sp.scale.set(s, s, 1);
        this._placeSky(sp, dir);
      } else if (b.kind === 'star' || b.kind === 'blackhole') {
        w = shownDeg(b.deg);
        const rad = SKY_D * Math.tan(w * DEG / 2);
        const hole = b.kind === 'blackhole';
        const ball = new THREE.Mesh(new THREE.SphereGeometry(rad, 48, 32),
          new THREE.MeshBasicMaterial({ color: hole ? 0x000000 : (b.color || 0xffffff), fog: false, toneMapped: hole }));
        this._placeSky(ball, dir);
        const glow = new THREE.Sprite(new THREE.SpriteMaterial({
          map: hole ? haloTexture() : glowTexture(), color: b.color || 0xffffff,
          transparent: true, depthWrite: false, fog: false, blending: THREE.AdditiveBlending
        }));
        // the halo sprite sits at the same distance, so the ball hides its middle
        const gs = hole ? rad * 2 * 1.9 : rad * 5;
        glow.scale.set(gs, gs, 1);
        this._placeSky(glow, dir, hole ? SKY_D : SKY_D * 1.01);
      } else {
        w = shownDeg(b.deg);
        const rad = SKY_D * Math.tan(w * DEG / 2);
        const data = this.getData(b.id);
        const matOpts = { roughness: 1, metalness: 0, fog: false };
        if (data && data.surface) {
          matOpts.map = buildSurfaceTexture(data);
          // a little self-glow so the unlit part is dim rather than invisible
          matOpts.emissive = 0xffffff; matOpts.emissiveMap = matOpts.map; matOpts.emissiveIntensity = 0.3;
        } else matOpts.color = (data && data.color) || 0xaaaaaa;
        const mesh = new THREE.Mesh(new THREE.SphereGeometry(rad, 48, 32), new THREE.MeshStandardMaterial(matOpts));
        mesh.rotation.y = 1.2;
        this._placeSky(mesh, dir);
        this.anim.push((t) => { mesh.rotation.y = 1.2 + t * 0.01; });
        if (data && data.rings) {
          // moons orbit in the ring plane, so the rings are seen almost edge-on
          const k = rad / data.radiusKm;
          const ring = new THREE.Mesh(
            new THREE.RingGeometry(data.rings.innerKm * k, data.rings.outerKm * k, 96, 1),
            new THREE.MeshBasicMaterial({ color: data.rings.color || 0xd9c7a0, transparent: true, opacity: 0.75, side: THREE.DoubleSide, fog: false, depthWrite: false })
          );
          const holder = new THREE.Group();
          this._placeSky(holder, dir);
          holder.lookAt(0, this.eyeY, 0);
          ring.rotation.x = 82 * DEG;
          ring.rotation.y = 0.25;
          holder.add(ring);
        }
      }
      const label = labelSprite(b.name);
      this._placeSky(label, dirFrom(b.az, b.alt - w / 2 - 2.2));
    }
  }

  // Saturn's rings seen from inside the cloud tops: one enormous flat ring
  // around the planet's centre far below, so it climbs over the horizon as an arch.
  _buildRings() {
    const R = 9000;
    const cv = document.createElement('canvas');
    cv.width = cv.height = 1024;
    const ctx = cv.getContext('2d'), c = 512, r = rng(5);
    const inner = 1.24 / 2.27;
    for (let i = 0; i < 260; i++) {
      const f = inner + (i / 260) * (1 - inner);
      const gapA = Math.abs(f - 0.86) < 0.012 ? 0.05 : 1;          // the dark Cassini gap
      const a = (0.25 + r() * 0.6) * gapA * (f < 0.62 ? 0.45 : 1);
      ctx.strokeStyle = `rgba(${225 + r() * 30 | 0},${205 + r() * 30 | 0},${165 + r() * 40 | 0},${a})`;
      ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.arc(c, c, c * f, 0, Math.PI * 2); ctx.stroke();
    }
    const tex = new THREE.CanvasTexture(cv);
    tex.colorSpace = THREE.SRGBColorSpace;
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(R * 1.24, R * 2.27, 160, 1),
      new THREE.MeshBasicMaterial({ map: tex, transparent: true, side: THREE.DoubleSide, fog: false, depthWrite: false })
    );
    const holder = new THREE.Group();
    holder.position.set(0, -R, 0);
    ring.rotation.x = -Math.PI / 2;
    holder.rotation.x = 62 * DEG;            // seen from about 28° latitude, the ring plane stands 62° up from level
    holder.add(ring);
    ring.renderOrder = -5;
    this.scene.add(holder);
    this.anim.push(() => { holder.position.x = this.px; holder.position.z = this.pz; });
  }

  // ---- fire and lava -------------------------------------------------------
  _buildLava() {
    const cv = document.createElement('canvas');
    cv.width = cv.height = 256;
    const ctx = cv.getContext('2d'), img = ctx.createImageData(256, 256);
    for (let y = 0; y < 256; y++) for (let x = 0; x < 256; x++) {
      // tileable noise: blend four offset samples
      const u = x / 256, v = y / 256;
      const n = (ox, oy) => fbm((x + ox) * 0.03, (y + oy) * 0.03, 12, 4);
      const k = n(0, 0) * (1 - u) * (1 - v) + n(-256, 0) * u * (1 - v) + n(0, -256) * (1 - u) * v + n(-256, -256) * u * v;
      const t = smooth(0.32, 0.7, k), i = (y * 256 + x) * 4;
      img.data[i] = 90 + 165 * t; img.data[i + 1] = 12 + 190 * t * t; img.data[i + 2] = 4 + 60 * t * t * t; img.data[i + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
    const tex = new THREE.CanvasTexture(cv);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(26, 26);
    const lava = new THREE.Mesh(new THREE.PlaneGeometry(760, 760), new THREE.MeshBasicMaterial({ map: tex, toneMapped: false }));
    lava.rotation.x = -Math.PI / 2;
    lava.position.y = this.cfg.lava.level;
    this.scene.add(lava);
    const glowLight = new THREE.HemisphereLight(0x000000, 0xff5a10, 1.4);   // orange light from below
    this.scene.add(glowLight);
    this.anim.push((t) => {
      tex.offset.set(t * 0.006, t * 0.004);
      glowLight.intensity = 1.3 + Math.sin(t * 2.1) * 0.25;
    });
  }

  // A still, dark lake (Titan's methane seas).
  _buildLiquid() {
    const lake = new THREE.Mesh(new THREE.PlaneGeometry(760, 760),
      new THREE.MeshStandardMaterial({ color: this.cfg.liquid.color, roughness: 0.15, metalness: 0.3 }));
    lake.rotation.x = -Math.PI / 2;
    lake.position.y = this.cfg.liquid.level;
    this.scene.add(lake);
  }

  _buildVolcano() {
    const v = this.cfg.volcano, d = dirFrom(v.az, 0);
    const x = d.x * v.dist, z = d.z * v.dist, H = 62, base = this.height(x, z) - 6;
    const cone = new THREE.Mesh(
      new THREE.CylinderGeometry(9, 70, H, 28, 6, true),
      new THREE.MeshStandardMaterial({ color: 0x1c1410, roughness: 1, flatShading: true })
    );
    // roughen the slopes
    const p = cone.geometry.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const k = 1 + (hash2(i, 7, 3) - 0.5) * 0.16;
      p.setX(i, p.getX(i) * k); p.setZ(i, p.getZ(i) * k);
    }
    cone.geometry.computeVertexNormals();
    cone.position.set(x, base + H / 2, z);
    this.scene.add(cone);
    const top = new THREE.Vector3(x, base + H, z);
    const crater = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTexture(), color: 0xff6a18, transparent: true, depthWrite: false, fog: false, blending: THREE.AdditiveBlending }));
    crater.scale.set(60, 60, 1);
    crater.position.copy(top);
    this.scene.add(crater);

    // fountain of glowing blobs: thrown up, pulled back down, then re-launched
    const N = 420, pos = new Float32Array(N * 3), vel = [], r = rng(31);
    const launch = (i) => {
      pos[i * 3] = top.x + (r() - 0.5) * 6; pos[i * 3 + 1] = top.y; pos[i * 3 + 2] = top.z + (r() - 0.5) * 6;
      const a = r() * Math.PI * 2, sp = r() * 13;
      vel[i] = [Math.cos(a) * sp, 26 + r() * 34, Math.sin(a) * sp];
    };
    for (let i = 0; i < N; i++) { launch(i); const pre = r() * 5; pos[i * 3] += vel[i][0] * pre; pos[i * 3 + 1] += vel[i][1] * pre - 7 * pre * pre; pos[i * 3 + 2] += vel[i][2] * pre; vel[i][1] -= 14 * pre; }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const pts = new THREE.Points(geo, new THREE.PointsMaterial({
      map: glowTexture(), color: 0xff8a20, size: 5, transparent: true, depthWrite: false, fog: false, blending: THREE.AdditiveBlending
    }));
    pts.frustumCulled = false;
    this.scene.add(pts);
    this.anim.push((t, dt) => {
      for (let i = 0; i < N; i++) {
        const w = vel[i];
        w[1] -= 14 * dt;
        pos[i * 3] += w[0] * dt; pos[i * 3 + 1] += w[1] * dt; pos[i * 3 + 2] += w[2] * dt;
        if (pos[i * 3 + 1] < base + 4) launch(i);
      }
      geo.attributes.position.needsUpdate = true;
      crater.scale.setScalar(60 + Math.sin(t * 7) * 8);
    });
  }

  // Great glowing loops of gas arching up from a star's surface.
  _buildProminences() {
    const r = this.rand, mat = new THREE.MeshBasicMaterial({
      color: this.cfg.prominences, transparent: true, opacity: 0.75, fog: false, depthWrite: false,
      blending: THREE.AdditiveBlending, toneMapped: false
    });
    for (let i = 0; i < 6; i++) {
      const R = 18 + r() * 40, d = 110 + r() * 260, dir = dirFrom(-80 + i * 32 + r() * 14, 0);
      const arc = new THREE.Mesh(new THREE.TorusGeometry(R, R * 0.045, 8, 40, Math.PI), mat);
      arc.position.set(dir.x * d, -2, dir.z * d);
      arc.rotation.y = r() * Math.PI;
      arc.scale.y = 0.8 + r() * 0.9;
      this.scene.add(arc);
      const ph = r() * 6, sy = arc.scale.y;
      this.anim.push((t) => { arc.scale.y = sy * (1 + 0.12 * Math.sin(t * 0.8 + ph)); });
    }
  }

  _buildEmbers() {
    const N = 500, pos = new Float32Array(N * 3), r = rng(77), sp = [];
    for (let i = 0; i < N; i++) {
      pos[i * 3] = (r() - 0.5) * 260; pos[i * 3 + 1] = this.eyeY - 30 + r() * 90; pos[i * 3 + 2] = (r() - 0.5) * 260;
      sp.push(3 + r() * 9);
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const pts = new THREE.Points(geo, new THREE.PointsMaterial({
      map: glowTexture(), color: this.cfg.embers === true ? 0xffb040 : this.cfg.embers, size: 1.6, transparent: true, depthWrite: false, fog: false, blending: THREE.AdditiveBlending
    }));
    pts.frustumCulled = false;
    this.scene.add(pts);
    this.anim.push((t, dt) => {
      for (let i = 0; i < N; i++) {
        pos[i * 3 + 1] += sp[i] * dt;
        pos[i * 3] += Math.sin(t * 0.7 + i) * dt * 2;
        if (pos[i * 3 + 1] > this.eyeY + 60) pos[i * 3 + 1] = this.eyeY - 30;
      }
      geo.attributes.position.needsUpdate = true;
    });
  }

  // ---- life (all imaginary) -----------------------------------------------
  _spot(minD, maxD, azMin = -70, azMax = 70) {
    const r = this.rand;
    for (let k = 0; k < 30; k++) {
      const d = minD + r() * (maxD - minD), dir = dirFrom(azMin + r() * (azMax - azMin), 0);
      const x = dir.x * d, z = dir.z * d;
      if (!(this._taken || []).some((p) => Math.hypot(p[0] - x, p[1] - z) < 2.6)) {
        (this._taken = this._taken || []).push([x, z]);
        return [x, this.height(x, z), z];
      }
    }
    return [0, this.height(0, -minD), -minD];
  }

  _buildTrees() {
    const t = this.cfg.trees, r = this.rand;
    const trunkM = new THREE.MeshStandardMaterial({ color: t.trunk, roughness: 1 });
    const leafM = new THREE.MeshStandardMaterial({ color: t.leaf, roughness: 1, flatShading: true });
    for (let i = 0; i < t.n; i++) {
      const [x, y, z] = this._spot(14, 110, -180, 180);
      const g = new THREE.Group(), h = 1.6 + r() * 2.4;
      const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.2, h, 8), trunkM);
      trunk.position.y = h / 2;
      const leaf = new THREE.Mesh(new THREE.IcosahedronGeometry(0.9 + r() * 0.8, 1), leafM);
      leaf.position.y = h + 0.5;
      leaf.scale.y = 0.8 + r() * 0.5;
      g.add(trunk, leaf);
      g.position.set(x, y - 0.1, z);
      this.scene.add(g);
    }
  }

  _buildHouses() {
    const r = this.rand;
    const wallM = new THREE.MeshStandardMaterial({ color: 0xe8e4f0, roughness: 0.6 });
    const winM = new THREE.MeshBasicMaterial({ color: 0xffe08a });
    const doorM = new THREE.MeshStandardMaterial({ color: 0x4a3a5a });
    for (let i = 0; i < this.cfg.houses; i++) {
      const [x, y, z] = this._spot(20, 42, -60, 60);
      const g = new THREE.Group(), R = 1.8 + r() * 1.2;
      g.add(new THREE.Mesh(new THREE.SphereGeometry(R, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), wallM));
      const door = new THREE.Mesh(new THREE.BoxGeometry(0.7, 1.2, 0.2), doorM);
      door.position.set(0, 0.6, R * 0.97);
      g.add(door);
      for (const a of [-0.7, 0.7, 2.2, -2.2]) {
        const w = new THREE.Mesh(new THREE.SphereGeometry(0.3, 12, 8), winM);
        w.position.set(Math.sin(a) * R * 0.86, R * 0.45, Math.cos(a) * R * 0.86);
        g.add(w);
      }
      const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 1.2, 6), doorM);
      mast.position.y = R + 0.6;
      const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.12, 8, 8), new THREE.MeshBasicMaterial({ color: 0xff5050 }));
      bulb.position.y = R + 1.2;
      g.add(mast, bulb);
      g.position.set(x, y - 0.15, z);
      g.lookAt(0, y - 0.15, 0);
      this.scene.add(g);
    }
  }

  _makeAlien(color) {
    const r = this.rand;
    const skin = new THREE.MeshStandardMaterial({ color, roughness: 0.55 });
    const white = new THREE.MeshBasicMaterial({ color: 0xffffff });
    const black = new THREE.MeshBasicMaterial({ color: 0x101010 });
    const g = new THREE.Group();
    const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.3, 0.5, 6, 14), skin);
    body.position.y = 0.75;
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.36, 20, 16), skin);
    head.position.y = 1.52;
    head.scale.set(1.15, 1, 1);
    g.add(body, head);
    const eyes = r() < 0.3 ? [0] : [-0.15, 0.15];           // some have just one big eye
    for (const ex of eyes) {
      const big = eyes.length === 1 ? 1.5 : 1;
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.11 * big, 12, 10), white);
      eye.position.set(ex, 1.58, 0.31);
      const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.05 * big, 10, 8), black);
      pupil.position.set(ex, 1.58, 0.31 + 0.09 * big);
      g.add(eye, pupil);
    }
    const smile = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.02, 6, 12, Math.PI), black);
    smile.position.set(0, 1.42, 0.33);
    smile.rotation.z = Math.PI;
    g.add(smile);
    for (const ax of [-0.16, 0.16]) {
      const stalk = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.4, 6), skin);
      stalk.position.set(ax, 2.0, 0);
      stalk.rotation.z = -ax * 1.6;
      const ball = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 8), new THREE.MeshBasicMaterial({ color: 0xfff080 }));
      ball.position.set(ax * 1.9, 2.2, 0);
      g.add(stalk, ball);
    }
    for (const lx of [-0.14, 0.14]) {
      const leg = new THREE.Mesh(new THREE.CapsuleGeometry(0.08, 0.25, 4, 8), skin);
      leg.position.set(lx, 0.2, 0);
      g.add(leg);
    }
    const mkArm = (side) => {
      const pivot = new THREE.Group();
      pivot.position.set(side * 0.3, 1.1, 0);
      const arm = new THREE.Mesh(new THREE.CapsuleGeometry(0.06, 0.45, 4, 8), skin);
      arm.position.y = -0.28;
      pivot.add(arm);
      g.add(pivot);
      return pivot;
    };
    const left = mkArm(-1), right = mkArm(1);
    left.rotation.z = -0.35;
    return { g, right, left, skin };
  }

  // Little pictures that pop up over an alien's head (drawn by hand so they
  // look the same on every device).
  _bubbleTexture(kind) {
    this._bubbles = this._bubbles || {};
    if (this._bubbles[kind]) return this._bubbles[kind];
    const cv = document.createElement('canvas');
    cv.width = cv.height = 128;
    const c = cv.getContext('2d');
    c.lineJoin = 'round';
    if (kind === 'heart') {
      c.fillStyle = '#ff4a6a';
      c.beginPath();
      c.moveTo(64, 108);
      c.bezierCurveTo(10, 70, 14, 22, 44, 22);
      c.bezierCurveTo(56, 22, 64, 32, 64, 42);
      c.bezierCurveTo(64, 32, 72, 22, 84, 22);
      c.bezierCurveTo(114, 22, 118, 70, 64, 108);
      c.fill();
    } else if (kind === 'star') {
      c.fillStyle = '#ffd83a';
      c.beginPath();
      for (let i = 0; i < 10; i++) {
        const r = i % 2 ? 24 : 56, a = -Math.PI / 2 + i * Math.PI / 5;
        c.lineTo(64 + Math.cos(a) * r, 66 + Math.sin(a) * r);
      }
      c.closePath(); c.fill();
    } else {                                   // music note
      c.fillStyle = c.strokeStyle = '#7ad8ff';
      c.lineWidth = 10;
      c.beginPath(); c.ellipse(44, 94, 18, 13, -0.4, 0, 7); c.fill();
      c.beginPath(); c.moveTo(58, 92); c.lineTo(58, 24); c.lineTo(96, 40); c.stroke();
    }
    const t = new THREE.CanvasTexture(cv);
    t.colorSpace = THREE.SRGBColorSpace;
    return (this._bubbles[kind] = t);
  }

  _pop(al, kind) {
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: this._bubbleTexture(kind), transparent: true, depthWrite: false, fog: false }));
    sp.scale.setScalar(0.7);
    this.scene.add(sp);
    this.pops.push({ sp, al, t: 0 });
  }

  _buildAliens() {
    const a = this.cfg.aliens, r = this.rand;
    const colors = a.colors || [a.color];
    this.aliens = [];
    this.pops = [];
    const add = (x, z, scale, color, parent) => {
      const al = this._makeAlien(color);
      Object.assign(al, { x, z, scale, parent, ph: r() * 6, trick: null, tt: 0, spin: 0, lift: 0, hop: 0, kickWait: 0 });
      al.g.scale.setScalar(scale);
      al.g.traverse((o) => { o.userData.alien = al; });
      this.scene.add(al.g);
      this.aliens.push(al);
      return al;
    };
    for (let i = 0; i < a.n; i++) {
      const [x, , z] = i === 0 ? [2.6, 0, -5] : this._spot(5, 16, -30, 70);
      const grown = add(x, z, 0.8 + r() * 0.5, colors[i % colors.length], null);
      // a couple of them have a baby that toddles along behind
      if (i === 1 || i === 3) add(x + 1, z + 0.6, 0.42, colors[(i + 1) % colors.length], grown);
    }
    this.anim.push((t, dt) => this._updateAliens(t, dt));
  }

  // One tap = one silly trick.
  _tapAlien(al) {
    const tricks = ['jump', 'spin', 'grow', 'colour', 'flip'];
    al.trick = tricks[(Math.random() * tricks.length) | 0];
    al.tt = 0;
    if (al.trick === 'colour') al.skin.color.setHSL(Math.random(), 0.75, 0.55);
    this._pop(al, Math.random() < 0.5 ? 'heart' : 'star');
    this.sound(al.trick === 'jump' || al.trick === 'flip' ? 'boing' : al.trick === 'grow' ? 'slide' : 'giggle');
  }

  dance() {
    if (!this.aliens) return;
    this.danceT = 9;
    this.sound('music');
    this.aliens.forEach((al, i) => { if (i % 2 === 0) this._pop(al, 'note'); });
  }

  _updateAliens(t, dt) {
    this.danceT = Math.max(0, (this.danceT || 0) - dt);
    const dancing = this.danceT > 0, ball = this.ball;
    // the two aliens nearest the ball go and fetch it when it has rolled away from you
    let chasers = [];
    if (ball && !dancing && Math.hypot(ball.x - this.px, ball.z - this.pz) > 4.5) {
      chasers = this.aliens.filter((al) => !al.parent && !al.lift)
        .sort((p, q) => Math.hypot(p.x - ball.x, p.z - ball.z) - Math.hypot(q.x - ball.x, q.z - ball.z)).slice(0, 2);
    }
    for (const al of this.aliens) {
      let tx = null, tz = null, keep = 0, speed = 3.2, moving = false, look = [this.px, this.pz];
      if (al.parent) { tx = al.parent.x; tz = al.parent.z; keep = 1.3; speed = 4; }
      else if (chasers.includes(al)) { tx = ball.x; tz = ball.z; keep = 0.3; speed = 5.5; look = [ball.x, ball.z]; }
      else if (!dancing) {
        const d = Math.hypot(this.px - al.x, this.pz - al.z);
        if (d < 22) { tx = this.px; tz = this.pz; keep = 3 + (al.ph % 3); }      // come and say hello, then tag along
      }
      if (tx !== null && !al.lift) {
        const dx = tx - al.x, dz = tz - al.z, d = Math.hypot(dx, dz);
        if (d > keep + 0.2) {
          const step = Math.min(d - keep, speed * dt);
          al.x += dx / d * step; al.z += dz / d * step;
          moving = true;
        }
      }
      // don't stand inside each other
      for (const o of this.aliens) {
        if (o === al) continue;
        const dx = al.x - o.x, dz = al.z - o.z, d = Math.hypot(dx, dz);
        if (d < 0.9 && d > 0.001) { al.x += dx / d * (0.9 - d) * 0.5; al.z += dz / d * (0.9 - d) * 0.5; }
      }
      // kicking the ball back towards you
      al.kickWait = Math.max(0, al.kickWait - dt);
      if (ball && chasers.includes(al) && al.kickWait === 0 && Math.hypot(ball.x - al.x, ball.z - al.z) < 1.0) {
        const dx = this.px - ball.x, dz = this.pz - ball.z, d = Math.hypot(dx, dz) || 1;
        const v = Math.min(16, 4 + d * 0.9);
        ball.vx = dx / d * v; ball.vz = dz / d * v; ball.vy = 4;
        al.kickWait = 1.5;
        this.sound('pop');
      }
      // the saucer's beam lifts anyone underneath it
      const under = this.flying && Math.hypot(this.saucerX - al.x, this.saucerZ - al.z) < 4.5;
      if (under && !al.lift) this.sound('giggle');
      al.lift += ((under ? 1 : 0) - al.lift) * Math.min(1, dt * 2.5);
      if (al.lift < 0.01) al.lift = 0;

      let y = this.height(al.x, al.z), scale = al.scale, extraSpin = 0, tiltX = 0;
      al.hop = moving ? Math.abs(Math.sin(t * 9 + al.ph)) * 0.22 : Math.sin(t * 2 + al.ph) * 0.03;
      y += al.hop + al.lift * 3.2;
      if (al.lift) extraSpin += t * 5 * al.lift;
      if (dancing) {
        y += Math.abs(Math.sin(t * 6 + al.ph)) * 0.45;
        extraSpin += Math.sin(t * 3 + al.ph) * 1.2;
        al.left.rotation.z = -2.5 + Math.sin(t * 12 + al.ph) * 0.4;
      } else al.left.rotation.z = -0.35;
      if (al.trick) {
        al.tt += dt;
        const k = Math.min(1, al.tt / 0.9);
        if (al.trick === 'jump' || al.trick === 'colour') y += Math.sin(Math.PI * k) * 1.8;
        if (al.trick === 'spin') extraSpin += k * Math.PI * 4;
        if (al.trick === 'grow') scale *= 1 + Math.sin(Math.PI * k) * 0.9;
        if (al.trick === 'flip') { y += Math.sin(Math.PI * k) * 1.6; tiltX = k * Math.PI * 2; }
        if (k >= 1) al.trick = null;
      }
      al.g.position.set(al.x, y, al.z);
      al.g.scale.setScalar(scale);
      al.g.lookAt(look[0], y, look[1]);
      al.g.rotateY(extraSpin);
      if (tiltX) { al.g.translateY(0.9 * scale); al.g.rotateX(tiltX); al.g.translateY(-0.9 * scale); }
      al.right.rotation.z = 2.5 + Math.sin(t * 7 + al.ph) * 0.45;          // waving hello
    }
    for (let i = this.pops.length - 1; i >= 0; i--) {
      const p = this.pops[i];
      p.t += dt;
      p.sp.position.set(p.al.g.position.x, p.al.g.position.y + 2.3 * p.al.scale + p.t * 0.9, p.al.g.position.z);
      p.sp.material.opacity = Math.min(1, (1.6 - p.t) * 2);
      p.sp.scale.setScalar(0.5 + Math.min(0.4, p.t));
      if (p.t > 1.6) { this.scene.remove(p.sp); p.sp.material.dispose(); this.pops.splice(i, 1); }
    }
  }

  // A beach ball: walk into it to kick it, and the aliens kick it back.
  _buildBall() {
    const cv = document.createElement('canvas');
    cv.width = 256; cv.height = 128;
    const c = cv.getContext('2d');
    ['#ff4a4a', '#ffffff', '#3a8aff', '#ffffff', '#ffd83a', '#ffffff'].forEach((col, i) => { c.fillStyle = col; c.fillRect(i * 256 / 6, 0, 256 / 6 + 1, 128); });
    const tex = new THREE.CanvasTexture(cv);
    tex.colorSpace = THREE.SRGBColorSpace;
    const mesh = new THREE.Mesh(new THREE.SphereGeometry(0.5, 24, 16), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.5 }));
    mesh.userData.ball = true;
    this.scene.add(mesh);
    const ball = this.ball = { mesh, x: -2.5, z: -6, y: 0, vx: 0, vz: 0, vy: 0 };
    this.anim.push((t, dt) => {
      // you kick it by walking (or flying low) into it
      const dx = ball.x - this.px, dz = ball.z - this.pz, d = Math.hypot(dx, dz);
      if (d < 1.4 && !this.flying && ball.y < 1.5) {
        const k = d || 1;
        ball.vx = dx / k * 11; ball.vz = dz / k * 11; ball.vy = 5;
        ball.x = this.px + dx / k * 1.45; ball.z = this.pz + dz / k * 1.45;
        this.sound('pop');
      }
      ball.x += ball.vx * dt; ball.z += ball.vz * dt;
      const drag = Math.exp(-0.9 * dt);
      ball.vx *= drag; ball.vz *= drag;
      ball.vy -= 12 * dt;
      ball.y += ball.vy * dt;
      if (ball.y <= 0) { ball.y = 0; ball.vy = Math.abs(ball.vy) > 1.5 ? -ball.vy * 0.55 : 0; }
      const far = Math.hypot(ball.x, ball.z);
      if (far > 70) { ball.x *= 70 / far; ball.z *= 70 / far; ball.vx *= -0.5; ball.vz *= -0.5; }
      mesh.position.set(ball.x, this.height(ball.x, ball.z) + 0.5 + ball.y, ball.z);
      mesh.rotation.x += ball.vz * dt * 2; mesh.rotation.z -= ball.vx * dt * 2;
    });
  }

  // The flying saucer: parked nearby until you climb in, then yours to fly.
  _buildSaucer() {
    const g = new THREE.Group();
    const hull = new THREE.Mesh(new THREE.SphereGeometry(2.4, 28, 14), new THREE.MeshStandardMaterial({ color: 0xb8c0cc, metalness: 0.7, roughness: 0.3 }));
    hull.scale.y = 0.22;
    const dome = new THREE.Mesh(new THREE.SphereGeometry(1.0, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0x80e8ff, transparent: true, opacity: 0.7, roughness: 0.1 }));
    dome.position.y = 0.3;
    g.add(hull, dome);
    const lights = [];
    for (let i = 0; i < 8; i++) {
      const l = new THREE.Mesh(new THREE.SphereGeometry(0.16, 8, 8), new THREE.MeshBasicMaterial({ color: 0xffe060 }));
      l.position.set(Math.cos(i / 8 * 6.283) * 2.0, -0.2, Math.sin(i / 8 * 6.283) * 2.0);
      g.add(l); lights.push(l);
    }
    const beam = new THREE.Mesh(new THREE.ConeGeometry(4.2, 12, 24, 1, true), new THREE.MeshBasicMaterial({
      color: 0xa0f0ff, transparent: true, opacity: 0.22, side: THREE.DoubleSide, depthWrite: false, fog: false, blending: THREE.AdditiveBlending
    }));
    beam.position.y = -6.2;
    beam.visible = false;
    g.add(beam);
    g.traverse((o) => { o.userData.saucer = true; });
    this.scene.add(g);
    this.saucer = g;
    this.saucerX = -7; this.saucerZ = -11;
    this.flyAlt = 0; this.flyTarget = 7; this.lift = 0;
    if (this.opts.flying) { this.flying = true; this.flyAlt = 7; }
    this.anim.push((t, dt) => {
      if (this.flying) {
        // sits just ahead of and below your eye, so you see it as you steer
        const sin = Math.sin(this.yaw), cos = Math.cos(this.yaw);
        this.saucerX = this.px - sin * 9; this.saucerZ = this.pz - cos * 9;
        const y = this.eyeY + this.flyAlt - 3.2;
        g.position.set(this.saucerX, Math.max(y, this.height(this.saucerX, this.saucerZ) + 2.2), this.saucerZ);
        g.rotation.z = -this.move.x * 0.25;
        g.rotation.x = this.move.y * 0.18;
        beam.scale.y = Math.max(0.3, (g.position.y - this.height(this.saucerX, this.saucerZ)) / 12);
        beam.position.y = -6.2 * beam.scale.y;
      } else {
        g.position.set(this.saucerX, this.height(this.saucerX, this.saucerZ) + 1.3 + Math.sin(t * 1.6) * 0.15, this.saucerZ);
        g.rotation.x = g.rotation.z = 0;
      }
      beam.visible = !!this.flying;
      g.rotation.y = t * 1.5;
      lights.forEach((l, i) => l.material.color.setHex(((t * 4 + i) | 0) % 2 ? 0xffe060 : 0xff5080));
    });
  }

  nearSaucer() { return !!this.saucer && !this.flying && Math.hypot(this.saucerX - this.px, this.saucerZ - this.pz) < 9; }
  toggleSaucer() {
    if (!this.saucer) return;
    if (this.flying) { this.flying = false; this.sound('land'); }
    else if (this.nearSaucer()) { this.flying = true; this.flyTarget = 7; this.sound('whoosh'); }
  }
  setLift(v) { this.lift = v; }
  ui() { return { aliens: !!this.aliens, saucer: !!this.saucer, near: this.nearSaucer(), flying: !!this.flying }; }

  _tap(e) {
    const r = this.canvas.getBoundingClientRect();
    const ndc = new THREE.Vector2(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    const ray = new THREE.Raycaster();
    ray.setFromCamera(ndc, this.camera);
    const targets = [...(this.aliens || []).map((a) => a.g), ...(this.saucer ? [this.saucer] : [])];
    const hit = ray.intersectObjects(targets, true).find((h) => h.object.userData.alien || h.object.userData.saucer);
    if (!hit) return;
    if (hit.object.userData.alien) this._tapAlien(hit.object.userData.alien);
    else this.toggleSaucer();
  }

  // ---- looking around -------------------------------------------------------
  _bindLook() {
    let last = null;
    let start = null;
    this._down = (e) => { last = { x: e.clientX, y: e.clientY, id: e.pointerId }; start = { x: e.clientX, y: e.clientY, t: performance.now() }; };
    this._move = (e) => {
      if (!last || e.pointerId !== last.id) return;
      this.yaw += (e.clientX - last.x) * 0.004;
      this.pitch = Math.min(1.45, Math.max(-0.45, this.pitch + (e.clientY - last.y) * 0.004));
      last.x = e.clientX; last.y = e.clientY;
    };
    this._up = (e) => {
      // a quick touch that didn't drag is a tap on whatever is under the finger
      if (last && start && e && e.pointerId === last.id && e.type === 'pointerup' &&
          Math.hypot(e.clientX - start.x, e.clientY - start.y) < 14 && performance.now() - start.t < 600) this._tap(e);
      last = null;
    };
    this.canvas.addEventListener('pointerdown', this._down);
    window.addEventListener('pointermove', this._move);
    window.addEventListener('pointerup', this._up);
    window.addEventListener('pointercancel', this._up);
  }

  jump() { if (this.jumpY === 0 && !this.flying) { this.vy = 4.6; this.sound('boing'); } }   // the same push-off everywhere; gravity decides the rest

  update(dt) {
    this.t += dt;
    for (const f of this.anim) f(this.t, dt);
    const w = this.canvas.clientWidth || 1, h = this.canvas.clientHeight || 1;
    if (this.camera.aspect !== w / h) { this.camera.aspect = w / h; this.camera.updateProjectionMatrix(); }
    // walking (or flying, over clouds): the pad pushes you along the way you face
    const mv = this.move, cloud = this.cfg.ground.kind === 'cloud';
    if (mv.x || mv.y) {
      const sp = (this.flying ? 20 : cloud ? 34 : 8) * dt, sin = Math.sin(this.yaw), cos = Math.cos(this.yaw);
      const f = -mv.y, r = mv.x;
      this.px += (-sin * f + cos * r) * sp;
      this.pz += (-cos * f - sin * r) * sp;
      const lim = cloud ? 650 : 300, d = Math.hypot(this.px, this.pz);
      if (d > lim) { this.px *= lim / d; this.pz *= lim / d; }
    }
    if (!cloud) {
      const floor = Math.max(this.height(this.px, this.pz), this.wetLevel ?? -1e9) + 1.7;
      this.eyeY += (floor - this.eyeY) * Math.min(1, dt * 10);
      if ((mv.x || mv.y) && !this.flying) this.eyeY += Math.sin(this.t * 11) * 0.012;      // a little bounce in your step
    }
    if (this.jumpY > 0 || this.vy > 0) {
      this.vy -= this.g * dt;
      this.jumpY += this.vy * dt;
      if (this.jumpY <= 0) { this.jumpY = 0; this.vy = 0; }
    }
    if (this.saucer) {
      if (this.flying) this.flyTarget = Math.min(70, Math.max(4, this.flyTarget + this.lift * 14 * dt));
      this.flyAlt += ((this.flying ? this.flyTarget : 0) - this.flyAlt) * Math.min(1, dt * 3);
      if (!this.flying && this.flyAlt < 0.02) this.flyAlt = 0;
    }
    this.camera.position.set(this.px, this.eyeY + this.jumpY + (this.flyAlt || 0), this.pz);
    this.camera.rotation.set(this.pitch, this.yaw, 0);
    this.dome.position.copy(this.camera.position);
    this.skyGroup.position.copy(this.camera.position);
  }

  dispose() {
    this.canvas.removeEventListener('pointerdown', this._down);
    window.removeEventListener('pointermove', this._move);
    window.removeEventListener('pointerup', this._up);
    window.removeEventListener('pointercancel', this._up);
    this.scene.traverse((o) => {
      if (o.geometry) o.geometry.dispose();
      const m = o.material;
      if (m) {
        // surface textures are shared with the space view, so only free our own
        if (m.map && m.map !== _glowTex && m.map !== _haloTex && !o.isMesh) m.map.dispose();
        m.dispose();
      }
    });
  }
}
