(function () {
'use strict';

const CFG = window.GAME_CONFIG;
const NS = 'e4lgame:' + CFG.slug + ':';
const $ = id => document.getElementById(id);
const DEBUG = /[?&]debug\b/.test(location.search);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const rand = (a, b) => a + Math.random() * (b - a);
const pick = arr => arr[Math.floor(Math.random() * arr.length)];
const fmt = n => Math.round(n).toLocaleString('en-ZA').replace(/,/g, ' ');

// Storage can be unavailable (private mode, sandboxed embeds); fall back to memory.
const mem = {};
const store = {
  get(k, d) { try { const v = localStorage.getItem(NS + k); return v == null ? (k in mem ? mem[k] : d) : JSON.parse(v); } catch (e) { return k in mem ? mem[k] : d; } },
  set(k, v) { mem[k] = v; try { localStorage.setItem(NS + k, JSON.stringify(v)); } catch (e) {} }
};

/* ------------------------------------------------------------------ theme */
const C = CFG.brand.colors;
const root = document.documentElement.style;
root.setProperty('--primary', C.primary); root.setProperty('--accent', C.accent);
root.setProperty('--good', C.good); root.setProperty('--ink', C.ink);
root.setProperty('--text', C.text || C.ink); root.setProperty('--surface', C.surface || '#fff');
const FONTS = CFG.brand.fonts || {}, BODY = FONTS.body || "'Fredoka',ui-rounded,system-ui,sans-serif";
root.setProperty('--font', BODY); root.setProperty('--display', FONTS.display || BODY);
root.setProperty('--bg-top', C.bgTop); root.setProperty('--bg-bottom', C.bgBottom);

/* ------------------------------------------------------------ ingredients */
// Every item is drawn around (0,0) inside a circle of radius r.
const KINDS = {
  strawberry: { type: 'fruit', draw(c, r) {
    c.fillStyle = '#E8334F'; c.beginPath(); c.moveTo(0, r);
    c.bezierCurveTo(-r * 1.35, r * .1, -r * .95, -r * .95, 0, -r * .6);
    c.bezierCurveTo(r * .95, -r * .95, r * 1.35, r * .1, 0, r); c.fill();
    c.fillStyle = '#FFE0A8';
    [[-.38, -.15], [.36, -.2], [0, .2], [-.22, .5], [.24, .48], [0, -.3]].forEach(p => {
      c.beginPath(); c.ellipse(p[0] * r, p[1] * r, r * .055, r * .09, 0, 0, 7); c.fill();
    });
    c.fillStyle = '#17A673';
    for (let i = -1; i <= 1; i++) { c.save(); c.translate(0, -r * .62); c.rotate(i * .9); c.beginPath(); c.ellipse(0, -r * .16, r * .14, r * .34, 0, 0, 7); c.fill(); c.restore(); }
  } },
  banana: { type: 'fruit', draw(c, r) {
    c.lineCap = 'round'; c.strokeStyle = '#8A5A1E'; c.lineWidth = r * .5;
    c.beginPath(); c.arc(0, -r * .75, r * 1.05, Math.PI * .2, Math.PI * .8); c.stroke();
    c.strokeStyle = '#FFD23F'; c.lineWidth = r * .46;
    c.beginPath(); c.arc(0, -r * .75, r * 1.05, Math.PI * .235, Math.PI * .765); c.stroke();
    c.strokeStyle = '#FFE98A'; c.lineWidth = r * .1;
    c.beginPath(); c.arc(0, -r * .82, r * 1.05, Math.PI * .32, Math.PI * .68); c.stroke();
  } },
  blueberry: { type: 'fruit', draw(c, r) {
    c.fillStyle = '#4656D8'; c.beginPath(); c.arc(0, 0, r * .86, 0, 7); c.fill();
    c.fillStyle = '#8E9BFF'; c.beginPath(); c.ellipse(-r * .34, -r * .36, r * .22, r * .13, -.7, 0, 7); c.fill();
    c.fillStyle = '#2A2F8F'; c.beginPath();
    for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 - Math.PI / 2, d = (i % 2 ? .12 : .3) * r; c.lineTo(Math.cos(a) * d + r * .12, Math.sin(a) * d - r * .1); }
    c.fill();
  } },
  mango: { type: 'fruit', draw(c, r) {
    const g = c.createLinearGradient(-r, -r, r, r); g.addColorStop(0, '#FFC933'); g.addColorStop(.55, '#FF9F1C'); g.addColorStop(1, '#F2542D');
    c.fillStyle = g; c.save(); c.rotate(-.5); c.beginPath(); c.ellipse(0, 0, r * .98, r * .72, 0, 0, 7); c.fill(); c.restore();
    c.fillStyle = '#17A673'; c.save(); c.translate(r * .5, -r * .72); c.rotate(.6); c.beginPath(); c.ellipse(0, 0, r * .32, r * .13, 0, 0, 7); c.fill(); c.restore();
    c.fillStyle = 'rgba(255,255,255,.4)'; c.beginPath(); c.ellipse(-r * .32, -r * .22, r * .22, r * .1, -.9, 0, 7); c.fill();
  } },
  spinach: { type: 'fruit', draw(c, r) {
    c.fillStyle = '#17A673'; c.beginPath(); c.moveTo(0, r * .95);
    c.bezierCurveTo(-r * 1.25, r * .3, -r * .8, -r * .9, 0, -r);
    c.bezierCurveTo(r * .8, -r * .9, r * 1.25, r * .3, 0, r * .95); c.fill();
    c.strokeStyle = '#B8F0D4'; c.lineWidth = r * .08; c.lineCap = 'round'; c.beginPath();
    c.moveTo(0, r * .8); c.lineTo(0, -r * .7);
    c.moveTo(0, r * .3); c.lineTo(-r * .4, 0); c.moveTo(0, r * .3); c.lineTo(r * .4, 0);
    c.moveTo(0, -r * .15); c.lineTo(-r * .32, -r * .4); c.moveTo(0, -r * .15); c.lineTo(r * .32, -r * .4); c.stroke();
  } },
  chocolate: { type: 'fruit', juice: '#7A4632', draw(c, r) {
    c.save(); c.rotate(-.12);
    c.fillStyle = '#3B1D12'; rr(c, -r * .8, -r * .72, r * 1.6, r * 1.6, r * .16); c.fill();
    for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) {
      const x = -r * .74 + i * r * .76, y = -r * .78 + j * r * .76;
      c.fillStyle = '#7A4632'; rr(c, x, y, r * .7, r * .7, r * .1); c.fill();
      c.fillStyle = '#9C6046'; rr(c, x + r * .1, y + r * .08, r * .5, r * .44, r * .07); c.fill();
      c.fillStyle = 'rgba(255,225,200,.45)'; rr(c, x + r * .15, y + r * .13, r * .28, r * .07, r * .03); c.fill();
    }
    c.restore();
  } },
  coconut: { type: 'fruit', juice: '#FFFFFF', draw(c, r) {
    c.fillStyle = '#8A5A36'; c.beginPath(); c.arc(0, 0, r * .95, 0, 7); c.fill();
    c.fillStyle = '#FFFDF6'; c.beginPath(); c.arc(0, 0, r * .8, 0, 7); c.fill();
    c.fillStyle = '#E4DCCB'; c.beginPath(); c.arc(0, 0, r * .5, 0, 7); c.fill();
    c.fillStyle = '#F6F0E2'; c.beginPath(); c.ellipse(0, r * .1, r * .44, r * .36, 0, 0, 7); c.fill();
  } },
  cinnamon: { type: 'fruit', juice: '#C9763A', draw(c, r) {
    c.save(); c.rotate(-.6);
    [-.3, .3].forEach(k => {
      c.fillStyle = '#B4622C'; rr(c, -r, k * r - r * .26, r * 2, r * .52, r * .2); c.fill();
      c.fillStyle = '#DB8D50'; rr(c, -r * .8, k * r - r * .19, r * 1.5, r * .1, r * .05); c.fill();
      c.fillStyle = '#6B3416'; c.beginPath(); c.ellipse(r * .88, k * r, r * .12, r * .2, 0, 0, 7); c.fill();
      c.strokeStyle = '#E9A56B'; c.lineWidth = r * .05; c.beginPath(); c.ellipse(r * .88, k * r, r * .06, r * .1, 0, 0, 5); c.stroke();
    });
    c.fillStyle = '#F8C478'; c.fillRect(-r * .22, -r * .6, r * .18, r * 1.2); c.restore();
  } },
  apple: { type: 'fruit', juice: '#A9D64B', draw(c, r) {
    c.fillStyle = '#8CC63F'; c.beginPath(); c.moveTo(0, -r * .5);
    c.bezierCurveTo(r * .5, -r * .95, r * 1.15, -r * .4, r * .85, r * .3); c.bezierCurveTo(r * .65, r * .95, r * .25, r, 0, r * .85);
    c.bezierCurveTo(-r * .25, r, -r * .65, r * .95, -r * .85, r * .3); c.bezierCurveTo(-r * 1.15, -r * .4, -r * .5, -r * .95, 0, -r * .5); c.fill();
    c.fillStyle = 'rgba(255,255,255,.45)'; c.beginPath(); c.ellipse(-r * .48, -r * .15, r * .13, r * .28, .4, 0, 7); c.fill();
    c.strokeStyle = '#8A5A36'; c.lineWidth = r * .12; c.lineCap = 'round'; c.beginPath(); c.moveTo(0, -r * .45); c.lineTo(r * .1, -r * .9); c.stroke();
    c.fillStyle = '#4E9A2E'; c.beginPath(); c.ellipse(r * .38, -r * .82, r * .28, r * .12, -.4, 0, 7); c.fill();
  } },
  tea: { type: 'fruit', juice: '#C98A3A', draw(c, r) {
    c.save(); c.rotate(.35);
    [[-.75, .1], [.75, .1], [0, -.25]].forEach(k => {
      c.save(); c.translate(0, r * .55); c.rotate(k[0]); c.fillStyle = k[0] ? '#3F8F4F' : '#5DB56B';
      c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(-r * .5, -r * .7, 0, -r * 1.45); c.quadraticCurveTo(r * .5, -r * .7, 0, 0); c.fill();
      c.strokeStyle = '#C5EBC2'; c.lineWidth = r * .05; c.beginPath(); c.moveTo(0, -r * .1); c.lineTo(0, -r * 1.2); c.stroke(); c.restore();
    });
    c.strokeStyle = '#3F8F4F'; c.lineWidth = r * .12; c.lineCap = 'round'; c.beginPath(); c.moveTo(0, r * .5); c.lineTo(0, r * .95); c.stroke(); c.restore();
  } },
  ginger: { type: 'fruit', juice: '#F0D48A', draw(c, r) {
    c.fillStyle = '#D9A866';
    [[0, .1, .75, .42, -.3], [-.45, -.3, .32, .48, -.5], [.5, -.25, .3, .5, .5], [.45, .45, .4, .26, .5]].forEach(e => { c.beginPath(); c.ellipse(e[0] * r, e[1] * r, e[2] * r, e[3] * r, e[4], 0, 7); c.fill(); });
    c.fillStyle = '#F7E3A6'; c.beginPath(); c.ellipse(.62 * r, -.58 * r, r * .2, r * .13, .5, 0, 7); c.fill();
    c.strokeStyle = '#B07F42'; c.lineWidth = r * .05; c.lineCap = 'round';
    [-.35, -.05, .25].forEach(x => { c.beginPath(); c.moveTo(x * r, -r * .1); c.quadraticCurveTo(x * r + r * .1, r * .15, x * r, r * .36); c.stroke(); });
  } },
  peanut: { type: 'fruit', juice: '#E3B06A', draw(c, r) {
    c.save(); c.rotate(.6); c.fillStyle = '#DDA85F';
    c.beginPath(); c.arc(0, -r * .46, r * .5, 0, 7); c.fill(); c.beginPath(); c.arc(0, r * .42, r * .56, 0, 7); c.fill(); c.fillRect(-r * .38, -r * .4, r * .76, r * .7);
    c.strokeStyle = '#A9763A'; c.lineWidth = r * .05; c.lineCap = 'round';
    [-.24, 0, .24].forEach(x => { c.beginPath(); c.moveTo(x * r, -r * .8); c.quadraticCurveTo(x * r * .6, 0, x * r * 1.2, r * .82); c.stroke(); });
    [-.6, -.3, .25, .55].forEach(y => { c.beginPath(); c.moveTo(-r * .36, y * r); c.quadraticCurveTo(0, y * r + r * .1, r * .36, y * r); c.stroke(); });
    c.restore();
  } },
  honey: { type: 'fruit', juice: '#FFB52E', draw(c, r) {
    const hex = (x, y, q, f) => { c.beginPath(); for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3 + Math.PI / 6; c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } c.closePath(); c.fillStyle = f; c.fill(); };
    for (let i = 0; i < 7; i++) { const a = i * Math.PI / 3, d = i < 6 ? r * .62 : 0, x = Math.cos(a) * d, y = Math.sin(a) * d; hex(x, y, r * .38, '#D98A0B'); hex(x, y, r * .28, i % 3 ? '#FFC445' : '#FFDD85'); }
  } },
  pineapple: { type: 'fruit', juice: '#FFD84A', draw(c, r) {
    c.fillStyle = '#3F9A4E';
    [-.7, -.35, 0, .35, .7].forEach(a => { c.save(); c.translate(0, -r * .3); c.rotate(a); c.beginPath(); c.moveTo(-r * .16, 0); c.lineTo(0, -r * .78); c.lineTo(r * .16, 0); c.fill(); c.restore(); });
    c.save(); c.beginPath(); c.ellipse(0, r * .3, r * .58, r * .7, 0, 0, 7); c.fillStyle = '#FFC52E'; c.fill(); c.clip();
    c.strokeStyle = '#D48A12'; c.lineWidth = r * .06;
    for (let i = -4; i < 5; i++) { c.beginPath(); c.moveTo(i * r * .28 - r, -r * .7); c.lineTo(i * r * .28 + r, r * 1.3); c.moveTo(i * r * .28 + r, -r * .7); c.lineTo(i * r * .28 - r, r * 1.3); c.stroke(); }
    c.restore();
  } },
  lime: { type: 'fruit', juice: '#B7E34A', draw(c, r) {
    c.fillStyle = '#4FA62E'; c.beginPath(); c.arc(0, 0, r * .85, 0, 7); c.fill();
    c.fillStyle = '#F1FBD0'; c.beginPath(); c.arc(0, 0, r * .74, 0, 7); c.fill();
    c.fillStyle = '#A6DB3C';
    for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; c.beginPath(); c.moveTo(Math.cos(a) * r * .1, Math.sin(a) * r * .1); c.arc(0, 0, r * .66, a - .31, a + .31); c.closePath(); c.fill(); }
  } },
  scoop: { type: 'boost', draw(c, r) {
    c.fillStyle = 'rgba(255,182,39,.3)'; c.beginPath(); c.arc(0, 0, r * 1.2, 0, 7); c.fill();
    const g = c.createLinearGradient(0, -r, 0, r); g.addColorStop(0, '#FFE28A'); g.addColorStop(1, '#F5A300');
    c.fillStyle = g; c.beginPath(); c.arc(0, 0, r * .92, 0, 7); c.fill();
    c.strokeStyle = '#fff'; c.lineWidth = r * .1; c.stroke();
    c.fillStyle = C.ink; c.beginPath();
    c.moveTo(r * .12, -r * .62); c.lineTo(-r * .38, r * .1); c.lineTo(-r * .04, r * .1);
    c.lineTo(-r * .14, r * .62); c.lineTo(r * .38, -r * .12); c.lineTo(r * .04, -r * .12); c.closePath(); c.fill();
  } },
  donut: { type: 'junk', draw(c, r) {
    c.lineWidth = r * .62; c.strokeStyle = '#C98B4F'; c.beginPath(); c.arc(0, r * .06, r * .58, 0, 7); c.stroke();
    c.strokeStyle = '#FF8FC0'; c.lineWidth = r * .5; c.beginPath(); c.arc(0, -r * .02, r * .58, 0, 7); c.stroke();
    const cols = ['#fff', '#4656D8', '#FFD23F', '#17A673'];
    for (let i = 0; i < 8; i++) { const a = i * .785 + .3; c.save(); c.translate(Math.cos(a) * r * .58, Math.sin(a) * r * .58 - r * .02); c.rotate(a * 2.3); c.fillStyle = cols[i % 4]; c.fillRect(-r * .1, -r * .035, r * .2, r * .07); c.restore(); }
  } },
  soda: { type: 'junk', draw(c, r) {
    c.fillStyle = '#C4262E'; rr(c, -r * .52, -r * .88, r * 1.04, r * 1.76, r * .2); c.fill();
    c.fillStyle = '#C9C2D6'; rr(c, -r * .44, -r * .98, r * .88, r * .2, r * .08); c.fill();
    c.fillStyle = '#fff'; c.beginPath(); c.moveTo(-r * .52, -r * .2); c.quadraticCurveTo(0, -r * .55, r * .52, -r * .05);
    c.lineTo(r * .52, r * .25); c.quadraticCurveTo(0, -r * .2, -r * .52, r * .12); c.closePath(); c.fill();
  } }
};
function rr(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }

