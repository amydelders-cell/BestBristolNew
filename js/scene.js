import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { ARButton } from 'three/addons/webxr/ARButton.js';
import { SUN, PLANETS, DWARF_PLANETS, allBodies } from './data.js?v=20261230b';
import {
  buildSurfaceTexture,
  buildEarthCloudsTexture,
  buildRingTexture,
  buildSunTexture,
  buildStarTexture,
  buildStarfieldTexture
} from './textures.js?v=20261230b';
import { getSurface, landableIds, SurfaceView } from './surface.js?v=20261230b';

// Scale strategy:
// - "Compressed" view shrinks the absurd distance ratios so all bodies fit on screen.
// - "Real-relative" toggle keeps the same compressed radii but switches distances to a
//   linearly mapped log distribution while still being physically *ordered* and proportional.
//
// Units: 1 scene unit ≈ 1 metre when in AR (we then re-scale the whole root group).

const SCENE_RADIUS = 130;        // overall extent of the system in scene units (compressed)
const SUN_RENDER_RADIUS = 3.2;
const SUN_RADIUS_KM = 696340;
const BUMP_SCALE = 2.5;

// True only if the object and all its ancestors are visible.
function shown(obj) {
  for (let o = obj; o; o = o.parent) if (!o.visible) return false;
  return true;
}

// Stars keep their true size ratio to the Sun up to 10 solar radii. Beyond
// that every extra solar radius adds a fixed, smaller amount, so the giants
// stay navigable but keep their true proportions to one another.
const isBlackHole = (d) => /black hole/i.test(d.type || '');

function starRenderRadius(km) {
  const ratio = km / SUN_RADIUS_KM;
  const shown = ratio <= 10 ? ratio : 10 + (ratio - 10) * 0.09;
  return shown * SUN_RENDER_RADIUS;
}
const PLANET_RADIUS_RANGE = [0.18, 1.6];
const MOON_RADIUS_RANGE = [0.09, 0.45];

export class SolarSystem {
  constructor(canvas) {
    this.canvas = canvas;
    this.bodies = new Map();      // id -> { object3D, mesh, data, orbit, ... }
    this.orbitLines = [];
    this.simTime = 0;             // simulated time in days
    this.timeScale = 20;          // multiplier
    this.realSize = false;
    this.showOrbits = true;
    this.showLabels = true;
    this.labelEls = new Map();
    this.placed = false;          // for AR
    this.clock = new THREE.Clock();

    this._initRenderer();
    this._initScene();
    this._initLights();
    this._initLabels();
    this._buildSystem();
    this._initControls();
    this._initRaycaster();

    window.addEventListener('resize', () => this._onResize());
    this._onResize();
  }

