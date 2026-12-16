// Celestial body data.
// Distances are AU (sun-relative) for planets/dwarfs and km for moons (relative to parent).
// Radii are km. Periods are Earth days (orbital) and hours (rotation).
// Tilts are degrees. Eccentricities are unitless.
//
// Distances are visualised on a compressed log-ish scale; real values are kept here
// for the info panel and for proportional moon positioning.

export const SUN = {
  id: 'sun',
  name: 'Sun',
  type: 'Star',
  radiusKm: 696340,
  rotationHours: 609.12, // ~25.4 days at equator
  tiltDeg: 7.25,
  color: 0xffd27a,
  emissive: 0xffaa33,
  description:
    'The Sun is a G-type main-sequence star at the heart of the Solar System, holding 99.86% of the system’s mass and powering everything with thermonuclear fusion.'
};

export const PLANETS = [
  {
    id: 'mercury',
    name: 'Mercury',
    type: 'Terrestrial planet',
    radiusKm: 2440,
    distanceAU: 0.387,
    eccentricity: 0.2056,
    orbitalDays: 87.97,
    rotationHours: 1407.6,
    tiltDeg: 0.034,
    color: 0x8c7853,
    surface: 'rocky',
    description:
      'The smallest planet and closest to the Sun. Its surface is heavily cratered, similar in appearance to Earth’s Moon.'
  },
  {
    id: 'venus',
    name: 'Venus',
    type: 'Terrestrial planet',
    radiusKm: 6052,
    distanceAU: 0.723,
    eccentricity: 0.0068,
    orbitalDays: 224.7,
    rotationHours: -5832.5, // retrograde
    tiltDeg: 177.4,
    color: 0xe6b87a,
    surface: 'venusian',
    description:
      'Wrapped in a thick atmosphere of CO₂ and sulphuric-acid clouds, Venus is the hottest planet in the system, with surface temperatures around 465 °C.'
  },
  {
    id: 'earth',
    name: 'Earth',
    type: 'Terrestrial planet',
    radiusKm: 6371,
    distanceAU: 1.0,
    eccentricity: 0.0167,
    orbitalDays: 365.25,
    rotationHours: 23.93,
    tiltDeg: 23.44,
    color: 0x2c5fa8,
    surface: 'earth',
    description:
      'Our home: the only world known to host life. About 71% of its surface is liquid water, and a thin nitrogen-oxygen atmosphere protects the biosphere.',
    moons: [
      {
        id: 'moon',
        name: 'Moon',
        radiusKm: 1737,
        distanceKm: 384400,
        orbitalDays: 27.32,
        rotationHours: 655.7,
        tiltDeg: 6.68,
        color: 0xb8b6b1,
        surface: 'moon',
        description: 'Earth’s only natural satellite and the fifth-largest moon in the Solar System.'
      }
    ]
  },
  {
    id: 'mars',
    name: 'Mars',
    type: 'Terrestrial planet',
    radiusKm: 3390,
    distanceAU: 1.524,
    eccentricity: 0.0934,
    orbitalDays: 686.97,
    rotationHours: 24.62,
    tiltDeg: 25.19,
    color: 0xc1440e,
    surface: 'mars',
    description:
      'The "Red Planet," its rusty colour comes from iron-oxide dust. Mars hosts the Solar System’s tallest mountain, Olympus Mons, and seasonal polar caps of CO₂ and water ice.',
    moons: [
      {
        id: 'phobos',
        name: 'Phobos',
        radiusKm: 11.267,
        distanceKm: 9376,
        orbitalDays: 0.3189,
        rotationHours: 7.65,
        tiltDeg: 0,
        color: 0x7a6a5e,
        surface: 'moon',
        description:
          'The larger and inner of Mars’s two moons. Phobos orbits so close to Mars — below the synchronous altitude — that it rises in the west and sets in the east, and is slowly spiralling inward: in about 50 million years it will either crash into Mars or break up into a ring.'
      },
      {
        id: 'deimos',
        name: 'Deimos',
        radiusKm: 6.2,
        distanceKm: 23463,
        orbitalDays: 1.263,
        rotationHours: 30.31,
        tiltDeg: 0,
        color: 0x8a7a6a,
        surface: 'moon',
        description:
          'The smaller, outer moon of Mars. Deimos is a dark, heavily-cratered body thought to be a captured asteroid, and appears from the Martian surface as little more than a bright star crossing the sky.'
      }
    ]
  },
  {
    id: 'jupiter',
    name: 'Jupiter',
    type: 'Gas giant',
    radiusKm: 69911,
    distanceAU: 5.203,
    eccentricity: 0.0489,
    orbitalDays: 4332.59,
    rotationHours: 9.93,
    tiltDeg: 3.13,
    color: 0xd8b48a,
    surface: 'jupiter',
    description:
      'The largest planet, with more than twice the mass of all the others combined. Its banded clouds and Great Red Spot — a storm larger than Earth — are visible even in small telescopes.'
  },
  {
    id: 'saturn',
    name: 'Saturn',
    type: 'Gas giant',
    radiusKm: 58232,
    distanceAU: 9.537,
    eccentricity: 0.0565,
    orbitalDays: 10759.22,
    rotationHours: 10.7,
    tiltDeg: 26.73,
    color: 0xead6a8,
    surface: 'saturn',
    rings: { innerKm: 74500, outerKm: 140000, color: 0xd9c7a0, opacity: 0.85 },
    description:
      'Famed for its bright icy ring system. Saturn is the least dense planet — lighter than water — and rotates so quickly it bulges noticeably at the equator.'
  },
  {
    id: 'uranus',
    name: 'Uranus',
    type: 'Ice giant',
    radiusKm: 25362,
    distanceAU: 19.191,
    eccentricity: 0.0457,
    orbitalDays: 30688.5,
    rotationHours: -17.24, // retrograde
    tiltDeg: 97.77,
    color: 0x9fdfe5,
    surface: 'uranus',
    rings: { innerKm: 38000, outerKm: 51000, color: 0x6c7a85, opacity: 0.35 },
    description:
      'An ice giant tipped on its side: its rotation axis lies almost in its orbital plane, so each pole spends 42 years in continuous sunlight then 42 in darkness.',
    moons: [
      // --- Inner moons (small, orbit among the rings) ---
      { id: 'cordelia', name: 'Cordelia', radiusKm: 20.1, distanceKm: 49770, orbitalDays: 0.335, rotationHours: 0.335*24, tiltDeg: 0, color: 0x5a5a58, surface: 'moon',
        description: 'The innermost known moon of Uranus; a shepherd moon of the Epsilon ring.' },
      { id: 'ophelia', name: 'Ophelia', radiusKm: 21.4, distanceKm: 53790, orbitalDays: 0.376, rotationHours: 0.376*24, tiltDeg: 0, color: 0x5a5a58, surface: 'moon',
        description: 'Outer shepherd of Uranus’s Epsilon ring.' },
      { id: 'bianca', name: 'Bianca', radiusKm: 25.7, distanceKm: 59170, orbitalDays: 0.435, rotationHours: 0.435*24, tiltDeg: 0, color: 0x5a5a58, surface: 'moon',
        description: 'A small dark inner moon discovered by Voyager 2 in 1986.' },
      { id: 'cressida', name: 'Cressida', radiusKm: 39.8, distanceKm: 61780, orbitalDays: 0.464, rotationHours: 0.464*24, tiltDeg: 0, color: 0x5a5a58, surface: 'moon',
        description: 'One of the Portia group of inner Uranian moons.' },
      { id: 'desdemona', name: 'Desdemona', radiusKm: 32.0, distanceKm: 62680, orbitalDays: 0.474, rotationHours: 0.474*24, tiltDeg: 0, color: 0x5a5a58, surface: 'moon',
        description: 'An inner moon on a potentially unstable orbit that may one day collide with its neighbours.' },
      { id: 'juliet', name: 'Juliet', radiusKm: 46.8, distanceKm: 64350, orbitalDays: 0.493, rotationHours: 0.493*24, tiltDeg: 0, color: 0x5a5a58, surface: 'moon',
        description: 'A small dark inner moon with an irregular shape.' },
      { id: 'portia', name: 'Portia', radiusKm: 67.6, distanceKm: 66090, orbitalDays: 0.513, rotationHours: 0.513*24, tiltDeg: 0, color: 0x5a5a58, surface: 'moon',
        description: 'The second-largest of Uranus’s inner moons.' },
      { id: 'rosalind', name: 'Rosalind', radiusKm: 36.0, distanceKm: 69940, orbitalDays: 0.558, rotationHours: 0.558*24, tiltDeg: 0, color: 0x5a5a58, surface: 'moon',
        description: 'An inner Uranian moon locked in near-resonance with Cordelia.' },
      { id: 'cupid', name: 'Cupid', radiusKm: 8.9, distanceKm: 74800, orbitalDays: 0.613, rotationHours: 0.613*24, tiltDeg: 0, color: 0x5a5a58, surface: 'moon',
        description: 'One of the smallest and faintest known moons of Uranus, discovered by Hubble in 2003.' },
      { id: 'belinda', name: 'Belinda', radiusKm: 40.3, distanceKm: 75260, orbitalDays: 0.624, rotationHours: 0.624*24, tiltDeg: 0, color: 0x5a5a58, surface: 'moon',
        description: 'A small, dark Portia-group moon.' },
      { id: 'perdita', name: 'Perdita', radiusKm: 13.0, distanceKm: 76400, orbitalDays: 0.638, rotationHours: 0.638*24, tiltDeg: 0, color: 0x5a5a58, surface: 'moon',
        description: 'Spotted in Voyager images only decades after flyby; initially "lost" before being confirmed in 1999.' },
      { id: 'puck', name: 'Puck', radiusKm: 81.0, distanceKm: 86010, orbitalDays: 0.762, rotationHours: 0.762*24, tiltDeg: 0, color: 0x605f5c, surface: 'moon',
        description: 'The largest of Uranus’s inner moons, Puck is heavily cratered and roughly spherical.' },
      { id: 'mab', name: 'Mab', radiusKm: 12.4, distanceKm: 97700, orbitalDays: 0.923, rotationHours: 0.923*24, tiltDeg: 0, color: 0x5a5a58, surface: 'moon',
        description: 'The source of Uranus’s outer μ ring — debris blasted off Mab by micrometeoroid impacts.' },

      // --- The five major (round) moons ---
      { id: 'miranda', name: 'Miranda', radiusKm: 235.8, distanceKm: 129900, orbitalDays: 1.413, rotationHours: 1.413*24, tiltDeg: 4.23, color: 0xb6b0a4, surface: 'moon',
        description: 'A small moon with a wildly varied surface — enormous cliffs (Verona Rupes is ~20 km tall) and chevron-shaped coronae suggesting it was shattered and reassembled.' },
      { id: 'ariel', name: 'Ariel', radiusKm: 578.9, distanceKm: 190900, orbitalDays: 2.520, rotationHours: 2.520*24, tiltDeg: 0, color: 0xc8c4bc, surface: 'moon',
        description: 'The brightest of Uranus’s moons; its surface shows deep rifts and young, resurfaced terrain.' },
      { id: 'umbriel', name: 'Umbriel', radiusKm: 584.7, distanceKm: 266000, orbitalDays: 4.144, rotationHours: 4.144*24, tiltDeg: 0, color: 0x5e5a56, surface: 'moon',
        description: 'The darkest of the major Uranian moons, with a mysterious bright ring (Wunda crater) near its equator.' },
      { id: 'titania', name: 'Titania', radiusKm: 788.9, distanceKm: 436300, orbitalDays: 8.706, rotationHours: 8.706*24, tiltDeg: 0, color: 0xa89888, surface: 'moon',
        description: 'The largest moon of Uranus, marked by enormous fault valleys like Messina Chasma.' },
      { id: 'oberon', name: 'Oberon', radiusKm: 761.4, distanceKm: 583500, orbitalDays: 13.46, rotationHours: 13.46*24, tiltDeg: 0, color: 0x948070, surface: 'moon',
        description: 'The outermost major moon, heavily cratered, with dark patches on its floor suggesting past cryovolcanism.' },

      // --- Outer irregular moons (captured; most retrograde + highly inclined) ---
      { id: 'francisco', name: 'Francisco', radiusKm: 11, distanceKm: 4276000, orbitalDays: -266.56, rotationHours: 24, tiltDeg: 0, inclinationDeg: 145, color: 0x4a4038, surface: 'moon',
        description: 'The innermost outer irregular moon of Uranus, on a retrograde, inclined orbit.' },
      { id: 'caliban', name: 'Caliban', radiusKm: 36, distanceKm: 7231000, orbitalDays: -579.5, rotationHours: 2.7, tiltDeg: 0, inclinationDeg: 140, color: 0x4a3830, surface: 'moon',
        description: 'A dark, reddish captured object — one of the first Uranian irregulars discovered (1997).' },
      { id: 'stephano', name: 'Stephano', radiusKm: 16, distanceKm: 8004000, orbitalDays: -677.4, rotationHours: 24, tiltDeg: 0, inclinationDeg: 144, color: 0x4a3830, surface: 'moon',
        description: 'A small retrograde irregular moon in the Caliban group.' },
      { id: 'trinculo', name: 'Trinculo', radiusKm: 9, distanceKm: 8504000, orbitalDays: -749.2, rotationHours: 24, tiltDeg: 0, inclinationDeg: 167, color: 0x4a3830, surface: 'moon',
        description: 'One of the smallest and faintest of Uranus’s outer moons.' },
      { id: 'sycorax', name: 'Sycorax', radiusKm: 75, distanceKm: 12179000, orbitalDays: -1288.3, rotationHours: 3.6, tiltDeg: 0, inclinationDeg: 159, color: 0x5a3828, surface: 'moon',
        description: 'The largest of Uranus’s irregular moons, strongly reddish — possibly a captured Kuiper-belt object.' },
      { id: 'margaret', name: 'Margaret', radiusKm: 10, distanceKm: 14345000, orbitalDays: 1687.0, rotationHours: 24, tiltDeg: 0, inclinationDeg: 56, color: 0x4a3830, surface: 'moon',
        description: 'The only known prograde irregular moon of Uranus — all the others go the wrong way round.' },
      { id: 'prospero', name: 'Prospero', radiusKm: 25, distanceKm: 16256000, orbitalDays: -1978.3, rotationHours: 24, tiltDeg: 0, inclinationDeg: 152, color: 0x4a3830, surface: 'moon',
        description: 'A distant retrograde moon, one of the outer trio with Setebos and Ferdinand.' },
      { id: 'setebos', name: 'Setebos', radiusKm: 24, distanceKm: 17418000, orbitalDays: -2225.2, rotationHours: 24, tiltDeg: 0, inclinationDeg: 158, color: 0x4a3830, surface: 'moon',
        description: 'A dark, distant retrograde moon.' },
      { id: 'ferdinand', name: 'Ferdinand', radiusKm: 10, distanceKm: 20901000, orbitalDays: -2805.5, rotationHours: 24, tiltDeg: 0, inclinationDeg: 167, color: 0x4a3830, surface: 'moon',
        description: 'The outermost known moon of Uranus — over 20 million km out, taking almost 8 years to complete one orbit.' }
    ]
  },
  {
    id: 'neptune',
    name: 'Neptune',
    type: 'Ice giant',
    radiusKm: 24622,
    distanceAU: 30.07,
    eccentricity: 0.0113,
    orbitalDays: 60182,
    rotationHours: 16.11,
    tiltDeg: 28.32,
    color: 0x3a64d8,
    surface: 'neptune',
    description:
      'The windiest planet, with supersonic jet streams. Neptune’s rich-blue colour comes from methane in its upper atmosphere absorbing red light.',
    moons: [
      // --- Inner regular moons (7) — small, orbit close in among the rings ---
      { id: 'naiad', name: 'Naiad', radiusKm: 33, distanceKm: 48227, orbitalDays: 0.294, rotationHours: 0.294*24, tiltDeg: 0, color: 0x5a5351, surface: 'moon',
        description: 'The innermost known moon of Neptune, orbiting faster than Neptune rotates.' },
      { id: 'thalassa', name: 'Thalassa', radiusKm: 41, distanceKm: 50074, orbitalDays: 0.311, rotationHours: 0.311*24, tiltDeg: 0, color: 0x5a5351, surface: 'moon',
        description: 'A small, flattened inner moon shaped like a disc.' },
      { id: 'despina', name: 'Despina', radiusKm: 75, distanceKm: 52526, orbitalDays: 0.335, rotationHours: 0.335*24, tiltDeg: 0, color: 0x605957, surface: 'moon',
        description: 'A shepherd moon of Neptune’s Le Verrier ring.' },
      { id: 'galatea', name: 'Galatea', radiusKm: 88, distanceKm: 61953, orbitalDays: 0.429, rotationHours: 0.429*24, tiltDeg: 0, color: 0x605957, surface: 'moon',
        description: 'A shepherd moon that keeps Neptune’s Adams ring confined, including its unusual bright arcs.' },
      { id: 'larissa', name: 'Larissa', radiusKm: 97, distanceKm: 73548, orbitalDays: 0.555, rotationHours: 0.555*24, tiltDeg: 0, color: 0x605957, surface: 'moon',
        description: 'A small irregular inner moon, imaged by Voyager 2 in 1989.' },
      { id: 'hippocamp', name: 'Hippocamp', radiusKm: 17.4, distanceKm: 105283, orbitalDays: 0.9500, rotationHours: 0.9500*24, tiltDeg: 0, color: 0x5a5351, surface: 'moon',
        description: 'A tiny moon discovered by Hubble in 2013, thought to be a chip knocked off Proteus by an ancient impact.' },
      { id: 'proteus', name: 'Proteus', radiusKm: 210, distanceKm: 117647, orbitalDays: 1.122, rotationHours: 1.122*24, tiltDeg: 0, color: 0x666060, surface: 'moon',
        description: 'The second-largest moon of Neptune; dark, heavily cratered, and roughly spherical for a small moon.' },

      // --- Triton: the odd one, large and orbiting backwards ---
      { id: 'triton', name: 'Triton', radiusKm: 1353.4, distanceKm: 354759, orbitalDays: -5.877, rotationHours: 5.877*24, tiltDeg: 0, inclinationDeg: 157, color: 0xd4a898, surface: 'icy',
        description: 'Neptune’s largest moon and the only big moon in the Solar System on a retrograde orbit — strong evidence it was captured from the Kuiper belt. Its icy surface hosts active nitrogen geysers and a tenuous atmosphere.' },

      // --- Nereid: prograde but wildly eccentric (e≈0.75) ---
      { id: 'nereid', name: 'Nereid', radiusKm: 170, distanceKm: 5513400, orbitalDays: 360.14, rotationHours: 11.52, tiltDeg: 0, inclinationDeg: 7.23, color: 0x9a938a, surface: 'icy',
        description: 'A small grey moon on one of the most eccentric orbits of any known moon — its distance from Neptune varies from 1.4 million to 9.7 million km.' },

      // --- Outer irregular moons (7) — captured, distant, mostly retrograde ---
      { id: 'halimede', name: 'Halimede', radiusKm: 31, distanceKm: 16611000, orbitalDays: -1879.33, rotationHours: 24, tiltDeg: 0, inclinationDeg: 112.9, color: 0x463a32, surface: 'moon',
        description: 'A dark irregular moon, probably a fragment of Nereid.' },
      { id: 'sao', name: 'Sao', radiusKm: 22, distanceKm: 22619000, orbitalDays: 2914.07, rotationHours: 24, tiltDeg: 0, inclinationDeg: 53.84, color: 0x463a32, surface: 'moon',
        description: 'A small prograde irregular moon discovered in 2002.' },
      { id: 'laomedeia', name: 'Laomedeia', radiusKm: 21, distanceKm: 23613000, orbitalDays: 3089.17, rotationHours: 24, tiltDeg: 0, inclinationDeg: 37.48, color: 0x463a32, surface: 'moon',
        description: 'A small, distant prograde moon in the irregular swarm.' },
      { id: 'psamathe', name: 'Psamathe', radiusKm: 20, distanceKm: 46695000, orbitalDays: -9074.3, rotationHours: 24, tiltDeg: 0, inclinationDeg: 137, color: 0x463a32, surface: 'moon',
        description: 'One of the most distant and slowest-orbiting moons of Neptune, taking almost 25 years per orbit.' },
      { id: 'neso', name: 'Neso', radiusKm: 30, distanceKm: 50258000, orbitalDays: -9880.63, rotationHours: 24, tiltDeg: 0, inclinationDeg: 136.4, color: 0x463a32, surface: 'moon',
        description: 'For a long time the most distant known moon of any planet, orbiting Neptune at nearly 50 million km and taking about 27 years to go round once.' },
      { id: 'n2002n5', name: 'S/2002 N 5', radiusKm: 12, distanceKm: 46600000, orbitalDays: -9004, rotationHours: 24, tiltDeg: 0, inclinationDeg: 133, color: 0x403630, surface: 'moon',
        description: 'A tiny, faint retrograde moon spotted in 2002 but only confirmed decades later. Still awaiting a formal name.' },
      { id: 'n2021n1', name: 'S/2021 N 1', radiusKm: 7, distanceKm: 50000000, orbitalDays: -9850, rotationHours: 24, tiltDeg: 0, inclinationDeg: 134, color: 0x403630, surface: 'moon',
        description: 'One of the faintest moons ever detected around Neptune, confirmed in 2024. Still provisionally designated.' }
    ]
  },
  }
];

