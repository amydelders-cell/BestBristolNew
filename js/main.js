import { SolarSystem } from './scene.js?v=20261220i';
import { allBodies, SUN } from './data.js?v=20261220i';

const canvas = document.getElementById('scene');
const loading = document.getElementById('loading');

function showError(msg) {
  loading.innerHTML = `<div style="max-width:80%;text-align:center;padding:1rem">
    <h2 style="margin:0 0 0.5rem;color:#ffb84d">Couldn't start the scene</h2>
    <p style="font-size:0.9rem;line-height:1.4">${msg}</p>
    <p style="font-size:0.8rem;color:#8a93a8;margin-top:1rem">Try reloading. On older devices, this view needs WebGL — you may need a more recent browser.</p>
  </div>`;
}

let sys;
try {
  sys = new SolarSystem(canvas);
  window.solarSystem = sys;
  sys.start();
} catch (err) {
  console.error(err);
  showError(String(err && err.message || err));
  throw err;
}

// Hide loading once the first frame ships, with a hard fallback so the
// user never gets stuck on the spinner.
let hidden = false;
const hide = () => { if (!hidden) { hidden = true; loading.classList.add('gone'); } };
requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(hide, 100)));
setTimeout(hide, 4000);
window.addEventListener('error', (e) => { showError(e.message || 'Unknown error'); });

// --- AR ---------------------------------------------------------------------
const arButton = document.getElementById('ar-button');
sys.setupAR(arButton);

// --- Controls ---------------------------------------------------------------
const speed = document.getElementById('speed');
const speedReadout = document.getElementById('speed-readout');
const speedFromSlider = (raw) => {
  // Each equal step of the slider multiplies the speed by the same amount
  // (0.1x at the left, then 1x, 10x, 100x ... up to a million days a second),
  // so slow speeds get as much room on the slider as the huge ones.
  const t = Math.max(0, Math.min(1, parseInt(raw, 10) / 1000));
  if (t === 0) return 0;
  const v = 0.1 * Math.pow(10, 7 * t);
  const mag = Math.pow(10, Math.floor(Math.log10(v)) - 1);   // keep two significant figures
  return Math.round(v / mag) * mag;
};
const fmtSpeed = (v) => {
  if (v >= 1_000_000) return (v / 1_000_000).toFixed(1) + 'M×';
  if (v >= 1_000) return (v / 1_000).toFixed(v >= 10_000 ? 0 : 1) + 'k×';
  if (v < 10) return parseFloat(v.toFixed(2)) + '×';
  return Math.round(v) + '×';
};
const updateSpeedReadout = () => {
  const v = speedFromSlider(parseInt(speed.value, 10));
  speedReadout.textContent = fmtSpeed(v);
  sys.setTimeScale(v);
};
speed.addEventListener('input', updateSpeedReadout);
updateSpeedReadout();

document.getElementById('toggle-orbits').addEventListener('change', (e) => sys.setShowOrbits(e.target.checked));
document.getElementById('toggle-labels').addEventListener('change', (e) => sys.setShowLabels(e.target.checked));
document.getElementById('toggle-realsize').addEventListener('change', (e) => sys.setRealSize(e.target.checked));
document.getElementById('toggle-stars').addEventListener('change', (e) => sys.setStarfield(e.target.checked));
document.getElementById('reset-view').addEventListener('click', () => sys.resetView());

// --- Sun's future ------------------------------------------------------------
const fateNotes = {
  normal: '',
  redgiant: 'In about 5 billion years the Sun will swell into a red giant, swallowing Mercury and Venus and scorching Earth.',
  whitedwarf: 'The Sun\'s real ending: after its red giant phase it will puff off its outer layers as a glowing cloud, leaving a white dwarf — a hot core about the size of Earth that slowly cools.',
  blackdwarf: 'Even further ahead: over trillions of years the white dwarf will cool and fade into a cold, dark black dwarf. The universe is not old enough for any to exist yet.',
  supernova: 'Just pretend! The real Sun is too small to explode — only stars at least 8 times heavier go supernova.'
};
const fateButtons = document.querySelectorAll('[data-fate]');
fateButtons.forEach((btn) => btn.addEventListener('click', () => {
  const mode = btn.dataset.fate;
  fateButtons.forEach((b) => b.classList.toggle('active', b === btn));
  document.getElementById('fate-note').textContent = fateNotes[mode];
  sys.resetView();
  sys.setSunFate(mode);
}));