// Only toss ingredients this client's recipes actually use.
const FRUITS = Object.keys(KINDS).filter(k => KINDS[k].type === 'fruit' && CFG.recipes.some(r => r.items[k]));
const JUNK = Object.keys(KINDS).filter(k => KINDS[k].type === 'junk');

// Pre-render each ingredient once: sprites for the canvas, data URLs for the HUD.
const SPRITE = 240, sprites = {}, icons = {};
Object.keys(KINDS).forEach(k => {
  const cv = document.createElement('canvas'); cv.width = cv.height = SPRITE;
  const c = cv.getContext('2d'); c.translate(SPRITE / 2, SPRITE / 2); KINDS[k].draw(c, SPRITE * .36);
  sprites[k] = cv; icons[k] = cv.toDataURL();
});

/* ------------------------------------------------------------------ sound */
let actx = null, muted = store.get('muted', false);
function beep(freq, dur, type, vol, slide) {
  if (muted) return;
  try {
    actx = actx || new (window.AudioContext || window.webkitAudioContext)();
    if (actx.state === 'suspended') actx.resume();
    const o = actx.createOscillator(), g = actx.createGain(), t = actx.currentTime;
    o.type = type || 'sine'; o.frequency.setValueAtTime(freq, t);
    if (slide) o.frequency.exponentialRampToValueAtTime(slide, t + dur);
    g.gain.setValueAtTime(vol || .12, t); g.gain.exponentialRampToValueAtTime(.001, t + dur);
    o.connect(g).connect(actx.destination); o.start(t); o.stop(t + dur);
  } catch (e) {}
}
const sfx = {
  catch: n => beep(520 + n * 40, .09, 'triangle', .14),
  other: () => beep(340, .07, 'triangle', .08),
  junk: () => { beep(160, .28, 'sawtooth', .13, 70); if (navigator.vibrate) navigator.vibrate(120); },
  blend: () => [523, 659, 784, 1047].forEach((f, i) => setTimeout(() => beep(f, .16, 'triangle', .14), i * 70)),
  boost: () => beep(300, .35, 'square', .08, 1200),
  tick: () => beep(880, .08, 'sine', .1),
  over: () => [660, 523, 392].forEach((f, i) => setTimeout(() => beep(f, .22, 'triangle', .13), i * 140))
};