export const DWARF_PLANETS = [
  {
    id: 'ceres',
    name: 'Ceres',
    type: 'Dwarf planet',
    radiusKm: 470,
    distanceAU: 2.77,
    eccentricity: 0.076,
    orbitalDays: 1680.5,
    rotationHours: 9.07,
    tiltDeg: 4.0,
    color: 0x8a7e6c,
    surface: 'rocky',
    description:
      'The largest object in the asteroid belt and the only dwarf planet in the inner Solar System. Ceres has bright salt deposits in Occator crater and a tenuous water-vapour exosphere.'
  },
  {
    id: 'pluto',
    name: 'Pluto',
    type: 'Dwarf planet',
    radiusKm: 1188,
    distanceAU: 39.48,
    eccentricity: 0.2488,
    orbitalDays: 90560,
    rotationHours: -153.29,
    tiltDeg: 122.53,
    color: 0xc8a886,
    surface: 'pluto',
    description:
      'A complex Kuiper-belt world with nitrogen-ice plains, water-ice mountains and a heart-shaped basin (Tombaugh Regio) revealed by New Horizons in 2015.',
    moons: [
      {
        id: 'charon', name: 'Charon', radiusKm: 606, distanceKm: 19571, orbitalDays: 6.39,
        rotationHours: 153.29, tiltDeg: 0.0, color: 0xa39788, surface: 'icy',
        description: 'The largest moon of Pluto, so massive that the pair orbit a barycentre outside Pluto itself.'
      },
      {
        id: 'styx', name: 'Styx', radiusKm: 8, distanceKm: 42656, orbitalDays: 20.16,
        rotationHours: 80, tiltDeg: 0, color: 0xb8b1a4, surface: 'icy',
        description: 'A tiny, irregular moon discovered in 2012.'
      },
      {
        id: 'nix', name: 'Nix', radiusKm: 25, distanceKm: 48694, orbitalDays: 24.85,
        rotationHours: 43.9, tiltDeg: 0, color: 0xcfc6b6, surface: 'icy',
        description: 'A bright, oblong moon that tumbles chaotically as it orbits Pluto.'
      },
      {
        id: 'kerberos', name: 'Kerberos', radiusKm: 9, distanceKm: 57783, orbitalDays: 32.17,
        rotationHours: 5.31, tiltDeg: 0, color: 0xa9a297, surface: 'icy',
        description: 'A small two-lobed moon imaged by New Horizons.'
      },
      {
        id: 'hydra', name: 'Hydra', radiusKm: 25, distanceKm: 64738, orbitalDays: 38.20,
        rotationHours: 10.3, tiltDeg: 0, color: 0xc4bdaf, surface: 'icy',
        description: 'The outermost known moon of Pluto, with a surface dominated by water ice.'
      }
    ]
  },
  {
    id: 'haumea',
    name: 'Haumea',
    type: 'Dwarf planet',
    radiusKm: 780, // mean; Haumea is markedly ellipsoidal
    distanceAU: 43.13,
    eccentricity: 0.191,
    orbitalDays: 103774,
    rotationHours: 3.91,
    tiltDeg: 28,
    color: 0xd6cfc4,
    surface: 'icy',
    rings: { innerKm: 2200, outerKm: 2300, color: 0xaaaaaa, opacity: 0.5 },
    description:
      'An egg-shaped Kuiper-belt object, spinning so fast (one rotation in under four hours) that it has stretched into an ellipsoid. The first trans-Neptunian body found to have rings.',
    moons: [
      {
        id: 'hiiaka', name: 'Hiʻiaka', radiusKm: 160, distanceKm: 49880, orbitalDays: 49.12,
        rotationHours: 9.8, tiltDeg: 0, color: 0xd0c8b8, surface: 'icy',
        description: 'The larger and outer of Haumea’s two moons, with a water-ice surface.'
      },
      {
        id: 'namaka', name: 'Namaka', radiusKm: 85, distanceKm: 25657, orbitalDays: 18.28,
        rotationHours: 18.28 * 24, tiltDeg: 0, color: 0xc8c0b0, surface: 'icy',
        description: 'The inner, smaller moon of Haumea.'
      }
    ]
  },
  {
    id: 'makemake',
    name: 'Makemake',
    type: 'Dwarf planet',
    radiusKm: 715,
    distanceAU: 45.79,
    eccentricity: 0.159,
    orbitalDays: 111400,
    rotationHours: 22.83,
    tiltDeg: 29,
    color: 0xc89a6b,
    surface: 'rocky',
    description:
      'A reddish dwarf planet of the classical Kuiper belt, slightly smaller than Pluto, named after the creator deity of the Rapa Nui.',
    moons: [
      {
        id: 'mk2', name: 'MK2', radiusKm: 87, distanceKm: 21100, orbitalDays: 12.4,
        rotationHours: 12.4 * 24, tiltDeg: 0, color: 0x4a4640, surface: 'icy',
        description: 'A very dark moon (provisional designation S/2015 (136472) 1) discovered with the Hubble Space Telescope in 2016.'
      }
    ]
  },
  {
    id: 'eris',
    name: 'Eris',
    type: 'Dwarf planet',
    radiusKm: 1163,
    distanceAU: 67.78,
    eccentricity: 0.436,
    orbitalDays: 204060,
    rotationHours: 25.9,
    tiltDeg: 78,
    color: 0xe2dccf,
    surface: 'icy',
    description:
      'One of the most massive dwarf planets, residing in the scattered disc beyond the Kuiper belt. Its discovery in 2005 prompted the formal definition of "dwarf planet."',
    moons: [
      {
        id: 'dysnomia', name: 'Dysnomia', radiusKm: 350, distanceKm: 37350, orbitalDays: 15.79,
        rotationHours: 15.79 * 24, tiltDeg: 0, color: 0x80766c, surface: 'icy',
        description: 'The only known moon of Eris, named after the Greek goddess of lawlessness.'
      }
    ]
  },
  {
    id: 'sedna',
    name: 'Sedna',
    type: 'Dwarf planet',
    radiusKm: 498,
    distanceAU: 506,
    eccentricity: 0.8496,
    orbitalDays: 4163250, // ~11,400 years
    rotationHours: 10.273,
    tiltDeg: 0,
    color: 0xb43826, // one of the reddest objects in the Solar System
    surface: 'icy',
    description:
      'A very distant trans-Neptunian object on an extreme elongated orbit — closer than 76 AU at perihelion, further than 900 AU at aphelion, taking about 11,400 years to circle the Sun. Sedna is one of the reddest bodies known and is widely considered a dwarf-planet candidate, though not yet formally classified by the IAU.'
  },
  {
    id: 'orcus',
    name: 'Orcus',
    type: 'Dwarf planet',
    radiusKm: 455,
    distanceAU: 39.42,
    eccentricity: 0.2201,
    orbitalDays: 90395,
    rotationHours: 10.09,
    tiltDeg: 0,
    color: 0x8a8e94,
    surface: 'icy',
    description:
      'Sometimes called the "anti-Pluto" because it shares a very similar orbit but always sits on the opposite side of the Sun. A plutino in 2:3 resonance with Neptune, Orcus has water-ice and ammonia on its surface.',
    moons: [
      {
        id: 'vanth', name: 'Vanth', radiusKm: 221, distanceKm: 8999, orbitalDays: 9.54,
        rotationHours: 9.54 * 24, tiltDeg: 0, color: 0x6c655e, surface: 'icy',
        description: 'A surprisingly large and dark moon of Orcus, making the system almost a double dwarf planet like Pluto–Charon.'
      }
    ]
  },
  {
    id: 'quaoar',
    name: 'Quaoar',
    type: 'Dwarf planet',
    radiusKm: 555,
    distanceAU: 43.69,
    eccentricity: 0.0391,
    orbitalDays: 105481,
    rotationHours: 17.68,
    tiltDeg: 0,
    color: 0xc07a55,
    surface: 'icy',
    rings: { innerKm: 4100, outerKm: 4500, color: 0x888888, opacity: 0.35 },
    description:
      'A reddish classical Kuiper-belt object. In 2023 Quaoar was found to have a ring system far outside the distance where moons were thought to be able to form — one of just a handful of ringed minor bodies.',
    moons: [
      {
        id: 'weywot', name: 'Weywot', radiusKm: 85, distanceKm: 13289, orbitalDays: 12.438,
        rotationHours: 12.438 * 24, tiltDeg: 0, color: 0xa08273, surface: 'icy',
        description: 'The small moon of Quaoar, discovered in 2007.'
      }
    ]
  },
  {
    id: 'gonggong',
    name: 'Gonggong',
    type: 'Dwarf planet',
    radiusKm: 615,
    distanceAU: 67.21,
    eccentricity: 0.5006,
    orbitalDays: 201320,
    rotationHours: 22.4,
    tiltDeg: 0,
    color: 0xa0321e,
    surface: 'icy',
    description:
      'One of the largest known trans-Neptunian objects and among the reddest, thanks to methane ice on its surface. Named after a Chinese water deity associated with floods and chaos.',
    moons: [
      {
        id: 'xiangliu', name: 'Xiangliu', radiusKm: 50, distanceKm: 24000, orbitalDays: 25,
        rotationHours: 25 * 24, tiltDeg: 0, color: 0x7d6c5a, surface: 'icy',
        description: 'The sole known moon of Gonggong, named for a nine-headed snake monster in Chinese mythology.'
      }
    ]
  },
  {
    id: 'salacia',
    name: 'Salacia',
    type: 'Dwarf planet',
    radiusKm: 423,
    distanceAU: 42.19,
    eccentricity: 0.1058,
    orbitalDays: 100062,
    rotationHours: 6.5,
    tiltDeg: 0,
    color: 0x6e7278,
    surface: 'icy',
    description:
      'A dark, neutral-grey Kuiper-belt object, less reflective than most of its neighbours. Named after the Roman goddess of salt water, wife of Neptune.',
    moons: [
      {
        id: 'actaea', name: 'Actaea', radiusKm: 140, distanceKm: 5619, orbitalDays: 5.49,
        rotationHours: 5.49 * 24, tiltDeg: 0, color: 0x605f5a, surface: 'icy',
        description: 'The relatively large moon of Salacia, making the pair one of the more binary-like dwarf systems.'
      }
    ]
  }
];

// Convenience flat list
export function allBodies() {
  const list = [SUN];
  for (const p of PLANETS) {
    list.push(p);
    if (p.moons) list.push(...p.moons.map(m => ({ ...m, parent: p.id, type: 'Moon' })));
  }
  for (const d of DWARF_PLANETS) {
    list.push(d);
    if (d.moons) list.push(...d.moons.map(m => ({ ...m, parent: d.id, type: 'Moon' })));
  }
  return list;
}