  _initRenderer() {
    this.renderer = new THREE.WebGLRenderer({
      canvas: this.canvas,
      antialias: true,
      alpha: true,
      // Distances here span 0.01 to tens of thousands of units; without this,
      // far-away bodies (the black holes) flicker and show through themselves.
      logarithmicDepthBuffer: true,
      powerPreference: 'high-performance'
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.0;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.xr.enabled = true;
  }

  _initScene() {
    this.scene = new THREE.Scene();
    this.starfield = buildStarfieldTexture();
    this.scene.background = this.starfield;

    this.camera = new THREE.PerspectiveCamera(55, 1, 0.01, 140000);
    this.camera.position.set(0, 55, 150);

    // Root group lets us reposition / scale the whole system for AR placement.
    this.root = new THREE.Group();
    this.scene.add(this.root);
  }

  _initLights() {
    this.scene.add(new THREE.AmbientLight(0xffffff, 0.3));

    // Sun acts as a point light. Decay=0 keeps brightness uniform across the
    // huge distance ratios we display, and is invariant to the AR scale change.
    this.sunLight = new THREE.PointLight(0xfff1c2, 2.6, 0, 0);
    this.sunLight.position.set(0, 0, 0);
    this.root.add(this.sunLight);

    // gentle key fill so the dark side isn't pure black on mobile
    const fill = new THREE.HemisphereLight(0x445577, 0x0a0a14, 0.18);
    this.scene.add(fill);
  }

  _initControls() {
    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.08;
    this.controls.minDistance = 0.02;     // very close-in zoom for tiny dwarfs
    this.controls.maxDistance = 48000;   // far enough out to reach the parked stars
    this.controls.target.set(0, 0, 0);
    this.followTarget = null;             // body the camera is locked onto
  }

  _initRaycaster() {
    this.raycaster = new THREE.Raycaster();
    this.pointer = new THREE.Vector2();
    this.canvas.addEventListener('pointerdown', (e) => { this._pointerDownAt = { x: e.clientX, y: e.clientY, t: performance.now() }; });
    this.canvas.addEventListener('pointerup', (e) => {
      if (!this._pointerDownAt) return;
      const dx = e.clientX - this._pointerDownAt.x;
      const dy = e.clientY - this._pointerDownAt.y;
      const dt = performance.now() - this._pointerDownAt.t;
      // Touch screens have noisy pointer events: be lenient on movement and
      // hold time so genuine taps are not mis-classified as drags.
      if (dx * dx + dy * dy < 144 && dt < 700) this._handleClick(e);
    });
  }

  _initLabels() {
    this.labelLayer = document.createElement('div');
    Object.assign(this.labelLayer.style, {
      position: 'fixed', inset: '0', pointerEvents: 'none', zIndex: '5'
    });
    document.body.appendChild(this.labelLayer);
  }

  // ---- Build celestial bodies ---------------------------------------------

  _buildSystem() {
    // Sun
    const sunTex = buildSunTexture();
    const sunMat = new THREE.MeshBasicMaterial({ map: sunTex, color: 0xffffff });
    const sunMesh = new THREE.Mesh(new THREE.SphereGeometry(SUN_RENDER_RADIUS, 64, 64), sunMat);
    this.root.add(sunMesh);

    // Sun glow halo (sprite)
    const glowMat = new THREE.SpriteMaterial({
      map: this._buildGlowTexture(),
      color: 0xffb040,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    });
    const glow = new THREE.Sprite(glowMat);
    glow.scale.set(SUN_RENDER_RADIUS * 3.2, SUN_RENDER_RADIUS * 3.2, 1);
    sunMesh.add(glow);

    this.bodies.set('sun', { data: SUN, object3D: sunMesh, mesh: sunMesh, orbitGroup: null, parentOrbit: null });
    this._addLabel('sun', SUN.name, 'star');

    // Build planets and dwarfs
    const allOrbiting = [...PLANETS, ...DWARF_PLANETS];
    // Bodies with an explicit sceneDistanceOverride are placed by hand (e.g.
    // Betelgeuse parked beyond the normal orbits) and must not drag the log
    // mapping's max outward or squash everything else inward.
    const mappedBodies = allOrbiting.filter(b => b.sceneDistanceOverride === undefined);
    const minAU = Math.min(...mappedBodies.map(b => b.distanceAU));
    const maxAU = Math.max(...mappedBodies.map(b => b.distanceAU));
    this._distanceMap = (au) => {
      // log-ish compression that always preserves ordering
      const t = (Math.log(au) - Math.log(minAU)) / (Math.log(maxAU) - Math.log(minAU));
      return SUN_RENDER_RADIUS * 2.5 + t * (SCENE_RADIUS - SUN_RENDER_RADIUS * 2.5);
    };

    // Radius mapping — also skip overridden bodies so a giant star doesn't
    // flatten the planet size curve.
    // Sub-10 km bodies (e.g. Didymos) are pinned to the minimum size instead
    // of stretching the curve and resizing everything else.
    const minR = Math.min(...mappedBodies.filter(b => b.radiusKm >= 10).map(b => b.radiusKm));
    const maxR = Math.max(...mappedBodies.map(b => b.radiusKm));
    this._radiusMap = (km) => {
      const t = Math.max(0, (Math.log(km) - Math.log(minR)) / (Math.log(maxR) - Math.log(minR)));
      return PLANET_RADIUS_RANGE[0] + t * (PLANET_RADIUS_RANGE[1] - PLANET_RADIUS_RANGE[0]);
    };
    // Real-relative (still compressed but linear by km)
    this._realRadiusMap = (km) => {
      const t = km / maxR;
      return PLANET_RADIUS_RANGE[0] + t * (PLANET_RADIUS_RANGE[1] - PLANET_RADIUS_RANGE[0]);
    };
    this._realDistanceMap = (au) => {
      const t = au / maxAU;
      return SUN_RENDER_RADIUS * 2.5 + t * (SCENE_RADIUS - SUN_RENDER_RADIUS * 2.5);
    };

    for (const body of allOrbiting) this._addOrbitingBody(body);
    this._addLandingPins();
  }

  _buildGlowTexture() {
    const cv = document.createElement('canvas');
    cv.width = cv.height = 256;
    const ctx = cv.getContext('2d');
    const grd = ctx.createRadialGradient(128, 128, 10, 128, 128, 128);
    // White, so each star's own colour tints it cleanly.
    grd.addColorStop(0, 'rgba(255, 255, 255, 0.95)');
    grd.addColorStop(0.55, 'rgba(255, 255, 255, 0.7)');
    grd.addColorStop(0.66, 'rgba(255, 255, 255, 0.3)');
    grd.addColorStop(0.82, 'rgba(255, 255, 255, 0.08)');
    grd.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = grd;
    ctx.fillRect(0, 0, 256, 256);
    const tex = new THREE.CanvasTexture(cv);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  _addOrbitingBody(data) {
    const orbitGroup = new THREE.Group(); // rotated around sun
    this.root.add(orbitGroup);

    const distance = data.sceneDistanceOverride !== undefined
      ? data.sceneDistanceOverride
      : this._distanceMap(data.distanceAU);
    // Stars are sized to real km ratios against the Sun so size comparisons
    // (Sirius A larger, Sirius B tiny) read correctly on screen.
    const radius = data.sceneRadiusOverride !== undefined
      ? data.sceneRadiusOverride
      : (data.type === 'Star') ? starRenderRadius(data.radiusKm) : this._radiusMap(data.radiusKm);

    // Tilt group holds the axial tilt + offset from sun. Its position is
    // updated every frame to trace the body's elliptical orbit (sun at focus).
    const tiltGroup = new THREE.Group();
    tiltGroup.rotation.z = THREE.MathUtils.degToRad(data.tiltDeg || 0);
    orbitGroup.add(tiltGroup);

    const body = this._makeBodyMesh(data, radius);
    tiltGroup.add(body);

    // Rings (sized as a proportion of the parent radius)
    if (data.rings) {
      const ringInner = radius * (data.rings.innerKm / data.radiusKm);
      const ringOuter = radius * (data.rings.outerKm / data.radiusKm);
      const ringMesh = this._makeRing(ringInner, ringOuter, data.rings);
      tiltGroup.add(ringMesh);
    }

    // Orbit plane orientation: longitude-of-perihelion (random per body)
    // around Y, plus optional inclination (tilt relative to the ecliptic)
    // around X. Applying them to orbitGroup makes the orbit line and the
    // body's position math both inherit the tilt automatically.
    // Hand-parked bodies are fanned evenly around the Sun instead of at random,
    // so they never bunch up on one side.
    const parked = data.sceneDistanceOverride !== undefined;
    if (parked) this._parkCount = (this._parkCount || 0) + 1;
    // A co-orbiting body (Theia) shares its host's orbit, a fixed angle ahead.
    const coHost = data.coOrbit ? this.bodies.get(data.coOrbit.with) : null;
    const perihelionRot = coHost ? coHost.perihelionRot
      : parked ? this._parkCount * 2.39996 : Math.random() * Math.PI * 2;
    const inclination = THREE.MathUtils.degToRad(data.inclinationDeg || 0);
    orbitGroup.rotation.y = perihelionRot;
    orbitGroup.rotation.x = inclination;

    // Orbit line (ellipse with sun at focus) — child of orbitGroup so it
    // inherits the plane orientation.
    const orbitLine = this._makeOrbitLine(distance, data.eccentricity || 0);
    orbitGroup.add(orbitLine);
    this.orbitLines.push(orbitLine);

    const entry = {
      data,
      object3D: body,
      tiltGroup,
      orbitGroup,
      orbitLine,
      distance,                 // semi-major axis in scene units
      radius,
      eccentricity: data.eccentricity || 0,
      perihelionRot,            // kept for reference (used when rebuilding)
      inclination,
      angle: coHost ? coHost.angle + THREE.MathUtils.degToRad(data.coOrbit.aheadDeg)
        : parked ? 0 : Math.random() * Math.PI * 2, // true anomaly
      moons: []
    };

    // Place the body on its orbit immediately
    this._updateOrbitPosition(entry);

    // Moons
    if (data.moons) {
      for (const m of data.moons) {
        // Stars-as-companions (e.g. Sirius B) keep real km ratios against
        // our Sun. Regular moons use the log-based scaling so tiny ones
        // (Phobos, Deimos, Styx…) still register visually.
        const moonRadius = m.sceneRadiusOverride !== undefined
          ? m.sceneRadiusOverride
          : (m.type === 'Star')
          ? starRenderRadius(m.radiusKm)
          : THREE.MathUtils.clamp(
              MOON_RADIUS_RANGE[0] + (Math.log(m.radiusKm + 1) / Math.log(1737)) *
                (MOON_RADIUS_RANGE[1] - MOON_RADIUS_RANGE[0]),
              MOON_RADIUS_RANGE[0], MOON_RADIUS_RANGE[1]
            );
        // Spread moons out so they don't overlap parent visually
        const moonDistance = m.orbitRadii !== undefined
          ? radius * m.orbitRadii
          : radius * 2.0 + (m.distanceKm / Math.max(1, data.radiusKm)) * radius * 0.18 + moonRadius * 1.5;

        // Moons orbit in the parent's equatorial plane → attach to tiltGroup, not body.
        const moonGroup = new THREE.Group();
        tiltGroup.add(moonGroup);
        const moonTilt = new THREE.Group();
        moonTilt.position.set(moonDistance, 0, 0);
        moonTilt.rotation.z = THREE.MathUtils.degToRad(m.tiltDeg || 0);
        moonGroup.add(moonTilt);
        const moonMesh = this._makeBodyMesh(m, moonRadius);
        moonTilt.add(moonMesh);
        if (m.fiery) this._addFlames(moonTilt, moonRadius);
        if (m.rings) {
          moonTilt.add(this._makeRing(
            moonRadius * (m.rings.innerKm / m.radiusKm),
            moonRadius * (m.rings.outerKm / m.radiusKm),
            m.rings
          ));
        }

        // A companion star losing gas to its black hole: a glowing stream
        // curving from the star's surface into the edge of the disc.
        if (m.gasStream) {
          // Leaves the star as a wide funnel, narrows, then curls around the
          // hole and merges into its disc. Built by hand so it can taper.
          const x0 = moonDistance - moonRadius * 0.97, rin = radius * 2.2;
          const pts = [];
          for (let i = 0; i <= 40; i++) {
            const u = i / 40;
            const th = 1.25 * Math.PI * u * u;
            const r = x0 + (rin - x0) * Math.pow(u, 0.75);
            pts.push(new THREE.Vector3(r * Math.cos(th), 0, -r * Math.sin(th)));
          }
          const curve = new THREE.CatmullRomCurve3(pts);
          const SEG = 80, RAD = 10;
          const frames = curve.computeFrenetFrames(SEG, false);
          const pos = [], col = [], idx = [];
          const base = new THREE.Color(m.gasStream);
          for (let i = 0; i <= SEG; i++) {
            const u = i / SEG, c = curve.getPointAt(u);
            // wide where it leaves the star, thin by the time it reaches the disc
            const w = moonRadius * 0.22 * Math.pow(1 - u, 2) + radius * 0.16;
            // faint at the star, brightest where it hits the disc, soft at both tips
            const k = (0.25 + 0.75 * u) * Math.min(1, u * 8) * Math.min(1, (1 - u) * 10);
            for (let j = 0; j <= RAD; j++) {
              const a = (j / RAD) * Math.PI * 2;
              const n = frames.normals[i].clone().multiplyScalar(Math.cos(a))
                .addScaledVector(frames.binormals[i], Math.sin(a) * 0.45); // flattened into the orbit plane
              pos.push(c.x + n.x * w, c.y + n.y * w, c.z + n.z * w);
              col.push(base.r * k, base.g * k, base.b * k);
            }
          }
          for (let i = 0; i < SEG; i++) {
            for (let j = 0; j < RAD; j++) {
              const p0 = i * (RAD + 1) + j, p1 = p0 + RAD + 1;
              idx.push(p0, p1, p0 + 1, p1, p1 + 1, p0 + 1);
            }
          }
          const geo = new THREE.BufferGeometry();
          geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
          geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
          geo.setIndex(idx);
          moonGroup.add(new THREE.Mesh(geo, new THREE.MeshBasicMaterial({
            vertexColors: true, transparent: true, opacity: 0.6, side: THREE.DoubleSide,
            depthWrite: false, blending: THREE.AdditiveBlending
          })));
        }

        // Subtle orbit ring around parent
        const moonOrbit = this._makeOrbitLine(moonDistance, 0, 0x6688aa, 0.25);
        tiltGroup.add(moonOrbit);
        this.orbitLines.push(moonOrbit);

        const moonEntry = {
          data: { ...m, type: 'Moon', parent: data.id },
          object3D: moonMesh,
          tiltGroup: moonTilt,
          orbitGroup: moonGroup,
          orbitLine: moonOrbit,
          distance: moonDistance,
          radius: moonRadius,
          angle: Math.random() * Math.PI * 2,
          isMoon: true,
          parentId: data.id
        };
        moonGroup.rotation.y = moonEntry.angle;
        this.bodies.set(m.id, moonEntry);
        entry.moons.push(moonEntry);
        this._addLabel(m.id, m.name, 'moon');
      }
    }

    // Earth gets a translucent cloud shell
    if (data.id === 'earth') {
      const clouds = new THREE.Mesh(
        new THREE.SphereGeometry(radius * 1.015, 64, 64),
        new THREE.MeshLambertMaterial({
          map: buildEarthCloudsTexture(),
          transparent: true,
          opacity: 0.85,
          depthWrite: false
        })
      );
      body.add(clouds);
      entry.clouds = clouds;
    }

    // Sun-side atmosphere glow for Earth, Venus, Neptune, Uranus
    if (['earth', 'venus', 'neptune', 'uranus'].includes(data.id)) {
      const atmos = new THREE.Mesh(
        new THREE.SphereGeometry(radius * 1.04, 64, 64),
        new THREE.MeshBasicMaterial({
          color: data.id === 'earth' ? 0x6aa9ff
            : data.id === 'venus' ? 0xf5d59c
            : data.id === 'uranus' ? 0xb6ecef
            : 0x6c8eff,
          transparent: true,
          opacity: 0.12,
          side: THREE.BackSide,
          depthWrite: false,
          blending: THREE.AdditiveBlending
        })
      );
      body.add(atmos);
    }

    this.bodies.set(data.id, entry);
    this._addLabel(data.id, data.name, data.type === 'Dwarf planet' ? 'dwarf' : 'planet');
  }

  // An inhabited-looking world: daylight comes from its own star (which sits
  // along -x of the planet's orbit frame) and the night side twinkles with
  // city lights scattered over the land.
  _makeLivingWorldMaterial(data) {
    const map = buildSurfaceTexture(data);
    const src = map.image, W = src.width, H = src.height;
    const px = src.getContext('2d').getImageData(0, 0, W, H).data;
    const isLand = (x, y) => {
      if (y < H * 0.12 || y > H * 0.88) return false;            // keep off the polar ice
      const i = ((y | 0) * W + ((x | 0) + W) % W) * 4;
      const r = px[i], g = px[i + 1], b = px[i + 2];
      return !(b > r * 1.15 && b > g * 1.05) && r + g + b < 600; // not sea, not ice or cloud
    };
    const cv = document.createElement('canvas');
    cv.width = W; cv.height = H;
    const ctx = cv.getContext('2d');
    ctx.fillStyle = '#000';
    ctx.fillRect(0, 0, W, H);
    let seed = 452;
    const rnd = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296);
    const gauss = () => (rnd() + rnd() + rnd() + rnd() - 2) / 2;
    const dot = (x, y, a, size) => {
      if (!isLand(x, y)) return;
      ctx.fillStyle = `rgba(255,${200 + (rnd() * 40 | 0)},${120 + (rnd() * 60 | 0)},${a})`;
      ctx.fillRect(x, y, size, size);
    };
    for (let c = 0, tries = 0; c < 170 && tries < 6000; tries++) {    // cities
      const cx = rnd() * W, cy = H * (0.14 + rnd() * 0.72);
      if (!isLand(cx, cy)) continue;
      c++;
      const spread = 2 + rnd() * 7, n = 12 + rnd() * 55;
      for (let k = 0; k < n; k++) dot(cx + gauss() * spread, cy + gauss() * spread * 0.8, 0.4 + rnd() * 0.5, rnd() < 0.08 ? 2 : 1);
    }
    for (let k = 0; k < 2600; k++) dot(rnd() * W, rnd() * H, 0.25 + rnd() * 0.4, 1); // towns and villages
    const lights = new THREE.CanvasTexture(cv);
    lights.colorSpace = THREE.SRGBColorSpace;

    return new THREE.ShaderMaterial({
      uniforms: { map: { value: map }, lights: { value: lights }, spin: { value: new THREE.Matrix3() } },
      vertexShader: `
        #include <common>
        #include <logdepthbuf_pars_vertex>
        uniform mat3 spin;
        varying vec2 vUv;
        varying vec3 vN;
        void main() {
          vUv = uv;
          vN = spin * normal;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          #include <logdepthbuf_vertex>
        }`,
      fragmentShader: `
        #include <common>
        #include <logdepthbuf_pars_fragment>
        uniform sampler2D map;
        uniform sampler2D lights;
        varying vec2 vUv;
        varying vec3 vN;
        void main() {
          #include <logdepthbuf_fragment>
          float d = dot(normalize(vN), vec3(-1.0, 0.0, 0.0));
          float day = smoothstep(-0.12, 0.3, d);
          float night = 1.0 - smoothstep(-0.22, 0.02, d);
          vec3 col = texture2D(map, vUv).rgb * (0.03 + 1.15 * day);
          col += texture2D(lights, vUv).rgb * night * 1.5;
          gl_FragColor = vec4(col, 1.0);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }`
    });
  }

  // Flames for a scorching planet: a churning fiery shell, a flickering glow
  // and a tail of gas being blasted off, pointing away from its star (+x).
  _addFlames(group, r) {
    const shellTex = buildStarTexture();
    const mk = (scale, color, opacity) => {
      const m = new THREE.Mesh(
        new THREE.SphereGeometry(r * scale, 48, 48),
        new THREE.MeshBasicMaterial({
          map: shellTex, color, transparent: true, opacity,
          depthWrite: false, blending: THREE.AdditiveBlending
        })
      );
      group.add(m);
      return m;
    };
    const shells = [mk(1.06, 0xff4a08, 0.3), mk(1.16, 0xff7a18, 0.16)];
    const glow = new THREE.Sprite(new THREE.SpriteMaterial({
      map: this._buildGlowTexture(), color: 0xff5a10, opacity: 0.55,
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending
    }));
    group.add(glow);

    const tc = document.createElement('canvas');
    tc.width = 64; tc.height = 128;
    const tx = tc.getContext('2d');
    const tg = tx.createLinearGradient(0, 128, 0, 0);     // bottom of canvas = wide end at the planet
    tg.addColorStop(0, 'rgba(255,140,30,0.95)');
    tg.addColorStop(0.35, 'rgba(240,70,12,0.55)');
    tg.addColorStop(1, 'rgba(130,15,5,0)');
    tx.fillStyle = tg;
    tx.fillRect(0, 0, 64, 128);
    tx.globalCompositeOperation = 'destination-out';      // ragged streaks, like licking flames
    for (let i = 0; i < 26; i++) {
      tx.fillStyle = `rgba(0,0,0,${0.2 + Math.random() * 0.5})`;
      tx.fillRect(Math.random() * 64, Math.random() * 110, 1 + Math.random() * 2.5, 20 + Math.random() * 70);
    }
    const tailTex = new THREE.CanvasTexture(tc);
    tailTex.wrapS = THREE.RepeatWrapping;
    tailTex.colorSpace = THREE.SRGBColorSpace;
    const len = r * 4.5;
    const tail = new THREE.Mesh(
      new THREE.ConeGeometry(r * 0.8, len, 32, 1, true),
      new THREE.MeshBasicMaterial({
        map: tailTex, transparent: true, opacity: 0.7, depthWrite: false,
        side: THREE.DoubleSide, blending: THREE.AdditiveBlending
      })
    );
    tail.rotation.z = -Math.PI / 2;          // tip pointing along +x, away from the star
    tail.position.x = len / 2 + r * 0.6;   // starts just behind the planet's edge
    group.add(tail);

    (this._flames = this._flames || []).push({ shells, glow, tail, tailTex, r });
  }

  _updateFlames(t) {
    for (const f of this._flames || []) {
      f.shells[0].rotation.y = t * 0.9;
      f.shells[0].rotation.x = t * 0.35;
      f.shells[1].rotation.y = -t * 0.6;
      f.shells[1].rotation.z = t * 0.45;
      const flick = 1 + 0.08 * Math.sin(t * 9) + 0.06 * Math.sin(t * 23.7);
      f.glow.scale.setScalar(f.r * 3.4 * flick);
      f.shells[1].scale.setScalar(0.97 + 0.05 * Math.sin(t * 13));
      f.tailTex.offset.x = t * 0.25;         // streaks swirl round the tail
      f.tail.scale.y = 1 + 0.07 * Math.sin(t * 6);
    }
  }

  // Black hole (any kind): a pure black sphere, a hot swirling accretion disc and a halo.
  _makeBlackHole(data, radius) {
    const mesh = new THREE.Mesh(
      new THREE.SphereGeometry(radius, 64, 64),
      new THREE.MeshBasicMaterial({ color: 0x000000 })
    );
    mesh.userData.bodyId = data.id;
    // Each kind of black hole gets its own disc colour: the smaller the
    // hole, the hotter (bluer) the gas swirling into it.
    const tint = data.discColor ?? 0xffffff;

    const size = 512, c = size / 2;
    const cv = document.createElement('canvas');
    cv.width = cv.height = size;
    const ctx = cv.getContext('2d');
    const inner = 1.2 / 3.2, outer = 1;           // disc spans 1.2r .. 3.2r
    const g = ctx.createRadialGradient(c, c, c * inner, c, c, c * outer);
    g.addColorStop(0, 'rgba(255,255,255,1)');
    g.addColorStop(0.15, 'rgba(255,248,232,1)');
    g.addColorStop(0.4, 'rgba(255,214,165,0.85)');
    g.addColorStop(0.72, 'rgba(215,135,85,0.45)');
    g.addColorStop(1, 'rgba(120,60,35,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(c, c, c * outer, 0, Math.PI * 2);
    ctx.arc(c, c, c * inner, 0, Math.PI * 2, true);
    ctx.fill();
    // darker swirl lanes so the spin is visible
    ctx.globalCompositeOperation = 'destination-out';
    for (let i = 0; i < 160; i++) {
      const rr = c * (inner + Math.random() * (outer - inner));
      const a0 = Math.random() * Math.PI * 2;
      ctx.strokeStyle = `rgba(0,0,0,${0.15 + Math.random() * 0.35})`;
      ctx.lineWidth = 0.6 + Math.random() * 2.6;
      ctx.beginPath();
      ctx.arc(c, c, rr, a0, a0 + 0.8 + Math.random() * 3.5);
      ctx.stroke();
    }
    const tex = new THREE.CanvasTexture(cv);
    tex.colorSpace = THREE.SRGBColorSpace;
    const disc = new THREE.Mesh(
      // A ring, not a filled circle, so the disc never passes through the hole.
      new THREE.RingGeometry(radius * 1.2, radius * 3.2, 128, 1),
      new THREE.MeshBasicMaterial({
        map: tex, color: tint, transparent: true, depthWrite: false,
        side: THREE.DoubleSide, blending: THREE.AdditiveBlending
      })
    );
    disc.rotation.x = -Math.PI / 2;
    mesh.add(disc);

    const glow = new THREE.Sprite(new THREE.SpriteMaterial({
      map: this._buildGlowTexture(), color: data.glowColor ?? 0xd08850, opacity: 0.5,
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending
    }));
    glow.scale.set(radius * 3.3, radius * 3.3, 1);
    mesh.add(glow);

    // Lensed halo: the black hole's gravity bends light from the far side of
    // the disc up and over it, so a streaky bright ring always wraps the
    // black circle whichever way you look at it.
    const hs = 512, hc = hs / 2, HALO = 1.9;       // halo spans 1.0r .. 1.9r
    const rc = document.createElement('canvas');
    rc.width = rc.height = hs;
    const rctx = rc.getContext('2d');
    const r0 = hc / HALO;
    const rg = rctx.createRadialGradient(hc, hc, r0, hc, hc, hc);
    rg.addColorStop(0, 'rgba(255,255,255,0)');
    rg.addColorStop(0.03, 'rgba(255,255,255,1)');
    rg.addColorStop(0.12, 'rgba(255,246,228,0.95)');
    rg.addColorStop(0.4, 'rgba(255,214,170,0.6)');
    rg.addColorStop(0.75, 'rgba(230,150,100,0.22)');
    rg.addColorStop(1, 'rgba(160,80,50,0)');
    rctx.fillStyle = rg;
    rctx.fillRect(0, 0, hs, hs);
    rctx.globalCompositeOperation = 'destination-out';
    for (let i = 0; i < 90; i++) {
      const rr = r0 * 1.06 + Math.random() * (hc - r0 * 1.06);
      const a0 = Math.random() * Math.PI * 2;
      rctx.strokeStyle = `rgba(0,0,0,${0.12 + Math.random() * 0.4})`;
      rctx.lineWidth = 0.6 + Math.random() * 2.2;
      rctx.beginPath();
      rctx.arc(hc, hc, rr, a0, a0 + 1.5 + Math.random() * 4.5);
      rctx.stroke();
    }
    const ringTex = new THREE.CanvasTexture(rc);
    ringTex.colorSpace = THREE.SRGBColorSpace;
    const photon = new THREE.Sprite(new THREE.SpriteMaterial({
      map: ringTex, color: tint, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending
    }));
    photon.scale.set(radius * 2 * HALO, radius * 2 * HALO, 1);
    mesh.add(photon);
    if (data.dormant) {
      // A sleeping black hole has nothing falling in: no disc, no glow, only
      // a faint ring of bent starlight to show where it is.
      disc.visible = false;
      glow.visible = false;
      photon.material.color.setHex(0xbcd0ff);
      photon.material.opacity = 0.85;
      photon.scale.multiplyScalar(0.72);
    }

    // Jets: twin beams shot out along the spin axis, above and below the disc.
    if (data.jets) {
      const jc = document.createElement('canvas');
      jc.width = 8; jc.height = 128;
      const jx = jc.getContext('2d');
      const jg = jx.createLinearGradient(0, 0, 0, 128);   // top of canvas = tip at the hole
      jg.addColorStop(0, 'rgba(255,255,255,1)');
      jg.addColorStop(0.25, 'rgba(255,255,255,0.6)');
      jg.addColorStop(1, 'rgba(255,255,255,0)');
      jx.fillStyle = jg;
      jx.fillRect(0, 0, 8, 128);
      const jetTex = new THREE.CanvasTexture(jc);
      const len = radius * (data.jets.length ?? 7);
      for (const dir of [1, -1]) {
        const jet = new THREE.Mesh(
          new THREE.ConeGeometry(len * 0.07, len, 32, 1, true),
          new THREE.MeshBasicMaterial({
            map: jetTex, color: data.jets.color ?? 0xbfd8ff, transparent: true, opacity: 0.8,
            depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending
          })
        );
        // point the cone's tip at the hole and stand it on the pole
        jet.rotation.x = dir === 1 ? Math.PI : 0;
        jet.position.y = dir * (radius * 0.9 + len / 2);
        mesh.add(jet);
      }
    }
    return mesh;
  }

  _makeBodyMesh(data, radius) {
    if (isBlackHole(data)) return this._makeBlackHole(data, radius);
    let mat;
    if (data.cityLights) {
      mat = this._makeLivingWorldMaterial(data);
    } else if (data.type === 'Star') {
      // Stars are self-luminous, so an unlit bright material gives the right
      // "glowing" look without needing their own light sources.
      mat = new THREE.MeshBasicMaterial({ map: buildStarTexture(), color: data.color || 0xffffff });
    } else if (data.surface) {
      const map = buildSurfaceTexture(data);
      const gassy = ['jupiter', 'saturn', 'uranus', 'neptune', 'venusian', 'lava'].includes(data.surface);
      mat = new THREE.MeshStandardMaterial({
        map,
        // Reusing the colour map as a height map gives solid bodies lit
        // relief (crater shadows, ridges) at no extra bake cost.
        bumpMap: gassy ? null : map,
        bumpScale: BUMP_SCALE,
        roughness: data.surface === 'icy' || data.surface === 'moon' ? 0.92 : 0.85,
        metalness: 0.0
      });
      if (data.fiery) {           // so hot it glows by itself, night side included
        mat.emissive = new THREE.Color(0xffffff);
        mat.emissiveMap = map;
        mat.emissiveIntensity = 0.55;
      }
    } else {
      mat = new THREE.MeshStandardMaterial({ color: data.color || 0x888888, roughness: 0.9 });
    }

    // Optional colour wash over the texture (Ammonite's dark red-brown)
    if (data.tint !== undefined && mat.color) mat.color.setHex(data.tint);

    // Special "snowman" contact-binary geometry (Arrokoth). Two flattened
    // spheres joined along one axis to match the real shape.
    let mesh;
    if (data.shape === 'snowman') {
      const group = new THREE.Group();
      const bigR = radius * 1.05;
      const smallR = radius * 0.72;
      const big = new THREE.Mesh(new THREE.SphereGeometry(bigR, 48, 48), mat);
      big.scale.set(1.0, 0.55, 1.0);          // flattened (Arrokoth is a "pancake")
      big.position.set(-bigR * 0.55, 0, 0);
      const small = new THREE.Mesh(new THREE.SphereGeometry(smallR, 48, 48), mat);
      small.scale.set(1.0, 0.75, 1.0);
      small.position.set(bigR * 0.5, 0, 0);
      group.add(big);
      group.add(small);
      mesh = group;
    } else {
      const geo = new THREE.SphereGeometry(radius, 64, 64);
      mesh = new THREE.Mesh(geo, mat);
    }
    mesh.userData.bodyId = data.id;
    if (data.cityLights) {
      // keep the day/night line fixed to the star while the surface spins under it
      mesh.onBeforeRender = () => mat.uniforms.spin.value.setFromMatrix4(mesh.matrix);
    }
    // Give big stars a soft glow halo (same sprite the Sun uses)
    if (data.type === 'Star') {
      const glow = new THREE.Sprite(new THREE.SpriteMaterial({
        map: this._buildGlowTexture(),
        color: data.color || 0xffffff,
        transparent: true, depthWrite: false, blending: THREE.AdditiveBlending
      }));
      glow.scale.set(radius * 3.4, radius * 3.4, 1);
      mesh.add(glow);
    }
    return mesh;
  }

  _makeRing(inner, outer, ringData) {
    const geo = new THREE.RingGeometry(inner, outer, 128, 8);
    // Re-map UV so the ring texture runs radially (inner-to-outer) along U.
    const pos = geo.attributes.position;
    const uv = geo.attributes.uv;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i), y = pos.getY(i);
      const r = Math.sqrt(x * x + y * y);
      uv.setXY(i, (r - inner) / (outer - inner), 0.5);
    }
    uv.needsUpdate = true;

    const tex = buildRingTexture(ringData.color, ringData.color);
    const mat = new THREE.MeshBasicMaterial({
      map: tex,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: ringData.opacity || 0.85,
      depthWrite: false
    });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.rotation.x = -Math.PI / 2;
    return mesh;
  }

  _makeOrbitLine(radius, eccentricity = 0, color = 0x4d6c8c, opacity = 0.4) {
    const segments = 256;
    const points = [];
    const a = radius;
    const b = radius * Math.sqrt(1 - eccentricity * eccentricity);
    const c = radius * eccentricity; // focal offset: sun sits at (0,0,0)
    // Trace ellipse so that perihelion is on +X and the sun is at a focus.
    for (let i = 0; i <= segments; i++) {
      const t = (i / segments) * Math.PI * 2;
      points.push(new THREE.Vector3(Math.cos(t) * a - c, 0, Math.sin(t) * b));
    }
    const geo = new THREE.BufferGeometry().setFromPoints(points);
    const mat = new THREE.LineBasicMaterial({ color, transparent: true, opacity });
    return new THREE.Line(geo, mat);
  }

  // Place the body on its ellipse (sun at focus) using the true anomaly
  // held in entry.angle. The perihelion orientation and inclination are
  // applied by the parent orbitGroup, so the local-frame position is a
  // plain (x, 0, z) in the orbit plane.
  _updateOrbitPosition(entry) {
    const a = entry.distance;
    const e = entry.eccentricity || 0;
    const nu = entry.angle;
    const r = a * (1 - e * e) / (1 + e * Math.cos(nu));
    entry.tiltGroup.position.set(r * Math.cos(nu), 0, r * Math.sin(nu));
  }

  // ---- Labels --------------------------------------------------------------

  _addLabel(id, name, kind) {
    const el = document.createElement('div');
    el.className = 'label-tag' + (kind === 'moon' ? ' moon' : '');
    el.textContent = name;
    this.labelLayer.appendChild(el);
    this.labelEls.set(id, el);
  }

  _updateLabels() {
    if (!this.showLabels) {
      for (const el of this.labelEls.values()) el.style.display = 'none';
      return;
    }
    const w = this.renderer.domElement.clientWidth;
    const h = this.renderer.domElement.clientHeight;
    const v = new THREE.Vector3();
    const camPos = new THREE.Vector3();
    this.camera.getWorldPosition(camPos);

    for (const [id, entry] of this.bodies) {
      const el = this.labelEls.get(id);
      if (!el) continue;
      if (!shown(entry.object3D)) { el.style.display = 'none'; continue; }
      entry.object3D.getWorldPosition(v);
      const distToCam = v.distanceTo(camPos);
      // Hide moon labels when the system is zoomed out
      if (entry.isMoon && distToCam > 30) { el.style.display = 'none'; continue; }
      v.project(this.camera);
      if (v.z < -1 || v.z > 1) { el.style.display = 'none'; continue; }
      el.style.display = '';
      el.style.left = `${(v.x * 0.5 + 0.5) * w}px`;
      el.style.top = `${(-v.y * 0.5 + 0.5) * h}px`;
      el.classList.toggle('dim', distToCam > 200);
    }
  }

  // ---- Click / pick --------------------------------------------------------

  _handleClick(e) {
    if (this.surface) return;
    const rect = this.canvas.getBoundingClientRect();
    this.pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    this.pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    this.raycaster.setFromCamera(this.pointer, this.camera);

    const targets = [];
    for (const entry of this.bodies.values()) if (shown(entry.object3D)) targets.push(entry.object3D);
    const hits = this.raycaster.intersectObjects(targets, true);
    if (hits.length) {
      let obj = hits[0].object;
      while (obj && !obj.userData.bodyId) obj = obj.parent;
      if (obj && obj.userData.bodyId) {
        this._dispatchSelect(obj.userData.bodyId);
        return;
      }
    }

    // Proximity fallback: select whichever body's centre is closest to the
    // tap ray within a generous angular tolerance. Lets the user grab tiny
    // dwarf planets without having to hit them pixel-perfectly.
    let best = null;
    let bestScore = Infinity;
    const tmp = new THREE.Vector3();
    for (const [id, entry] of this.bodies) {
      if (!shown(entry.object3D)) continue;
      entry.object3D.getWorldPosition(tmp);
      // Distance from world point to ray
      const d = this.raycaster.ray.distanceToPoint(tmp);
      const camDist = tmp.distanceTo(this.camera.position);
      const radius = (entry.radius || SUN_RENDER_RADIUS) * (entry.object3D.scale.x || 1);
      // Angular miss: compare miss distance to body radius, weighted so far-away
      // bodies still need to be roughly under the tap.
      const angularMiss = d / (radius + camDist * 0.04);
      if (angularMiss < 1.0 && angularMiss < bestScore) {
        bestScore = angularMiss;
        best = id;
      }
    }
    if (best) this._dispatchSelect(best);
  }

  onSelect(cb) { this._onSelectCb = cb; }
  _dispatchSelect(id) {
    const entry = id === 'sun'
      ? { data: SUN, object3D: this.bodies.get('sun').mesh }
      : this.bodies.get(id);
    if (!entry) return;
    if (this._onSelectCb) this._onSelectCb(entry);
  }

  jumpTo(id) {
    const entry = this.bodies.get(id);
    if (!entry) return;
    const target = new THREE.Vector3();
    entry.object3D.getWorldPosition(target);
    // A black hole is framed from further back so its whole disc is in view.
    const radius = (entry.radius || SUN_RENDER_RADIUS) * (entry.object3D.scale.x || 1) *
      (isBlackHole(entry.data) ? (entry.data.dormant ? 1.6 : 3.3) : 1) *
      // very wide ring systems are framed from further back too
      (entry.data.rings && entry.data.rings.outerKm / entry.data.radiusKm > 3
        ? entry.data.rings.outerKm / entry.data.radiusKm / 1.4 : 1);
    // Frame the body so it nearly fills the viewport (~50° angular size).
    // Distance ≈ 2.2 × radius, with a small upward tilt for a 3/4 view.
    const offset = new THREE.Vector3(0, radius * 0.6, radius * 2.2);
    // Approach sunlit bodies from the Sun's side (swung 35° round) so the
    // camera arrives over the day side instead of a black night side.
    const sunPos = new THREE.Vector3();
    this.root.getWorldPosition(sunPos);
    // A planet of another star is lit by that star, not by our Sun.
    const host = entry.parentId && this.bodies.get(entry.parentId);
    if (entry.data.cityLights && host) host.object3D.getWorldPosition(sunPos);
    const toSun = sunPos.sub(target).setY(0);
    if (entry.data.type !== 'Star' && toSun.lengthSq() > 1e-6) {
      // city-light worlds are approached side-on, so both the day side and the lit-up night side show
      toSun.normalize().applyAxisAngle(new THREE.Vector3(0, 1, 0), entry.data.cityLights ? 1.45 : 0.6);
      offset.set(toSun.x * radius * 2.2, radius * 0.6, toSun.z * radius * 2.2);
    }
    const camTarget = target.clone().add(offset);
    // Disable orbit controls while we tween so user input doesn't fight it.
    this.controls.enabled = false;
    this.followTarget = entry;
    this._tweenCamera(camTarget, target, 1.0, () => {
      this.controls.enabled = true;
    });
  }

  releaseFollow() { this.followTarget = null; }

  _tweenCamera(toPos, toTarget, dur = 1.0, onDone) {
    const fromPos = this.camera.position.clone();
    const fromTarget = this.controls.target.clone();
    const t0 = performance.now();
    this._tweening = true;
    const tick = () => {
      const t = Math.min(1, (performance.now() - t0) / (dur * 1000));
      const k = t < 0.5 ? 2 * t * t : -1 + (4 - 2 * t) * t;
      this.camera.position.lerpVectors(fromPos, toPos, k);
      this.controls.target.lerpVectors(fromTarget, toTarget, k);
      if (t < 1) requestAnimationFrame(tick);
      else { this._tweening = false; if (onDone) onDone(); }
    };
    tick();
  }

  resetView() {
    this.followTarget = null;
    this._tweenCamera(new THREE.Vector3(0, 55, 150), new THREE.Vector3(0, 0, 0));
  }

  // ---- Toggles -------------------------------------------------------------

  setShowOrbits(v) {
    this.showOrbits = v;
    for (const l of this.orbitLines) l.visible = v;
  }
  setShowLabels(v) {
    this.showLabels = v;
    this._updateLabels();
  }
  setRealSize(v) {
    this.realSize = v;
    for (const [id, entry] of this.bodies) {
      if (id === 'sun' || entry.isMoon || entry.data.type === 'Star' || entry.data.sceneRadiusOverride !== undefined) continue;
      const newR = v ? this._realRadiusMap(entry.data.radiusKm) : this._radiusMap(entry.data.radiusKm);
      const newD = entry.data.sceneDistanceOverride !== undefined
        ? entry.data.sceneDistanceOverride
        : (v ? this._realDistanceMap(entry.data.distanceAU) : this._distanceMap(entry.data.distanceAU));
      entry.object3D.scale.setScalar(newR / entry.radius);
      entry.distance = newD;
      // Rebuild orbit line with new semi-major axis. It lives on the
      // orbitGroup (which already carries the perihelion + inclination
      // rotation), so no rotation needs to be re-applied here.
      entry.orbitGroup.remove(entry.orbitLine);
      const idx = this.orbitLines.indexOf(entry.orbitLine);
      if (idx >= 0) this.orbitLines.splice(idx, 1);
      const newLine = this._makeOrbitLine(newD, entry.data.eccentricity || 0);
      newLine.visible = this.showOrbits;
      entry.orbitGroup.add(newLine);
      this.orbitLines.push(newLine);
      entry.orbitLine = newLine;
      // Re-place body on the resized ellipse
      this._updateOrbitPosition(entry);
    }
  }
  setStarfield(v) {
    this.scene.background = v ? this.starfield : new THREE.Color(0x000005);
  }
  setTimeScale(v) { this.timeScale = v; }

  // ---- Sun's fate ----------------------------------------------------------
  // 'normal' restores everything; 'redgiant' and 'supernova' play out in
  // real seconds, independent of the time-speed slider.

  setSunFate(mode) {
    const sun = this.bodies.get('sun');
    if (!this._fate) {
      const shell = new THREE.Mesh(
        new THREE.SphereGeometry(1, 48, 32),
        new THREE.MeshBasicMaterial({
          color: 0xbfe0ff, transparent: true, opacity: 0, depthWrite: false,
          blending: THREE.AdditiveBlending, side: THREE.DoubleSide
        })
      );
      shell.visible = false;
      this.root.add(shell);
      const clouds = [0xff5fa8, 0x6f8dff].map((color) => {
        const sp = new THREE.Sprite(new THREE.SpriteMaterial({
          map: this._buildGlowTexture(), color, transparent: true, opacity: 0,
          depthWrite: false, blending: THREE.AdditiveBlending
        }));
        sp.visible = false;
        this.root.add(sp);
        return sp;
      });
      const flash = document.createElement('div');
      flash.style.cssText = 'position:fixed;inset:0;background:#fff;opacity:0;pointer-events:none;z-index:50;';
      document.body.appendChild(flash);
      this._fate = { shell, clouds, flash, glow: sun.mesh.children.find((c) => c.isSprite) };
    }
    const f = this._fate;
    f.mode = mode;
    // The red giant grows until its surface lies between Venus and Earth.
    f.giant = (this.bodies.get('venus').distance + this.bodies.get('earth').distance) / 2 / SUN_RENDER_RADIUS;
    f.t = 0;
    // Start every run from the ordinary Sun.
    sun.mesh.scale.setScalar(1);
    sun.mesh.material.color.set(0xffffff);
    f.glow.material.color.set(0xffb040);
    f.glow.scale.setScalar(SUN_RENDER_RADIUS * 3.2);
    f.glow.material.opacity = 1;
    this.sunLight.color.set(0xfff1c2);
    this.sunLight.intensity = 2.6;
    f.shell.visible = false;
    f.clouds.forEach((c) => { c.visible = false; });
    f.flash.style.opacity = '0';
    for (const [id, entry] of this.bodies) {
      if (id === 'sun' || entry.isMoon) continue;
      entry.tiltGroup.visible = true;
      if (entry.orbitLine) entry.orbitLine.visible = this.showOrbits;
    }
  }

  // Hide every planet-field body the Sun (or blast wave) has reached.
  _consumeWithin(radius) {
    for (const [id, entry] of this.bodies) {
      if (id === 'sun' || entry.isMoon || entry.data.sceneDistanceOverride !== undefined) continue;
      if (entry.tiltGroup.visible && entry.tiltGroup.position.length() < radius) {
        entry.tiltGroup.visible = false;
        if (entry.orbitLine) entry.orbitLine.visible = false;
        if (this.followTarget === entry || (this.followTarget && !shown(this.followTarget.object3D))) {
          this.followTarget = null;
        }
      }
    }
  }

  _updateSunFate(dt) {
    const f = this._fate;
    if (!f || !f.mode || f.mode === 'normal') return;
    f.t += dt;
    const t = f.t;
    const sun = this.bodies.get('sun');
    const ease = (x) => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x); };
    const white = new THREE.Color(0xffffff);