/* ----------------------------------------------------------------- canvas */
const cv = $('cv'), ctx = cv.getContext('2d'), app = $('app');
let W = 0, H = 0, U = 1; // U = size unit so the game scales with the screen
function resize() {
  const r = app.getBoundingClientRect(), dpr = Math.min(window.devicePixelRatio || 1, 2.5);
  W = r.width; H = r.height; U = clamp(W / 400, .8, 1.15);
  cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  buildScene(dpr); if (S && S.running) draw(0); else { paintWall(); paintCounter(); }
}
window.addEventListener('resize', resize);

/* The shop: tiled wall with warm lights behind, slatted counter in front. */
let wall = null, front = null;
function layer(h, dpr) { const l = document.createElement('canvas'); l.width = Math.round(W * dpr); l.height = Math.round(h * dpr); const c = l.getContext('2d'); c.scale(dpr, dpr); return [l, c]; }
function buildScene(dpr) {
  const sc = CFG.brand.scene; if (!sc || !W || !H) { wall = front = null; return; }
  let c; [wall, c] = layer(H, dpr);
  c.fillStyle = sc.wall; c.fillRect(0, 0, W, H);
  c.strokeStyle = sc.tile; c.lineWidth = 1;
  for (let x = 0; x < W; x += 11) { c.beginPath(); c.moveTo(x + .5, 0); c.lineTo(x + .5, H); c.stroke(); }
  for (let y = 0; y < H; y += 44) { c.beginPath(); c.moveTo(0, y + .5); c.lineTo(W, y + .5); c.stroke(); }
  const glow = (x, y, r, col, a) => { const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, col); g.addColorStop(1, 'rgba(0,0,0,0)'); c.globalAlpha = a; c.fillStyle = g; c.fillRect(0, 0, W, H); c.globalAlpha = 1; };
  const v = c.createRadialGradient(W / 2, H * .45, H * .12, W / 2, H * .5, H * .7); v.addColorStop(0, 'rgba(0,0,0,.15)'); v.addColorStop(1, 'rgba(0,0,0,.85)'); c.fillStyle = v; c.fillRect(0, 0, W, H);
  glow(W * .5, H, H * .42, sc.light, .34); glow(W, H * .3, W * .7, C.primary, .22); glow(0, H * .1, W * .7, sc.light, .16);
  [[.1, .36, 20], [.87, .55, 26], [.2, .62, 14], [.74, .27, 15], [.94, .7, 12], [.06, .74, 24]].forEach(b => { c.globalAlpha = .13; c.fillStyle = sc.light; c.beginPath(); c.arc(b[0] * W, b[1] * H, b[2] * U, 0, 7); c.fill(); }); c.globalAlpha = 1;
  const h = H - counterY(); [front, c] = layer(h, dpr);
  c.fillStyle = sc.slatDark; c.fillRect(0, 0, W, h);
  for (let y = 15 * U; y < h; y += 11 * U) { const g = c.createLinearGradient(0, y, 0, y + 9 * U); g.addColorStop(0, sc.slat); g.addColorStop(1, sc.slatDark); c.fillStyle = g; c.fillRect(0, y, W, 9 * U); }
  const g = c.createLinearGradient(0, 11 * U, 0, h); g.addColorStop(0, sc.light); g.addColorStop(.35, 'rgba(255,196,107,.15)'); g.addColorStop(1, 'rgba(0,0,0,.55)'); c.fillStyle = g; c.globalAlpha = .75; c.fillRect(0, 11 * U, W, h); c.globalAlpha = 1;
  c.fillStyle = sc.counter; c.fillRect(0, 0, W, 12 * U); c.fillStyle = 'rgba(255,255,255,.2)'; c.fillRect(0, 0, W, 1.2);
}
function paintWall() { if (wall) ctx.drawImage(wall, 0, 0, W, H); else ctx.clearRect(0, 0, W, H); }
function paintCounter() { if (front) ctx.drawImage(front, 0, counterY(), W, H - counterY()); }
const counterY = () => H - 76 * U; // top of the counter the cup stands on
const cupW = () => 74 * U, cupH = () => 104 * U, cupY = () => counterY() + 5 - cupH();
const JUICE = { strawberry: '#E8334F', banana: '#FFD23F', blueberry: '#4656D8', mango: '#FF9F1C', spinach: '#17A673' };

