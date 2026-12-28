/* Big Five — screen, sound and game flow. Math lives in engine.js, artwork in art.js. */
(function () {
  'use strict';
  const E = window.BigFiveEngine, A = window.BigFiveArt;
  const $ = id => document.getElementById(id);
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const fmt = n => Math.round(n).toLocaleString('en-US');

  const BETS = [10, 20, 50, 100, 250, 500, 1000];
  const BET_LEVEL = [1, 1, 1, 2, 3, 5, 8];            // level needed to unlock each bet
  const RANKS = ['Tracker', 'Ranger', 'Warrior', 'Induna', 'Chief', 'Monarch of the Savanna'];
  const PRIZE_ANIMAL = { 5: 'BUFFALO', 8: 'RHINO', 12: 'LEOPARD', 20: 'ELEPHANT', 50: 'LION' };
  const SOUND_OF = { LION: 'lion', ELEPHANT: 'elephant', LEOPARD: 'leopard', RHINO: 'rhino', BUFFALO: 'buffalo' };
  const SAVE_KEY = 'bigfive.v1';

  /* ---------------- saved progress ---------------- */
  const state = Object.assign({
    balance: 5000, betIdx: 0, xp: 0, level: 1, meter: [], sound: true,
    lastDaily: '', streak: 0, spins: 0, biggest: 0
  }, load());
  state.free = null;          // { left, win, bet } while the bonus round runs
  let busy = false, auto = false, sessionSpins = 0, shownBalance = state.balance;
  const params = new URLSearchParams(location.search);
  let force = params.get('force');      // ?force=bonus | jackpot | five  (demo / testing)

  function load() { try { return JSON.parse(localStorage.getItem(SAVE_KEY)) || {}; } catch (e) { return {}; } }
  function save() {
    const s = Object.assign({}, state); delete s.free;
    try { localStorage.setItem(SAVE_KEY, JSON.stringify(s)); } catch (e) { /* private mode */ }
  }

  /* ---------------- sound ---------------- */
  const Sound = {
    ctx: null, master: null, buf: {},
    init() {
      if (this.ctx) { if (this.ctx.state === 'suspended') this.ctx.resume(); return; }
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      this.ctx = new AC();
      this.master = this.ctx.createGain();
      this.master.gain.value = state.sound ? 1 : 0;
      this.master.connect(this.ctx.destination);
      ['lion', 'elephant', 'leopard', 'rhino', 'buffalo', 'stampede'].forEach(n => {
        fetch('audio/' + n + '.mp3').then(r => r.arrayBuffer()).then(b => this.ctx.decodeAudioData(b))
          .then(d => { this.buf[n] = d; }).catch(() => {});
      });
    },
    setOn(on) { if (this.master) this.master.gain.value = on ? 1 : 0; },
    play(name, vol, dur, retried) {
      if (!this.ctx) return;
      const b = this.buf[name];
      if (!b) {                       // still loading: try once more, then fall back
        if (!retried) setTimeout(() => this.play(name, vol, dur, true), 600); else this.growl(vol);
        return;
      }
      const t = this.ctx.currentTime, src = this.ctx.createBufferSource(), g = this.ctx.createGain();
      src.buffer = b; g.gain.value = vol == null ? 1 : vol;
      src.connect(g); g.connect(this.master); src.start();
      if (dur) { g.gain.setValueAtTime(g.gain.value, t + dur * 0.6); g.gain.linearRampToValueAtTime(0, t + dur); src.stop(t + dur + 0.05); }
    },
    noise(len) {
      const n = this.ctx.sampleRate * len, b = this.ctx.createBuffer(1, n, this.ctx.sampleRate), d = b.getChannelData(0);
      for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
      const s = this.ctx.createBufferSource(); s.buffer = b; return s;
    },
    growl(vol) {             // stand-in if a sound file has not loaded yet
      const t = this.ctx.currentTime, s = this.noise(0.8), f = this.ctx.createBiquadFilter(), g = this.ctx.createGain();
      f.type = 'lowpass'; f.frequency.setValueAtTime(420, t); f.frequency.exponentialRampToValueAtTime(110, t + 0.8);
      g.gain.setValueAtTime((vol || 0.6) * 0.8, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.8);
      s.connect(f); f.connect(g); g.connect(this.master); s.start();
    },
    drum(freq, vol) {
      if (!this.ctx) return;
      const t = this.ctx.currentTime, o = this.ctx.createOscillator(), g = this.ctx.createGain();
      o.frequency.setValueAtTime(freq * 2.2, t); o.frequency.exponentialRampToValueAtTime(freq, t + 0.09);
      g.gain.setValueAtTime(vol || 0.8, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.32);
      o.connect(g); g.connect(this.master); o.start(t); o.stop(t + 0.35);
      const s = this.noise(0.05), ng = this.ctx.createGain(); ng.gain.value = (vol || 0.8) * 0.25;
      s.connect(ng); ng.connect(this.master); s.start(t);
    },
    pluck(step, vol, delay) {      // kalimba note on a pentatonic scale
      if (!this.ctx) return;
      const scale = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24, 26, 28];
      const f = 392 * Math.pow(2, scale[Math.min(step, scale.length - 1)] / 12);
      const t = this.ctx.currentTime + (delay || 0);
      [[1, 1], [3.01, 0.25], [5.4, 0.08]].forEach(([m, a]) => {
        const o = this.ctx.createOscillator(), g = this.ctx.createGain();
        o.type = 'sine'; o.frequency.value = f * m;
        g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime((vol || 0.3) * a, t + 0.005);
        g.gain.exponentialRampToValueAtTime(0.001, t + 0.7 / m + 0.15);
        o.connect(g); g.connect(this.master); o.start(t); o.stop(t + 1);
      });
    },
    run(from, n, gap, vol) { for (let i = 0; i < n; i++) this.pluck(from + i, vol, i * gap); },
    rise(dur) {                // rising tone while a reel is teasing a bonus
      if (!this.ctx) return;
      const t = this.ctx.currentTime, o = this.ctx.createOscillator(), g = this.ctx.createGain();
      o.type = 'triangle'; o.frequency.setValueAtTime(220, t); o.frequency.exponentialRampToValueAtTime(880, t + dur);
      g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.14, t + dur * 0.8); g.gain.linearRampToValueAtTime(0, t + dur);
      o.connect(g); g.connect(this.master); o.start(t); o.stop(t + dur);
    }
  };

  /* ---------------- particles ---------------- */
  const FX = {
    c: $('fx'), parts: [], running: false,
    resize() { const d = Math.min(2, devicePixelRatio || 1); this.c.width = innerWidth * d; this.c.height = innerHeight * d; this.d = d; },
    burst(x, y, n, colors, speed) {
      for (let i = 0; i < n; i++) {
        const a = Math.random() * 6.283, v = (0.3 + Math.random()) * (speed || 7);
        this.parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 2, g: 0.25, life: 1, dec: 0.015 + Math.random() * 0.02, r: 2 + Math.random() * 4, col: colors[i % colors.length] });
      }
      this.kick();
    },
    coins(n, spread) {
      for (let i = 0; i < n; i++) {
        this.parts.push({ coin: true, x: Math.random() * innerWidth, y: -20 - Math.random() * (spread || 600), vx: (Math.random() - 0.5) * 3, vy: 4 + Math.random() * 6, g: 0.12, life: 1, dec: 0, r: 9 + Math.random() * 8, spin: Math.random() * 6, col: '#f5c542' });
      }
      this.kick();
    },
    kick() { if (!this.running) { this.running = true; requestAnimationFrame(() => this.tick()); } },
    tick() {
      const x = this.c.getContext('2d'), d = this.d;
      x.setTransform(d, 0, 0, d, 0, 0); x.clearRect(0, 0, innerWidth, innerHeight);
      this.parts = this.parts.filter(p => p.life > 0 && p.y < innerHeight + 40);
      if (this.parts.length > 900) this.parts.splice(0, this.parts.length - 900);
      for (const p of this.parts) {
        p.vy += p.g; p.x += p.vx; p.y += p.vy; p.life -= p.dec;
        if (p.coin) {
          p.spin += 0.2; const w = Math.abs(Math.cos(p.spin)) * p.r + 1;
          x.fillStyle = '#a86a00'; x.beginPath(); x.ellipse(p.x, p.y + 1.5, w, p.r, 0, 0, 6.283); x.fill();
          x.fillStyle = '#f5c542'; x.beginPath(); x.ellipse(p.x, p.y, w, p.r, 0, 0, 6.283); x.fill();
          x.fillStyle = '#fff3b0'; x.beginPath(); x.ellipse(p.x - w * 0.25, p.y - p.r * 0.3, w * 0.35, p.r * 0.3, 0, 0, 6.283); x.fill();
        } else {
          x.globalAlpha = Math.max(0, p.life); x.fillStyle = p.col;
          x.beginPath(); x.arc(p.x, p.y, p.r * p.life + 0.5, 0, 6.283); x.fill(); x.globalAlpha = 1;
        }
      }
      if (this.parts.length) requestAnimationFrame(() => this.tick()); else this.running = false;
    }
  };
  FX.resize(); addEventListener('resize', () => FX.resize());
  const SPARK = ['#fff3b0', '#f5c542', '#ff8a2a', '#ffffff'];

  /* ---------------- reels ---------------- */
  const reelsEl = $('reels'), frame = $('frame');
  const reelEls = [], cells = [];
  for (let c = 0; c < E.COLS; c++) {
    const r = document.createElement('div'); r.className = 'reel'; reelsEl.appendChild(r);
    reelEls.push(r); cells.push([]);
  }
  const setRow = (el, row) => { el.style.transform = 'translateY(' + row * 100 + '%)'; };
  function makeCell(sym, row) {
    const d = document.createElement('div');
    d.className = 'cell'; d.dataset.sym = sym; d.innerHTML = A.tile(sym); setRow(d, row);
    return d;
  }
  const randomSym = () => E.PAYING[Math.floor(Math.random() * E.PAYING.length)];
  function paint(grid) {
    for (let c = 0; c < E.COLS; c++) {
      reelEls[c].innerHTML = ''; cells[c] = [];
      for (let r = 0; r < E.ROWS; r++) { const el = makeCell(grid[c][r], r); reelEls[c].appendChild(el); cells[c].push(el); }
    }
  }
  function centerOf(el) { const b = el.getBoundingClientRect(); return [b.left + b.width / 2, b.top + b.height / 2]; }

  // Spin every reel and stop them left to right on `grid`.
  async function spinTo(grid, quick) {
    const jobs = [];
    let stopAt = quick ? 420 : 640, seen = 0;
    for (let c = 0; c < E.COLS; c++) {
      const tease = seen >= 2 && c >= 2;         // two bonus symbols already landed: hold the suspense
      if (c) stopAt += (quick ? 120 : 200) + (tease ? 1250 : 0);
      const here = grid[c].filter(s => s === 'SCATTER').length;
      jobs.push(spinReel(c, grid[c], stopAt, tease, here, seen));
      seen += here;
    }
    await Promise.all(jobs);
    frame.classList.remove('tease');
  }
  function spinReel(c, syms, dur, tease, scatHere, scatBefore) {
    const reel = reelEls[c], h = reel.clientHeight / E.ROWS;
    const K = Math.min(64, Math.round(dur / 42));
    const strip = document.createElement('div'); strip.className = 'strip blur';
    cells[c].forEach(el => strip.appendChild(el));
    for (let r = -1; r > -K + E.ROWS - 1; r--) strip.appendChild(makeCell(randomSym(), r));
    const fresh = syms.map((s, i) => makeCell(s, i - K));
    fresh.forEach(el => strip.appendChild(el));
    reel.appendChild(strip);
    if (tease) setTimeout(() => { reel.classList.add('hot'); frame.classList.add('tease'); Sound.rise(1.2); }, dur - 1250);
    const end = K * h;
    const anim = strip.animate(
      [{ transform: 'translateY(0)' }, { transform: 'translateY(' + (end + h * 0.16) + 'px)', offset: 0.93 }, { transform: 'translateY(' + end + 'px)' }],
      { duration: dur, easing: 'cubic-bezier(.32,0,.3,1)', fill: 'forwards' });
    setTimeout(() => strip.classList.remove('blur'), dur * 0.8);
    return anim.finished.then(() => {
      reel.innerHTML = ''; reel.classList.remove('hot');
      cells[c] = fresh;
      fresh.forEach((el, i) => { setRow(el, i); reel.appendChild(el); });
      Sound.drum(95 - c * 7, 0.7);
      if (scatHere) {
        fresh.forEach(el => { if (el.dataset.sym === 'SCATTER') { el.classList.add('land'); FX.burst(...centerOf(el), 22, SPARK, 6); } });
        Sound.pluck(4 + (scatBefore + scatHere) * 2, 0.5); Sound.pluck(7 + (scatBefore + scatHere) * 2, 0.4, 0.08);
      }
    });
  }

  function pop(text) { const p = $('pop'); p.innerHTML = '<b>' + text + '</b>'; }

  // Light up one set of wins; in the bonus round, explode them and drop new symbols in.
  async function showStep(step, amount, free, index) {
    const winning = new Set(step.remove.map(([c, r]) => c + ',' + r));
    for (let c = 0; c < E.COLS; c++) cells[c].forEach((el, r) => el.classList.add(winning.has(c + ',' + r) ? 'win' : 'dim'));
    if (free) setLadder(index);
    pop((free && step.mult > 1 ? '×' + step.mult + '  ' : '') + '+' + fmt(amount));
    Sound.run(Math.min(index * 2, 6), 3 + Math.min(step.wins.length, 3), 0.07, 0.3);
    const star = step.wins.filter(w => SOUND_OF[w.sym] && w.count >= 4).sort((a, b) => b.pay - a.pay)[0];
    if (star) Sound.play(SOUND_OF[star.sym], 0.6, star.sym === 'LION' ? 3 : 2);
    bumpWin(amount);
    await sleep(free ? 780 : 1050);
    if (!free) { clearMarks(); return; }

    // explode
    for (let c = 0; c < E.COLS; c++) cells[c].forEach((el, r) => {
      el.classList.remove('win', 'dim');
      if (winning.has(c + ',' + r)) { el.classList.add('boom'); FX.burst(...centerOf(el), 14, SPARK, 6); }
    });
    Sound.drum(60, 0.9); document.getElementById('app').classList.add('shake');
    await sleep(330);
    document.getElementById('app').classList.remove('shake');
    // drop
    for (let c = 0; c < E.COLS; c++) {
      const kept = cells[c].filter((el, r) => { if (winning.has(c + ',' + r)) { el.remove(); return false; } return true; });
      const n = step.fill[c].length;
      const fresh = step.fill[c].map((s, i) => { const el = makeCell(s, i - n - 1); reelEls[c].appendChild(el); return el; });
      cells[c] = fresh.concat(kept);
      void reelEls[c].offsetHeight;
      cells[c].forEach((el, r) => { el.classList.add('fall'); el.style.transitionDelay = (c * 35) + 'ms'; setRow(el, r); });
    }
    await sleep(600);
    Sound.drum(110, 0.5);
    for (let c = 0; c < E.COLS; c++) cells[c].forEach(el => { el.classList.remove('fall'); el.style.transitionDelay = ''; });
  }
  function clearMarks() { for (const col of cells) col.forEach(el => el.classList.remove('win', 'dim', 'land')); }

  /* ---------------- HUD ---------------- */
  const ladderEl = $('ladder');
  ladderEl.innerHTML = E.LADDER_FREE.map(m => '<span>×' + m + '</span>').join('');
  function setLadder(i) { [...ladderEl.children].forEach((s, k) => s.classList.toggle('on', k === Math.min(i, E.LADDER_FREE.length - 1))); }

  const meterEl = $('meter');
  meterEl.innerHTML = '<div class="cap">COLLECT<br>ALL FIVE</div>' + E.BIG5.map(s => '<div class="med" data-sym="' + s + '" title="' + A.NAMES[s] + '">' + A.face(s) + '</div>').join('');
  function drawMeter() { meterEl.querySelectorAll('.med').forEach(m => m.classList.toggle('lit', state.meter.indexOf(m.dataset.sym) >= 0)); }

  function tween(el, from, to, ms) {
    return new Promise(done => {
      const t0 = performance.now();
      (function f(t) {
        const k = Math.min(1, (t - t0) / ms), e = 1 - Math.pow(1 - k, 3);
        el.textContent = fmt(from + (to - from) * e);
        if (k < 1 && !el._skip) requestAnimationFrame(f); else { el.textContent = fmt(to); el._skip = false; done(); }
      })(t0);
    });
  }
  function drawBalance() {
    const el = $('balance');
    if (state.balance > shownBalance) { el.parentNode.classList.remove('bump'); void el.offsetWidth; el.parentNode.classList.add('bump'); tween(el, shownBalance, state.balance, 600); }
    else el.textContent = fmt(state.balance);
    shownBalance = state.balance;
  }
  let winShown = 0;
  function setWin(v) { winShown = v; $('win').textContent = fmt(v); }
  function bumpWin(add) {
    const w = $('win').parentNode; w.classList.remove('hit'); void w.offsetWidth; w.classList.add('hit');
    tween($('win'), winShown, winShown + add, 450); winShown += add;
  }
  const xpNeed = lvl => 120 + lvl * 90;
  function drawRank() {
    $('levelNum').textContent = state.level;
    $('rankName').textContent = RANKS[Math.min(RANKS.length - 1, Math.floor((state.level - 1) / 2))];
    $('xpBar').style.width = Math.min(100, state.xp / xpNeed(state.level) * 100) + '%';
  }
  function drawBet() {
    $('bet').textContent = fmt(BETS[state.betIdx]);
    $('betDown').disabled = state.betIdx === 0 || busy || !!state.free;
    $('betUp').disabled = state.betIdx === BETS.length - 1 || busy || !!state.free;
  }
  function setStatus(text, hot) { const s = $('status'); s.textContent = text; s.classList.toggle('hot', !!hot); }
  const IDLE = '243 WAYS TO WIN · 3 BONUS = FREE SPINS';
  let toastTimer;
  function toast(text) { const t = $('toast'); t.textContent = text; t.classList.add('show'); clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove('show'), 2600); }

  const overlay = $('overlay');
  function openOverlay(html, clear) { overlay.innerHTML = html; overlay.classList.toggle('clear', !!clear); overlay.hidden = false; return overlay; }
  function closeOverlay() { overlay.hidden = true; overlay.innerHTML = ''; overlay.onclick = null; }
  // Resolves when the button is pressed (or after `autoMs` while autoplay is on).
  function waitFor(btn, autoMs) {
    return new Promise(res => {
      let done = false; const go = () => { if (!done) { done = true; res(); } };
      btn.addEventListener('click', go);
      if (autoMs && auto) setTimeout(go, autoMs);
    });
  }

  function addXp(n) {
    state.xp += n;
    while (state.xp >= xpNeed(state.level)) {
      state.xp -= xpNeed(state.level); state.level++;
      const gift = 400 * state.level; state.balance += gift;
      const unlocked = BETS.filter((b, i) => BET_LEVEL[i] === state.level).map(fmt);
      toast('LEVEL ' + state.level + '!  +' + fmt(gift) + ' coins' + (unlocked.length ? ' · ' + unlocked.join(' & ') + ' bet unlocked' : ''));
      Sound.run(3, 6, 0.08, 0.35); FX.coins(30, 300);
    }
    drawRank();
  }

  /* ---------------- celebrations & bonus features ---------------- */
  async function celebrate(amount, bet) {
    const x = amount / bet;
    if (x < 10) return;
    const tier = x >= 60 ? 2 : x >= 25 ? 1 : 0;
    const title = ['BIG WIN', 'MEGA WIN', 'SUPER JACKPOT'][tier];
    const app = $('app');
    openOverlay('<div class="bigwin' + (tier === 2 ? ' jackpot' : '') + '">' +
      (tier === 2 ? '<div class="beast">' + A.face('LION') + '</div>' : '') +
      '<h2>' + title + '</h2><div class="big" id="bwAmt">0</div><small>TAP TO COLLECT</small></div>', true);
    if (tier === 2) { Sound.play('lion', 1); app.classList.add('rumble'); setTimeout(() => app.classList.remove('rumble'), 1500); }
    else if (tier === 1) Sound.play('buffalo', 0.9);
    else Sound.play('leopard', 0.9);
    FX.coins([60, 140, 320][tier], [700, 1600, 3600][tier]);
    FX.burst(innerWidth / 2, innerHeight / 2, 80, SPARK, 14);
    const amt = $('bwAmt'), ms = [1800, 3000, 5200][tier];
    const rolls = setInterval(() => Sound.pluck(Math.floor(Math.random() * 9), 0.18), 110);
    let closed;
    const tapped = new Promise(r => { closed = r; });
    setTimeout(() => { overlay.onclick = () => { amt._skip = true; closed(); }; }, 350);
    await Promise.race([tween(amt, 0, amount, ms), tapped]);
    clearInterval(rolls); amt.textContent = fmt(amount);
    Sound.run(5, 5, 0.06, 0.4);
    await Promise.race([sleep(tier === 2 ? 2600 : 1500), tapped]);
    closeOverlay();
  }

  async function pickBonus(bet) {
    setStatus('THE BIG FIVE HAVE GATHERED', true);
    Sound.run(0, 10, 0.07, 0.35);
    await sleep(700);
    const prizes = E.shuffledPrizes(Math.random);
    openOverlay('<div class="card"><h2>The Big Five</h2><p>You gathered all five. A spirit animal waits behind each shield — choose one.</p>' +
      '<div class="shields">' + prizes.map((p, i) => '<button class="pick" data-i="' + i + '" aria-label="Shield ' + (i + 1) + '">' + A.tile('SHIELD') + '</button>').join('') + '</div>' +
      '<div id="pickOut"></div></div>');
    const picks = [...overlay.querySelectorAll('.pick')];
    const chosen = await new Promise(res => {
      picks.forEach(b => b.addEventListener('click', () => res(+b.dataset.i), { once: true }));
      if (auto) setTimeout(() => res(Math.floor(Math.random() * 5)), 5000);
    });
    const reveal = (i, lost) => {
      const b = picks[i], animal = PRIZE_ANIMAL[prizes[i]];
      b.disabled = true; b.classList.add('open'); if (lost) b.classList.add('lost');
      b.innerHTML = A.tile(animal) + '<span>×' + prizes[i] + '</span>';
    };
    picks.forEach(b => { b.disabled = true; });
    reveal(chosen, false);
    const animal = PRIZE_ANIMAL[prizes[chosen]], amount = prizes[chosen] * bet;
    Sound.play(SOUND_OF[animal], 1, animal === 'LION' ? 5 : 3);
    FX.burst(...centerOf(picks[chosen]), 60, SPARK, 10);
    if (animal === 'LION') FX.coins(160, 1800);
    await sleep(1100);
    picks.forEach((b, i) => { if (i !== chosen) reveal(i, true); });
    $('pickOut').innerHTML = '<p>The <b>' + A.NAMES[animal] + '</b> pays ×' + prizes[chosen] + ' your bet</p><div class="big">+' + fmt(amount) + '</div><button class="cta" id="pickGo">COLLECT</button>';
    await waitFor($('pickGo'), 2500);
    closeOverlay();
    state.meter = []; drawMeter();
    return amount;
  }

  async function startBonus(bet) {
    setStatus('THE GREAT MIGRATION BEGINS', true);
    for (const col of cells) col.forEach(el => { if (el.dataset.sym === 'SCATTER') { el.classList.add('win'); FX.burst(...centerOf(el), 40, SPARK, 9); } });
    Sound.play('elephant', 1);
    const app = $('app'); app.classList.add('rumble'); setTimeout(() => app.classList.remove('rumble'), 1500);
    await sleep(1500);
    clearMarks();
    app.classList.add('night');
    openOverlay('<div class="card"><h2>The Great Migration</h2><div class="big">' + E.FREE_SPINS + ' FREE SPINS</div>' +
      '<p>Night falls and the herds move. Every win <b>explodes</b> and new symbols <b>drop in</b> — each drop climbs the multiplier, all the way to <b>×' + E.LADDER_FREE[E.LADDER_FREE.length - 1] + '</b>.</p>' +
      '<button class="cta" id="goBonus">BEGIN</button></div>');
    await waitFor($('goBonus'), 4000);
    closeOverlay();
    state.free = { left: E.FREE_SPINS, win: 0, bet };
    $('btnSpin').classList.add('free'); $('winLabel').textContent = 'BONUS WIN'; setWin(0); setLadder(-1);
  }

  async function endBonus() {
    const f = state.free; state.free = null;
    await sleep(500);
    if (f.win / f.bet >= 60) Sound.play('lion', 1); else Sound.play('elephant', 0.7, 3);
    if (f.win > 0) FX.coins(120, 1500);
    openOverlay('<div class="card"><h2>Migration Complete</h2><p>The herds have crossed. Your bonus round paid</p><div class="big" id="endAmt">0</div><button class="cta" id="endGo">COLLECT</button></div>');
    tween($('endAmt'), 0, f.win, 1600);
    await waitFor($('endGo'), 3500);
    closeOverlay();
    $('app').classList.remove('night'); $('btnSpin').classList.remove('free'); $('winLabel').textContent = 'WIN'; setLadder(-1);
  }

  async function refill() {
    auto = false; $('btnAuto').classList.remove('on');
    openOverlay('<div class="card"><h2>A Gift From The Ancestors</h2><p>Your pouch ran dry — the elders have refilled it so the hunt can continue.</p><div class="big">+2,000</div><button class="cta" id="refGo">ASANTE</button></div>');
    await waitFor($('refGo'));
    closeOverlay();
    state.balance += 2000; state.betIdx = 0; drawBalance(); drawBet(); save();
  }

  /* ---------------- one spin ---------------- */
  function rollResult(free) {
    let res = E.spin(Math.random, free);
    if (!force || free) return res;
    const want = force; force = null;
    if (want === 'five') { state.meter = ['LION', 'ELEPHANT', 'LEOPARD', 'RHINO']; drawMeter(); for (let i = 0; i < 5000 && res.animals.indexOf('BUFFALO') < 0; i++) res = E.spin(Math.random, false); }
    if (want === 'bonus') for (let i = 0; i < 20000 && res.scatters < 3; i++) res = E.spin(Math.random, false);
    if (want === 'jackpot') for (let i = 0; i < 400000 && res.pay < 600; i++) res = E.spin(Math.random, false);
    return res;
  }

  function spinSound(free) {
    const heat = state.betIdx + Math.floor(sessionSpins / 20);     // bigger bets and longer sessions bring the herd
    const dust = $('dust');
    if (free) { Sound.play('stampede', 0.35, 1.4); return; }
    if (heat >= 3) {
      Sound.play('stampede', Math.min(1, 0.45 + (heat - 3) * 0.12), 1.9);
      dust.classList.remove('on'); void dust.offsetWidth; dust.classList.add('on');
      setTimeout(() => dust.classList.remove('on'), 1500);
    } else Sound.play('leopard', 0.55);
  }

  async function spin() {
    if (busy || !overlay.hidden) return;
    Sound.init();
    const free = !!state.free;
    const bet = free ? state.free.bet : BETS[state.betIdx];
    if (!free) {
      if (state.balance < bet) {
        if (state.balance < BETS[0]) { await refill(); return; }
        while (BETS[state.betIdx] > state.balance) state.betIdx--;
        drawBet(); toast('Bet lowered to ' + fmt(BETS[state.betIdx])); auto = false; $('btnAuto').classList.remove('on'); return;
      }
      state.balance -= bet; drawBalance(); setWin(0);
    } else { state.free.left--; }
    busy = true; sessionSpins++; state.spins++;
    $('btnSpin').classList.add('busy'); drawBet(); clearMarks(); $('pop').innerHTML = '';
    setStatus(free ? 'FREE SPIN · ' + state.free.left + ' LEFT' : 'GOOD LUCK', free);
    if (free) setLadder(-1);
    spinSound(free);

    const res = rollResult(free);
    await spinTo(res.start, free || auto);

    let total = 0;
    for (let i = 0; i < res.steps.length; i++) {
      const amount = res.steps[i].pay * bet / 10;
      total += amount;
      await showStep(res.steps[i], amount, free, i);
    }
    if (res.steps.length > 2) toast(res.steps.length + ' drops in a row!');

    // Big Five collection
    let fresh = 0;
    for (const a of res.animals) if (state.meter.indexOf(a) < 0) { state.meter.push(a); fresh++; }
    if (fresh) { drawMeter(); Sound.pluck(8, 0.3); }

    if (total > 0) {
      state.balance += total; drawBalance();
      if (total > state.biggest) state.biggest = total;
      await celebrate(total, bet);
    }
    if (state.meter.length >= 5) {
      const prize = await pickBonus(bet);
      state.balance += prize; total += prize; drawBalance(); bumpWin(prize);
    }
    if (free) state.free.win += total;
    addXp(5 + bet / 10);

    if (res.scatters >= E.SCATTERS_NEEDED) {
      if (free) { state.free.left += E.FREE_RETRIGGER; toast('+' + E.FREE_RETRIGGER + ' FREE SPINS'); Sound.play('elephant', 0.8, 2.5); await sleep(900); }
      else await startBonus(bet);
    }
    if (state.free && state.free.left <= 0) await endBonus();

    save();
    busy = false; $('btnSpin').classList.remove('busy'); drawBet(); drawBalance();
    $('spinLabel').textContent = state.free ? state.free.left : 'SPIN';
    if (!state.free) setStatus(total > 0 ? 'YOU WON ' + fmt(total) : IDLE);
    if (state.free) setTimeout(spin, 550);
    else if (auto) setTimeout(spin, total > 0 ? 500 : 250);
  }

  /* ---------------- controls ---------------- */
  $('btnSpin').addEventListener('click', spin);
  addEventListener('keydown', e => { if (e.code === 'Space' || e.code === 'Enter') { if (overlay.hidden) { e.preventDefault(); spin(); } } });
  function changeBet(dir) {
    Sound.init();
    const next = state.betIdx + dir;
    if (busy || state.free || next < 0 || next >= BETS.length) return;
    if (BET_LEVEL[next] > state.level) { toast('Reach level ' + BET_LEVEL[next] + ' to unlock the ' + fmt(BETS[next]) + ' bet'); return; }
    state.betIdx = next; drawBet(); Sound.drum(70 + next * 12, 0.5); save();
  }
  $('betUp').addEventListener('click', () => changeBet(1));
  $('betDown').addEventListener('click', () => changeBet(-1));
  $('btnMax').addEventListener('click', () => {
    if (busy || state.free) return;
    let i = BETS.length - 1;
    while (i > 0 && (BET_LEVEL[i] > state.level || BETS[i] > state.balance)) i--;
    state.betIdx = i; drawBet(); Sound.init(); Sound.drum(140, 0.6); toast('Max bet: ' + fmt(BETS[i])); save();
  });
  $('btnAuto').addEventListener('click', () => { auto = !auto; $('btnAuto').classList.toggle('on', auto); if (auto) spin(); });
  $('btnSound').addEventListener('click', () => { state.sound = !state.sound; Sound.init(); Sound.setOn(state.sound); $('btnSound').classList.toggle('off', !state.sound); save(); });
  $('btnInfo').addEventListener('click', () => {
    if (busy) return;
    const row = s => '<div>' + A.tile(s) + '<span><b>' + A.NAMES[s] + '</b><br>5 · ' + E.PAYS[s][5] + '<br>4 · ' + E.PAYS[s][4] + '<br>3 · ' + E.PAYS[s][3] + '</span></div>';
    openOverlay('<div class="card"><h2>How To Play</h2>' +
      '<div class="pay">' + E.PAYING.map(row).join('') + '</div>' +
      '<p style="font-size:12px;opacity:.8">Coins paid per way at a bet of 10. Bigger bets scale every prize.</p>' +
      '<ul class="rules">' +
      '<li><b>243 ways.</b> Match a symbol on 3 or more reels in a row from the left — any position counts.</li>' +
      '<li><b>Wild Sun</b> lands on the middle three reels and stands in for any animal or relic.</li>' +
      '<li><b>The Great Migration.</b> 3 Bonus symbols award ' + E.FREE_SPINS + ' free spins. Wins explode, new symbols drop in, and each drop raises the multiplier: ' + E.LADDER_FREE.map(m => '×' + m).join(' → ') + '.</li>' +
      '<li><b>Collect the Big Five.</b> Win with each of the five animals to pick a shield worth up to ×50 your bet.</li>' +
      '<li><b>Rise in rank.</b> Every spin earns experience. New levels pay coins and unlock bigger bets.</li>' +
      '</ul><p style="font-size:12px;opacity:.7">Play-money game for fun. Coins have no cash value.</p>' +
      '<button class="cta" id="infoGo">PLAY</button></div>');
    $('infoGo').addEventListener('click', closeOverlay);
  });

  /* ---------------- start ---------------- */
  document.body.insertAdjacentHTML('afterbegin', A.defs());
  paint([['RHINO', 'LION', 'ANKH'], ['DRUM', 'ELEPHANT', 'WILD'], ['SCATTER', 'LEOPARD', 'BAOBAB'], ['SHIELD', 'RHINO', 'WILD'], ['ANKH', 'BUFFALO', 'DRUM']]);
  $('balance').textContent = fmt(state.balance);
  $('btnSound').classList.toggle('off', !state.sound);
  while (BET_LEVEL[state.betIdx] > state.level) state.betIdx--;
  drawBet(); drawRank(); drawMeter(); setStatus(IDLE);

  (async function welcome() {
    const today = new Date().toISOString().slice(0, 10);
    if (state.lastDaily === today) return;
    const yesterday = new Date(Date.now() - 864e5).toISOString().slice(0, 10);
    state.streak = state.lastDaily === yesterday ? Math.min(7, state.streak + 1) : 1;
    const first = !state.lastDaily;
    const gift = first ? 0 : 500 + state.streak * 250;
    state.lastDaily = today;
    openOverlay('<div class="card"><h2>' + (first ? 'Welcome To The Savanna' : 'The Sun Rises Again') + '</h2>' +
      (first
        ? '<p>Lion. Elephant. Leopard. Rhino. Buffalo.<br>Track the <b>Big Five</b> across the golden plains.</p><div class="big">5,000</div><p>coins to begin your journey</p>'
        : '<p>Day <b>' + state.streak + '</b> on the plains. Return tomorrow for a bigger gift.</p><div class="big">+' + fmt(gift) + '</div>') +
      '<button class="cta" id="hiGo">' + (first ? 'ENTER' : 'COLLECT') + '</button></div>');
    await waitFor($('hiGo'));
    Sound.init(); closeOverlay();
    if (first) Sound.play('lion', 0.8, 4.5); else { Sound.run(2, 6, 0.07, 0.35); FX.coins(40, 400); }
    state.balance += gift; drawBalance(); save();
  })();

  window.BigFive = { state, spin };   // handy for testing in the console
})();