    if (f.mode === 'redgiant') {
      // 14 s swell to ~5× — enough to swallow Mercury and Venus and stop just short of Earth.
      const k = ease(t / 14);
      const scale = 1 + (f.giant - 1) * k + (k >= 1 ? Math.sin(t * 0.8) * 0.04 : 0); // slow pulsing once swollen
      sun.mesh.scale.setScalar(scale);
      sun.mesh.material.color.copy(white).lerp(new THREE.Color(1.0, 0.36, 0.2), k);
      f.glow.material.color.set(0xffb040).lerp(new THREE.Color(0xff4a1c), k);
      this.sunLight.color.set(0xfff1c2).lerp(new THREE.Color(0xff7a4a), k);
      this.sunLight.intensity = 2.6 + 0.8 * k;
      this._consumeWithin(SUN_RENDER_RADIUS * scale);
      return;
    }

    if (f.mode === 'whitedwarf' || f.mode === 'blackdwarf') {
      // Red giant first, then the outer layers drift off as a glowing
      // bubble while the core shrinks to a tiny white dwarf.
      const quick = f.mode === 'blackdwarf';
      const T_GIANT = quick ? 6 : 9, T_SHRUNK = quick ? 9.5 : 13;
      const red = new THREE.Color(1.0, 0.36, 0.2);
      if (t < T_GIANT) {
        const k = ease(t / T_GIANT);
        const scale = 1 + (f.giant - 1) * k;
        sun.mesh.scale.setScalar(scale);
        sun.mesh.material.color.copy(white).lerp(red, k);
        f.glow.material.color.set(0xffb040).lerp(new THREE.Color(0xff4a1c), k);
        this.sunLight.color.set(0xfff1c2).lerp(new THREE.Color(0xff7a4a), k);
        this.sunLight.intensity = 2.6 + 0.8 * k;
        this._consumeWithin(SUN_RENDER_RADIUS * scale);
      } else {
        const b = t - T_GIANT;
        const k = ease(b / (T_SHRUNK - T_GIANT));
        sun.mesh.scale.setScalar(f.giant - (f.giant - 0.1) * k);
        sun.mesh.material.color.copy(red).lerp(new THREE.Color(0xeef4ff), k);
        f.glow.material.color.set(0xff4a1c).lerp(new THREE.Color(0xcfe0ff), k);
        f.glow.scale.setScalar(SUN_RENDER_RADIUS * (3.2 + 9 * k));
        this.sunLight.color.set(0xff7a4a).lerp(new THREE.Color(0xdfe8ff), k);
        this.sunLight.intensity = 3.4 - 2.4 * k;
        const r = Math.min(SUN_RENDER_RADIUS * f.giant + 48, SUN_RENDER_RADIUS * f.giant + b * 5);
        f.shell.visible = true;
        f.shell.material.color.set(0x58e0c0);
        f.shell.scale.setScalar(r);
        f.shell.material.opacity = 0.12;
        f.clouds.forEach((c, i) => {
          c.visible = true;
          c.scale.setScalar(r * (i ? 1.4 : 1.9));
          c.material.opacity = 0.14 * Math.min(1, b / 2);
        });
        if (quick && t > T_SHRUNK + 1.5) {
          // Trillions of years of cooling: white, to orange, to a cold dark cinder.
          const c = ease((t - T_SHRUNK - 1.5) / 10);
          const orange = new THREE.Color(0xff8a3a);
          if (c < 0.5) sun.mesh.material.color.set(0xeef4ff).lerp(orange, c * 2);
          else sun.mesh.material.color.copy(orange).lerp(new THREE.Color(0x120906), (c - 0.5) * 2);
          f.glow.material.color.copy(sun.mesh.material.color);
          f.glow.material.opacity = 1 - c;
          this.sunLight.color.copy(sun.mesh.material.color).lerp(white, 0.3);
          this.sunLight.intensity = 1.0 * (1 - c) + 0.02;
          f.shell.material.opacity *= (1 - c);
          f.clouds.forEach((cl) => { cl.material.opacity *= (1 - c); });
        }
      }
      return;
    }

