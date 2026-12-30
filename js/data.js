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
      'The largest planet, with more than twice the mass of all the others combined. Its banded clouds and Great Red Spot — a storm larger than Earth — are visible even in small telescopes.',
    moons: [
      {
        id: 'io', name: 'Io', radiusKm: 1821.6, distanceKm: 421800, orbitalDays: 1.769,
        rotationHours: 1.769 * 24, tiltDeg: 0, color: 0xe6d16a, surface: 'moon',
        description: 'The most volcanically active body in the Solar System — hundreds of active volcanoes paint its sulphurous yellow-orange surface, driven by tidal heating from Jupiter.'
      },
      {
        id: 'europa', name: 'Europa', radiusKm: 1560.8, distanceKm: 671100, orbitalDays: 3.551,
        rotationHours: 3.551 * 24, tiltDeg: 0.1, color: 0xd6c8a8, surface: 'moon',
        description: 'A smooth ice shell cracked by reddish streaks, hiding a global ocean of liquid water beneath — one of the best places to look for life beyond Earth.'
      },
      {
        id: 'ganymede', name: 'Ganymede', radiusKm: 2634.1, distanceKm: 1070400, orbitalDays: 7.155,
        rotationHours: 7.155 * 24, tiltDeg: 0.2, color: 0xa8998a, surface: 'moon',
        description: 'The largest moon in the Solar System — bigger than the planet Mercury. Ganymede is the only moon known to generate its own magnetic field.'
      },
      {
        id: 'callisto', name: 'Callisto', radiusKm: 2410.3, distanceKm: 1882700, orbitalDays: 16.69,
        rotationHours: 16.69 * 24, tiltDeg: 0, color: 0x6a5e52, surface: 'moon',
        description: 'The most heavily cratered body in the Solar System, with an ancient dark surface that has barely changed for four billion years.'
      }
    ]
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
      'Famed for its bright icy ring system. Saturn is the least dense planet — lighter than water — and rotates so quickly it bulges noticeably at the equator.',
    moons: [
      {
        id: 'mimas', name: 'Mimas', radiusKm: 198.2, distanceKm: 185540, orbitalDays: 0.942,
        rotationHours: 0.942 * 24, tiltDeg: 0, color: 0xcfcbc3, surface: 'moon',
        description: 'A small round moon dominated by the giant crater Herschel, giving it an uncanny resemblance to the Death Star.'
      },
      {
        id: 'enceladus', name: 'Enceladus', radiusKm: 252.1, distanceKm: 237948, orbitalDays: 1.370,
        rotationHours: 1.370 * 24, tiltDeg: 0, color: 0xffffff, surface: 'enceladus',
        description: 'A brilliantly white ice moon venting water geysers from its south pole — a global subsurface ocean makes it another prime target in the search for life.'
      },
      {
        id: 'tethys', name: 'Tethys', radiusKm: 531.1, distanceKm: 294619, orbitalDays: 1.888,
        rotationHours: 1.888 * 24, tiltDeg: 0, color: 0xd6d0c4, surface: 'moon',
        description: 'A pale, mostly-water-ice moon carrying the huge Ithaca Chasma — a canyon stretching three-quarters of the way around it.'
      },
      {
        id: 'dione', name: 'Dione', radiusKm: 561.4, distanceKm: 377396, orbitalDays: 2.737,
        rotationHours: 2.737 * 24, tiltDeg: 0, color: 0xc8c2b4, surface: 'moon',
        description: 'A bright, cratered moon crossed by wispy ice cliffs that glow in the Saturn-light.'
      },
      {
        id: 'rhea', name: 'Rhea', radiusKm: 763.8, distanceKm: 527108, orbitalDays: 4.518,
        rotationHours: 4.518 * 24, tiltDeg: 0, color: 0xbab4a8, surface: 'moon',
        description: 'Saturn’s second-largest moon, an icy and heavily cratered world with a tenuous oxygen-CO₂ exosphere.'
      },
      {
        id: 'titan', name: 'Titan', radiusKm: 2574.7, distanceKm: 1221870, orbitalDays: 15.945,
        rotationHours: 15.945 * 24, tiltDeg: 0, color: 0xd8a94e, surface: 'moon',
        description: 'The only moon with a thick atmosphere — nitrogen-rich and orange — and the only body other than Earth known to have stable surface liquid (methane lakes and rivers).'
      },
      {
        id: 'iapetus', name: 'Iapetus', radiusKm: 734.5, distanceKm: 3560820, orbitalDays: 79.33,
        rotationHours: 79.33 * 24, tiltDeg: 0, color: 0x8c7a62, surface: 'moon',
        description: 'The two-toned moon — one hemisphere is coated in dark reddish dust, the other is bright ice. A tall equatorial ridge gives it a walnut-like profile.'
      }
    ]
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
      {
        id: 'miranda', name: 'Miranda', radiusKm: 235.8, distanceKm: 129900, orbitalDays: 1.413,
        rotationHours: 1.413 * 24, tiltDeg: 4.23, color: 0xb6b0a4, surface: 'moon',
        description: 'A small moon with a wildly varied surface — enormous cliffs (Verona Rupes is ~20 km tall) and chevron-shaped coronae suggesting it was shattered and reassembled.'
      },
      {
        id: 'ariel', name: 'Ariel', radiusKm: 578.9, distanceKm: 190900, orbitalDays: 2.520,
        rotationHours: 2.520 * 24, tiltDeg: 0, color: 0xc8c4bc, surface: 'moon',
        description: 'The brightest of Uranus’s moons; its surface shows deep rifts and young, resurfaced terrain.'
      },
      {
        id: 'umbriel', name: 'Umbriel', radiusKm: 584.7, distanceKm: 266000, orbitalDays: 4.144,
        rotationHours: 4.144 * 24, tiltDeg: 0, color: 0x5e5a56, surface: 'moon',
        description: 'The darkest of the major Uranian moons, with a mysterious bright ring (Wunda crater) near its equator.'
      },
      {
        id: 'titania', name: 'Titania', radiusKm: 788.9, distanceKm: 436300, orbitalDays: 8.706,
        rotationHours: 8.706 * 24, tiltDeg: 0, color: 0xa89888, surface: 'moon',
        description: 'The largest moon of Uranus, marked by enormous fault valleys like Messina Chasma.'
      },
      {
        id: 'oberon', name: 'Oberon', radiusKm: 761.4, distanceKm: 583500, orbitalDays: 13.46,
        rotationHours: 13.46 * 24, tiltDeg: 0, color: 0x948070, surface: 'moon',
        description: 'The outermost major moon, heavily cratered, with dark patches on its floor suggesting past cryovolcanism.'
      }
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
      {
        id: 'proteus', name: 'Proteus', radiusKm: 210, distanceKm: 117647, orbitalDays: 1.122,
        rotationHours: 1.122 * 24, tiltDeg: 0, color: 0x666060, surface: 'moon',
        description: 'The second-largest moon of Neptune; dark, heavily cratered, and roughly spherical for a small moon.'
      },
      {
        id: 'triton', name: 'Triton', radiusKm: 1353.4, distanceKm: 354759, orbitalDays: -5.877,
        rotationHours: 5.877 * 24, tiltDeg: 0, color: 0xd4a898, surface: 'icy',
        description: 'Neptune’s largest moon — pinkish and icy, with active nitrogen geysers. Uniquely among big moons it orbits backwards, strongly suggesting it was captured from the Kuiper belt.'
      }
    ]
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
    id: 'vesta',
    name: '4 Vesta',
    type: 'Asteroid',
    radiusKm: 262.7,
    distanceAU: 2.362,
    eccentricity: 0.0887,
    inclinationDeg: 7.14,
    orbitalDays: 1325.75,
    rotationHours: 5.342,
    tiltDeg: 29,
    color: 0xb5a98a,       // bright basaltic / pale grey-tan
    surface: 'rocky',
    description:
      'The second-most massive object in the asteroid belt and often called a protoplanet — a leftover building block of the inner planets that never quite finished forming. About 525 km across with a distinctly non-spherical shape (the giant Rheasilvia impact basin at its south pole punched out a mountain more than twice the height of Everest). Visited by NASA\'s Dawn mission in 2011–2012. Dawn showed it has an iron core, a basaltic crust, and is the source of a whole family of meteorites that have fallen to Earth.'
  },
  {
    id: 'didymos',
    name: 'Didymos',
    type: 'Near-Earth asteroid',
    radiusKm: 0.39,        // ~780 m across
    distanceAU: 1.644,
    eccentricity: 0.384,
    inclinationDeg: 3.41,
    orbitalDays: 770,
    rotationHours: 2.26,
    tiltDeg: 0,
    color: 0xaab4d0,
    surface: 'moon',
    description:
      'Formally (65803) Didymos — Greek for "twin". A spinning-top-shaped near-Earth asteroid about 780 m across that turns once every 2 hours 16 minutes, on an orbit that swings from just outside Earth\'s path to beyond Mars. It has a small moon, Dimorphos, which made the pair the target of NASA\'s DART mission: the first ever test of knocking an asteroid off course. Neither body is any danger to Earth. Shown far larger than true scale here — in reality it would be an invisible speck.',
    moons: [
      {
        id: 'dimorphos', name: 'Dimorphos', radiusKm: 0.08, distanceKm: 1.19, orbitalDays: 0.474,
        rotationHours: 11.37, tiltDeg: 0, color: 0x8fa6dc, surface: 'moon',
        description: 'The ~160 m moonlet of Didymos, a loose pile of boulders and rubble. On 26 September 2022 NASA\'s DART spacecraft deliberately crashed into it at about 22,000 km/h. The impact shortened its orbit around Didymos from 11 hours 55 minutes to about 11 hours 23 minutes — the first time humanity has changed the motion of a celestial body, proving we could deflect a dangerous asteroid. ESA\'s Hera mission was sent to study the aftermath.'
      }
    ]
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
    id: 'vp113',
    name: '2012 VP113',
    type: 'Extreme TNO',
    radiusKm: 300,          // best estimate ~450–600 km across
    distanceAU: 272,        // semi-major axis
    eccentricity: 0.7047,
    inclinationDeg: 24.05,
    orbitalDays: 1643500,   // ~4,500 years
    rotationHours: 7,       // estimated — not well known
    tiltDeg: 0,
    color: 0xc24a30,        // ultra-red surface like Sedna's
    surface: 'icy',
    description:
      'Nicknamed "Biden" from its provisional designation (VP = Vice President), 2012 VP113 is an extreme trans-Neptunian object with one of the most distant perihelia ever found — it never comes closer to the Sun than 80 AU (twice Pluto\'s distance), and swings out to 464 AU at aphelion over a roughly 4,500-year orbit. Discovered in 2012 by Scott Sheppard and Chad Trujillo, it was the second "sednoid" ever found, and its orbit clustering alongside Sedna\'s was one of the key clues that led to the Planet Nine hypothesis. Its deep red colour is thought to come from billions of years of cosmic-ray exposure on frozen methane and nitrogen ices.'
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
  },
  {
    id: 'varuna',
    name: 'Varuna',
    type: 'Dwarf planet',
    radiusKm: 334,
    distanceAU: 42.72,
    eccentricity: 0.0556,
    inclinationDeg: 17.2,
    orbitalDays: 102018, // ~279.3 years
    rotationHours: 6.34, // very fast — elongates the body
    tiltDeg: 0,
    color: 0xa05f3a, // moderately red surface
    surface: 'icy',
    description:
      'A classical Kuiper-belt object discovered in 2000 and named after the Hindu deity of the sky and waters. Varuna spins so quickly (one rotation in about 6¼ hours) that it has been stretched into an elongated shape. Its moderately red surface shows traces of water ice; it is widely considered a probable dwarf planet.'
  },
  {
    id: 'ed138',
    name: '2026 ED138',
    type: 'Dwarf planet',
    radiusKm: 500,          // diameter estimated 600–1530 km; mid ~1000 km
    distanceAU: 43.09,
    eccentricity: 0.139,
    inclinationDeg: 24,
    orbitalDays: 103336,    // ~282.9 years (from a^(3/2))
    rotationHours: 8,       // unknown, placeholder
    tiltDeg: 0,
    color: 0xa04030,        // noted as unusually red in the Rubin data
    surface: 'icy',
    description:
      'Announced in October 2026, 2026 ED138 was the first dwarf-planet candidate turned up by the Vera C. Rubin Observatory. It lies about 46 AU from the Sun on a 43-AU, 24°-inclined orbit sitting near the 12:7 resonance with Neptune — similar to Haumea’s. Pre-discovery images reach back more than a decade; it had evaded earlier surveys because it sits far south of the ecliptic, near the crowded Galactic plane. Estimated at 600–1,500 km across, making it one of the brightest known TNOs.'
  },
  {
    id: 'uz224',
    name: '2014 UZ224 (DeeDee)',
    type: 'Dwarf planet',
    radiusKm: 318,
    distanceAU: 109,
    eccentricity: 0.65,
    inclinationDeg: 26.8,
    orbitalDays: 414890, // ~1,136 years
    rotationHours: 24,   // unknown, placeholder
    tiltDeg: 0,
    color: 0x8a5d4e,
    surface: 'icy',
    description:
      'Nicknamed "DeeDee" (for Distant Dwarf), 2014 UZ224 was found in Dark Energy Survey data and announced in 2016. A scattered-disc object around 635 km across, it currently sits ~92 AU from the Sun — among the most distant known bodies at the time of discovery — and its elongated orbit will swing it as far as ~180 AU before returning. Considered a probable dwarf planet.'
  },
  {
    id: 'chaos',
    name: 'Chaos',
    type: 'Dwarf planet',
    radiusKm: 300,
    distanceAU: 45.68,
    eccentricity: 0.1013,
    inclinationDeg: 12.03,
    orbitalDays: 112785, // ~308.75 years
    rotationHours: 24,   // unknown, placeholder
    tiltDeg: 0,
    color: 0xb3604a,     // moderately red surface typical of classical KBOs
    surface: 'icy',
    description:
      'Formally (19521) Chaos, named after the primordial Greek deity from which the cosmos emerged. A ~600 km reddish classical Kuiper-belt object discovered in 1998 by the Deep Ecliptic Survey, on a mildly eccentric, 12°-inclined orbit at about 46 AU. Considered a probable dwarf planet candidate.'
  },
  {
    id: 'farfarout',
    name: 'FarFarOut (2018 AG37)',
    type: 'Distant TNO',
    radiusKm: 200,
    distanceAU: 400,
    eccentricity: 0.66,
    orbitalDays: 2738750, // ~7,500 years
    rotationHours: 24,    // unknown, placeholder
    tiltDeg: 0,
    color: 0x6b3a2e,      // typical dark reddish TNO colouring
    surface: 'icy',
    description:
      'Nicknamed "FarFarOut", the provisional 2018 AG37 was, at the time of its 2021 announcement, the most distant object ever observed in the Solar System — about 132 AU from the Sun when found. Its estimated semi-major axis is around 400 AU with a very elongated orbit (perihelion ~27 AU, aphelion ~700 AU), taking roughly 7,500 years to go round. At ~400 km across it is too small to be a dwarf planet candidate.'
  },
  {
    id: 'arrokoth',
    name: 'Arrokoth',
    type: 'Kuiper-belt object',
    radiusKm: 18,          // ~36 km long end-to-end — nominal "size" for scaling
    distanceAU: 44.6,
    eccentricity: 0.042,
    inclinationDeg: 2.45,
    orbitalDays: 108700,    // ~298 years
    rotationHours: 15.92,
    tiltDeg: 99,            // its rotation axis is tipped right over
    color: 0xb8542e,
    surface: 'arrokoth',
    shape: 'snowman',       // two flattened lobes joined at a neck
    description:
      'Formally (486958) Arrokoth. A classical Kuiper-belt object 44.6 AU from the Sun, visited by NASA\'s New Horizons on 1 January 2019 — the most distant object ever explored by a spacecraft. It is a "contact binary": two flattened reddish lobes nicknamed Wenu (big, ~20 km) and Weeyo (small, ~14 km) that gently touched billions of years ago and stuck. Its deep red colour comes from tholins, complex organic molecules built up by cosmic rays hitting frozen methane. Because nothing has disturbed it since the Solar System formed, Arrokoth is a pristine time capsule from 4.5 billion years ago.'
  },
  {
    id: 'planet9',
    name: 'Planet Nine',
    type: 'Hypothetical planet',
    radiusKm: 15900, // ~2.5 Earth radii if it's a mini-Neptune of ~5-7 Earth masses
    distanceAU: 400,
    eccentricity: 0.3,
    inclinationDeg: 17,
    orbitalDays: 4565625, // ~12,500 years
    rotationHours: 16,    // unknown, placeholder
    tiltDeg: 0,
    color: 0x3f5a8a,      // dim Neptune-like blue-grey
    surface: 'neptune',   // reuse the ice-giant banded shader
    description:
      'HYPOTHETICAL — not observed. Proposed by Batygin and Brown in 2016 to explain the strange clustering of several extreme trans-Neptunian objects (including Sedna) whose orbits all point the same way. If it exists, it is likely 5–10 Earth masses, orbits at roughly 400 AU on a tilted elliptical path, and takes about 12,500 years to complete one circuit. Multiple surveys are searching for it; nothing confirmed yet.'
  },
  {
    id: 'ogle2016blg1928',
    name: 'OGLE-2016-BLG-1928',
    type: 'Rogue planet',
    radiusKm: 2500,       // somewhere between a Moon and a Mars — exact size unknown
    distanceAU: 650,      // placed on a wild solar orbit for this view; really unbound
    eccentricity: 0.75,
    inclinationDeg: 22,
    orbitalDays: 6027500, // ~16,500 years for this invented solar orbit
    rotationHours: 20,    // unknown — placeholder
    tiltDeg: 10,
    color: 0x2a2a30,      // starless, dark — a world with no sun of its own
    surface: 'icy',
    description:
      'A ROGUE PLANET — it does not actually orbit any star. Detected in 2020 by the OGLE microlensing survey, when its gravity briefly bent the light of a background star for just 42 minutes (the shortest microlensing event ever recorded). That short event means it is tiny: somewhere between the mass of our Moon and Mars, making it the smallest known free-floating planet. Billions of such worlds are thought to drift through our galaxy, flung out of their birth systems. In this view it has been parked on a very wide, tilted solar orbit so you can find it — in reality it is wandering alone through interstellar space.'
  },
  {
    id: 'siriusA',
    name: 'Sirius A',
    type: 'Star',
    radiusKm: 1191000,   // 1.711 R☉ — real km, used for scale against our Sun
    distanceAU: 200,     // nominal — really 8.6 light-years away
    sceneDistanceOverride: 350,
    eccentricity: 0,
    inclinationDeg: 0,
    orbitalDays: 1e9,    // effectively stationary — not actually in solar orbit
    rotationHours: 132,  // ~5.5 days
    tiltDeg: 0,
    color: 0xcfe0ff,     // blue-white (spectral class A1V, ~9,940 K)
    description:
      'The brightest star in Earth\'s night sky, 8.6 light-years away in the constellation Canis Major. Sirius A is a hot blue-white A-type main-sequence star about 1.7× the Sun\'s radius and 2× the Sun\'s mass, shining 25× as bright. Placed in this view next to our Sun so you can see the size difference; its real distance from us is roughly 500,000× further than Pluto.',
    moons: [
      {
        id: 'siriusB', name: 'Sirius B', type: 'Star',
        radiusKm: 5850,            // 0.0084 R☉ — tiny! about Earth-sized
        distanceKm: 4800000,       // scene-compressed; real binary separation varies 8–31 AU
        orbitalDays: 18300,        // 50.1-year binary orbit
        rotationHours: 24,
        tiltDeg: 0,
        color: 0xffffff,
        description:
          'A white-dwarf companion of Sirius A, discovered in 1862 from its tug on Sirius A\'s path. About the size of Earth yet nearly as massive as the Sun — a teaspoon of its material would weigh several tonnes. It is the collapsed core of a once-larger star that burned through its fuel billions of years ago.'
      }
    ]
  },
  {
    id: 'betelgeuse',
    name: 'Betelgeuse',
    type: 'Star',
    radiusKm: 531803760,   // ~764 R☉ — a red supergiant (actual size varies as it pulsates)
    distanceAU: 1500,      // nominal — really ~642 light-years away
    sceneDistanceOverride: 1600,
    eccentricity: 0,
    inclinationDeg: 0,
    orbitalDays: 1e9,      // effectively stationary — not actually in solar orbit
    rotationHours: 36 * 365.25 * 24, // ~36 Earth years to rotate once
    tiltDeg: 0,
    color: 0xff6633,       // deep orange-red (spectral class M1–M2 Ia-ab, ~3,600 K)
    description:
      'The reddish shoulder of Orion and one of the largest stars visible to the naked eye. Betelgeuse is a red supergiant: around 764× the Sun\'s radius — if you put it where the Sun is, it would swallow Mercury, Venus, Earth, Mars and reach out beyond Jupiter. It pulsates and changes brightness on timescales of months to years; in 2019–2020 it dimmed so dramatically ("the Great Dimming") that astronomers thought it might explode. It will eventually go supernova — possibly tomorrow, possibly in 100,000 years — and when it does, it will briefly outshine the full Moon in our sky. In 2024, direct imaging with Hubble finally revealed a long-suspected companion star ("Betelgeuse B" or "Siwarha") orbiting right inside its outer atmosphere. Its size is compressed in this view so you can navigate.',
    moons: [
      {
        id: 'betelgeuseB', name: 'Betelgeuse B', type: 'Star',
        radiusKm: 1600000,         // ~2.3 R☉ — a hot young sub-solar-mass star
        distanceKm: 299000000,     // ~2 AU — the actual orbital separation
        orbitRadii: 1.25,          // skims just above the supergiant's surface, as in reality
        orbitalDays: 2110,          // ~5.8-year binary orbit (Hubble, 2024)
        rotationHours: 72,
        tiltDeg: 0,
        color: 0xbcd4ff,            // hot blue-white
        description:
          'A long-suspected companion to Betelgeuse, finally imaged directly in 2024 by the Hubble Space Telescope. Nicknamed "Siwarha" ("her bracelet" in Arabic — Betelgeuse means "hand of the giant"), and sometimes "Betelbuddy". It is a hot young star of around 1.2 solar masses orbiting so close that it is actually inside the puffed-up outer atmosphere of its giant companion, taking about 5.8 years to go round. Astronomers think its tug on Betelgeuse\'s surface may be what drives the supergiant\'s famous 5.8-year brightness cycle.'
      }
    ]
  },
  {
    id: 'rigel',
    name: 'Rigel',
    type: 'Star',
    radiusKm: 54800000,    // ~79 R☉ — a blue supergiant
    distanceAU: 1200,      // nominal — really ~860 light-years away
    sceneDistanceOverride: 1020,
    eccentricity: 0,
    inclinationDeg: 0,
    orbitalDays: 1e9,      // effectively stationary — not actually in solar orbit
    rotationHours: 25 * 24, // estimated
    tiltDeg: 0,
    color: 0xaecbff,       // blue-white (spectral class B8 Ia, ~12,000 K)
    description:
      'The bright blue-white foot of Orion, about 860 light-years away, and usually the seventh-brightest star in our night sky. Rigel is a blue supergiant roughly 79× the Sun\'s radius and around 21× its mass, pouring out about 120,000 times the Sun\'s light. It burns its fuel so fast that it is only a few million years old and will end as a supernova. Rigel is really a system of at least four stars: the supergiant, plus a faint group of companions about 2,200 AU away. Its size and its companions\' orbits are compressed in this view.',
    moons: [
      {
        id: 'rigelB', name: 'Rigel B', type: 'Star',
        radiusKm: 2090000,         // ~3 R☉ (estimate)
        distanceKm: 329000000000,  // ~2,200 AU from Rigel
        orbitRadii: 3.0,
        orbitalDays: 9000000,      // roughly 25,000 years (very uncertain)
        rotationHours: 48,
        tiltDeg: 0,
        color: 0xc4d8ff,
        description:
          'A blue-white companion of Rigel, about 2,200 AU from the supergiant — over 50 times Pluto\'s distance from the Sun. It is 400 times fainter than Rigel and sits so close to its glare that it is hard to spot in small telescopes. Rigel B is itself a very tight pair of stars (Ba and Bb) circling each other every 10 days, shown here as one. An orbit around Rigel would take tens of thousands of years.'
      },
      {
        id: 'rigelC', name: 'Rigel C', type: 'Star',
        radiusKm: 1740000,         // ~2.5 R☉ (estimate)
        distanceKm: 329000000000,
        orbitRadii: 3.6,
        orbitalDays: 13000000,     // sped up for this view
        rotationHours: 48,
        tiltDeg: 0,
        color: 0xd4e2ff,
        description:
          'Another blue-white star in the Rigel system, slightly smaller than Rigel B. In reality Rigel C orbits Rigel B (the two are about 100 AU apart and take roughly 63 years to circle each other), and the pair together drift around Rigel. Here it is drawn on its own path around Rigel so you can tell the stars apart.'
      }
    ]
  },
  {
    id: 'uyScuti',
    name: 'UY Scuti',
    type: 'Star',
    radiusKm: 632970000,   // ~909 R☉ (recent estimate; older figures ran to ~1,700 R☉)
    distanceAU: 2000,      // nominal — really about 5,900 light-years away
    sceneDistanceOverride: 2350,
    eccentricity: 0,
    inclinationDeg: 0,
    orbitalDays: 1e9,      // effectively stationary — not actually in solar orbit
    rotationHours: 40 * 365.25 * 24, // unknown — very slow
    tiltDeg: 0,
    color: 0xff5a2e,       // deep red (spectral class M2–M4 Ia, ~3,500 K)
    description:
      'A red supergiant in the small constellation Scutum (the Shield), about 5,900 light-years away, and one of the largest stars ever measured. Recent estimates put it at roughly 900× the Sun\'s radius; earlier measurements suggested as much as 1,700×, which made it famous as "the biggest known star". Placed where the Sun is, its surface would reach out past Jupiter\'s orbit. Despite its vast size it holds only about 7–10 times the Sun\'s mass, so it is extremely thin and puffy, and it pulsates, changing brightness over about 740 days. It is too faint to see without a telescope because thick dust lies between us and it. Its size is compressed in this view so you can navigate.'
  },
  {
    id: 'vyCanisMajoris',
    name: 'VY Canis Majoris',
    type: 'Star',
    radiusKm: 988800000,   // ~1,420 R☉ — a red hypergiant
    distanceAU: 2500,      // nominal — really about 3,900 light-years away
    sceneDistanceOverride: 3250,
    eccentricity: 0,
    inclinationDeg: 0,
    orbitalDays: 1e9,      // effectively stationary — not actually in solar orbit
    rotationHours: 50 * 365.25 * 24, // unknown — very slow
    tiltDeg: 0,
    color: 0xff4a26,       // deep red (spectral class M3–M4, ~3,500 K)
    description:
      'A red hypergiant in the constellation Canis Major (the Great Dog), about 3,900 light-years away, and one of the largest and most luminous stars known in our galaxy. It is roughly 1,420× the Sun\'s radius: placed where the Sun is, its surface would reach out to around Saturn\'s orbit, and light would take about six hours to travel once around it. It shines some 270,000 times brighter than the Sun and is throwing off huge clouds of gas and dust in violent outbursts, which hide it in a messy nebula of its own making. It is near the end of its life and is expected to explode as a supernova or collapse into a black hole. Its size is compressed in this view so you can navigate.'
  },
  {
    id: 'stephenson218',
    name: 'Stephenson 2-18',
    type: 'Star',
    radiusKm: 1497000000,  // ~2,150 R☉ — the largest estimate for any known star (uncertain)
    distanceAU: 3000,      // nominal — really about 19,000 light-years away
    sceneDistanceOverride: 4550,
    eccentricity: 0,
    inclinationDeg: 0,
    orbitalDays: 1e9,      // effectively stationary — not actually in solar orbit
    rotationHours: 60 * 365.25 * 24, // unknown — very slow
    tiltDeg: 0,
    color: 0xff3d1f,       // deep red (spectral class ~M6, ~3,200 K)
    description:
      'Possibly the BIGGEST star ever found. Stephenson 2-18 is a red supergiant about 19,000 light-years away in the constellation Scutum, near a cluster of other giant stars. Its estimated radius is around 2,150× the Sun\'s — put it where the Sun is and its surface would stretch out past the orbit of Saturn. You could fit roughly 10 billion Suns inside it, and a beam of light would need nearly nine hours to go once around it. Astronomers are not certain of the figure: its distance is hard to measure, and the size is so extreme that it is bigger than theory says a star should be able to grow, so it may turn out to be smaller. Its size is compressed in this view so you can navigate.'
  },
  {
    id: 'ton618',
    name: 'TON 618',
    type: 'Ultramassive black hole',
    radiusKm: 195000000000, // event horizon ~1,300 AU for ~66 billion solar masses
    distanceAU: 5000,       // nominal — really about 10 billion light-years away
    sceneDistanceOverride: 8000,
    sceneRadiusOverride: 950, // bigger than every star here, but vastly shrunk from true scale
    eccentricity: 0,
    inclinationDeg: 0,
    orbitalDays: 1e9,       // effectively stationary — not actually in solar orbit
    rotationHours: 24 * 400,
    tiltDeg: 18,
    color: 0x000000,
    description:
      'One of the most massive black holes ever found: an "ultramassive" black hole of around 66 billion times the mass of the Sun (some newer estimates say about 40 billion). It sits at the heart of a quasar more than 10 billion light-years away, so we see it as it was when the Universe was young. The black part is the event horizon, the edge beyond which nothing, not even light, can escape; it is about 1,300 AU in radius, wide enough to swallow our whole Solar System more than thirty times over. The black hole itself gives off no light. The glow comes from a disc of gas spiralling in, heated to millions of degrees, which makes TON 618 shine as brightly as 140 trillion Suns. Hugely shrunk in this view: at true scale it would be hundreds of times wider than Stephenson 2-18.'
  },
  {
    id: 'sagittariusA',
    name: 'Sagittarius A*',
    type: 'Supermassive black hole',
    radiusKm: 12700000,     // event horizon — about 18 times the Sun's radius
    distanceAU: 600,        // nominal — really about 26,700 light-years away
    sceneDistanceOverride: 700,
    sceneRadiusOverride: 30, // on the same scale as the stars here
    eccentricity: 0,
    inclinationDeg: 0,
    orbitalDays: 1e9,       // effectively stationary — not actually in solar orbit
    rotationHours: 24 * 60,
    tiltDeg: 25,
    color: 0x000000,
    description:
      'The supermassive black hole at the very centre of our own galaxy, the Milky Way, about 26,700 light-years away in the direction of the constellation Sagittarius. Its name is said "Sagittarius A-star". It has the mass of about 4.3 million Suns squeezed into a region only about 18 times the Sun\'s width, so it is far smaller than giant stars like Rigel or Betelgeuse, and tiny next to TON 618, which is around 15,000 times heavier. Everything in the Milky Way, including our Sun, orbits around it; one lap takes the Sun about 230 million years. Astronomers proved it was there by watching stars whip around an invisible point, work that won the 2020 Nobel Prize, and in 2022 the Event Horizon Telescope took the first picture of its glowing ring.'
  },
  {
    id: 'v1400Centauri',
    name: 'V1400 Centauri',
    type: 'Star',
    radiusKm: 668000,       // ~0.96 R☉ — a little smaller than the Sun
    distanceAU: 700,        // nominal — really about 434 light-years away
    sceneDistanceOverride: 290,
    eccentricity: 0,
    inclinationDeg: 0,
    orbitalDays: 1e9,       // effectively stationary — not actually in solar orbit
    rotationHours: 3.2 * 24, // spins once every 3.2 days
    tiltDeg: 0,
    color: 0xffb070,        // orange (spectral class K5, ~4,400 K)
    description:
      'Also called J1407. A very young orange star about 434 light-years away in the constellation Centaurus. It is only around 16 million years old (the Sun is 4,600 million), a little smaller and lighter than the Sun, and still settling down, so it spins quickly, once every 3.2 days. In 2007 its light flickered and faded for 56 days as the giant ring system of J1407b, the "Super Saturn", passed in front of it. That long, complicated eclipse is how the rings were discovered.',
    moons: [
      {
        id: 'j1407b', name: 'J1407b', type: 'Ringed exoplanet',
        radiusKm: 75000,          // unknown — assumed roughly Jupiter-sized
        distanceKm: 583000000,    // ~3.9 AU (uncertain)
        orbitRadii: 5,
        sceneRadiusOverride: 1.2,
        orbitalDays: 4015,        // roughly 11 years (estimates range from 3.5 to 14)
        rotationHours: 12,
        tiltDeg: 22,
        color: 0xb08a5a,
        surface: 'jupiter',
        // Real rings reach ~90 million km; drawn at 6.5 planet-widths so they fit the view.
        rings: { innerKm: 130000, outerKm: 487500, color: 0xd8c4a0, opacity: 0.8 },
        description:
          'Nicknamed the "Super Saturn". In 2007 the young star V1400 Centauri, about 434 light-years away, flickered and dimmed for 56 days as something enormous passed in front of it. Astronomers worked out that it was a huge system of more than 30 rings around an unseen object, J1407b, thought to be a giant planet or brown dwarf many times heavier than Jupiter. The rings stretch about 90 million km from the centre, roughly 640 times wider than Saturn\'s; swapped for Saturn, they would look far bigger than the full Moon in our sky. A gap in the rings hints that a moon may be forming there. Newer studies suggest J1407b may not orbit that star at all but be drifting freely through space. Its rings are drawn much smaller than true scale here so they fit in view.'
      }
    ]
  },
  {
    id: 'kepler37',
    name: 'Kepler-37',
    type: 'Star',
    radiusKm: 548000,       // ~0.79 R☉ — a bit smaller than the Sun
    distanceAU: 650,        // nominal — really about 209 light-years away
    sceneDistanceOverride: 230,
    eccentricity: 0,
    inclinationDeg: 0,
    orbitalDays: 1e9,       // effectively stationary — not actually in solar orbit
    rotationHours: 29 * 24,
    tiltDeg: 0,
    color: 0xffdca8,        // yellow-orange (spectral class G8, ~5,400 K)
    description:
      'A quiet, Sun-like star about 209 light-years away in the constellation Lyra, a little smaller and cooler than our Sun and around 6 billion years old. NASA\'s Kepler space telescope watched it dim very slightly, over and over, as planets crossed in front of it. It has at least three planets, all packed closer to their star than Mercury is to the Sun. The innermost, Kepler-37b, is shown here.',
    moons: [
      {
        id: 'kepler37b', name: 'Kepler-37b', type: 'Exoplanet',
        radiusKm: 1930,           // ~0.3 Earth radii — only slightly bigger than our Moon
        distanceKm: 15000000,     // ~0.1 AU
        orbitRadii: 4,
        orbitalDays: 13.37,
        rotationHours: 13.37 * 24, // probably tidally locked
        tiltDeg: 0,
        color: 0x9a938a,
        surface: 'moon',
        description:
          'When it was announced in 2013 this was the smallest planet ever found around a star like the Sun: only slightly bigger than our Moon and smaller than Mercury. It whips around Kepler-37 every 13 days at a tenth of Earth\'s distance from the Sun, so its surface is baked to around 400 °C, hot enough to melt lead. It is almost certainly a bare, airless ball of rock, far too small and too hot to hold on to an atmosphere or water. Spotting something this tiny from 209 light-years away was a remarkable feat.'
      }
    ]
  },
  {
    id: 'pollux',
    name: 'Pollux',
    type: 'Star',
    radiusKm: 6267060,     // ~9 R☉ — an orange giant (class K0 III)
    distanceAU: 450,       // nominal — really ~34 light-years away
    sceneDistanceOverride: 520,
    eccentricity: 0,
    inclinationDeg: 0,
    orbitalDays: 1e9,      // effectively stationary — not actually in solar orbit
    rotationHours: 558 * 24, // ~558-day rotation
    tiltDeg: 0,
    color: 0xffb060,       // warm orange (K0 III, ~4,666 K)
    description:
      'The brightest star in the constellation Gemini, 34 light-years away. Pollux is a cooler orange giant (spectral class K0 III) — not a supergiant like Betelgeuse, but still about 9× the Sun\'s radius and twice its mass, having swelled up after exhausting the hydrogen in its core. It shines about 32× brighter than the Sun. In 2006 it became one of the first giant stars confirmed to host a planet: Pollux b (officially named Thestias), a gas giant more than twice Jupiter\'s mass that orbits it every 590 days.',
    moons: [
      {
        id: 'polluxB', name: 'Pollux b (Thestias)', type: 'Exoplanet',
        radiusKm: 78000,            // estimated ~1.1 R_Jup
        distanceKm: 245000000,      // ~1.64 AU
        orbitRadii: 2.4,
        orbitalDays: 589.6,
        rotationHours: 10,
        tiltDeg: 3,
        color: 0xcfa875,
        surface: 'jupiter',
        description:
          'A gas giant of at least 2.3 Jupiter masses orbiting Pollux every 589 days at 1.64 AU — about where Mars is around our Sun. Discovered in 2006 and formally named Thestias in 2014 (after Leda of Thestios, the mythological mother of Pollux). One of the first exoplanets confirmed around a giant star.'
      }
    ]
  },
  {
    id: 'proximaCentauri',
    name: 'Proxima Centauri',
    type: 'Star',
    radiusKm: 107280,      // 0.1542 R☉ — a tiny red dwarf
    distanceAU: 320,       // nominal — really 4.246 light-years away
    sceneDistanceOverride: 400,
    eccentricity: 0,
    inclinationDeg: 0,
    orbitalDays: 1e9,      // effectively stationary — not actually in solar orbit
    rotationHours: 82.6 * 24, // ~82.6-day rotation
    tiltDeg: 0,
    color: 0xff7044,       // deep red-orange (spectral class M5.5Ve, ~3,042 K)
    description:
      'The closest star to the Sun, 4.246 light-years away — part of the Alpha Centauri system in the southern constellation Centaurus. Proxima is a red dwarf: tiny (about 1/7 the Sun\'s width), cool (around 3,000 °C vs the Sun\'s 5,500 °C) and so faint you need a telescope to see it, even though it is our nearest stellar neighbour. It flares violently every few hours. Placed next to our Sun here for scale; in reality, if the Sun were a pen nib, Proxima would be nearly 29 km away. In 2016 astronomers discovered a planet orbiting it — Proxima b — shown here as its tiny companion.',
    moons: [
      {
        id: 'proximaB', name: 'Proxima b', type: 'Exoplanet',
        radiusKm: 7100,            // ~1.1 R⊕ estimate
        distanceKm: 7265000,       // scene-compressed; real semi-major axis 0.04856 AU
        orbitalDays: 11.186,
        rotationHours: 268,        // tidally locked ≈ orbital period
        tiltDeg: 0,
        color: 0x7a5a4a,
        surface: 'rocky',
        description:
          'An Earth-mass exoplanet discovered in 2016, orbiting Proxima Centauri once every 11.2 days. It sits in the star\'s "habitable zone" where liquid water could exist — but Proxima\'s frequent flares probably bathe it in deadly radiation. Likely tidally locked, with one face permanently baked by starlight and the other frozen in night. The closest known exoplanet to the Sun, and a prime target for the Breakthrough Starshot mission concept.'
      }
    ]
  },
  {
    id: 'cygnusX1',
    name: 'Cygnus X-1',
    type: 'Stellar black hole',
    radiusKm: 63,           // event horizon for ~21 solar masses
    distanceAU: 500,        // nominal — really about 7,200 light-years away
    sceneDistanceOverride: 460,
    sceneRadiusOverride: 1.5, // hugely enlarged so it can be seen at all
    discColor: 0x8fbcff,     // blue-white: the hottest kind of disc, shining in X-rays
    glowColor: 0x4f7fe0,
    jets: { length: 6, color: 0x9fc4ff },
    eccentricity: 0,
    inclinationDeg: 0,
    orbitalDays: 1e9,       // effectively stationary — not actually in solar orbit
    rotationHours: 2,
    tiltDeg: 20,
    color: 0x000000,
    description:
      'A stellar black hole: the kind made when a very big star runs out of fuel and its core collapses. Cygnus X-1 was the first black hole ever identified, in the early 1970s, because it gives off powerful X-rays. It has about 21 times the mass of the Sun crushed into a ball only about 126 km across, small enough to fit inside a big city region, and it spins hundreds of times every second. It is locked in a 5.6-day orbit with a huge blue star, and gas pulled off that star swirls into a hot disc around the black hole, which is where the X-rays come from. Because it is so small, its disc is far hotter than the discs around giant black holes, so it is shown blue-white here, with the stream of gas from its star and the twin jets it shoots out from its poles. Stephen Hawking famously bet that it was not a black hole, and lost. It is drawn far bigger than true scale here: really it would be an invisible speck next to its star.',
    moons: [
      {
        id: 'hde226868', name: 'HDE 226868', type: 'Star',
        radiusKm: 15600000,       // ~22 R☉ blue supergiant
        sceneRadiusOverride: 9,
        gasStream: 0x9fc4ff,
        distanceKm: 30000000,     // ~0.2 AU
        orbitRadii: 14,
        orbitalDays: 5.6,
        rotationHours: 5.6 * 24,
        tiltDeg: 0,
        color: 0xa8c4ff,
        description:
          'The blue supergiant star that shares an orbit with the black hole Cygnus X-1. It is about 22 times as wide as the Sun, around 40 times as heavy and hundreds of thousands of times brighter. The two circle each other every 5.6 days at only a fifth of the distance between Earth and the Sun. A strong wind of gas streams off the star, and some of it is caught by the black hole. One day this star will probably collapse into a black hole too.'
      }
    ]
  },
  {
    id: 'hlx1',
    name: 'HLX-1',
    type: 'Intermediate black hole',
    radiusKm: 59000,        // event horizon for ~20,000 solar masses — about Saturn-sized
    distanceAU: 650,        // nominal — really about 290 million light-years away
    sceneDistanceOverride: 610,
    sceneRadiusOverride: 8,
    eccentricity: 0,
    inclinationDeg: 0,
    orbitalDays: 1e9,       // effectively stationary — not actually in solar orbit
    rotationHours: 24,
    tiltDeg: 30,
    color: 0x000000,
    description:
      'An intermediate-mass black hole: the rare "middle size", much heavier than a stellar black hole but far lighter than the giants at the centres of galaxies. HLX-1 is the best candidate found so far. It sits on the edge of a galaxy called ESO 243-49, about 290 million light-years away, and is thought to have roughly 20,000 times the mass of the Sun, which would make its event horizon about the size of Saturn. Its name means "Hyper-Luminous X-ray source 1", because it blazes in X-rays when gas falls in. Astronomers are very interested in black holes like this because they may be the seeds that grew into supermassive ones. Its exact mass is still uncertain.'
  },
  {
    id: 'm87star',
    name: 'M87*',
    type: 'Supermassive black hole',
    radiusKm: 19200000000,  // event horizon ~128 AU for ~6.5 billion solar masses
    distanceAU: 9000,       // nominal — really about 55 million light-years away
    sceneDistanceOverride: 13500,
    sceneRadiusOverride: 420, // shrunk; really about 1,500 times wider than Sagittarius A*
    eccentricity: 0,
    inclinationDeg: 0,
    orbitalDays: 1e9,       // effectively stationary — not actually in solar orbit
    rotationHours: 24 * 200,
    tiltDeg: 17,
    color: 0x000000,
    description:
      'The first black hole ever photographed. In 2019 the Event Horizon Telescope, a network of radio dishes spread across the whole Earth, showed its dark shadow inside a glowing orange ring. It lies at the centre of the giant galaxy Messier 87, about 55 million light-years away, and has around 6.5 billion times the mass of the Sun, some 1,500 times heavier than Sagittarius A* in our own galaxy. Its event horizon is about 128 AU in radius, bigger than the whole orbit of Pluto. It also fires out a jet of particles at nearly the speed of light that stretches for thousands of light-years. Shrunk a great deal in this view.'
  },
  {
    id: 'wasp121',
    name: 'WASP-121',
    type: 'Star',
    radiusKm: 1017000,      // ~1.46 R☉
    distanceAU: 200,        // nominal — really about 860 light-years away
    sceneDistanceOverride: 180,
    eccentricity: 0,
    inclinationDeg: 0,
    orbitalDays: 1e9,       // effectively stationary — not actually in solar orbit
    rotationHours: 26,
    tiltDeg: 0,
    color: 0xfff1d6,        // yellow-white (spectral class F6, ~6,500 K)
    description:
      'A yellow-white star about 860 light-years away in the constellation Puppis, around one and a half times as wide as the Sun and a bit hotter. Its official name is Dilmun. It is famous for the scorching planet that skims around it, WASP-121b.',
    moons: [
      {
        id: 'wasp121b', name: 'WASP-121b', type: 'Ultra-hot Jupiter',
        radiusKm: 125000,         // ~1.75 Jupiter radii
        sceneRadiusOverride: 1.3,
        distanceKm: 3800000,      // 0.025 AU — about 2.6 star-widths from the star's centre
        orbitRadii: 2.7,
        orbitalDays: 1.27,
        rotationHours: 1.27 * 24, // tidally locked: one side always faces the star
        tiltDeg: 0,
        color: 0xff6a20,
        surface: 'lava',
        fiery: true,
        description:
          'An "ultra-hot Jupiter", also called Tylos: a gas giant bigger than Jupiter that orbits so close to its star that a year lasts just 30 hours. The side facing the star reaches about 2,500 °C (roughly 4,500 °F), hot enough to turn iron and magnesium into gas, and those metals are streaming off into space in a tail. The star\'s pull also stretches the planet into a slightly egg-like shape, and on the cooler night side it may rain liquid rubies and sapphires. It is not truly on fire, since there is no oxygen to burn; it simply glows red-hot, and the flames here are drawn to show that. It is one of the hottest planets known, though the record belongs to KELT-9b at about 4,300 °C.'
      }
    ]
  },
  {
    id: 'kepler452',
    name: 'Kepler-452',
    type: 'Star',
    radiusKm: 773000,       // ~1.11 R☉
    distanceAU: 300,        // nominal — really about 1,800 light-years away
    sceneDistanceOverride: 260,
    eccentricity: 0,
    inclinationDeg: 0,
    orbitalDays: 1e9,       // effectively stationary — not actually in solar orbit
    rotationHours: 24 * 20,
    tiltDeg: 0,
    color: 0xfff0c8,        // yellow, almost the same colour as the Sun (class G2)
    description:
      'A yellow star about 1,800 light-years away in the constellation Cygnus, and very nearly a twin of our Sun: the same type, almost the same temperature, just 11% wider and about 20% brighter. It is older, though, at around 6 billion years against the Sun\'s 4.6 billion. Its planet Kepler-452b was found by NASA\'s Kepler space telescope in 2015.',
    moons: [
      {
        id: 'kepler452b', name: 'Kepler-452b', type: 'Super-Earth exoplanet',
        radiusKm: 10400,          // ~1.63 Earth radii
        sceneRadiusOverride: 1.0,
        distanceKm: 157000000,    // 1.05 AU
        orbitRadii: 4.5,
        orbitalDays: 384.8,
        rotationHours: 30,        // unknown — a guess for the model
        tiltDeg: 0,
        color: 0x3a6ea8,
        surface: 'earth',
        cityLights: true,
        description:
          'Nicknamed "Earth 2.0" and "Earth\'s older cousin". It was the first near-Earth-sized planet found in the habitable zone of a star like the Sun, the region where it is neither too hot nor too cold for liquid water. Its year is 385 days, only 20 days longer than ours. It is about 60% wider than Earth, a "super-Earth", so if it is rocky its gravity would be roughly twice as strong. Nobody knows what it really looks like: it is too far away to see any surface, and it may even be a small gassy world. The oceans, continents and city lights on the night side here are pure imagination, showing what it might be like if somebody lived there. No sign of life has been found.'
      }
    ]
  },
  {
    id: 'l9859',
    name: 'L 98-59',
    type: 'Star',
    radiusKm: 211000,       // ~0.30 R☉ red dwarf
    distanceAU: 250,        // nominal — really about 35 light-years away
    sceneDistanceOverride: 205,
    eccentricity: 0,
    inclinationDeg: 0,
    orbitalDays: 1e9,       // effectively stationary — not actually in solar orbit
    rotationHours: 24 * 80,
    tiltDeg: 0,
    color: 0xff8a5a,        // cool red dwarf (class M3, ~3,400 K)
    description:
      'A small, cool red dwarf star about 35 light-years away in the southern constellation Volans, the Flying Fish. It is less than a third as wide as the Sun and gives off only about 1% of its light. Five planets are known around it, named b, c, d, e and f, all packed in closer than Mercury is to our Sun. Three were found by NASA\'s TESS space telescope in 2019 when they passed in front of the star, and two more by the wobble they give it. Being so close to us, it is one of the best systems for studying small planets.',
    moons: [
      {
        id: 'l9859b', name: 'L 98-59 b', type: 'Exoplanet',
        radiusKm: 5350,
        sceneRadiusOverride: 0.2,
        distanceKm: 3340000,
        orbitRadii: 3,
        orbitalDays: 2.253,
        rotationHours: 2.253 * 24, // probably tidally locked
        tiltDeg: 0,
        color: 0xb0623a,
        surface: 'mars',
        description:
          'The innermost planet and the smallest of the family: about 85% as wide as Earth and less than half as heavy, similar to Venus cut in half. Its year lasts just two and a quarter days. It is squeezed and stretched by its star and its neighbours, which probably heats its insides and may make it one of the most volcanic worlds known, a bit like Jupiter\'s moon Io. The James Webb telescope has found hints of a thin atmosphere containing sulphur dioxide, a gas that volcanoes give off. That result is not yet certain.'
      },
      {
        id: 'l9859c', name: 'L 98-59 c', type: 'Exoplanet',
        radiusKm: 8480,
        sceneRadiusOverride: 0.3,
        distanceKm: 5070000,
        orbitRadii: 4.2,
        orbitalDays: 3.691,
        rotationHours: 3.691 * 24, // probably tidally locked
        tiltDeg: 0,
        color: 0x9a8f84,
        surface: 'rocky',
        description:
          'The second planet: a rocky super-Earth about a third wider than Earth and roughly twice as heavy, with a year of 3.7 days. It is very hot, far too hot for oceans, and is thought to be a bare, baked world of rock.'
      },
      {
        id: 'l9859d', name: 'L 98-59 d', type: 'Exoplanet',
        radiusKm: 10390,
        sceneRadiusOverride: 0.33,
        distanceKm: 7390000,
        orbitRadii: 5.6,
        orbitalDays: 7.451,
        rotationHours: 7.451 * 24, // probably tidally locked
        tiltDeg: 0,
        color: 0x4a78c8,
        surface: 'neptune',
        description:
          'The third planet, about 1.6 times as wide as Earth but surprisingly light for its size. That means it cannot be solid rock all the way through: it may be up to a third water, or wrapped in a thick, steamy atmosphere. Its year lasts seven and a half days. It is drawn as a blue water world here, which is a guess.'
      },
      {
        id: 'l9859e', name: 'L 98-59 e', type: 'Exoplanet',
        radiusKm: 8900,
        sceneRadiusOverride: 0.34,
        distanceKm: 10650000,
        orbitRadii: 7.2,
        orbitalDays: 12.83,
        rotationHours: 12.83 * 24, // probably tidally locked
        tiltDeg: 0,
        color: 0xd8c090,
        surface: 'venusian',
        description:
          'The fourth planet, weighing at least 2.8 times as much as Earth, with a year of nearly 13 days. It never passes in front of its star from our point of view, so it was found only by the tiny wobble its gravity gives the star. That means nobody has measured its size or knows what it is made of. It is probably too hot for liquid water, a bit like Venus, which is how it is drawn here.'
      },
      {
        id: 'l9859f', name: 'L 98-59 f', type: 'Exoplanet',
        radiusKm: 8900,
        sceneRadiusOverride: 0.36,
        distanceKm: 15700000,
        orbitRadii: 9,
        orbitalDays: 23.07,
        rotationHours: 23.07 * 24, // probably tidally locked
        tiltDeg: 0,
        color: 0x3a6ea8,
        surface: 'earth',
        description:
          'The fifth and outermost planet, confirmed in 2025. It weighs at least 2.8 times as much as Earth and its year lasts 23 days. Although it is far closer to its star than Mercury is to the Sun, the star is so dim that planet f gets about as much warmth as Earth does, which puts it in the habitable zone where liquid water might exist. Like planet e, it never crosses the face of its star, so its size and what it is made of are unknown. The oceans and land shown here are imagined.'
      }
    ]
  },
  {
    id: 'kelt9',
    name: 'KELT-9',
    type: 'Star',
    radiusKm: 1643000,      // ~2.36 R☉
    distanceAU: 320,        // nominal — really about 670 light-years away
    sceneDistanceOverride: 320,
    eccentricity: 0,
    inclinationDeg: 0,
    orbitalDays: 1e9,       // effectively stationary — not actually in solar orbit
    rotationHours: 16,
    tiltDeg: 0,
    color: 0xaac4ff,        // blue-white, about 10,000 °C — nearly twice as hot as the Sun
    description:
      'A blazing blue-white star about 670 light-years away in the constellation Cygnus, the Swan. It is more than twice as wide as the Sun and, at around 10,000 °C, almost twice as hot. It spins so fast, once every 16 hours, that it bulges at the middle. It pours out fierce ultraviolet light onto its planet KELT-9b, the hottest planet ever found.',
    moons: [
      {
        id: 'kelt9b', name: 'KELT-9b', type: 'Ultra-hot Jupiter',
        radiusKm: 135000,         // ~1.9 Jupiter radii
        sceneRadiusOverride: 1.4,
        distanceKm: 5200000,      // 0.035 AU
        orbitRadii: 2.7,
        orbitalDays: 1.48,
        rotationHours: 1.48 * 24, // tidally locked: one side always faces the star
        tiltDeg: 0,
        color: 0xff8a30,
        surface: 'lava',
        fiery: true,
        description:
          'The hottest planet ever discovered. Its day side reaches about 4,300 °C, which is hotter than most stars, including red dwarfs like Proxima Centauri. It is a gas giant nearly twice as wide as Jupiter and almost three times as heavy, and it races around its star in just a day and a half. Unusually, it loops over the star\'s poles instead of around its middle. It is so hot that molecules are ripped apart, and iron and titanium float in its air as gas. The star\'s glare is boiling the planet away, leaving a glowing tail behind it. It is not really on fire, as there is no oxygen to burn; it simply glows white-hot, and the flames here are drawn to show that.'
      }
    ]
  },
  {
    id: 'hd20794',
    name: 'HD 20794',
    type: 'Star',
    radiusKm: 640000,       // ~0.92 R☉
    distanceAU: 430,        // nominal — really about 20 light-years away
    sceneDistanceOverride: 430,
    eccentricity: 0,
    inclinationDeg: 0,
    orbitalDays: 1e9,       // effectively stationary — not actually in solar orbit
    rotationHours: 24 * 35,
    tiltDeg: 0,
    color: 0xffe9b8,        // yellow, a little cooler than the Sun (class G6)
    description:
      'Also called 82 Eridani, this is a yellow star much like our Sun, just a little smaller and cooler, and one of our closest neighbours at only about 20 light-years away. It can be seen without a telescope from the southern half of the world, in the constellation Eridanus, the River. Three planets have been found around it, all heavier than Earth. The outermost, HD 20794 d, was confirmed in 2025 and spends part of its year in the habitable zone.',
    moons: [
      {
        id: 'hd20794b', name: 'HD 20794 b', type: 'Exoplanet',
        radiusKm: 8300,           // size not measured — an estimate from its mass
        sceneRadiusOverride: 0.5,
        distanceKm: 19000000,     // ~0.13 AU
        orbitRadii: 3,
        orbitalDays: 18.3,
        rotationHours: 18.3 * 24,
        tiltDeg: 0,
        color: 0xa8866a,
        surface: 'rocky',
        description:
          'The innermost planet, at least twice as heavy as Earth, with a year of just 18 days. It is far too close to its star for liquid water and is probably a hot, bare, rocky world. It has never been seen crossing its star, so its true size is not known.'
      },
      {
        id: 'hd20794c', name: 'HD 20794 c', type: 'Exoplanet',
        radiusKm: 9000,           // estimate
        sceneRadiusOverride: 0.55,
        distanceKm: 54000000,     // ~0.36 AU
        orbitRadii: 4.6,
        orbitalDays: 89.7,
        rotationHours: 60,
        tiltDeg: 0,
        color: 0xd8c090,
        surface: 'venusian',
        description:
          'The middle planet, around three times as heavy as Earth, with a year of about 90 days. It gets several times more heat than Earth does, so it is probably a scorched world, perhaps a bit like Venus, which is how it is drawn here. Its size and what it is made of are not known.'
      },
      {
        id: 'hd20794d', name: 'HD 20794 d', type: 'Super-Earth exoplanet',
        radiusKm: 12000,          // estimate — never measured
        sceneRadiusOverride: 1.1,
        distanceKm: 203000000,    // 1.36 AU on average
        orbitRadii: 6.6,
        orbitalDays: 647.6,
        rotationHours: 28,        // unknown — a guess for the model
        tiltDeg: 0,
        color: 0x3a6ea8,
        surface: 'earth',
        cityLights: true,
        description:
          'A super-Earth at least six times as heavy as our planet, confirmed in 2025 after more than twenty years of watching its star wobble. Its year lasts 648 days. Its orbit is a stretched oval, not a circle: at its closest it is nearer to its star than Venus is to the Sun, and at its farthest it is out past where Mars would be. That means it swings in and out of the habitable zone, so any water might freeze and thaw with the seasons. Because it is so close to us, it is one of the best places for future telescopes to look for signs of life. Nobody knows what it looks like: the oceans, land and city lights here are imagined, and it may even be a small gassy world. No life has been found.'
      }
    ]
  },
  {
    id: 'phoenixA',
    name: 'Phoenix A*',
    type: 'Ultramassive black hole',
    radiusKm: 295000000000, // event horizon ~1,970 AU for ~100 billion solar masses
    distanceAU: 12000,      // nominal — really about 8.5 billion light-years away
    sceneDistanceOverride: 20000,
    sceneRadiusOverride: 1300, // the biggest thing here, but still vastly shrunk from true scale
    eccentricity: 0,
    inclinationDeg: 0,
    orbitalDays: 1e9,       // effectively stationary — not actually in solar orbit
    rotationHours: 24 * 500,
    tiltDeg: 14,
    color: 0x000000,
    description:
      'Possibly the biggest black hole known. Its name is said "Phoenix A-star". It sits at the centre of the Phoenix Cluster, a huge group of galaxies about 8.5 billion light-years away in the constellation Phoenix, and is thought to have around 100 billion times the mass of the Sun, even more than TON 618. If that is right, its event horizon is nearly 600 billion km across, about fifty times wider than the orbit of Pluto, and light would take about ten weeks to go once around it. The number is an estimate worked out from the galaxy around it, not a direct measurement, so the true mass could be quite different. The galaxy it lives in is also unusual: it is making hundreds of new stars every year. Hugely shrunk in this view.'
  },
  {
    id: 'gaiaBH1',
    name: 'Gaia BH1',
    type: 'Stellar black hole',
    radiusKm: 28,           // event horizon for ~9.6 solar masses
    distanceAU: 560,        // nominal — really about 1,560 light-years away
    sceneDistanceOverride: 560,
    sceneRadiusOverride: 1.5, // hugely enlarged so it can be seen at all
    dormant: true,          // nothing is falling in, so it has no glowing disc
    eccentricity: 0,
    inclinationDeg: 0,
    orbitalDays: 1e9,       // effectively stationary — not actually in solar orbit
    rotationHours: 4,
    tiltDeg: 10,
    color: 0x000000,
    description:
      'The closest black hole to Earth that we know of, about 1,560 light-years away in the constellation Ophiuchus. It was found in 2022 by the Gaia space telescope, which spotted a Sun-like star being swung around by something heavy and invisible. That something is a black hole of nearly 10 times the Sun\'s mass, squeezed into a ball only about 56 km across. Unlike Cygnus X-1 it is "dormant": its star is too far away to lose any gas to it, so there is no glowing disc and no X-rays, and it is truly black. That is why it stayed hidden for so long. Astronomers think the galaxy holds millions more like it. It is drawn far bigger than true scale here, with a faint ring of bent starlight so you can find it.',
    moons: [
      {
        id: 'gaiaBH1star', name: 'Gaia BH1 companion star', type: 'Star',
        radiusKm: 690000,         // ~0.99 R☉ — almost a twin of the Sun
        distanceKm: 209000000,    // ~1.4 AU
        orbitRadii: 10,
        orbitalDays: 185.6,
        rotationHours: 24 * 25,
        tiltDeg: 0,
        color: 0xffedc0,
        description:
          'A star almost exactly like our Sun that circles the black hole Gaia BH1 every 186 days, at about the distance Mars is from the Sun. It is perfectly healthy and far enough away to be safe: the black hole is not feeding on it. The way this star wobbles as it orbits is the only reason we know the black hole is there.'
      }
    ]
  },
  {
    id: 'theia',
    name: 'Theia',
    type: 'Hypothetical planet',
    radiusKm: 3390,          // thought to have been about the size of Mars
    distanceAU: 1.0,
    eccentricity: 0.0167,
    orbitalDays: 365.25,
    coOrbit: { with: 'earth', aheadDeg: 60 }, // shares Earth's orbit, 60° ahead (the L4 point)
    rotationHours: 12,
    tiltDeg: 10,
    color: 0xa8674a,
    surface: 'rocky',
    description:
      'A lost planet. Scientists think that about 4.5 billion years ago a world roughly the size of Mars shared Earth\'s orbit, travelling a little way ahead of the young Earth. Eventually it drifted, and the two smashed together in the biggest crash our planet has ever had. Most of Theia melted into the Earth, and the rock that was blasted into space clumped together to make the Moon. So Theia does not exist any more: it is shown here where it may have been before the crash, on the same path as Earth and going round the Sun in the same year. Nobody has ever seen it. The idea comes from Moon rocks, which are made of almost the same stuff as Earth, and some scientists think two huge blobs deep inside the Earth are leftover pieces of Theia. It is named after the mother of the Moon goddess in Greek myths.'
  },
  {
    id: 'ammonite',
    name: 'Ammonite (2023 KQ14)',
    type: 'Extreme TNO',
    radiusKm: 150,          // roughly 220–380 km across; not well known
    distanceAU: 252,        // semi-major axis
    eccentricity: 0.74,
    inclinationDeg: 11,
    orbitalDays: 1461000,   // ~4,000 years
    rotationHours: 10,      // unknown — a guess
    tiltDeg: 0,
    color: 0x7a3f3a,        // dark reddish-brown, as in the picture
    tint: 0xa8605a,
    surface: 'icy',
    description:
      'A small frozen world far beyond Pluto, nicknamed Ammonite after the spiral fossil shells, because it was found by a telescope project called FOSSIL. Its proper name is 2023 KQ14. It was first spotted in 2023 by the Subaru Telescope in Hawaii and announced in 2025. Ammonite is a "sednoid", like Sedna and 2012 VP113: it never comes closer to the Sun than about 66 times Earth\'s distance, swings out to more than 430 times, and takes about 4,000 years to go round once. It is thought to be somewhere between 220 and 380 km across. Its orbit points a different way from the other sednoids, which makes it a bit harder to believe in Planet Nine. Its colour here is a guess, as it has only ever been seen as a faint dot.'
  },
];

// Convenience flat list
export function allBodies() {
  const list = [SUN];
  for (const p of PLANETS) {
    list.push(p);
    if (p.moons) list.push(...p.moons.map(m => ({ ...m, parent: p.id, type: m.type || 'Moon' })));
  }
  for (const d of DWARF_PLANETS) {
    list.push(d);
    if (d.moons) list.push(...d.moons.map(m => ({ ...m, parent: d.id, type: m.type || 'Moon' })));
  }
  return list;
}