/* ------------------------------------------------------------- game state */
let S = null, raf = 0, last = 0;
const G = CFG.game;

function newOrder(prevName) {
  const options = CFG.recipes.filter(r => r.name !== prevName);
  const r = pick(options.length ? options : CFG.recipes);
  const need = [];
  Object.keys(r.items).forEach(k => { for (let i = 0; i < r.items[k]; i++) need.push({ kind: k, got: false }); });
  return { name: r.name, origin: r.origin || 'Order', color: r.color, need };
}

function startGame() {
  S = {
    running: false, time: G.duration, score: 0, lives: G.lives, boost: 0, streak: 0, orders: 0,
    spawnIn: .4, elapsed: 0, shake: 0, wobble: 0,
    items: [], halves: [], parts: [], texts: [], trail: [], chain: { n: 0, t: 0, x: 0, y: 0 },
    order: newOrder(), fill: 0
  };
  show(null); $('hud').hidden = false; renderHud(true);
  countdown(() => { S.running = true; last = performance.now(); });
  cancelAnimationFrame(raf); last = performance.now(); raf = requestAnimationFrame(frame);
}

function countdown(done) {
  const el = $('count'); let n = 3; el.hidden = false;
  (function step() {
    el.textContent = n > 0 ? n : 'Go!'; el.classList.remove('tick'); void el.offsetWidth; el.classList.add('tick');
    sfx.tick();
    if (n-- > 0) setTimeout(step, 620); else setTimeout(() => { el.hidden = true; done(); }, 450);
  })();
}

// Toss one item up from below the screen on an arc that peaks under the HUD.
function launch(kind, p) {
  const rad = 31 * U, g = H * lerp(.85, 1.45, p);
  const x = rand(W * .12, W * .88), apex = rand(Math.max(175, H * .24), H * .5);
  const vy = -Math.sqrt(2 * g * (H + rad - apex)), T = 2 * -vy / g;
  const tx = clamp(x + rand(-W * .35, W * .35), rad + 10, W - rad - 10);
  S.items.push({ kind, r: rad, x, y: H + rad, vx: (tx - x) / T, vy, g, rot: rand(0, 6.28), vr: rand(-3, 3) });
}

function spawn() {
  const p = clamp(S.elapsed / G.duration, 0, 1);
  const n = Math.random() < lerp(.15, .42, p) ? (Math.random() < .3 ? 3 : 2) : 1;
  for (let i = 0; i < n; i++) {
    const r = Math.random(); let kind;
    if (r < lerp(.1, .2, p)) kind = pick(JUNK);
    else if (r > .955 && S.boost <= 0 && !S.items.some(it => it.kind === 'scoop')) kind = 'scoop';
    else {
      const missing = S.order.need.filter(x => !x.got).map(x => x.kind);
      kind = missing.length && Math.random() < .62 ? pick(missing) : pick(FRUITS);
    }
    launch(kind, p);
  }
  S.spawnIn = lerp(.85, .5, p) * rand(.8, 1.2) * (n > 1 ? 1.3 : 1);
}

function burst(x, y, color, n) {
  for (let i = 0; i < n; i++) { const a = rand(0, 6.28), v = rand(60, 260); S.parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 120, life: rand(.4, .8), max: .8, color, r: rand(3, 7) }); }
}
function floatText(x, y, text, color, big) { S.texts.push({ x: clamp(x, 70, W - 70), y, text, color, life: 1, big }); }