    // Supernova: brighten and swell, collapse, flash, blast wave, remnant.
    const T_COLLAPSE = 3.0, T_BANG = 3.6;
    if (t < T_COLLAPSE) {
      const k = ease(t / T_COLLAPSE);
      sun.mesh.scale.setScalar(1 + 0.7 * k + Math.sin(t * 14) * 0.03 * k);
      f.glow.material.color.set(0xffb040).lerp(white, k);
      f.glow.scale.setScalar(SUN_RENDER_RADIUS * (3.2 + 2.5 * k));
      this.sunLight.intensity = 2.6 + 3 * k;
    } else if (t < T_BANG) {
      const k = ease((t - T_COLLAPSE) / (T_BANG - T_COLLAPSE));
      sun.mesh.scale.setScalar(1.7 - 1.58 * k);
    } else {
      const b = t - T_BANG;
      // what is left: a tiny, hot, blue-white core
      sun.mesh.scale.setScalar(0.12);
      sun.mesh.material.color.set(0xcfe2ff);
      f.glow.material.color.set(0x9fc4ff);
      f.glow.scale.setScalar(SUN_RENDER_RADIUS * 6);
      this.sunLight.color.set(0xbfd4ff);
      this.sunLight.intensity = Math.max(0.6, 5 - b * 0.6);
      f.flash.style.opacity = String(Math.max(0, 1 - b / 2.5));
      // blast wave
      const r = 2 + b * 42;
      f.shell.visible = r < 520;
      f.shell.material.color.set(0xbfe0ff);
      f.shell.scale.setScalar(r);
      f.shell.material.opacity = Math.max(0, 0.55 * (1 - r / 520));
      this._consumeWithin(r);
      // glowing cloud of debris left behind
      const grow = ease(b / 9);
      f.clouds.forEach((c, i) => {
        c.visible = true;
        c.scale.setScalar((i ? 120 : 170) * (0.15 + 0.85 * grow));
        c.material.opacity = 0.28 * Math.min(1, b / 1.5);
      });
    }
  }

  // ---- AR ------------------------------------------------------------------

  setupAR(arButtonEl) {
    if (!('xr' in navigator)) {
      arButtonEl.textContent = 'AR not supported';
      arButtonEl.disabled = true;
      return;
    }
    navigator.xr.isSessionSupported('immersive-ar').then((ok) => {
      if (!ok) {
        arButtonEl.textContent = 'AR not available';
        arButtonEl.disabled = true;
        return;
      }
      const real = ARButton.createButton(this.renderer, {
        requiredFeatures: ['hit-test'],
        optionalFeatures: ['dom-overlay'],
        domOverlay: { root: document.body }
      });
      // Style the auto-generated button to match the page button, but actually
      // forward clicks from our visible button into the hidden ARButton.
      real.style.display = 'none';
      document.body.appendChild(real);
      arButtonEl.disabled = false;
      arButtonEl.textContent = 'Enter AR';
      arButtonEl.addEventListener('click', () => real.click());

      this._setupHitTest();
    }).catch(() => {
      arButtonEl.textContent = 'AR unavailable';
      arButtonEl.disabled = true;
    });

    this.renderer.xr.addEventListener('sessionstart', () => this._onAREnter());
    this.renderer.xr.addEventListener('sessionend', () => this._onARExit());
  }

  _setupHitTest() {
    this.reticle = new THREE.Mesh(
      new THREE.RingGeometry(0.06, 0.075, 32).rotateX(-Math.PI / 2),
      new THREE.MeshBasicMaterial({ color: 0x67b3ff })
    );
    this.reticle.matrixAutoUpdate = false;
    this.reticle.visible = false;
    this.scene.add(this.reticle);

    this.controller = this.renderer.xr.getController(0);
    this.controller.addEventListener('select', () => {
      if (this.reticle.visible && !this.placed) {
        this.root.position.setFromMatrixPosition(this.reticle.matrix);
        this.root.scale.setScalar(0.0035); // 1 unit ≈ 3.5 mm in AR space
        this.placed = true;
        const hint = document.getElementById('ar-hint');
        if (hint) hint.classList.add('hidden');
      }
    });
    this.scene.add(this.controller);
  }

  async _onAREnter() {
    this.scene.background = null;
    this.controls.enabled = false;
    this.placed = false;
    this.root.scale.setScalar(0.0035);
    this.root.position.set(0, -0.5, -1.5); // tentative until placed
    const hint = document.getElementById('ar-hint');
    if (hint) hint.classList.remove('hidden');

    const session = this.renderer.xr.getSession();
    const refSpace = await session.requestReferenceSpace('viewer');
    this.hitTestSource = await session.requestHitTestSource({ space: refSpace });
  }

  _onARExit() {
    this.scene.background = this.starfield;
    this.controls.enabled = true;
    this.root.scale.setScalar(1);
    this.root.position.set(0, 0, 0);
    if (this.reticle) this.reticle.visible = false;
    this.placed = false;
    document.getElementById('ar-hint')?.classList.add('hidden');
    this.hitTestSource = null;
  }

  _updateAR(frame) {
    if (!frame || !this.hitTestSource) return;
    const refSpace = this.renderer.xr.getReferenceSpace();
    const results = frame.getHitTestResults(this.hitTestSource);
    if (results.length && !this.placed) {
      const pose = results[0].getPose(refSpace);
      this.reticle.visible = true;
      this.reticle.matrix.fromArray(pose.transform.matrix);
    } else if (this.placed) {
      this.reticle.visible = false;
    }
  }

  // ---- Surface views -------------------------------------------------------

  hasSurface(id) { return !!getSurface(id); }

  enterSurface(id, opts = {}) {
    if (!getSurface(id) || this.surface) return null;
    this.surface = new SurfaceView(this.canvas, id, opts);
    this.controls.enabled = false;
    this.labelLayer.style.display = 'none';
    return getSurface(id);
  }

  surfaceUi() { return this.surface ? this.surface.ui() : null; }
  surfaceCall(name, ...args) { if (this.surface && typeof this.surface[name] === 'function') return this.surface[name](...args); }
  surfaceJump() { if (this.surface) this.surface.jump(); }
  surfaceGravity() { return this.surface ? this.surface.gravity : 1; }

  setSurfaceMove(x, y) { if (this.surface) { this.surface.move.x = x; this.surface.move.y = y; } }

  exitSurface() {
    if (!this.surface) return;
    this.surface.dispose();
    this.surface = null;
    this.controls.enabled = true;
    this.labelLayer.style.display = '';
  }

  // A small glowing pin on each world you can land on.
  _addLandingPins() {
    for (const id of landableIds()) {
      const entry = this.bodies.get(id);
      const target = entry && (entry.object3D || entry.mesh);
      if (!target || entry.data?.type === 'Star' || id === 'sun') continue;   // a pin would be lost in a star's glare
      const r = entry.radius;
      const pin = new THREE.Sprite(new THREE.SpriteMaterial({
        map: this._buildGlowTexture(), color: 0x7af0ff, transparent: true, depthWrite: false,
        blending: THREE.AdditiveBlending
      }));
      pin.scale.set(r * 0.22, r * 0.22, 1);
      pin.position.set(r * 0.62, r * 0.48, r * 0.66).multiplyScalar(1.0);
      target.add(pin);
    }
  }

  // ---- Animation loop ------------------------------------------------------

  start() {
    this.renderer.setAnimationLoop((time, frame) => this._tick(time, frame));
  }

  _tick(time, frame) {
    const dt = Math.min(0.05, this.clock.getDelta()); // seconds
    // Standing on a world: draw that view instead of the space scene.
    if (this.surface) {
      this.surface.update(dt);
      this.renderer.render(this.surface.scene, this.surface.camera);
      return;
    }
    const days = dt * this.timeScale;
    this.simTime += days;

    // Sun rotation
    const sun = this.bodies.get('sun');
    if (sun) sun.mesh.rotation.y += dt * 0.02;
    this._updateSunFate(dt);
    this._updateFlames(time / 1000);

    // Planets / dwarfs / moons
    for (const [id, entry] of this.bodies) {
      if (id === 'sun') continue;
      const d = entry.data;
      // Orbital motion — advance true anomaly then place on ellipse
      const orbitalDays = Math.abs(d.orbitalDays || 365);
      const orbitalRate = (Math.PI * 2) / orbitalDays;
      entry.angle += orbitalRate * days * (d.orbitalDays < 0 ? -1 : 1);
      // Moons don't use the elliptical math (no eccentricity data), keep them
      // on the orbitGroup rotation path.
      if (entry.isMoon) {
        entry.orbitGroup.rotation.y = entry.angle;
      } else {
        this._updateOrbitPosition(entry);
      }

      // Self rotation
      const rotHours = d.rotationHours || 24;
      const spinPerDay = (Math.PI * 2) / (Math.abs(rotHours) / 24);
      entry.object3D.rotation.y += spinPerDay * days * (rotHours < 0 ? -1 : 1);

      if (entry.clouds) entry.clouds.rotation.y += spinPerDay * days * 0.3;
    }

    // Camera follow: keep the OrbitControls target glued to the body and
    // shift the camera by the same delta so its relative offset is preserved.
    if (this.followTarget && this.followTarget.object3D && !this._tweening) {
      const newTarget = new THREE.Vector3();
      this.followTarget.object3D.getWorldPosition(newTarget);
      const delta = newTarget.clone().sub(this.controls.target);
      this.controls.target.copy(newTarget);
      this.camera.position.add(delta);
    }

    // AR hit testing
    if (frame) this._updateAR(frame);

    this.controls.update();
    this._updateLabels();

    this.renderer.render(this.scene, this.camera);
  }

  _onResize() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
  }

  getBody(id) { return this.bodies.get(id); }
  bodyList() {
    const out = [];
    for (const [id, e] of this.bodies) out.push({ id, name: e.data.name, type: e.data.type });
    return out;
  }
}
