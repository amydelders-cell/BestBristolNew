// Procedural canvas-based textures so the project is fully self-contained.
// No external image dependencies — every body is generated from value noise + colour ramps.

import * as THREE from 'three';

// --- Deterministic noise -----------------------------------------------------

function mulberry32(seed) {
  let s = seed >>> 0;
  return function () {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function makeValueNoise(seed) {
  const rand = mulberry32(seed);
  const size = 256;
  const grid = new Float32Array(size * size);
  for (let i = 0; i < grid.length; i++) grid[i] = rand();

  function smooth(t) { return t * t * (3 - 2 * t); }

  function sample(x, y) {
    x = ((x % size) + size) % size;
    y = ((y % size) + size) % size;
    const x0 = Math.floor(x), y0 = Math.floor(y);
    const x1 = (x0 + 1) % size, y1 = (y0 + 1) % size;
    const sx = smooth(x - x0), sy = smooth(y - y0);
    const a = grid[y0 * size + x0];
    const b = grid[y0 * size + x1];
    const c = grid[y1 * size + x0];
    const d = grid[y1 * size + x1];
    return (a * (1 - sx) + b * sx) * (1 - sy) + (c * (1 - sx) + d * sx) * sy;
  }

  return function fbm(x, y, octaves = 5, lacunarity = 2.0, gain = 0.5) {
    let amp = 1, freq = 1, sum = 0, norm = 0;
    for (let o = 0; o < octaves; o++) {
      sum += amp * sample(x * freq, y * freq);
      norm += amp;
      amp *= gain;
      freq *= lacunarity;
    }
    return sum / norm;
  };
}

// --- Colour helpers ----------------------------------------------------------

function hex(c) {
  return [(c >> 16) & 255, (c >> 8) & 255, c & 255];
}
function lerp(a, b, t) { return a + (b - a) * t; }
function lerpColor(a, b, t) {
  const ca = hex(a), cb = hex(b);
  return [lerp(ca[0], cb[0], t), lerp(ca[1], cb[1], t), lerp(ca[2], cb[2], t)];
}
function ramp(stops, t) {
  // stops: [[t, color], ...] sorted
  for (let i = 0; i < stops.length - 1; i++) {
    const [t0, c0] = stops[i], [t1, c1] = stops[i + 1];
    if (t <= t1) {
      const k = (t - t0) / Math.max(1e-6, t1 - t0);
      return lerpColor(c0, c1, Math.max(0, Math.min(1, k)));
    }
  }
  return hex(stops[stops.length - 1][1]);
}

// --- Texture builder ---------------------------------------------------------

function makeCanvas(w = 512, h = 256) {
  const cv = document.createElement('canvas');
  cv.width = w; cv.height = h;
  return cv;
}

function paint(canvas, colorAt) {
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(canvas.width, canvas.height);
  const w = canvas.width, h = canvas.height;
  for (let y = 0; y < h; y++) {
    const v = y / h; // 0 north pole .. 1 south pole
    const lat = (v - 0.5) * Math.PI; // -pi/2 .. pi/2
    for (let x = 0; x < w; x++) {
      const u = x / w; // 0..1 longitude
      const lon = u * Math.PI * 2;
      const c = colorAt(u, v, lon, lat);
      const i = (y * w + x) * 4;
      img.data[i] = c[0];
      img.data[i + 1] = c[1];
      img.data[i + 2] = c[2];
      img.data[i + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
}

function toTexture(canvas) {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  return tex;
}

// Seamless 3D value noise sampled on the unit sphere: no seam, no polar pinch.
const LAT = 64;
const lattice = (() => {
  const rand = mulberry32(90210);
  const g = new Float32Array(LAT * LAT * LAT);
  for (let i = 0; i < g.length; i++) g[i] = rand();
  return g;
})();

function noise3(x, y, z) {
  const xf = Math.floor(x), yf = Math.floor(y), zf = Math.floor(z);
  let tx = x - xf, ty = y - yf, tz = z - zf;
  tx = tx * tx * (3 - 2 * tx); ty = ty * ty * (3 - 2 * ty); tz = tz * tz * (3 - 2 * tz);
  const x0 = xf & 63, y0 = yf & 63, z0 = zf & 63;
  const x1 = (x0 + 1) & 63, y1 = (y0 + 1) & 63, z1 = (z0 + 1) & 63;
  const a = (z0 * LAT + y0) * LAT, b = (z0 * LAT + y1) * LAT;
  const c = (z1 * LAT + y0) * LAT, d = (z1 * LAT + y1) * LAT;
  const g = lattice;
  const p0 = g[a + x0] + (g[a + x1] - g[a + x0]) * tx;
  const p1 = g[b + x0] + (g[b + x1] - g[b + x0]) * tx;
  const p2 = g[c + x0] + (g[c + x1] - g[c + x0]) * tx;
  const p3 = g[d + x0] + (g[d + x1] - g[d + x0]) * tx;
  const q0 = p0 + (p1 - p0) * ty, q1 = p2 + (p3 - p2) * ty;
  return q0 + (q1 - q0) * tz;
}

function fbm3(x, y, z, octaves) {
  let amp = 1, sum = 0, norm = 0;
  for (let o = 0; o < octaves; o++) {
    sum += amp * noise3(x, y, z);
    norm += amp;
    amp *= 0.5;
    x = x * 2.03 + 11.7; y = y * 2.03 + 5.3; z = z * 2.03 + 23.1;
  }
  return sum / norm;
}

function clamp01(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
function mix3(c, t, k) {
  return [c[0] + (t[0] - c[0]) * k, c[1] + (t[1] - c[1]) * k, c[2] + (t[2] - c[2]) * k];
}
function shade(c, f) { return [c[0] * f, c[1] * f, c[2] * f]; }

// Per-body sampler. freq = roughly how many features span the globe;
// sz stretches the noise along latitude (used for gas-giant streaks).
function sphereSampler(seed) {
  const r = mulberry32(seed);
  const ox = r() * 40, oy = r() * 40, oz = r() * 40;
  return function (lon, lat, freq, octaves = 5, layer = 0, sz = 1) {
    const cl = Math.cos(lat);
    const n = fbm3(
      cl * Math.cos(lon) * freq + ox + layer * 13.1,
      cl * Math.sin(lon) * freq + oy + layer * 7.7,
      Math.sin(lat) * freq * sz + oz + layer * 3.3,
      octaves
    );
    return clamp01((n - 0.5) * 2.1 + 0.5);
  };
}

function makeCraters(seed, count, maxR, latRange = Math.PI) {
  const rand = mulberry32(seed + 7);
  const list = [];
  for (let i = 0; i < count; i++) {
    const lon = rand() * Math.PI * 2;
    const lat = Math.asin((rand() * 2 - 1) * Math.sin(latRange / 2));
    const r = 0.012 + Math.pow(rand(), 3.5) * maxR;
    list.push({
      x: Math.cos(lat) * Math.cos(lon), y: Math.cos(lat) * Math.sin(lon), z: Math.sin(lat),
      r, cosOuter: Math.cos(r * 1.25)
    });
  }
  return list;
}

// Returns [floor darkening 0..1, rim brightening 0..1] for a surface point.
function craterAt(craters, lon, lat) {
  const cl = Math.cos(lat);
  const x = cl * Math.cos(lon), y = cl * Math.sin(lon), z = Math.sin(lat);
  let floor = 0, rim = 0;
  for (let i = 0; i < craters.length; i++) {
    const cr = craters[i];
    const dot = x * cr.x + y * cr.y + z * cr.z;
    if (dot < cr.cosOuter) continue;
    const t = Math.acos(Math.min(1, dot)) / cr.r;
    if (t < 0.82) floor = Math.max(floor, 0.35 + 0.3 * t);
    else if (t < 1.25) rim = Math.max(rim, 1 - Math.abs(t - 1.0) / 0.25);
  }
  return [floor, rim];
}

// --- Surface generators ------------------------------------------------------

const PALETTES = {
  rocky: {
    base: [[0, 0x4c4034], [0.4, 0x7f6c56], [0.7, 0xa38f6e], [1, 0xc9b093]],
    crater: 0x2a2218
  },
  moon: {
    base: [[0, 0x4f4d49], [0.45, 0x8c8a86], [0.75, 0xb8b6b1], [1, 0xdedcd6]],
    crater: 0x2a2825
  },
  mars: {
    base: [[0, 0x5b1d0a], [0.4, 0xa83a16], [0.7, 0xc1440e], [0.95, 0xd87a45], [1, 0xeae3d6]]
  },
  venusian: {
    base: [[0, 0xb38050], [0.5, 0xd6a26a], [1, 0xefcfa3]]
  },
  earth: {
    sea: [[0, 0x0a2342], [0.5, 0x12468f], [1, 0x2c7be5]],
    land: [[0, 0x274d1b], [0.4, 0x4f7a2b], [0.7, 0x9c8a4d], [1, 0xd9c89a]],
    ice: 0xf0f4ff
  },
  jupiter: {
    bands: [
      0xc6a979, 0x8e6a44, 0xd8b88a, 0xb9905d, 0xf0d6a8,
      0x9e6e3a, 0xd0a878, 0xa57c4d, 0xe8caa0
    ],
    spot: 0xb24a2a
  },
  saturn: {
    bands: [0xead6a8, 0xd5be8a, 0xf2dfb1, 0xc6a974, 0xeed6a0, 0xd8c08a, 0xf2e0b4]
  },
  uranus: {
    bands: [0x9fdfe5, 0xbce8ec, 0xa9dde1, 0xc4eef0]
  },
  neptune: {
    bands: [0x2447a8, 0x3a64d8, 0x4a7be0, 0x2f56c8, 0x5a8be8],
    spot: 0x152a78
  },
  pluto: {
    base: [[0, 0x6d4f3a], [0.4, 0xb38e6e], [0.7, 0xd9bd9b], [1, 0xf0dfc6]],
    heart: 0xf6e3c8
  },
  icy: {
    base: [[0, 0x6e6e74], [0.4, 0xa8a9ad], [0.7, 0xcdced0], [1, 0xeaeaea]]
  },
  enceladus: {
    base: [[0, 0xdfe6ec], [0.4, 0xeef2f5], [0.7, 0xf6f8fa], [1, 0xffffff]],
    crack: 0x6a7d8c,
    tigerStripe: 0x3a5468
  },
  arrokoth: {
    base: [[0, 0x5a1a10], [0.4, 0x8e331e], [0.7, 0xb8542e], [1, 0xd47a4a]],
    bright: 0xe8a070
  },
  sun: {} // shader, no texture
};

function generateRocky(seed, palette = PALETTES.rocky, w = 384, opts = {}) {
  const cv = makeCanvas(w, w / 2);
  const sn = sphereSampler(seed);
  const craters = makeCraters(seed, w >= 768 ? 170 : w >= 512 ? 120 : 70, opts.maxCrater || 0.16);
  const craterCol = hex(palette.crater !== undefined ? palette.crater : 0x303030);
  paint(cv, (u, v, lon, lat) => {
    const broad = sn(lon, lat, 1.6, 5);
    const fine = sn(lon, lat, 7, 4, 1);
    let c = ramp(palette.base, clamp01(broad * 0.7 + fine * 0.3));
    c = shade(c, 0.86 + 0.28 * sn(lon, lat, 18, 3, 2));
    const [floor, rim] = craterAt(craters, lon, lat);
    if (floor > 0) c = mix3(c, craterCol, floor * 0.75);
    if (rim > 0) c = mix3(c, [255, 255, 255], rim * 0.22);
    return c;
  });
  return toTexture(cv);
}

function generateEnceladus(seed) {
  const cv = makeCanvas(512, 256);
  const sn = sphereSampler(seed);
  const rand = mulberry32(seed + 31);
  const p = PALETTES.enceladus;

  const fractures = [];
  for (let i = 0; i < 28; i++) {
    fractures.push({
      lon: rand() * Math.PI * 2,
      lat: (rand() - 0.5) * Math.PI * 0.9,
      angle: rand() * Math.PI,
      length: 0.25 + rand() * 0.9,
      width: 0.006 + rand() * 0.014,
      strength: 0.3 + rand() * 0.4
    });
  }
  const stripes = [];
  for (let i = 0; i < 4; i++) {
    stripes.push({
      lon: (i * 0.6) - 0.9 + rand() * 0.1,
      lat: -1.15 + i * 0.07,
      angle: 0.9 + (rand() - 0.5) * 0.15,
      length: 0.6 + rand() * 0.2,
      width: 0.022
    });
  }
  const craters = makeCraters(seed, 40, 0.07, Math.PI).filter(c => c.z > 0.05);

  function lineShade(lon, lat, f) {
    const dlon = ((lon - f.lon + Math.PI * 3) % (Math.PI * 2)) - Math.PI;
    const dlat = lat - f.lat;
    const ca = Math.cos(f.angle), sa = Math.sin(f.angle);
    if (Math.abs(dlon * ca + dlat * sa) > f.length) return 0;
    const d = Math.abs(-dlon * sa + dlat * ca);
    return d > f.width ? 0 : 1 - d / f.width;
  }

  const crack = hex(p.crack), tiger = hex(p.tigerStripe);
  paint(cv, (u, v, lon, lat) => {
    let c = ramp(p.base, clamp01(0.3 + sn(lon, lat, 3, 5) * 0.7));
    // wrinkled ridges: thin blue-grey creases where the noise crosses its midline
    const ridge = Math.abs(sn(lon, lat, 6, 4, 1) - 0.5) * 2;
    if (ridge < 0.12) c = mix3(c, crack, (0.12 - ridge) / 0.12 * 0.4);
    const ridge2 = Math.abs(sn(lon, lat, 13, 3, 2) - 0.5) * 2;
    if (ridge2 < 0.1) c = mix3(c, crack, (0.1 - ridge2) / 0.1 * 0.22);

    let fs = 0;
    for (const f of fractures) fs = Math.max(fs, lineShade(lon, lat, f) * f.strength);
    if (fs > 0) c = mix3(c, crack, fs);

    if (lat < -0.5) {
      let ss = 0;
      for (const s of stripes) ss = Math.max(ss, lineShade(lon, lat, s));
      if (ss > 0) c = mix3(c, tiger, ss * 0.75);
    }
    const [floor, rim] = craterAt(craters, lon, lat);
    if (floor > 0) c = mix3(c, crack, floor * 0.3);
    if (rim > 0) c = mix3(c, [255, 255, 255], rim * 0.3);
    return c;
  });
  return toTexture(cv);
}

function generateArrokoth(seed) {
  const cv = makeCanvas(256, 128);
  const sn = sphereSampler(seed);
  const p = PALETTES.arrokoth;
  const bright = hex(p.bright);
  paint(cv, (u, v, lon, lat) => {
    let c = ramp(p.base, clamp01(sn(lon, lat, 2, 5) * 0.7 + sn(lon, lat, 8, 3, 1) * 0.3));
    const spot = sn(lon, lat, 4, 4, 2);
    if (spot > 0.7) c = mix3(c, bright, (spot - 0.7) / 0.3 * 0.45);
    return c;
  });
  return toTexture(cv);
}

function generateMars(seed, w = 384) {
  const cv = makeCanvas(w, w / 2);
  const sn = sphereSampler(seed);
  const palette = PALETTES.mars;
  const craters = makeCraters(seed, 70, 0.07);
  const dark = [70, 38, 30];
  // shield volcanoes: [lon, lat, radius]
  const volcanoes = [[3.9, 0.32, 0.13], [4.3, 0.02, 0.07], [4.38, -0.15, 0.07], [4.25, 0.2, 0.07]];
  paint(cv, (u, v, lon, lat) => {
    let c = ramp(palette.base, clamp01(sn(lon, lat, 1.8, 5) * 0.65 + sn(lon, lat, 8, 4, 1) * 0.35));
    // dark basaltic plains
    const maria = sn(lon, lat, 1.3, 4, 2);
    if (maria > 0.56) c = mix3(c, dark, Math.min(1, (maria - 0.56) / 0.16) * 0.6);
    c = shade(c, 0.88 + 0.24 * sn(lon, lat, 20, 3, 3));
    // Valles Marineris: a long canyon just south of the equator
    const dl = lon - 5.0;
    if (Math.abs(dl) < 0.55) {
      const mid = -0.18 + Math.sin(dl * 6) * 0.025 + (sn(lon, lat, 9, 2, 4) - 0.5) * 0.05;
      const wdt = 0.035 * (1 - Math.abs(dl) / 0.55) + 0.006;
      const d = Math.abs(lat - mid);
      if (d < wdt) c = mix3(c, [48, 20, 14], (1 - d / wdt) * 0.8);
    }
    for (const [vl, vt, vr] of volcanoes) {
      const dx = (((lon - vl + Math.PI * 3) % (Math.PI * 2)) - Math.PI) * Math.cos(lat);
      const d = Math.sqrt(dx * dx + (lat - vt) * (lat - vt)) / vr;
      if (d < 1) c = d < 0.18 ? mix3(c, dark, 0.6) : mix3(c, [226, 150, 100], (1 - d) * 0.55);
    }
    const [floor, rim] = craterAt(craters, lon, lat);
    if (floor > 0) c = mix3(c, dark, floor * 0.5);
    if (rim > 0) c = mix3(c, [240, 190, 150], rim * 0.25);
    // polar caps with ragged edges
    const polar = Math.abs(lat) / (Math.PI / 2) + (sn(lon, lat, 6, 3, 5) - 0.5) * 0.09;
    const edge = lat > 0 ? 0.84 : 0.88;
    if (polar > edge) c = mix3(c, [244, 247, 252], Math.min(1, (polar - edge) / 0.05));
    return c;
  });
  return toTexture(cv);
}

function generateVenus(seed, w = 384) {
  const cv = makeCanvas(w, w / 2);
  const sn = sphereSampler(seed);
  const palette = PALETTES.venusian;
  paint(cv, (u, v, lon, lat) => {
    // clouds sweep back toward the poles in a sideways "V"
    const lw = lon - Math.abs(lat) * 1.5;
    const n = sn(lw, lat, 1.4, 5, 0, 2.2) * 0.55 + sn(lw, lat, 4, 4, 1, 3) * 0.3 +
      (Math.sin(lat * 11 + sn(lw, lat, 2, 3, 2) * 5) * 0.5 + 0.5) * 0.15;
    let c = ramp(palette.base, clamp01(n));
    return shade(c, 0.94 + 0.12 * sn(lw, lat, 14, 3, 3, 3));
  });
  return toTexture(cv);
}

function generateEarth(seed, w = 1024) {
  const cv = makeCanvas(w, w / 2);
  const sn = sphereSampler(seed);
  const p = PALETTES.earth;
  const ice = hex(p.ice);
  paint(cv, (u, v, lon, lat) => {
    const h = sn(lon, lat, 1.5, 6) * 0.78 + sn(lon, lat, 6, 4, 1) * 0.22;
    const sea = 0.53;
    const alat = Math.abs(lat);
    let c;
    if (h < sea) {
      const depth = (sea - h) / sea;
      c = ramp(p.sea, clamp01(1 - depth * 2.6));
      if (depth < 0.035) c = mix3(c, [70, 170, 190], 0.55 * (1 - depth / 0.035)); // shallows
    } else {
      const e = (h - sea) / (1 - sea);
      const wet = sn(lon, lat, 2.4, 4, 2);
      // climate: rainforest at the equator, desert belts ~15-35°, forest then tundra poleward
      const desert = Math.exp(-Math.pow((alat - 0.42) / 0.2, 2)) * (1.15 - wet);
      c = mix3([34, 82, 34], [96, 124, 58], clamp01(alat * 1.3 + (0.5 - wet)));
      c = mix3(c, [206, 178, 122], clamp01(desert * 1.5));
      if (alat > 0.95) c = mix3(c, [120, 124, 104], clamp01((alat - 0.95) / 0.2)); // tundra
      const rough = sn(lon, lat, 16, 3, 3);
      c = shade(c, 0.82 + 0.36 * rough);
      if (e > 0.3) {                       // mountain ranges
        const m = clamp01((e - 0.3) / 0.25);
        c = mix3(c, [118, 104, 90], m * 0.8);
        if (e > 0.5) c = mix3(c, [245, 247, 250], clamp01((e - 0.5) / 0.12));
      }
    }
    const polar = alat / (Math.PI / 2) + (sn(lon, lat, 7, 3, 4) - 0.5) * 0.1;
    const edge = h < sea ? 0.86 : 0.76;
    if (polar > edge) c = mix3(c, ice, Math.min(1, (polar - edge) / 0.04));
    return c;
  });
  return toTexture(cv);
}

function generateEarthClouds(seed) {
  const cv = makeCanvas(768, 384);
  const ctx = cv.getContext('2d');
  const sn = sphereSampler(seed + 999);
  const img = ctx.createImageData(cv.width, cv.height);
  for (let y = 0; y < cv.height; y++) {
    const lat = (y / cv.height - 0.5) * Math.PI;
    for (let x = 0; x < cv.width; x++) {
      const lon = (x / cv.width) * Math.PI * 2;
      // swirl the weather systems, in opposite senses either side of the equator
      const lw = lon + Math.sin(lat * 3) * 0.5 + (sn(lon, lat, 2, 3, 1) - 0.5) * 0.9;
      const n = sn(lw, lat, 2.6, 5, 0, 1.6) * 0.7 + sn(lw, lat, 9, 4, 2) * 0.3;
      const a = clamp01((n - 0.5) * 3.2);
      const i = (y * cv.width + x) * 4;
      img.data[i] = 255; img.data[i + 1] = 255; img.data[i + 2] = 255;
      img.data[i + 3] = a * 235;
    }
  }
  ctx.putImageData(img, 0, 0);
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  tex.wrapS = THREE.RepeatWrapping;
  return tex;
}

function generateBanded(seed, palette, opts = {}, w = 384) {
  const cv = makeCanvas(w, w / 2);
  const sn = sphereSampler(seed);
  const rand = mulberry32(seed + 5);
  const nb = palette.bands.length;
  const freq = opts.bandFreq || 1.5;
  const streak = opts.streak === undefined ? 0.3 : opts.streak;
  const storms = [];
  for (let i = 0; i < (opts.storms || 0); i++) {
    storms.push({
      lon: rand() * Math.PI * 2, lat: (rand() - 0.5) * 2.0,
      r: 0.03 + rand() * 0.05, light: rand() > 0.4
    });
  }
  const spotCol = palette.spot !== undefined ? hex(palette.spot) : null;
  paint(cv, (u, v, lon, lat) => {
    // wavy, turbulent band edges
    const turb = (sn(lon, lat, 3, 5) - 0.5) * 0.07 + (sn(lon, lat, 9, 4, 1, 0.5) - 0.5) * 0.03;
    const b = (v + turb) * nb * freq;
    const idx = ((Math.floor(b) % nb) + nb) % nb;
    const k = b - Math.floor(b);
    let c = lerpColor(palette.bands[idx], palette.bands[(idx + 1) % nb], k * k * (3 - 2 * k));
    // long thin streaks dragged out along each band
    const s1 = sn(lon, lat, 2.2, 4, 2, 9);
    const s2 = sn(lon, lat, 5, 4, 3, 7);
    c = shade(c, 1 - streak / 2 + streak * (s1 * 0.6 + s2 * 0.4));
    // curling eddies
    c = shade(c, 0.93 + 0.14 * sn(lon + s1 * 0.6, lat, 12, 3, 4, 2));

    for (const st of storms) {
      const dx = (((lon - st.lon + Math.PI * 3) % (Math.PI * 2)) - Math.PI) * Math.cos(lat) / 1.6;
      const d = Math.sqrt(dx * dx + (lat - st.lat) * (lat - st.lat)) / st.r;
      if (d < 1) c = mix3(c, st.light ? [255, 250, 235] : shade(c, 0.55), (1 - d) * 0.7);
    }
    if (spotCol && opts.spot) {
      const dx = (((lon - opts.spot.lon + Math.PI * 3) % (Math.PI * 2)) - Math.PI) * 1.7;
      const dy = (lat - opts.spot.lat) * 3.0;
      const d = Math.sqrt(dx * dx + dy * dy) / 0.45;
      if (d < 1) {
        const swirl = 0.85 + 0.3 * sn(lon + d * 2, lat, 10, 3, 5);
        c = mix3(c, shade(spotCol, swirl), Math.min(1, (1 - d) * 2.2));
      } else if (d < 1.25) {
        c = mix3(c, [255, 245, 225], (1.25 - d) / 0.25 * 0.3); // pale collar
      }
    }
    if (opts.polarDark) {
      const pl = Math.abs(lat) / (Math.PI / 2);
      if (pl > 0.7) c = shade(c, 1 - (pl - 0.7) / 0.3 * opts.polarDark);
    }
    return [Math.min(255, c[0]), Math.min(255, c[1]), Math.min(255, c[2])];
  });
  return toTexture(cv);
}

function generatePluto(seed, w = 512) {
  const cv = makeCanvas(w, w / 2);
  const sn = sphereSampler(seed);
  const p = PALETTES.pluto;
  const heart = hex(p.heart);
  const craters = makeCraters(seed, 60, 0.07);
  paint(cv, (u, v, lon, lat) => {
    let c = ramp(p.base, clamp01(sn(lon, lat, 2, 5) * 0.7 + sn(lon, lat, 9, 3, 1) * 0.3));
    // dark reddish equatorial belt (the "whale") west of the heart
    const belt = Math.exp(-Math.pow((lat + 0.12) / 0.28, 2)) * sn(lon, lat, 1.6, 3, 2);
    const dlonBelt = Math.abs(((lon - 0.4 + Math.PI * 3) % (Math.PI * 2)) - Math.PI);
    if (dlonBelt > 0.7) c = mix3(c, [58, 30, 22], clamp01(belt * 1.6 - 0.25) * 0.85);
    const [floor, rim] = craterAt(craters, lon, lat);
    if (floor > 0) c = mix3(c, [60, 40, 30], floor * 0.4);
    if (rim > 0) c = mix3(c, heart, rim * 0.2);
    // bright nitrogen-ice heart (two lobes)
    const dx = ((lon - 0.4 + Math.PI * 3) % (Math.PI * 2)) - Math.PI;
    const dy = lat + 0.05;
    const lobe = (ox, oy, r) => Math.sqrt((dx - ox) * (dx - ox) * 1.3 + (dy - oy) * (dy - oy) * 1.6) / r;
    const d = Math.min(lobe(-0.16, 0.08, 0.34), lobe(0.2, 0.1, 0.3), lobe(0.02, -0.22, 0.26));
    if (d < 1) c = mix3(c, shade(heart, 0.95 + 0.08 * sn(lon, lat, 14, 2, 3)), Math.min(1, (1 - d) * 3));
    // pale north polar cap
    if (lat < -1.0) c = mix3(c, heart, clamp01((-lat - 1.0) / 0.3) * 0.6);
    return c;
  });
  return toTexture(cv);
}

// --- Public API --------------------------------------------------------------

const cache = new Map();
function getCached(key, factory) {
  if (cache.has(key)) return cache.get(key);
  const v = factory();
  cache.set(key, v);
  return v;
}

let seedCounter = 1;
function nextSeed(id) {
  // stable seed per body id so the look is reproducible across reloads
  let h = 0;
  for (let i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) | 0;
  return Math.abs(h) + 1;
}

export function buildSurfaceTexture(body) {
  return getCached('surf:' + body.id, () => {
    const s = nextSeed(body.id);
    // Detail budget: full planets get the largest canvases, big moons and
    // dwarf planets a middle size, and the many small bodies stay light.
    const isPlanet = /planet|giant/i.test(body.type || '') && body.type !== 'Dwarf planet';
    const w = isPlanet ? 768 : (body.type === 'Dwarf planet' || body.radiusKm >= 1100) ? 512 : 384;
    switch (body.surface) {
      case 'rocky': return generateRocky(s, PALETTES.rocky, w);
      case 'moon': return generateRocky(s, PALETTES.moon, w);
      case 'icy': return generateRocky(s, PALETTES.icy, w, { maxCrater: 0.09 });
      case 'mars': return generateMars(s, w);
      case 'venusian': return generateVenus(s, w);
      case 'earth': return generateEarth(s, 1024);
      case 'jupiter':
        return generateBanded(s, PALETTES.jupiter,
          { bandFreq: 1.8, spot: { lon: Math.PI * 1.1, lat: 0.38 }, storms: 9, streak: 0.34, polarDark: 0.35 }, w);
      case 'lava':   // ultra-hot gas giant: glowing bands of red, orange and yellow
        return generateBanded(s, {
          bands: [0xff7a1a, 0xb81e08, 0xffb23a, 0xd8380c, 0xffd866, 0x8a1204, 0xff5a10, 0xe04410, 0xffc04a],
          spot: 0xfff0a0
        }, { bandFreq: 2.2, storms: 12, streak: 0.5, polarDark: 0.15 }, w);
      case 'saturn':
        return generateBanded(s, PALETTES.saturn, { bandFreq: 1.6, storms: 3, streak: 0.16, polarDark: 0.2 }, w);
      case 'uranus':
        return generateBanded(s, PALETTES.uranus, { bandFreq: 0.8, streak: 0.07 }, w);
      case 'neptune':
        return generateBanded(s, PALETTES.neptune,
          { bandFreq: 1.2, spot: { lon: Math.PI * 0.7, lat: 0.35 }, storms: 4, streak: 0.2 }, w);
      case 'pluto': return generatePluto(s, w);
      case 'enceladus': return generateEnceladus(s);
      case 'arrokoth': return generateArrokoth(s);
      default: return generateRocky(s, PALETTES.rocky, w);
    }
  });
}

export function buildEarthCloudsTexture() {
  return getCached('earth-clouds', () => generateEarthClouds(nextSeed('earth-clouds')));
}

// Saturn-style ring texture (radial bands with alpha)
export function buildRingTexture(innerColorHex, outerColorHex, density = 1) {
  return getCached('ring:' + innerColorHex.toString(16) + ':' + outerColorHex.toString(16) + ':' + density, () => {
    const w = 1024, h = 64;
    const cv = makeCanvas(w, h);
    const ctx = cv.getContext('2d');
    const img = ctx.createImageData(w, h);
    const noise = makeValueNoise(424242);
    for (let x = 0; x < w; x++) {
      const t = x / (w - 1);
      const c = lerpColor(innerColorHex, outerColorHex, t);
      // radial density bands and Cassini-like gaps
      let alpha = 0.85 * density;
      const bandNoise = noise(x * 0.6, 0.5, 4);
      alpha *= 0.55 + 0.55 * bandNoise;
      // gap roughly at 60-65%
      if (t > 0.6 && t < 0.66) alpha *= 0.1;
      // soft edges
      if (t < 0.04) alpha *= t / 0.04;
      if (t > 0.96) alpha *= (1 - t) / 0.04;
      for (let y = 0; y < h; y++) {
        const i = (y * w + x) * 4;
        img.data[i] = c[0];
        img.data[i + 1] = c[1];
        img.data[i + 2] = c[2];
        img.data[i + 3] = Math.max(0, Math.min(255, alpha * 255));
      }
    }
    ctx.putImageData(img, 0, 0);
    const tex = new THREE.CanvasTexture(cv);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 8;
    return tex;
  });
}

// Fiery solar surface: granulation, bright faculae and a few dark sunspots.
export function buildSunTexture() {
  return getCached('sun', () => {
    const cv = makeCanvas(768, 384);
    const sn = sphereSampler(nextSeed('sun'));
    const stops = [[0, 0xa82c06], [0.35, 0xf06400], [0.7, 0xffae30], [1, 0xfff3b8]];
    paint(cv, (u, v, lon, lat) => {
      const n = sn(lon, lat, 3, 5) * 0.45 + sn(lon, lat, 14, 4, 1) * 0.55;
      let c = ramp(stops, clamp01(n * 0.9 + 0.12));
      const spot = sn(lon, lat, 7, 3, 2);
      if (spot > 0.95 && Math.abs(lat) < 0.6) c = mix3(c, [70, 20, 4], Math.min(1, (spot - 0.95) / 0.04) * 0.8);
      return c;
    });
    return toTexture(cv);
  });
}

// Greyscale boiling-surface map shared by every other star; the star's own
// colour is multiplied over it, so one bake serves them all.
export function buildStarTexture() {
  return getCached('star', () => {
    const cv = makeCanvas(512, 256);
    const sn = sphereSampler(4242);
    paint(cv, (u, v, lon, lat) => {
      const n = sn(lon, lat, 2.5, 5) * 0.5 + sn(lon, lat, 11, 4, 1) * 0.5;
      const g = 120 + 135 * clamp01(n * 1.1);
      return [g, g, g];
    });
    return toTexture(cv);
  });
}

// Star field background as an equirect texture, with coloured nebula clouds.
export function buildStarfieldTexture() {
  return getCached('stars', () => {
    const w = 2048, h = 1024;
    const cv = makeCanvas(w, h);
    const ctx = cv.getContext('2d');

    // Nebulae are baked small and stretched up: soft clouds need no fine pixels.
    const nw = 512, nh = 256;
    const neb = makeCanvas(nw, nh);
    const nctx = neb.getContext('2d');
    const img = nctx.createImageData(nw, nh);
    const sn = sphereSampler(777);
    for (let y = 0; y < nh; y++) {
      const lat = (y / nh - 0.5) * Math.PI;
      for (let x = 0; x < nw; x++) {
        const lon = (x / nw) * Math.PI * 2;
        const cloud = sn(lon, lat, 1.6, 5);
        const wisp = sn(lon, lat, 5, 4, 1);
        const hue = sn(lon, lat, 1.1, 3, 2);
        // a tilted milky band plus scattered clouds
        const band = Math.exp(-Math.pow((lat - Math.sin(lon) * 0.45) / 0.33, 2));
        const dens = Math.pow(clamp01(cloud * 1.5 - 0.48), 1.6) * (0.5 + 0.9 * band) * (0.55 + 0.75 * wisp);
        const a = hue < 0.5 ? mix3([40, 60, 190], [130, 60, 200], hue * 2) : mix3([130, 60, 200], [215, 90, 140], (hue - 0.5) * 2);
        const i = (y * nw + x) * 4;
        img.data[i] = 2 + a[0] * dens * 0.42 + band * 10;
        img.data[i + 1] = 2 + a[1] * dens * 0.42 + band * 9;
        img.data[i + 2] = 10 + a[2] * dens * 0.42 + band * 16;
        img.data[i + 3] = 255;
      }
    }
    nctx.putImageData(img, 0, 0);
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(neb, 0, 0, w, h);

    // sprinkle stars
    const rand = mulberry32(31415);
    for (let i = 0; i < 4200; i++) {
      const x = rand() * w;
      const y = rand() * h;
      const r = Math.pow(rand(), 6) * 1.8 + 0.2;
      const b = 160 + rand() * 95;
      const warm = rand();
      const tintR = warm > 0.8 ? 255 : b - rand() * 30;
      const tintG = b - rand() * 25;
      const tintB = warm > 0.8 ? b - 60 : Math.min(255, b + rand() * 25);
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${tintR | 0},${tintG | 0},${tintB | 0},${0.6 + rand() * 0.4})`;
      ctx.fill();
    }
    // a handful of bright stars with soft halos
    for (let i = 0; i < 45; i++) {
      const x = rand() * w, y = rand() * h, r = 4 + rand() * 7;
      const g = ctx.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(0, 'rgba(255,255,255,0.95)');
      g.addColorStop(0.25, 'rgba(200,215,255,0.35)');
      g.addColorStop(1, 'rgba(160,180,255,0)');
      ctx.fillStyle = g;
      ctx.fillRect(x - r, y - r, r * 2, r * 2);
    }

    const tex = new THREE.CanvasTexture(cv);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.mapping = THREE.EquirectangularReflectionMapping;
    return tex;
  });
}