// ang = direction of the swipe; the two halves fly apart across it.
function sliceItem(it, ang) {
  const T = KINDS[it.kind].type, mult = S.boost > 0 ? 2 : 1;
  const nx = Math.cos(ang + Math.PI / 2), ny = Math.sin(ang + Math.PI / 2);
  [1, -1].forEach(s => S.halves.push({ kind: it.kind, r: it.r, x: it.x, y: it.y, vx: it.vx * .5 + nx * s * 120, vy: Math.min(it.vy, 0) * .35 + ny * s * 120 - 70, rot0: it.rot, spin: 0, vr: s * rand(2, 5), cut: ang, side: s }));
  if (T === 'junk') {
    S.lives--; S.streak = 0; S.shake = .35; S.chain.n = 0; sfx.junk();
    burst(it.x, it.y, '#C4262E', 14); floatText(it.x, it.y - 20, 'Junk!', '#FF5A4D');
    if (S.lives <= 0) endGame('lives');
  } else if (T === 'boost') {
    S.boost = 7; sfx.boost(); burst(it.x, it.y, C.accent, 24); floatText(W / 2, H * .42, G.boostName + ' x2', C.accent, true);
  } else {
    S.chain.n++; S.chain.t = .25; S.chain.x = it.x; S.chain.y = it.y;
    burst(it.x, it.y, KINDS[it.kind].juice || JUICE[it.kind] || S.order.color, 12);
    const slot = S.order.need.find(n => n.kind === it.kind && !n.got);
    if (slot) {
      slot.got = true; const pts = 20 * mult; S.score += pts; S.wobble = .25;
      const got = S.order.need.filter(n => n.got).length; sfx.catch(got);
      floatText(it.x, it.y - 20, '+' + pts, C.good);
      if (got === S.order.need.length) completeOrder();
    } else {
      const pts = 5 * mult; S.score += pts; sfx.other(); floatText(it.x, it.y - 20, '+' + pts, C.text || C.ink);
    }
  }
  renderHud();
}

function completeOrder() {
  S.streak++; S.orders++;
  const bonus = (100 + 25 * Math.min(S.streak - 1, 4)) * (S.boost > 0 ? 2 : 1);
  S.score += bonus; S.time = Math.min(G.duration, S.time + 2); sfx.blend();
  burst(W / 2, cupY(), S.order.color, 34);
  floatText(W / 2, H * .42, S.order.name + ' +' + bonus, C.good, true);
  const t = $('h-ticket'); t.classList.remove('done'); void t.offsetWidth; t.classList.add('done');
  S.order = newOrder(S.order.name); renderHud(true);
}

function update(dt) {
  S.elapsed += dt; S.time -= dt;
  if (S.boost > 0) { S.boost -= dt; if (S.boost <= 0) renderHud(); }
  if (S.time <= 0) { S.time = 0; return endGame('time'); }
  S.spawnIn -= dt; if (S.spawnIn <= 0) spawn();
  for (let i = S.items.length - 1; i >= 0; i--) {
    const it = S.items[i]; it.vy += it.g * dt; it.x += it.vx * dt; it.y += it.vy * dt; it.rot += it.vr * dt;
    if (it.vy > 0 && it.y - it.r > H + 10) S.items.splice(i, 1);
  }
  // Three or more fruit in one quick swipe earns a combo bonus.
  if (S.chain.n) {
    S.chain.t -= dt;
    if (S.chain.t <= 0) {
      if (S.chain.n >= 3) { const b = S.chain.n * 10 * (S.boost > 0 ? 2 : 1); S.score += b; floatText(S.chain.x, S.chain.y - 50, 'Combo x' + S.chain.n + ' +' + b, C.primary, true); renderHud(); }
      S.chain.n = 0;
    }
  }
  const want = S.order.need.filter(n => n.got).length / S.order.need.length;
  S.fill += (want - S.fill) * Math.min(1, dt * 8);
}