// --- Jump-to dropdown -------------------------------------------------------
const jump = document.getElementById('jump');
const flat = allBodies();
// One flat alphabetical list, no groups. Parent planet shown after moon names.
const parentName = (b) => (flat.find((x) => x.id === b.parent) || {}).name || b.parent;
const items = flat.map(b => ({
  id: b.id,
  label: b.name + (b.parent ? ` — ${b.type === 'Moon' ? 'moon of' : 'orbits'} ${parentName(b)}` : ''),
  sort: b.name.toLowerCase()
})).sort((a, b) => a.sort.localeCompare(b.sort));
for (const it of items) {
  const opt = document.createElement('option');
  opt.value = it.id;
  opt.textContent = it.label;
  jump.appendChild(opt);
}
jump.addEventListener('change', () => {
  if (!jump.value) return;
  sys.jumpTo(jump.value);
  showInfo(jump.value);
});

// --- Info panel -------------------------------------------------------------
const info = document.getElementById('info');
const infoName = document.getElementById('info-name');
const infoType = document.getElementById('info-type');
const infoStats = document.getElementById('info-stats');
const infoDesc = document.getElementById('info-desc');
document.getElementById('info-close').addEventListener('click', () => info.classList.add('hidden'));

// --- Landing on a world -------------------------------------------------------
const landBtn = document.getElementById('land-btn');
const surfaceHud = document.getElementById('surface-hud');
landBtn.addEventListener('click', () => {
  const cfg = sys.enterSurface(landBtn.dataset.body);
  if (!cfg) return;
  document.getElementById('surface-title').textContent = cfg.title;
  document.getElementById('surface-note').textContent = cfg.note;
  document.body.classList.add('on-surface');
  surfaceHud.classList.remove('hidden');
  joy.classList.remove('hidden');
  jumpBtn.classList.remove('hidden');
  const g = sys.surfaceGravity();
  const high = 1 / Math.max(0.06, g);          // jump height compared with Earth
  document.getElementById('surface-gravity').textContent =
    `Gravity: ${g >= 0.1 ? g.toFixed(2) : g.toPrecision(1)} × Earth's. ` +
    (g < 0.06 ? `Really you could jump about ${Math.round(1 / g)} times higher than at home and float for minutes, so jumps are toned down here to about 17 times.`
      : high > 1.15 ? `You can jump about ${high >= 10 ? Math.round(high) : high.toFixed(1)} times higher than at home.`
      : high < 0.85 ? `You would feel heavy: jumps are only about ${Math.round(high * 100)}% as high as at home.`
      : 'Jumping feels much like it does at home.');
});
const jumpBtn = document.getElementById('jump-btn');
jumpBtn.addEventListener('pointerdown', (e) => { e.preventDefault(); sys.surfaceJump(); });
window.addEventListener('keydown', (e) => { if (e.key === ' ' && document.body.classList.contains('on-surface')) sys.surfaceJump(); });

