import { SolarSystem } from './scene.js?v=20261221a';
import { allBodies, SUN } from './data.js?v=20261221a';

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
// --- Sounds: all made on the spot, nothing to download ---------------------
let audio = null, muted = false;
const tone = (freq, to, dur, type = 'sine', vol = 0.25, when = 0) => {
  const t0 = audio.currentTime + when;
  const o = audio.createOscillator(), g = audio.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, t0);
  o.frequency.exponentialRampToValueAtTime(Math.max(20, to), t0 + dur);
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(vol, t0 + 0.02);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  o.connect(g); g.connect(audio.destination);
  o.start(t0); o.stop(t0 + dur + 0.05);
};
function playSound(name) {
  if (muted) return;
  try {
    audio = audio || new (window.AudioContext || window.webkitAudioContext)();
    if (audio.state === 'suspended') audio.resume();
    if (name === 'boing') tone(180, 620, 0.32, 'sine', 0.3);
    else if (name === 'pop') tone(520, 140, 0.12, 'triangle', 0.3);
    else if (name === 'slide') { tone(200, 900, 0.45, 'sawtooth', 0.12); tone(900, 200, 0.45, 'sawtooth', 0.12, 0.45); }
    else if (name === 'giggle') [0, 0.09, 0.18, 0.27, 0.36].forEach((w, i) => tone(700 + (i % 2) * 260, 950 + (i % 2) * 200, 0.08, 'square', 0.1, w));
    else if (name === 'whoosh') { tone(90, 1100, 1.1, 'sawtooth', 0.14); tone(140, 1500, 1.1, 'sine', 0.16, 0.05); }
    else if (name === 'land') tone(900, 110, 0.8, 'sine', 0.2);
    else if (name === 'music') {
      const notes = [262, 330, 392, 523, 392, 330, 262, 392, 294, 349, 440, 587, 440, 349, 294, 440];
      for (let bar = 0; bar < 2; bar++) notes.forEach((f, i) => {
        const w = (bar * notes.length + i) * 0.28;
        tone(f, f, 0.22, 'triangle', 0.18, w);
        if (i % 2 === 0) tone(f / 2, f / 2, 0.2, 'sine', 0.16, w);
      });
    }
  } catch (err) { /* no sound on this device: carry on silently */ }
}

// --- Landing and playing -------------------------------------------------------
const ALIEN_WORLDS = ['kepler452b', 'l9859f', 'proximaB', 'hd20794d'];
const saucerBtn = document.getElementById('saucer-btn');
const upBtn = document.getElementById('up-btn');
const downBtn = document.getElementById('down-btn');
const nextBtn = document.getElementById('next-btn');
const danceBtn = document.getElementById('dance-btn');
const muteBtn = document.getElementById('mute-btn');
let currentWorld = null, uiTimer = null;

function land(id, opts = {}) {
  const cfg = sys.enterSurface(id, { ...opts, onSound: playSound });
  if (!cfg) return;
  currentWorld = id;
  if (opts.play) playMode = true;
  document.getElementById('surface-title').textContent = cfg.title;
  document.getElementById('surface-note').textContent = cfg.note;
  document.body.classList.add('on-surface');
  document.body.classList.toggle('play-mode', playMode);
  document.getElementById('surface-back').textContent = playMode ? '🏠' : '⬅ Back to space';
  surfaceHud.classList.remove('hidden');
  joy.classList.remove('hidden');
  muteBtn.classList.remove('hidden');
  const g = sys.surfaceGravity();
  const high = 1 / Math.max(0.06, g);          // jump height compared with Earth
  document.getElementById('surface-gravity').textContent =
    `Gravity: ${g >= 0.1 ? g.toFixed(2) : g.toPrecision(1)} × Earth's. ` +
    (g < 0.06 ? `Really you could jump about ${Math.round(1 / g)} times higher than at home and float for minutes, so jumps are toned down here to about 17 times.`
      : high > 1.15 ? `You can jump about ${high >= 10 ? Math.round(high) : high.toFixed(1)} times higher than at home.`
      : high < 0.85 ? `You would feel heavy: jumps are only about ${Math.round(high * 100)}% as high as at home.`
      : 'Jumping feels much like it does at home.');
  refreshPlayButtons();
  clearInterval(uiTimer);
  uiTimer = setInterval(refreshPlayButtons, 200);
}
let playMode = false;

// Show only the buttons that do something right now.
function refreshPlayButtons() {
  const ui = sys.surfaceUi();
  if (!ui) return;
  jumpBtn.classList.toggle('hidden', ui.flying);
  upBtn.classList.toggle('hidden', !ui.flying);
  downBtn.classList.toggle('hidden', !ui.flying);
  nextBtn.classList.toggle('hidden', !ui.flying);
  danceBtn.classList.toggle('hidden', !ui.aliens);
  saucerBtn.classList.toggle('hidden', !(ui.near || ui.flying));
  saucerBtn.textContent = ui.flying ? '⬇️ Out' : '🛸 Get in';
}
function leaveSurface() {
  clearInterval(uiTimer);
  [joy, jumpBtn, upBtn, downBtn, nextBtn, danceBtn, saucerBtn, muteBtn].forEach((b) => b.classList.add('hidden'));
  joySet(0, 0);
  sys.exitSurface();
  surfaceHud.classList.add('hidden');
}

landBtn.addEventListener('click', () => { playMode = false; land(landBtn.dataset.body); });
document.getElementById('play-btn').addEventListener('click', () => { playSound('boing'); land(ALIEN_WORLDS[0], { play: true }); });
saucerBtn.addEventListener('click', () => { sys.surfaceCall('toggleSaucer'); refreshPlayButtons(); });
danceBtn.addEventListener('click', () => sys.surfaceCall('dance'));
muteBtn.addEventListener('click', () => { muted = !muted; muteBtn.textContent = muted ? '🔇' : '🔊'; });
// blast off to the next alien world, still in the saucer
nextBtn.addEventListener('click', () => {
  playSound('whoosh');
  const flash = document.getElementById('blastoff');
  flash.classList.add('on');
  setTimeout(() => {
    const next = ALIEN_WORLDS[(ALIEN_WORLDS.indexOf(currentWorld) + 1) % ALIEN_WORLDS.length];
    leaveSurface();
    land(next, { flying: true });
    setTimeout(() => flash.classList.remove('on'), 150);
  }, 450);
});
const hold = (btn, v) => {
  btn.addEventListener('pointerdown', (e) => { e.preventDefault(); btn.setPointerCapture(e.pointerId); sys.surfaceCall('setLift', v); });
  const stop = () => sys.surfaceCall('setLift', 0);
  btn.addEventListener('pointerup', stop);
  btn.addEventListener('pointercancel', stop);
};
hold(upBtn, 1);
hold(downBtn, -1);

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
  leaveSurface();
  document.body.classList.remove('on-surface', 'play-mode');
  playMode = false;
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