function draw(dt) {
  paintWall();
  ctx.save();
  if (S.shake > 0) { S.shake -= dt; ctx.translate(rand(-5, 5) * S.shake * 3, rand(-4, 4) * S.shake * 3); }
  S.items.forEach(it => {
    ctx.save(); ctx.translate(it.x, it.y);
    if (KINDS[it.kind].type === 'junk') { ctx.fillStyle = 'rgba(255,60,50,.2)'; ctx.strokeStyle = 'rgba(255,90,77,.8)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(0, 0, it.r * 1.25, 0, 7); ctx.fill(); ctx.stroke(); }
    ctx.rotate(it.rot); const s = it.r / .36; ctx.drawImage(sprites[it.kind], -s / 2, -s / 2, s, s); ctx.restore();
  });
  for (let i = S.halves.length - 1; i >= 0; i--) {
    const h = S.halves[i]; h.vy += H * 1.5 * dt; h.x += h.vx * dt; h.y += h.vy * dt; h.spin += h.vr * dt;
    if (h.y - h.r * 2 > H) { S.halves.splice(i, 1); continue; }
    const s = h.r / .36, R = s;
    ctx.save(); ctx.translate(h.x, h.y); ctx.rotate(h.cut + h.spin);
    ctx.beginPath(); ctx.rect(-R, h.side > 0 ? 0 : -R, R * 2, R); ctx.clip();
    ctx.rotate(h.rot0 - h.cut); ctx.drawImage(sprites[h.kind], -s / 2, -s / 2, s, s); ctx.restore();
  }
  // Counter and cup go on top, so everything leaps out from behind the bar.
  paintCounter();
  if (S.wobble > 0) S.wobble -= dt;
  drawCup(ctx, W / 2, counterY() + 5, cupW(), S.order.color, S.fill, S.elapsed, S.boost > 0, Math.max(0, S.wobble));
  for (let i = S.parts.length - 1; i >= 0; i--) {
    const p = S.parts[i]; p.life -= dt; if (p.life <= 0) { S.parts.splice(i, 1); continue; }
    p.vy += 700 * dt; p.x += p.vx * dt; p.y += p.vy * dt;
    ctx.globalAlpha = clamp(p.life / p.max, 0, 1); ctx.fillStyle = p.color; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill();
  }
  ctx.globalAlpha = 1;
  drawTrail();
  ctx.textAlign = 'center'; ctx.lineJoin = 'round';
  for (let i = S.texts.length - 1; i >= 0; i--) {
    const t = S.texts[i]; t.life -= dt * (t.big ? .8 : 1.5); if (t.life <= 0) { S.texts.splice(i, 1); continue; }
    t.y -= 46 * dt; ctx.globalAlpha = clamp(t.life * 2, 0, 1);
    let size = (t.big ? 26 : 20) * U; ctx.font = '800 ' + size + 'px ' + BODY;
    const tw = ctx.measureText(t.text).width; if (tw > W - 32) { size *= (W - 32) / tw; ctx.font = '800 ' + size + 'px ' + BODY; }
    const half = Math.min(tw, W - 32) / 2 + 12; t.x = clamp(t.x, half, W - half);
    ctx.lineWidth = 6; ctx.strokeStyle = C.surface ? C.ink : '#fff'; ctx.strokeText(t.text, t.x, t.y); ctx.fillStyle = t.color; ctx.fillText(t.text, t.x, t.y);
  }
  ctx.globalAlpha = 1; ctx.restore();
}

// The swipe trail: a short ribbon that tapers and fades behind the finger.
const TRAIL_LIFE = 200;
function drawTrail() {
  const now = performance.now();
  while (S.trail.length && now - S.trail[0].t > TRAIL_LIFE) S.trail.shift();
  ctx.lineCap = 'round';
  for (let pass = 0; pass < 2; pass++) {
    for (let i = 1; i < S.trail.length; i++) {
      const a = S.trail[i - 1], b = S.trail[i]; if (b.brk) continue;
      const k = 1 - (now - b.t) / TRAIL_LIFE; if (k <= 0) continue;
      ctx.globalAlpha = pass ? k : k * .55; ctx.strokeStyle = pass && C.surface ? '#fff' : C.primary; ctx.lineWidth = (pass ? 6 : 16) * k * U;
      ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
    }
  }
  ctx.globalAlpha = 1;
}

// Takeaway cup with flat lid, straw and the logo running down a dark label.
function drawCup(c, x, base, w, color, fill, t, glow, wob) {
  const h = w * 1.4, bw = w * .74;
  c.save(); c.translate(x, base); c.scale(1 + wob * .3, 1 - wob * .3); c.translate(0, -h);
  const body = () => { const q = w * .1; c.beginPath(); c.moveTo(-w / 2, 0); c.lineTo(w / 2, 0); c.lineTo(bw / 2 + 1, h - q); c.quadraticCurveTo(bw / 2, h, bw / 2 - q, h); c.lineTo(-bw / 2 + q, h); c.quadraticCurveTo(-bw / 2, h, -bw / 2 - 1, h - q); c.closePath(); };
  // straw
  const sw = w * .1, g = c.createLinearGradient(-sw / 2, 0, sw / 2, 0); g.addColorStop(0, '#26262A'); g.addColorStop(.4, '#8A8A92'); g.addColorStop(1, '#1A1A1D');
  c.fillStyle = g; rr(c, -sw / 2, -w * .62, sw, w * .6, sw * .4); c.fill();
  if (glow) { c.shadowColor = C.accent; c.shadowBlur = 28; }
  body(); c.fillStyle = 'rgba(255,255,255,.2)'; c.fill(); c.shadowBlur = 0;
  c.save(); body(); c.clip();
  const lvl = h * (1 - .08 - fill * .84);
  c.fillStyle = color; c.beginPath(); c.moveTo(-w, lvl);
  for (let i = -w; i <= w; i += 6) c.lineTo(i, lvl + Math.sin(i * .09 + t * 5) * w * .025);
  c.lineTo(w, h); c.lineTo(-w, h); c.closePath(); c.fill();
  const sh = c.createLinearGradient(-w / 2, 0, w / 2, 0); sh.addColorStop(0, 'rgba(0,0,0,.3)'); sh.addColorStop(.2, 'rgba(255,255,255,.3)'); sh.addColorStop(.32, 'rgba(255,255,255,0)'); sh.addColorStop(.75, 'rgba(0,0,0,0)'); sh.addColorStop(1, 'rgba(0,0,0,.4)');
  c.fillStyle = sh; c.fillRect(-w, 0, w * 2, h); c.restore();
  body(); c.lineWidth = Math.max(1, w * .02); c.strokeStyle = 'rgba(255,255,255,.55)'; c.stroke();
  // lid
  c.fillStyle = 'rgba(235,235,240,.55)'; rr(c, -w * .46, -w * .13, w * .92, w * .12, w * .04); c.fill();
  c.fillStyle = 'rgba(250,250,252,.9)'; rr(c, -w * .55, -w * .045, w * 1.1, w * .09, w * .045); c.fill();
  // label
  const lw = w * .3, lh = h * .7; c.fillStyle = '#0B090A'; rr(c, -lw / 2, h * .17, lw, lh, lw * .48); c.fill();
  c.translate(0, h * .17 + lh / 2); c.rotate(Math.PI / 2);
  const L = CFG.brand.logo;
  if (L) { const k = lh * .76 / L.width; c.scale(k, k); c.translate(-L.width / 2, -L.height / 2); paintLogo(c); }
  else { c.fillStyle = '#fff'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '800 ' + lw * .5 + 'px ' + BODY; c.fillText(CFG.brand.cupText, 0, 0); }
  c.restore();
}
function paintLogo(c) {
  const L = CFG.brand.logo, k = Math.tan((L.skew || 0) * Math.PI / 180);
  c.save(); c.transform(1, 0, -k, 1, k * L.height, 0);
  L.parts.forEach(p => { c.fillStyle = p.color; c.fill(new Path2D(p.d), 'evenodd'); }); c.restore();
}

function frame(now) {
  const dt = Math.min(.05, (now - last) / 1000); last = now;
  if (S.running) update(dt);
  draw(dt);
  if (S.running) { $('h-time').style.transform = 'scaleX(' + S.time / G.duration + ')'; $('h-time').classList.toggle('low', S.time < 10); }
  if (S.running || S.parts.length || S.texts.length || S.halves.length || !$('count').hidden) raf = requestAnimationFrame(frame);
}

function renderHud(rebuild) {
  $('h-score').textContent = fmt(S.score);
  const lives = $('h-lives');
  if (lives.children.length !== G.lives) { lives.innerHTML = ''; for (let i = 0; i < G.lives; i++) lives.appendChild(document.createElement('i')); }
  [].forEach.call(lives.children, (el, i) => el.classList.toggle('off', i >= S.lives));
  const box = $('h-items');
  if (rebuild) {
    $('h-recipe').textContent = S.order.name; $('h-origin').textContent = S.order.origin; $('h-ticket').style.borderLeftColor = S.order.color; box.innerHTML = '';
    S.order.need.forEach(n => { const im = new Image(); im.src = icons[n.kind]; im.alt = n.kind; box.appendChild(im); });
  }
  S.order.need.forEach((n, i) => box.children[i] && box.children[i].classList.toggle('got', n.got));
  const b = $('h-boost'); b.hidden = S.boost <= 0; b.textContent = G.boostName + ' x2';
}

function endGame(why) {
  if (!S.running) return;
  S.running = false; S.items = []; S.halves = []; sfx.over(); $('hud').hidden = true;
  const best = store.get('best', 0); if (S.score > best) store.set('best', S.score);
  store.set('plays', store.get('plays', 0) + 1);
  if (CFG.lead.trackPlays) post({ event: 'game_finished', score: S.score, tier: (REWARDS[tierFor(S.score)] || { tier: 'None' }).tier });
  setTimeout(() => showResult(S.score, S.score > best && best > 0, why), 650);
}

/* ------------------------------------------------------------------ input */
let down = false, lastPt = null;
const pos = e => { const r = cv.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
// Slice everything the segment a->b passes through.
function stroke(a, b, fresh) {
  if (!S || !S.running) return;
  const dx = b.x - a.x, dy = b.y - a.y, len2 = dx * dx + dy * dy; if (len2 < 4) return;
  const now = performance.now();
  if (fresh || !S.trail.length) S.trail.push({ x: a.x, y: a.y, t: now, brk: true });
  S.trail.push({ x: b.x, y: b.y, t: now });
  const ang = Math.atan2(dy, dx);
  for (let i = S.items.length - 1; i >= 0; i--) {
    const it = S.items[i], k = clamp(((it.x - a.x) * dx + (it.y - a.y) * dy) / len2, 0, 1);
    if (Math.hypot(it.x - (a.x + dx * k), it.y - (a.y + dy * k)) < it.r * .95) { S.items.splice(i, 1); sliceItem(it, ang); if (!S.running) return; }
  }
}
let freshStroke = false;
cv.addEventListener('pointerdown', e => { down = true; freshStroke = true; lastPt = pos(e); try { cv.setPointerCapture(e.pointerId); } catch (x) {} });
cv.addEventListener('pointermove', e => { if (!down) return; const p = pos(e); stroke(lastPt, p, freshStroke); freshStroke = false; lastPt = p; });
['pointerup', 'pointercancel'].forEach(t => cv.addEventListener(t, () => { down = false; }));
document.addEventListener('visibilitychange', () => { last = performance.now(); });

/* --------------------------------------------------------------- rewards */
const REWARDS = CFG.rewards.slice().sort((a, b) => a.min - b.min);
const tierFor = score => { let t = -1; REWARDS.forEach((r, i) => { if (score >= r.min) t = i; }); return t; };
const today = () => { const d = new Date(); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); };
const niceDate = ms => new Date(ms).toLocaleDateString('en-ZA', { day: 'numeric', month: 'short', year: 'numeric' });

// A voucher is "current" while it is unexpired; today's voucher blocks a second claim.
function currentVoucher() { const v = store.get('voucher', null); return v && v.expires > Date.now() ? v : null; }
function todaysVoucher() { const v = currentVoucher(); return v && v.day === today() ? v : null; }

function makeCode(tier) {
  const A = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789', buf = new Uint32Array(5); let s = '';
  try { crypto.getRandomValues(buf); } catch (e) { for (let i = 0; i < 5; i++) buf[i] = Math.random() * 1e9; }
  for (let i = 0; i < 5; i++) s += A[buf[i] % A.length];
  return CFG.voucher.prefix + '-' + REWARDS[tier].tier[0].toUpperCase() + '-' + s;
}

function post(data) {
  const url = CFG.lead.webhookUrl; if (!url) return;
  try {
    fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, keepalive: true,
      body: JSON.stringify(Object.assign(data, { client: CFG.slug, game: G.title, source: 'e4l-games' })) }).catch(e => console.error('webhook', e));
  } catch (e) { console.error('webhook', e); }
}
function sendLead(event, v) {
  const r = REWARDS[v.tier];
  post({ event, first_name: v.name, email: v.email, phone: v.phone || '', instagram: v.instagram || '', marketing_consent: v.consent,
    score: v.score, tier: r.tier, reward: r.title, voucher_code: v.code, voucher_expires: new Date(v.expires).toISOString() });
}