// Walking pad: push the knob the way you want to go.
const joy = document.getElementById('joystick');
const joyKnob = document.getElementById('joy-knob');
let joyId = null;
const joySet = (x, y) => {
  joyKnob.style.transform = `translate(${x * 38}px, ${y * 38}px)`;
  sys.setSurfaceMove(x, y);
};
const joyFrom = (e) => {
  const r = joy.getBoundingClientRect();
  let x = (e.clientX - (r.left + r.width / 2)) / (r.width / 2);
  let y = (e.clientY - (r.top + r.height / 2)) / (r.height / 2);
  const d = Math.hypot(x, y);
  if (d > 1) { x /= d; y /= d; }
  joySet(x, y);
};
joy.addEventListener('pointerdown', (e) => { joyId = e.pointerId; joy.setPointerCapture(e.pointerId); joyFrom(e); e.preventDefault(); });
joy.addEventListener('pointermove', (e) => { if (e.pointerId === joyId) joyFrom(e); });
const joyEnd = (e) => { if (e.pointerId === joyId) { joyId = null; joySet(0, 0); } };
joy.addEventListener('pointerup', joyEnd);
joy.addEventListener('pointercancel', joyEnd);
// Arrow keys / WASD do the same on a keyboard.
const keys = new Set();
const keyMove = () => {
  const x = (keys.has('ArrowRight') || keys.has('d') ? 1 : 0) - (keys.has('ArrowLeft') || keys.has('a') ? 1 : 0);
  const y = (keys.has('ArrowDown') || keys.has('s') ? 1 : 0) - (keys.has('ArrowUp') || keys.has('w') ? 1 : 0);
  sys.setSurfaceMove(x, y);
};
window.addEventListener('keydown', (e) => { if (document.body.classList.contains('on-surface')) { keys.add(e.key); keyMove(); } });
window.addEventListener('keyup', (e) => { if (keys.delete(e.key)) keyMove(); });

document.getElementById('surface-back').addEventListener('click', () => {
  joy.classList.add('hidden');
  jumpBtn.classList.add('hidden');
  joySet(0, 0);
  sys.exitSurface();
  document.body.classList.remove('on-surface');
  surfaceHud.classList.add('hidden');
});

function showInfo(id) {
  const data = id === 'sun' ? SUN : flat.find((b) => b.id === id);
  if (!data) return;
  infoName.textContent = data.name;
  infoType.textContent = data.type;
  infoStats.innerHTML = '';
  const stats = [];
  if (data.radiusKm) stats.push(['Radius', `${data.radiusKm.toLocaleString()} km`]);
  if (data.distanceAU) stats.push(['Distance from Sun', `${data.distanceAU.toFixed(2)} AU`]);
  if (data.distanceKm && data.parent) stats.push([`Distance from ${parentName(data)}`, `${data.distanceKm.toLocaleString()} km`]);
  if (data.orbitalDays && data.orbitalDays < 1e9) {
    const d = Math.abs(data.orbitalDays);
    stats.push(['Orbital period', d > 365 ? `${(d / 365.25).toFixed(2)} years` : `${d.toFixed(2)} days`]);
  }
  if (data.rotationHours) {
    const h = Math.abs(data.rotationHours);
    const retro = data.rotationHours < 0 ? ' (retrograde)' : '';
    stats.push(['Day length', h > 48 ? `${(h / 24).toFixed(2)} days${retro}` : `${h.toFixed(2)} h${retro}`]);
  }
  if (data.tiltDeg !== undefined) stats.push(['Axial tilt', `${data.tiltDeg.toFixed(2)}°`]);
  if (data.eccentricity !== undefined && data.eccentricity > 0) stats.push(['Eccentricity', data.eccentricity.toFixed(3)]);
  for (const [k, v] of stats) {
    const dt = document.createElement('dt'); dt.textContent = k;
    const dd = document.createElement('dd'); dd.textContent = v;
    infoStats.appendChild(dt); infoStats.appendChild(dd);
  }
  infoDesc.textContent = data.description || '';
  document.getElementById('sun-fate').classList.toggle('hidden', id !== 'sun');
  landBtn.classList.toggle('hidden', !sys.hasSurface(id));
  landBtn.dataset.body = id;
  info.classList.remove('hidden');
}

sys.onSelect((entry) => {
  showInfo(entry.data.id);
  sys.jumpTo(entry.data.id); // fly camera in and lock on
});

// Open Sun info on first load briefly to advertise the feature
setTimeout(() => showInfo('sun'), 1200);