/* --------------------------------------------------------------- screens */
const SCREENS = ['s-start', 's-result', 's-claim', 's-voucher'];
function show(id) { SCREENS.forEach(s => { $(s).hidden = s !== id; }); if (id) $(id).scrollTop = 0; }

function buildStart() {
  const L = CFG.brand.logo;
  $('st-eyebrow').textContent = (L ? '' : CFG.brand.name + ' \u00b7 ') + CFG.brand.location;
  if (L) {
    const cv2 = $('st-logo'), k = 3 * 168 / L.width; cv2.width = L.width * k; cv2.height = L.height * k;
    const c = cv2.getContext('2d'); c.scale(k, k); paintLogo(c); cv2.setAttribute('aria-label', CFG.brand.name); cv2.hidden = false;
  }
  // The range, lined up on the bar.
  const lu = $('st-cups'), lw = 330, lh = 112; lu.width = lw * 3; lu.height = lh * 3;
  const lc = lu.getContext('2d'); lc.scale(3, 3);
  CFG.recipes.slice(0, 5).forEach((r, i, all) => drawCup(lc, lw / 2 + (i - (all.length - 1) / 2) * 66, lh - 2, 50, r.color, 1, i, false, 0));
  const words = G.title.split(' '), h = $('st-title'); h.textContent = words[0] + ' ';
  if (words.length > 1) { const em = document.createElement('em'); em.textContent = words.slice(1).join(' '); h.appendChild(em); }
  $('st-tag').textContent = G.tagline;
  const how = $('st-howto'); how.innerHTML = '';
  [[FRUITS[0], 'Slice what\u2019s on the order'], ['donut', 'Don\u2019t slice the junk'], ['scoop', 'Slice the bolt for double points']].forEach(x => {
    const d = document.createElement('div'), im = new Image(); im.src = icons[x[0]]; im.alt = ''; d.appendChild(im); d.appendChild(document.createTextNode(x[1])); how.appendChild(d);
  });
  ladder($('st-ladder'), -1);
  $('st-play').textContent = 'Play \u2013 ' + G.duration + ' seconds';
  const best = store.get('best', 0); $('st-best').textContent = best ? 'Your best: ' + fmt(best) : 'Swipe across the ingredients to slice them. That\u2019s it.';
  $('st-voucher').hidden = !currentVoucher();
}

function ladder(el, hit) {
  el.innerHTML = '';
  REWARDS.forEach((r, i) => {
    const li = document.createElement('li'); if (i <= hit) li.className = 'hit';
    const chip = document.createElement('span'); chip.className = 'chip t' + Math.min(i, 2); chip.textContent = r.tier;
    const t = document.createElement('span'); t.textContent = r.title;
    const p = document.createElement('span'); p.className = 'pts'; p.textContent = fmt(r.min) + '+';
    li.appendChild(chip); li.appendChild(t); li.appendChild(p); el.appendChild(li);
  });
}

let pending = null; // {score, tier} waiting to be claimed
function showResult(score, isBest, why) {
  cancelAnimationFrame(raf); paintWall(); paintCounter(); // clear the bar behind the result
  const tier = tierFor(score), next = REWARDS[tier + 1], prevMin = tier >= 0 ? REWARDS[tier].min : 0;
  pending = { score, tier };
  $('rs-eyebrow').textContent = isBest ? 'New personal best' : why === 'lives' ? 'Too much junk' : 'Time\u2019s up';
  const won = $('rs-won'); won.innerHTML = '';
  if (tier >= 0) {
    const chip = document.createElement('span'); chip.className = 'chip t' + Math.min(tier, 2); chip.textContent = REWARDS[tier].tier + ' unlocked';
    const small = document.createElement('small'); small.textContent = REWARDS[tier].detail;
    won.appendChild(chip); won.appendChild(document.createElement('br')); won.appendChild(document.createTextNode(REWARDS[tier].title)); won.appendChild(small);
  } else won.textContent = 'So close. One more round?';
  $('rs-next').hidden = !next;
  if (next) { $('rs-nexttext').textContent = fmt(next.min - score) + ' more for ' + next.tier + ': ' + next.title; $('rs-bar').style.width = '0%'; }
  const claim = $('rs-claim'), again = $('rs-again'), tv = todaysVoucher();
  claim.hidden = tier < 0 && !tv;
  if (tv && tv.redeemed) { claim.textContent = 'View today\u2019s reward'; claim.dataset.act = 'view'; }
  else if (tv && tier > tv.tier) { claim.textContent = 'Upgrade my reward to ' + REWARDS[tier].tier; claim.dataset.act = 'upgrade'; }
  else if (tv) { claim.textContent = 'View my reward'; claim.dataset.act = 'view'; }
  else { claim.textContent = 'Claim my reward'; claim.dataset.act = 'claim'; }
  again.textContent = next ? 'Play again for ' + next.tier : 'Play again';
  again.className = claim.hidden ? 'btn primary' : 'btn ghost';
  show('s-result');
  // count the score up
  const el = $('rs-score'), t0 = performance.now();
  (function tick(now) { const k = clamp((now - t0) / 800, 0, 1); el.textContent = fmt(score * (1 - Math.pow(1 - k, 3))); if (k < 1) requestAnimationFrame(tick); })(t0);
  if (next) setTimeout(() => { $('rs-bar').style.width = clamp((score - prevMin) / (next.min - prevMin) * 100, 3, 100) + '%'; }, 60);
}

function showVoucher() {
  const v = currentVoucher(); if (!v) return show('s-start');
  const r = REWARDS[v.tier];
  $('vc-tier').className = 'chip t' + Math.min(v.tier, 2); $('vc-tier').textContent = r.tier;
  $('vc-title').textContent = r.title; $('vc-detail').textContent = r.detail; $('vc-code').textContent = v.code;
  $('vc-meta').textContent = v.name + ' · valid until ' + niceDate(v.expires);
  $('vc-terms').textContent = CFG.voucher.terms;
  const link = CFG.voucher.link; $('vc-link').hidden = !link;
  if (link) { $('vc-link').textContent = link.label; $('vc-link').href = link.url; }
  $('vc-stamp').hidden = !v.redeemed; $('vc-card').classList.toggle('used', !!v.redeemed);
  $('vc-staff').hidden = !!v.redeemed; $('vc-pin').hidden = true; $('vc-pinerr').textContent = '';
  show('s-voucher');
}
// A ticking clock makes a screenshot of the voucher easy for staff to spot.
setInterval(() => { if (!$('s-voucher').hidden) $('vc-clock').textContent = new Date().toLocaleTimeString('en-ZA', { hour12: false }); }, 250);

function issue(details) {
  const v = Object.assign({ code: makeCode(pending.tier), tier: pending.tier, score: pending.score, day: today(),
    expires: Date.now() + CFG.voucher.validDays * 864e5, redeemed: false }, details);
  store.set('voucher', v); return v;
}

$('st-play').onclick = startGame;
$('st-voucher').onclick = showVoucher;
$('rs-again').onclick = startGame;
$('vc-again').onclick = startGame;
$('cl-back').onclick = () => show('s-result');
$('rs-claim').onclick = function () {
  const act = this.dataset.act, tv = todaysVoucher();
  if (act === 'view') return showVoucher();
  if (act === 'upgrade') { sendLead('reward_upgraded', issue({ name: tv.name, email: tv.email, phone: tv.phone, instagram: tv.instagram, consent: tv.consent })); return showVoucher(); }
  $('cl-title').textContent = REWARDS[pending.tier].title; $('cl-consenttext').textContent = CFG.lead.marketingConsent;
  $('cl-err').textContent = ''; show('s-claim'); $('cl-name').focus();
};
$('cl-form').onsubmit = e => {
  e.preventDefault();
  const err = m => { $('cl-err').textContent = m; };
  const name = $('cl-name').value.trim(), email = $('cl-email').value.trim().toLowerCase();
  let phone = $('cl-phone').value.replace(/[^\d+]/g, '');
  const digits = phone.replace(/\D/g, '');
  // Accept "@handle", "handle" or a pasted profile link.
  const instagram = $('cl-ig').value.trim().replace(/^(https?:\/\/)?(www\.)?instagram\.com\//i, '').replace(/^@/, '').replace(/[/?].*$/, '');
  if (name.length < 2) return err('Add your first name so we know whose voucher it is.');
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return err('Add a valid email address to claim your voucher.');
  if (digits && (digits.length < 9 || digits.length > 15)) return err('That number looks too short. Try it like 082 123 4567, or leave it blank.');
  if (instagram && !/^[A-Za-z0-9._]{1,30}$/.test(instagram)) return err('That Instagram handle doesn\u2019t look right. Try it like @yourname, or leave it blank.');
  if (/^0\d{9}$/.test(phone)) phone = '+27' + phone.slice(1);
  sendLead('reward_claimed', issue({ name, email, phone: digits ? phone : '', instagram, consent: $('cl-consent').checked })); showVoucher();
};
$('vc-staff').onclick = () => { $('vc-pin').hidden = false; $('vc-staff').hidden = true; $('vc-pininput').value = ''; $('vc-pininput').focus(); };
$('vc-pin').onsubmit = e => {
  e.preventDefault();
  if ($('vc-pininput').value !== String(CFG.voucher.staffPin)) { $('vc-pinerr').textContent = 'That PIN doesn\u2019t match.'; return; }
  const v = currentVoucher(); if (!v) return;
  v.redeemed = true; v.redeemedAt = Date.now(); store.set('voucher', v); sendLead('reward_redeemed', v); showVoucher();
};
function paintMute() { $('h-mute').textContent = '\u266A'; $('h-mute').classList.toggle('muted', muted); $('h-mute').title = muted ? 'Sound off' : 'Sound on'; }
$('h-mute').onclick = () => { muted = !muted; store.set('muted', muted); paintMute(); };

resize(); paintMute(); buildStart(); show('s-start');
// Rebuild the start screen each time it is shown so "best" and the voucher link stay fresh.
new MutationObserver(() => { if (!$('s-start').hidden) buildStart(); }).observe($('s-start'), { attributes: true, attributeFilter: ['hidden'] });
if (DEBUG) window.__game = { state: () => S, stroke, end: () => { S.time = .01; } };
})();
