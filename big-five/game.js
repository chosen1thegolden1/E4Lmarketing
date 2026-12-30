/* Big Five — screen, sound and game flow. Math lives in engine.js, artwork in art.js. */
(function () {
  'use strict';
  const E = window.BigFiveEngine, A = window.BigFiveArt;
  const $ = id => document.getElementById(id);
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const fmt = n => Math.round(n).toLocaleString('en-US');

  const BETS = [20, 40, 60, 100, 160, 200, 300, 400, 600, 1000, 1500, 2000, 3000, 5000, 10000, 20000, 30000, 50000];
  const BET_LEVEL = [1, 1, 1, 1, 2, 2, 3, 4, 5, 6, 8, 10, 12, 14, 17, 20, 22, 25];            // level needed to unlock each bet
  const RANKS = ['Tracker', 'Ranger', 'Warrior', 'Induna', 'Chief', 'Monarch of the Savanna'];
  const PRIZE_ANIMAL = {};       // smallest shield prize is the buffalo, the biggest the lion
  E.SHIELD_PRIZES.slice().sort((a, b) => a - b).forEach((p, i) => { PRIZE_ANIMAL[p] = ['BUFFALO', 'RHINO', 'LEOPARD', 'ELEPHANT', 'LION'][i]; });
  const SOUND_OF = { LION: 'lion', ELEPHANT: 'elephant', LEOPARD: 'leopard', RHINO: 'rhino', BUFFALO: 'buffalo' };
  const SAVE_KEY = 'bigfive.v1';

  /* ---------------- saved progress ---------------- */
  const state = Object.assign({
    balance: 5000, betIdx: 0, xp: 0, level: 1, meter: [], sound: true,
    lastDaily: '', streak: 0, spins: 0, biggest: 0
  }, load());
  // --- leaderboard stats ---
  const xpNeed = lvl => 120 + lvl * 90;
  const WEEK_MS = 6048e5, weekStart = () => Math.floor((Date.now() - 3456e5) / WEEK_MS) * WEEK_MS + 3456e5;     // weeks run Monday 00:00 UTC
  if (!state.pid) state.pid = Math.random().toString(36).slice(2, 10);
  if (!state.name) state.name = 'Ranger-' + Math.floor(1000 + Math.random() * 9000);
  if (state.totalXp == null) { let t = state.xp; for (let l = 1; l < state.level; l++) t += xpNeed(l); state.totalXp = t; }
  ['bestX', 'bestStreak', 'maxWins', 'bonuses'].forEach(k => { if (state[k] == null) state[k] = 0; });
  function week() {            // this week's tallies, reset when a new week starts
    const id = weekStart();
    if (!state.week || state.week.id !== id) state.week = { id, xp: 0, won: 0, best: 0, spins: 0 };
    return state.week;
  }
  week();
  if (state.volMusic == null) state.volMusic = 0.8;
  if (state.volSfx == null) state.volSfx = 1;
  // Low Data Mode: lighter motion and no large downloads. On by default when the device asks to save data.
  if (state.lite == null) state.lite = !!(navigator.connection && navigator.connection.saveData);
  document.documentElement.classList.toggle('lite', state.lite);
  const lite = n => state.lite ? Math.ceil(n * 0.3) : n;       // thin out particle effects
  state.free = null;          // { left, win, bet } while the bonus round runs
  let busy = false, auto = false, sessionSpins = 0, streak = 0, shownBalance = state.balance;
  const params = new URLSearchParams(location.search);
  let force = params.get('force');      // ?force=bonus | jackpot | five  (demo / testing)

  function load() { try { return JSON.parse(localStorage.getItem(SAVE_KEY)) || {}; } catch (e) { return {}; } }
  function save() {
    const s = Object.assign({}, state); delete s.free;
    try { localStorage.setItem(SAVE_KEY, JSON.stringify(s)); } catch (e) { /* private mode */ }
  }

  /* ---------------- sound ---------------- */
  // Everything except the animal calls is synthesised: balafon (African xylophone), djembe, shekere.
  const PENTA = [0, 2, 4, 7, 9];                       // major pentatonic
  const hz = (base, step) => base * Math.pow(2, (PENTA[((step % 5) + 5) % 5] + 12 * Math.floor(step / 5)) / 12);
  const Sound = {
    ctx: null, master: null, dry: null, wet: null, animals: null, buf: {}, mood: 0, step: 0, nextAt: 0,
    init() {
      if (this.ctx) { if (this.ctx.state === 'suspended') this.ctx.resume(); return; }
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      const x = this.ctx = new AC();
      const comp = x.createDynamicsCompressor();       // glues the mix and stops loud moments clipping
      comp.threshold.value = -14; comp.ratio.value = 5; comp.attack.value = 0.004; comp.release.value = 0.2;
      this.master = x.createGain(); this.master.gain.value = state.sound ? 1 : 0;
      comp.connect(this.master); this.master.connect(x.destination);
      this.dry = x.createGain(); this.dry.connect(comp);
      this.mDry = x.createGain(); this.mDry.connect(comp);         // the background groove has its own volume
      // warm hall reverb for the plush feel
      const len = x.sampleRate * 2.2, ir = x.createBuffer(2, len, x.sampleRate);
      for (let ch = 0; ch < 2; ch++) { const d = ir.getChannelData(ch); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.6); }
      const verb = x.createConvolver(); verb.buffer = ir;
      const tone = x.createBiquadFilter(); tone.type = 'lowpass'; tone.frequency.value = 4200;
      this.wet = x.createGain(); this.wet.gain.value = 0.34;
      this.wet.connect(verb); verb.connect(tone); tone.connect(comp);
      this.mWet = x.createGain(); this.mWet.connect(verb);
      this.animals = x.createGain(); this.animals.gain.value = 3.2;       // animal calls sit on top of the mix
      this.animals.connect(comp); this.animals.connect(this.wet);
      ['lion', 'elephant', 'leopard', 'rhino', 'buffalo', 'stampede'].forEach(n => {
        fetch('audio/' + n + '.mp3').then(r => r.arrayBuffer()).then(b => x.decodeAudioData(b))
          .then(d => { this.buf[n] = d; }).catch(() => {});
      });
      // recorded cinematic score for the welcome and rules screens; gameplay uses the drum-and-balafon groove
      this.music = x.createGain(); this.music.gain.value = 0.5; this.music.connect(comp);
      this.tracks = {}; this.intro = !state.lite;      // Low Data Mode skips the 1.2 MB score
      this.setVol();
      (state.lite ? [] : [['main', 'music-main']]).forEach(([key, file]) => {
        fetch('audio/' + file + '.mp3').then(r => { if (!r.ok) throw 0; return r.arrayBuffer(); }).then(b => x.decodeAudioData(b)).then(d => {
          const src = x.createBufferSource(), g = x.createGain();
          src.buffer = d; src.loop = true; g.gain.value = 0;
          src.connect(g); g.connect(this.music);
          if (!this.intro) return;                 // the game already started: stay with the groove
          src.start(); g.gain.setTargetAtTime(1, x.currentTime, 0.3);
          this.tracks[key] = { g, src };
        }).catch(() => {});
      });
      this.nextAt = x.currentTime + 0.3;
      setInterval(() => { this.toMusic = true; try { this.groove(); } finally { this.toMusic = false; } }, 90);
    },
    setOn(on) { if (this.master) this.master.gain.value = on ? 1 : 0; },
    setVol() {                    // apply the music and effects volume sliders
      if (!this.ctx) return;
      const m = state.volMusic, f = state.volSfx;
      this.dry.gain.value = f; this.wet.gain.value = 0.34 * f; this.animals.gain.value = 3.2 * f;
      this.mDry.gain.value = m; this.mWet.gain.value = 0.34 * m; this.music.gain.value = 0.5 * m;
    },
    out(node, pan, send) {                             // route a voice: stereo position + reverb send
      let n = node;
      if (pan && this.ctx.createStereoPanner) { const p = this.ctx.createStereoPanner(); p.pan.value = pan; n.connect(p); n = p; }
      n.connect(this.toMusic ? this.mDry : this.dry);
      if (send !== 0) { const s = this.ctx.createGain(); s.gain.value = send == null ? 1 : send; n.connect(s); s.connect(this.toMusic ? this.mWet : this.wet); }
    },
    play(name, vol, dur, retried) {
      if (!this.ctx) return;
      const b = this.buf[name];
      if (!b) {                       // still loading: try once more, then fall back
        if (!retried) setTimeout(() => this.play(name, vol, dur, true), 600); else this.growl(vol);
        return;
      }
      const t = this.ctx.currentTime, src = this.ctx.createBufferSource(), g = this.ctx.createGain();
      src.buffer = b; g.gain.value = vol == null ? 1 : vol;
      src.connect(g); g.connect(this.animals); src.start();
      if (dur) { g.gain.setValueAtTime(g.gain.value, t + dur * 0.6); g.gain.linearRampToValueAtTime(0, t + dur); src.stop(t + dur + 0.05); }
    },
    noise(len) {
      const n = Math.ceil(this.ctx.sampleRate * len), b = this.ctx.createBuffer(1, n, this.ctx.sampleRate), d = b.getChannelData(0);
      for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
      const s = this.ctx.createBufferSource(); s.buffer = b; return s;
    },
    hit(t, len, type, freq, q, vol, pan, send) {       // a shaped burst of noise: slaps, shakers, mallet clicks
      const s = this.noise(len), f = this.ctx.createBiquadFilter(), g = this.ctx.createGain();
      f.type = type; f.frequency.value = freq; f.Q.value = q;
      g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + len);
      s.connect(f); f.connect(g); this.out(g, pan, send); s.start(t);
    },
    growl(vol) {             // stand-in if a sound file has not loaded
      this.hit(this.ctx.currentTime, 0.8, 'lowpass', 260, 2, (vol || 0.6) * 0.8, 0, 0.5);
    },
    // Balafon bar: warm fundamental, the 4th-harmonic ring of a wooden key, a soft mallet click and a gourd buzz.
    bar(freq, t, vol, pan) {
      const v = vol || 0.3;
      [[1, 1, 0.9], [4, 0.28, 0.28], [9.2, 0.07, 0.1], [0.5, 0.35, 0.5]].forEach(([m, a, len]) => {
        const o = this.ctx.createOscillator(), g = this.ctx.createGain();
        o.type = 'sine'; o.frequency.value = freq * m;
        g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v * a, t + 0.004);
        g.gain.exponentialRampToValueAtTime(0.001, t + len);
        o.connect(g); this.out(g, pan); o.start(t); o.stop(t + len + 0.05);
      });
      const b = this.ctx.createOscillator(), bf = this.ctx.createBiquadFilter(), bg = this.ctx.createGain();
      b.type = 'sawtooth'; b.frequency.value = freq; bf.type = 'bandpass'; bf.frequency.value = freq * 3; bf.Q.value = 2;
      bg.gain.setValueAtTime(v * 0.09, t); bg.gain.exponentialRampToValueAtTime(0.001, t + 0.22);
      b.connect(bf); bf.connect(bg); this.out(bg, pan); b.start(t); b.stop(t + 0.25);
      this.hit(t, 0.03, 'bandpass', 2400, 1, v * 0.35, pan, 0.4);
    },
    // Djembe: deep bass, open tone, sharp slap.
    djembe(kind, t, vol, pan) {
      const o = this.ctx.createOscillator(), g = this.ctx.createGain();
      const [f0, f1, len] = kind === 'bass' ? [150, 62, 0.42] : kind === 'tone' ? [330, 240, 0.2] : [520, 430, 0.09];
      o.type = 'sine'; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + 0.07);
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + 0.004); g.gain.exponentialRampToValueAtTime(0.001, t + len);
      o.connect(g); this.out(g, pan, kind === 'bass' ? 0.25 : 0.8); o.start(t); o.stop(t + len + 0.05);
      if (kind === 'slap') this.hit(t, 0.07, 'bandpass', 2300, 1.2, vol * 0.9, pan, 0.8);
      else this.hit(t, 0.04, 'lowpass', kind === 'bass' ? 500 : 1400, 0.7, vol * 0.4, pan, 0.3);
    },
    shaker(t, vol, pan) { this.hit(t, 0.07, 'highpass', 6500, 0.7, vol, pan, 0.5); },
    // Background beat, scheduled a little ahead of time so it never drifts.
    groove() {
      const x = this.ctx; if (!x || x.state !== 'running') return;
      if (this.intro) { this.nextAt = x.currentTime + 0.2; return; }     // the cinematic score owns the welcome
      const free = this.mood === 1, dt = 60 / (free ? 116 : 100) / 4, lvl = free ? 0.3 : 0.2;
      if (this.nextAt < x.currentTime) this.nextAt = x.currentTime + 0.05;
      while (this.nextAt < x.currentTime + 0.25) {
        const s = this.step % 32, b = s % 16, t = this.nextAt + (b % 2 ? dt * 0.14 : 0);     // light swing
        if (b === 0 || b === 7 || b === 10) this.djembe('bass', t, lvl * 1.5, 0);
        if (b === 3 || b === 4 || b === 12 || (free && b === 13)) this.djembe('tone', t, lvl, -0.3);
        if (b === 6 || b === 14 || (s === 31) || (free && b === 15)) this.djembe('slap', t, lvl * 0.7, 0.3);
        this.shaker(t, lvl * (b % 4 === 2 ? 0.32 : b % 2 ? 0.1 : 0.18), 0.5);
        const line = { 0: 0, 6: 2, 8: 3, 14: 2, 16: -1, 22: 2, 24: 4, 28: 3 }[s];            // quiet balafon ostinato
        if (line != null) this.bar(hz(98, line), t, lvl * 0.55, -0.2);
        if (free && s % 4 === 2) this.bar(hz(392, [4, 5, 7, 5, 4, 2, 3, 5][s >> 2]), t, lvl * 0.3, 0.4);
        this.nextAt += dt; this.step++;
      }
    },
    setMood(m) { this.mood = m; },
    // Leave the welcome: fade the cinematic score out and let the gameplay groove take over.
    toGame(fade) {
      if (!this.ctx || !this.intro) return;
      const t = this.ctx.currentTime, m = this.tracks.main;
      if (m) { m.g.gain.setTargetAtTime(0, t, fade / 4); try { m.src.stop(t + fade * 1.5); } catch (e) {} }
      setTimeout(() => { this.intro = false; }, m ? fade * 600 : 0);
    },
    // Reels: a shekere swirl while they turn, then each one lands on a balafon chord with a soft drum under it.
    whir(dur) {
      if (!this.ctx) return;
      const t = this.ctx.currentTime, s = this.noise(dur), f = this.ctx.createBiquadFilter(), g = this.ctx.createGain();
      f.type = 'bandpass'; f.Q.value = 0.8; f.frequency.setValueAtTime(900, t); f.frequency.linearRampToValueAtTime(2600, t + dur * 0.4); f.frequency.linearRampToValueAtTime(700, t + dur);
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.1, t + 0.15); g.gain.linearRampToValueAtTime(0, t + dur);
      s.connect(f); f.connect(g); this.out(g, 0, 0.6); s.start(t);
      for (let i = 0, at = 0.05; at < dur - 0.1; i++, at += 0.075 + i * 0.004) this.shaker(t + at, 0.05, Math.sin(i) * 0.6);
    },
    // Hooves: the da-da-DUM of a galloping herd, played on the drums under the stampede recording.
    gallop(dur, vol) {
      if (!this.ctx) return;
      const t = this.ctx.currentTime;
      for (let i = 0, at = 0; at < dur - 0.2; i++, at += 0.27) {
        const v = vol * Math.min(1, 0.4 + at / dur), pan = Math.sin(i * 1.7) * 0.5;
        this.djembe('tone', t + at, v * 0.6, pan); this.djembe('tone', t + at + 0.08, v * 0.7, -pan); this.djembe('bass', t + at + 0.16, v, 0);
      }
    },
    // Short djembe flourish that goes with the animal call on a win.
    fill(big) {
      if (!this.ctx) return;
      const t = this.ctx.currentTime, v = big ? 0.7 : 0.5;
      [['slap', 0, 0.3], ['slap', 0.07, -0.3], ['tone', 0.14, 0.2], ['tone', 0.21, -0.2], ['bass', 0.3, 0]].forEach(([k, at, pan]) => this.djembe(k, t + at, v, pan));
      if (big) [['tone', 0.42, 0.3], ['slap', 0.5, -0.3], ['bass', 0.6, 0]].forEach(([k, at, pan]) => this.djembe(k, t + at, v, pan));
    },
    // Slot-machine voices: the lever pull, a payout bell and coins hitting the tray.
    lever() {
      if (!this.ctx) return;
      const t = this.ctx.currentTime;
      this.djembe('bass', t, 0.7, 0); this.hit(t, 0.06, 'bandpass', 900, 3, 0.5, 0, 0.3);
      for (let i = 0; i < 9; i++) this.hit(t + 0.07 + i * 0.028, 0.02, 'bandpass', 2600 - i * 130, 6, 0.22 - i * 0.015, (i - 4) * 0.1, 0.2);
    },
    bell(freq, vol, delay) {
      if (!this.ctx) return;
      const t = this.ctx.currentTime + (delay || 0);
      [[1, 1, 1.1], [2.76, 0.45, 0.8], [5.4, 0.25, 0.5], [8.93, 0.12, 0.3]].forEach(([m, a, len]) => {
        const o = this.ctx.createOscillator(), g = this.ctx.createGain();
        o.frequency.value = freq * m; g.gain.setValueAtTime((vol || 0.2) * a, t); g.gain.exponentialRampToValueAtTime(0.001, t + len);
        o.connect(g); this.out(g, 0); o.start(t); o.stop(t + len + 0.05);
      });
    },
    coin(pan) {
      if (!this.ctx) return;
      const t = this.ctx.currentTime, f = 3200 + Math.random() * 1800;
      [1, 1.48].forEach(m => { const o = this.ctx.createOscillator(), g = this.ctx.createGain(); o.type = 'triangle'; o.frequency.value = f * m;
        g.gain.setValueAtTime(0.07, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.12); o.connect(g); this.out(g, pan || 0, 0.5); o.start(t); o.stop(t + 0.15); });
    },
    // Breath of the wind for the spirit world: two layers of filtered air that swell and fade.
    wind(dur) {
      if (!this.ctx) return;
      const t = this.ctx.currentTime;
      [[380, 1500, 0.9, 0.5], [1800, 3200, 7, 0.12]].forEach(([f0, f1, q, vol]) => {
        const s = this.noise(dur), f = this.ctx.createBiquadFilter(), g = this.ctx.createGain();
        f.type = 'bandpass'; f.Q.value = q;
        f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t + dur * 0.45); f.frequency.exponentialRampToValueAtTime(f0 * 0.8, t + dur);
        g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + dur * 0.4); g.gain.linearRampToValueAtTime(0.0001, t + dur);
        s.connect(f); f.connect(g); this.out(g, 0, 1.6); s.start(t);
      });
      [0, 4, 7, 9, 12].forEach((st, i) => this.bell(523.25 * Math.pow(2, st / 12), 0.07, 0.3 + i * dur * 0.14));
    },
    land(c) {
      if (!this.ctx) return;
      const t = this.ctx.currentTime, pan = (c - 2) * 0.35, step = [0, 2, 3, 4, 5][c];
      this.djembe('bass', t, 0.5, pan);
      this.bar(hz(196, step), t, 0.34, pan);
      this.bar(hz(196, step + 2), t + 0.035, 0.24, pan);
      this.bar(hz(392, step), t + 0.07, 0.16, pan);
    },
    drum(freq, vol) { if (this.ctx) this.djembe(freq < 80 ? 'bass' : freq < 130 ? 'tone' : 'slap', this.ctx.currentTime, (vol || 0.8) * 0.8, 0); },
    pluck(step, vol, delay) { if (this.ctx) this.bar(hz(392, step), this.ctx.currentTime + (delay || 0), vol || 0.3, (step % 5 - 2) * 0.2); },
    run(from, n, gap, vol) { for (let i = 0; i < n; i++) this.pluck(from + i, vol, i * gap); },
    rise(dur) {                // rising roll while a reel is teasing a bonus
      if (!this.ctx) return;
      const t = this.ctx.currentTime;
      for (let i = 0, at = 0; at < dur; i++, at += Math.max(0.045, 0.13 - i * 0.006)) this.bar(hz(392, Math.floor(i / 2)), t + at, 0.12 + i * 0.008, 0);
    }
  };

  /* ---------------- particles ---------------- */
  const FX = {
    c: $('fx'), parts: [], running: false,
    resize() { const d = Math.min(2, devicePixelRatio || 1); this.c.width = innerWidth * d; this.c.height = innerHeight * d; this.d = d; },
    burst(x, y, n, colors, speed) {
      n = lite(n);
      for (let i = 0; i < n; i++) {
        const a = Math.random() * 6.283, v = (0.3 + Math.random()) * (speed || 7);
        this.parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 2, g: 0.25, life: 1, dec: 0.015 + Math.random() * 0.02, r: 2 + Math.random() * 4, col: colors[i % colors.length] });
      }
      this.kick();
    },
    stars(x, y, n) {
      n = lite(n);
      for (let i = 0; i < n; i++) {
        const a = Math.random() * 6.283, v = 1 + Math.random() * 4;
        this.parts.push({ star: true, x: x + Math.cos(a) * 10, y: y + Math.sin(a) * 10, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 1, g: 0.03, life: 1, dec: 0.012 + Math.random() * 0.015, r: 4 + Math.random() * 7, tw: Math.random() * 6, col: SPARK[i % 4] });
      }
      this.kick();
    },
    // A rocket climbs from the ground to (x, y) and bursts into a shell of sparks.
    firework(x, y, colors) {
      const g = 0.22, v0 = Math.sqrt(2 * g * Math.max(60, innerHeight - y)), frames = v0 / g;
      this.parts.push({ x, y: innerHeight, vx: 0, vy: -v0, g, life: 1, dec: 1 / frames, r: 3, col: '#fff3b0', trail: true });
      this.kick();
      setTimeout(() => {
        const n = 70, sp = 6 + Math.random() * 4;
        for (let i = 0; i < n; i++) {
          const a = i / n * 6.283, v = sp * (i % 3 ? 1 : 0.55);
          this.parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: 0.05, drag: 0.975, life: 1, dec: 0.011 + Math.random() * 0.006, r: 2.6, col: colors[i % colors.length], glow: true });
        }
        this.stars(x, y, 14); this.kick();
        if (Sound.ctx) { Sound.djembe('bass', Sound.ctx.currentTime, 0.7, 0); Sound.bell(1400 + Math.random() * 900, 0.1); }
      }, frames * 16.7);
    },
    volley(n) {
      n = lite(n);
      const sets = [['#ffd15a', '#fff3b0', '#ff9a2a'], ['#ff3a4a', '#ffd15a', '#fff'], ['#2fe08a', '#b8ff6a', '#fff3b0'], ['#5fe6d2', '#fff', '#b07aff']];
      for (let i = 0; i < n; i++) setTimeout(() => this.firework(innerWidth * (0.1 + Math.random() * 0.8), innerHeight * (0.1 + Math.random() * 0.4), sets[Math.floor(Math.random() * sets.length)]), i * 170);
    },
    mote() {            // slow drifting embers that keep the scene alive
      this.parts.push({ star: true, soft: true, x: Math.random() * innerWidth, y: innerHeight * (0.35 + Math.random() * 0.65), vx: (Math.random() - 0.5) * 0.4, vy: -0.25 - Math.random() * 0.5, g: 0, life: 1, dec: 0.004 + Math.random() * 0.004, r: 2 + Math.random() * 4, tw: Math.random() * 6, col: Math.random() < 0.5 ? '#ffd98a' : '#fff3b0' });
      this.kick();
    },
    coins(n, spread) {
      n = lite(n);
      for (let i = 0; i < n; i++) {
        this.parts.push({ coin: true, x: Math.random() * innerWidth, y: -20 - Math.random() * (spread || 600), vx: (Math.random() - 0.5) * 3, vy: 4 + Math.random() * 6, g: 0.12, life: 1, dec: 0, r: 9 + Math.random() * 8, spin: Math.random() * 6, col: '#f5c542' });
      }
      this.kick();
    },
    kick() { if (!this.running) { this.running = true; this.last = 0; requestAnimationFrame(() => this.tick()); } },
    tick() {
      const x = this.c.getContext('2d'), d = this.d;
      x.setTransform(d, 0, 0, d, 0, 0); x.clearRect(0, 0, innerWidth, innerHeight);
      const now = performance.now(), k = Math.min(4, (now - (this.last || now - 16.7)) / 16.7) || 1; this.last = now;      // keep speed steady on slow devices
      this.parts = this.parts.filter(p => p.life > 0 && p.y < innerHeight + 40);
      if (this.parts.length > 1500) this.parts.splice(0, this.parts.length - 1500);
      for (const p of this.parts) {
        if (p.life - p.dec * k <= 0) { p.life = 0; continue; }
        p.vy += p.g * k; if (p.drag) { const d = Math.pow(p.drag, k); p.vx *= d; p.vy *= d; } p.x += p.vx * k; p.y += p.vy * k; p.life -= p.dec * k;
        if (p.trail && Math.random() < 0.7) this.parts.push({ x: p.x, y: p.y, vx: (Math.random() - 0.5) * 0.8, vy: 1, g: 0.03, life: 0.6, dec: 0.05, r: 1.8, col: '#ffb23a' });
        if (p.coin) {
          p.spin += 0.2; const w = Math.abs(Math.cos(p.spin)) * p.r + 1;
          x.fillStyle = '#a86a00'; x.beginPath(); x.ellipse(p.x, p.y + 1.5, w, p.r, 0, 0, 6.283); x.fill();
          x.fillStyle = '#f5c542'; x.beginPath(); x.ellipse(p.x, p.y, w, p.r, 0, 0, 6.283); x.fill();
          x.fillStyle = '#fff3b0'; x.beginPath(); x.ellipse(p.x - w * 0.25, p.y - p.r * 0.3, w * 0.35, p.r * 0.3, 0, 0, 6.283); x.fill();
        } else if (p.star) {
          p.tw += 0.18;
          const k = (0.55 + 0.45 * Math.sin(p.tw)) * Math.min(1, p.life * 2) * (p.soft ? Math.min(1, (1 - p.life) * 6) * 0.7 : 1), r = p.r * (0.6 + 0.4 * Math.sin(p.tw));
          x.globalAlpha = Math.max(0, k); x.fillStyle = p.col; x.shadowColor = p.col; x.shadowBlur = this.parts.length > 200 ? 0 : 12;      // skip the costly glow when the screen is busy
          x.beginPath();
          for (let j = 0; j < 8; j++) { const a = j * 0.7854, rr = j % 2 ? r * 0.28 : r; x.lineTo(p.x + Math.cos(a) * rr, p.y + Math.sin(a) * rr); }
          x.fill(); x.shadowBlur = 0; x.globalAlpha = 1;
        } else {
          x.globalAlpha = Math.max(0, p.life); x.fillStyle = p.col;
          if (p.glow) { x.globalAlpha = Math.max(0, p.life) * 0.28; x.beginPath(); x.arc(p.x, p.y, p.r * 3, 0, 6.283); x.fill(); x.globalAlpha = Math.max(0, p.life); }      // cheap halo, no blur
          x.beginPath(); x.arc(p.x, p.y, p.r * (p.glow ? 0.5 + p.life * 0.5 : p.life) + 0.5, 0, 6.283); x.fill(); x.globalAlpha = 1;
        }
      }
      if (this.parts.length) requestAnimationFrame(() => this.tick()); else this.running = false;
    }
  };
  FX.resize(); addEventListener('resize', () => FX.resize());
  const SPARK = ['#fff3b0', '#f5c542', '#ff8a2a', '#ffffff'];
  setInterval(() => { if (!document.hidden && !state.lite) FX.mote(); }, 420);

  // A shockwave ring and a screen flash: the "blast" used on explosions, drum hits and big wins.
  function blast(x, y, size) {
    const d = document.createElement('div'); d.className = 'shock';
    d.style.left = x + 'px'; d.style.top = y + 'px'; d.style.setProperty('--s', size || 14);
    $('app').appendChild(d); setTimeout(() => d.remove(), 750);
  }
  function flash() { const f = $('flash'); f.classList.remove('go'); void f.offsetWidth; f.classList.add('go'); }
  function frameCenter() { return centerOf($('frame')); }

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

  // A live spin. Tapping the paw again while it runs stops every reel at once (and skips the win pause).
  let ctl = null;
  function slam() {
    if (!ctl || ctl.slam) return;
    ctl.slam = true; ctl.wake.splice(0).forEach(f => f());
    if (Sound.ctx) Sound.djembe('slap', Sound.ctx.currentTime, 0.6, 0);
  }
  function hold(ms) {              // a wait that a tap can cut short
    return new Promise(res => {
      if (!ctl || ctl.slam || ms <= 0) return res();
      const t = setTimeout(done, ms);
      function done() { clearTimeout(t); res(); }
      ctl.wake.push(done);
    });
  }
  const ty = v => 'translateY(' + v + 'px)';

  // Reel speed chosen by the player: normal, fast, ultra. Lower factor = shorter spin.
  const SPEEDS = [['NORMAL', 1], ['FAST', 0.55], ['ULTRA', 0.25]];
  const pace = () => SPEEDS[state.speed || 0][1];

  // Spin every reel and stop them left to right on `grid`.
  async function spinTo(grid, quick) {
    ctl = { slam: false, wake: [] };
    if (!state.free) $('spinLabel').textContent = 'STOP';
    const jobs = [];
    const f = pace();
    let stopAt = (quick ? 420 : 620) * f, seen = 0;
    for (let c = 0; c < E.COLS; c++) {
      const tease = seen >= 2 && c >= 2;         // two bonus symbols already landed: hold the suspense
      if (c) stopAt += (quick ? 110 : 170) * f + (tease ? 1250 : 0);
      const here = grid[c].filter(s => s === 'SCATTER').length;
      jobs.push(spinReel(c, grid[c], stopAt, tease, here, seen));
      seen += here;
    }
    Sound.whir(stopAt / 1000);
    await Promise.all(jobs);
    frame.classList.remove('tease');
    ctl = { slam: false, wake: [] };            // fresh, so a second tap can skip the win pause
  }
  async function spinReel(c, syms, stopAt, tease, scatHere, scatBefore) {
    const reel = reelEls[c], h = reel.clientHeight / E.ROWS, M = 8, mine = ctl;
    // a strip that repeats every M symbols, so it can roll for as long as we like
    const cyc = Array.from({ length: M }, randomSym);
    const strip = document.createElement('div'); strip.className = 'strip';
    cells[c].forEach(el => strip.appendChild(el));
    for (let r = -1; r >= -2 * M - 2; r--) strip.appendChild(makeCell(cyc[(-r) % M], r));
    reel.appendChild(strip);
    // pull back, launch, then roll at full speed
    let rolling = true;
    let anim = strip.animate(
      [{ transform: ty(0), easing: 'ease-out' }, { transform: ty(-h * 0.38), offset: 0.4, easing: 'cubic-bezier(.6,0,.9,.55)' }, { transform: ty(M * h) }],
      { duration: 150 + 160 * pace(), delay: c * 45 * pace(), fill: 'both' });
    anim.finished.then(() => {
      if (!rolling) return;
      strip.classList.add('blur');
      anim = strip.animate([{ transform: ty(M * h) }, { transform: ty(2 * M * h) }], { duration: M * 23, iterations: Infinity });
    }).catch(() => {});

    if (tease) {
      await hold(stopAt - 1250);
      if (!mine.slam) { reel.classList.add('hot'); frame.classList.add('tease'); Sound.rise(1.2); await hold(1250); }
    } else await hold(stopAt);
    const slammed = mine.slam;
    if (slammed) await sleep(c * 10);

    // land: the last three symbols drop in and settle with a bounce
    rolling = false; anim.cancel();
    reel.innerHTML = ''; reel.classList.remove('hot');
    const land = document.createElement('div'); land.className = 'strip';
    const fresh = syms.map((sym, i) => makeCell(sym, i));
    fresh.forEach(el => land.appendChild(el));
    for (let r = 3; r < 6; r++) land.appendChild(makeCell(cyc[r], r));
    reel.appendChild(land);
    const ms = slammed ? 130 : 170 + 160 * pace();
    setTimeout(() => Sound.land(c), ms * 0.55);
    await land.animate(
      [{ transform: ty(-3 * h), easing: 'cubic-bezier(.25,.5,.4,1)' }, { transform: ty(h * 0.2), offset: 0.6, easing: 'ease-in-out' }, { transform: ty(-h * 0.05), offset: 0.82, easing: 'ease-in-out' }, { transform: ty(0) }],
      { duration: ms }).finished;
    reel.innerHTML = '';
    cells[c] = fresh;
    fresh.forEach(el => reel.appendChild(el));
    reel.animate([{ filter: 'brightness(1.9)' }, { filter: 'brightness(1)' }], { duration: 260 });
    if (scatHere) {
      fresh.forEach(el => { if (el.dataset.sym === 'SCATTER') { el.classList.add('land'); FX.burst(...centerOf(el), 22, SPARK, 6); blast(...centerOf(el), 5); } });
      Sound.pluck(4 + (scatBefore + scatHere) * 2, 0.5); Sound.pluck(7 + (scatBefore + scatHere) * 2, 0.4, 0.08);
    }
  }

  function pop(text) { const p = $('pop'); p.innerHTML = '<b>' + text + '</b>'; }

  // Light up one set of wins; in the bonus round, explode them and drop new symbols in.
  async function showStep(step, amount, free, index) {
    const winning = new Set(step.remove.map(([c, r]) => c + ',' + r));
    for (let c = 0; c < E.COLS; c++) cells[c].forEach((el, r) => { const w = winning.has(c + ',' + r); el.classList.add(w ? 'win' : 'dim'); if (w) FX.stars(...centerOf(el), 7); });
    if (free) setLadder(index);
    pop((step.mult > 1 ? '×' + step.mult + '  ' : '') + '+' + fmt(amount));
    Sound.run(Math.min(index * 2, 6), 3 + Math.min(step.wins.length, 3), 0.07, 0.3);
    // every win: the call of the top winning animal over a djembe flourish
    const star = step.wins.filter(w => SOUND_OF[w.sym]).sort((a, b) => b.pay - a.pay)[0];
    const big = amount >= (state.free ? state.free.bet : BETS[state.betIdx]) * 3;
    Sound.fill(big);
    if (star) Sound.play(SOUND_OF[star.sym], big ? 1 : 0.75, star.sym === 'LION' ? 3.2 : 2);
    else Sound.play('buffalo', 0.45, 1.2);
    bumpWin(amount);
    if (free) await sleep(780 * (0.5 + pace() / 2)); else await hold(1050 * (0.4 + 0.6 * pace()));
    if (!free) { clearMarks(); return; }

    // explode
    for (let c = 0; c < E.COLS; c++) cells[c].forEach((el, r) => {
      el.classList.remove('win', 'dim');
      if (winning.has(c + ',' + r)) { el.classList.add('boom'); FX.burst(...centerOf(el), 14, SPARK, 6); }
    });
    Sound.drum(60, 0.9); document.getElementById('app').classList.add('shake'); blast(...frameCenter(), 16 + index * 4); if (index) flash();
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
  function drawLadder(steps) { ladderEl.innerHTML = steps.map(m => '<span>×' + m + '</span>').join(''); }
  drawLadder(E.LADDER_FREE);
  function setLadder(i) { [...ladderEl.children].forEach((s, k) => s.classList.toggle('on', i >= 0 && k === Math.min(i, ladderEl.children.length - 1))); }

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
  function setWin(v) { winShown = v; $('win').textContent = fmt(v); if (!v) $('win').parentNode.classList.remove('won', 'hit'); }
  function bumpWin(add) {
    const w = $('win').parentNode; w.classList.remove('hit'); void w.offsetWidth; w.classList.add('hit', 'won');
    FX.stars(...centerOf(w), 12);
    tween($('win'), winShown, winShown + add, 450); winShown += add;
  }
  function drawRank() {
    $('levelNum').textContent = state.level;
    $('rankName').textContent = RANKS[Math.min(RANKS.length - 1, Math.floor((state.level - 1) / 2))];
    $('xpBar').style.width = Math.min(100, state.xp / xpNeed(state.level) * 100) + '%';
  }
  const stake = () => BETS[state.betIdx] * (state.bonusBet ? E.BONUS_BET_COST : 1);     // what a spin costs
  function drawBet() {
    $('bet').textContent = fmt(stake());
    $('bet').classList.toggle('long', fmt(stake()).length >= 6);
    $('btnBoost').classList.toggle('on', !!state.bonusBet); $('btnBoost').disabled = busy || !!state.free;
    document.querySelector('.panel.bet').classList.toggle('boosted', !!state.bonusBet);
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
    state.xp += n; state.totalXp += n; week().xp += n;
    // a "+XP" chip floats up from the rank badge, which pulses as the bar fills
    const box = $('rankBox'), r = box.getBoundingClientRect(), chip = document.createElement('span');
    chip.className = 'xp-chip' + (n >= 30 ? ' big' : ''); chip.textContent = '+' + Math.round(n) + ' XP';
    chip.style.left = (r.left + 44) + 'px'; chip.style.top = (r.top + 4) + 'px';
    $('app').appendChild(chip); setTimeout(() => chip.remove(), 1300);
    box.classList.remove('gain'); void box.offsetWidth; box.classList.add('gain');
    if (n >= 30) FX.stars(r.left + 19, r.top + 19, 14);
    while (state.xp >= xpNeed(state.level)) {
      state.xp -= xpNeed(state.level); state.level++;
      const gift = 400 * state.level; state.balance += gift; drawBalance();
      const unlocked = BETS.filter((b, i) => BET_LEVEL[i] === state.level).map(fmt);
      levelBanner(state.level, gift, unlocked);
    }
    drawRank();
  }
  function levelBanner(level, gift, unlocked) {
    const old = document.querySelector('.levelup'); if (old) old.remove();
    const el = document.createElement('div'); el.className = 'levelup';
    el.innerHTML = '<i></i><small>LEVEL UP</small><b>' + level + '</b><em>' + RANKS[Math.min(RANKS.length - 1, Math.floor((level - 1) / 2))] + '</em>' +
      '<span>+' + fmt(gift) + ' coins' + (unlocked.length ? ' · ' + unlocked.join(' & ') + ' bet unlocked' : '') + '</span>';
    $('app').appendChild(el); setTimeout(() => el.remove(), 3200);
    Sound.run(3, 6, 0.08, 0.35); Sound.bell(1047, 0.25, 0.3); FX.coins(30, 300); flash();
    const r = $('rankBox').getBoundingClientRect(); blast(r.left + 19, r.top + 19, 10); FX.stars(innerWidth * 0.2, innerHeight * 0.34, 22); FX.stars(innerWidth * 0.8, innerHeight * 0.34, 22);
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
      '<h2>' + title + '</h2><div class="big" id="bwAmt">0</div><small>TAP TO COLLECT</small></div>' + (tier ? '<div class="bulbs"></div>' : ''), true);
    frame.classList.add('lit'); flash(); blast(innerWidth / 2, innerHeight / 2, 30);
    if (tier === 2) for (let i = 1; i < 5; i++) setTimeout(() => { blast(innerWidth * Math.random(), innerHeight * Math.random(), 18); flash(); Sound.djembe('bass', Sound.ctx ? Sound.ctx.currentTime : 0, 0.8, 0); }, i * 450);
    if (tier === 2) FX.volley(8);
    if (tier === 2) { Sound.play('lion', 1); app.classList.add('rumble'); setTimeout(() => app.classList.remove('rumble'), 1500); }
    else if (tier === 1) Sound.play('buffalo', 0.9);
    else Sound.play('leopard', 0.9);
    FX.coins([60, 140, 320][tier], [700, 1600, 3600][tier]);
    FX.burst(innerWidth / 2, innerHeight / 2, 80, SPARK, 14);
    const amt = $('bwAmt'), ms = [1800, 3000, 5200][tier];
    let roll = 0;
    const rolls = setInterval(() => { roll++; Sound.coin(Math.random() * 1.6 - 0.8); if (roll % 2 === 0) Sound.pluck(Math.min(12, Math.floor(roll / 6)), 0.16); if (tier && roll % 3 === 0) Sound.bell(tier === 2 ? 1568 : 1319, 0.16); }, 85);
    let closed;
    const tapped = new Promise(r => { closed = r; });
    setTimeout(() => { overlay.onclick = () => { amt._skip = true; closed(); }; }, 350);
    await Promise.race([tween(amt, 0, amount, ms), tapped]);
    clearInterval(rolls); amt.textContent = fmt(amount);
    Sound.run(5, 5, 0.06, 0.4); Sound.bell(1047, 0.3); Sound.bell(1568, 0.25, 0.12); Sound.bell(2093, 0.25, 0.24); flash();
    await Promise.race([sleep(tier === 2 ? 2600 : 1500), tapped]);
    closeOverlay(); frame.classList.remove('lit');
  }

  // MAX WIN: the lion behind the shield. Everything the game has, all at once.
  async function maxWin(amount) {
    const app = $('app'), order = ['RHINO', 'ELEPHANT', 'LION', 'LEOPARD', 'BUFFALO'];
    openOverlay('<div class="maxrays"></div><div class="bulbs"></div><div class="bigwin jackpot maxwin">' +
      '<div class="ring">' + order.map((a, i) => '<span class="r' + i + '">' + A.face(a) + '</span>').join('') + '</div>' +
      '<h2><em>MAX</em> WIN</h2><div class="big" id="mxAmt">0</div><small>THE BIG FIVE BOW TO YOU · TAP TO COLLECT</small></div>', true);
    overlay.classList.add('max-on'); frame.classList.add('lit', 'fire'); app.classList.add('quake');
    Sound.play('lion', 1, 5); Sound.play('elephant', 0.9, 4); Sound.play('stampede', 1.4); Sound.gallop(5, 0.9); Sound.fill(true);
    flash(); blast(innerWidth / 2, innerHeight / 2, 40); FX.coins(420, 6500); FX.burst(innerWidth / 2, innerHeight / 2, 140, SPARK, 16);
    setTimeout(() => app.classList.remove('quake'), 2200);
    let n = 0;
    const show = setInterval(() => {
      n++;
      const x = innerWidth * (0.1 + Math.random() * 0.8), y = innerHeight * (0.1 + Math.random() * 0.8);
      blast(x, y, 14 + (n % 3) * 8); FX.burst(x, y, 40, SPARK, 11); FX.stars(innerWidth * Math.random(), innerHeight * Math.random(), 18);
      if (n % 2 === 0) flash();
      FX.volley(n % 4 === 0 ? 4 : 1);
      if (Sound.ctx) Sound.djembe(n % 2 ? 'bass' : 'slap', Sound.ctx.currentTime, 0.8, 0);
      if (n === 5) Sound.play('leopard', 1); if (n === 9) Sound.play('rhino', 1); if (n === 13) { Sound.play('lion', 1, 5); Sound.play('buffalo', 1); }
    }, 420);
    const amt = $('mxAmt');
    let roll = 0;
    const rolls = setInterval(() => { roll++; Sound.coin(Math.random() * 1.6 - 0.8); if (roll % 2 === 0) Sound.pluck(Math.min(12, Math.floor(roll / 5)), 0.18); if (roll % 3 === 0) Sound.bell(1568, 0.12); }, 85);
    let closed; const tapped = new Promise(r => { closed = r; });
    setTimeout(() => { overlay.onclick = () => { amt._skip = true; closed(); }; }, 1500);
    await Promise.race([tween(amt, 0, amount, 7000), tapped]);
    clearInterval(rolls); amt.textContent = fmt(amount); amt.classList.add('done');
    Sound.run(5, 8, 0.06, 0.45); Sound.bell(1047, 0.3); Sound.bell(1568, 0.3, 0.12); Sound.bell(2093, 0.3, 0.24); flash(); FX.coins(200, 2500); FX.volley(14);
    await Promise.race([sleep(4500), tapped]);
    clearInterval(show); overlay.classList.remove('max-on'); closeOverlay(); frame.classList.remove('lit', 'fire'); app.classList.remove('quake');
  }

  async function pickBonus(bet) {
    setStatus('THE BIG FIVE HAVE GATHERED', true);
    Sound.run(0, 10, 0.07, 0.35);
    await sleep(700);
    const prizes = E.shuffledPrizes(Math.random);
    if (params.get('force') === 'max') prizes.fill(Math.max(...E.SHIELD_PRIZES));      // test hook: every shield hides the lion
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
    await sleep(1100);
    picks.forEach((b, i) => { if (i !== chosen) reveal(i, true); });
    $('pickOut').innerHTML = animal === 'LION'
      ? '<p>You found the <b>Lion King</b> — the greatest prize on the plains</p><button class="cta" id="pickGo">CLAIM THE MAX WIN</button>'
      : '<p>The <b>' + A.NAMES[animal] + '</b> pays ×' + prizes[chosen] + ' your bet</p><div class="big">+' + fmt(amount) + '</div><button class="cta" id="pickGo">COLLECT</button>';
    await waitFor($('pickGo'), 2500);
    closeOverlay();
    state.meter = []; drawMeter();
    if (animal === 'LION') { state.maxWins++; await maxWin(amount); }
    return amount;
  }

  // War Drum: an instant prize that can wake on a spin that won nothing.
  async function drumBlast(mult, bet) {
    const amount = mult * bet, app = $('app');
    setStatus('THE WAR DRUM SPEAKS', true);
    const d = document.createElement('div'); d.className = 'wardrum'; d.innerHTML = A.face('DRUM'); frame.appendChild(d);
    frame.classList.add('lit');
    await sleep(380);
    const beats = mult >= 10 ? 5 : mult >= 3 ? 4 : 3;
    for (let i = 0; i < beats; i++) {
      d.classList.remove('pound'); void d.offsetWidth; d.classList.add('pound');
      Sound.djembe('bass', Sound.ctx ? Sound.ctx.currentTime : 0, 1, 0); Sound.djembe('slap', Sound.ctx ? Sound.ctx.currentTime : 0, 0.5, 0);
      blast(...frameCenter(), 12 + i * 5); FX.burst(...frameCenter(), 26, SPARK, 9 + i * 2);
      app.classList.remove('shake'); void app.offsetWidth; app.classList.add('shake');
      await sleep(i === beats - 2 ? 150 : 270);
    }
    flash(); d.remove(); app.classList.remove('shake');
    pop('<small>DRUM BLAST ×' + mult + '</small>+' + fmt(amount));
    Sound.play('buffalo', 0.9, 2); Sound.run(2, 6, 0.06, 0.35); FX.coins(20 + mult * 6, 500); FX.stars(...frameCenter(), 30);
    bumpWin(amount);
    await sleep(1200);
    frame.classList.remove('lit');
    return amount;
  }

  // Breath of the Ancestors: the ankhs open the spirit world for one Ankh Spin.
  // The spin is guaranteed to win and its prize is multiplied by a spirit multiplier.
  async function ankhSpin(bet) {
    const app = $('app');
    setStatus('THE ANCESTORS BREATHE', true);
    for (const col of cells) col.forEach(el => { el.classList.add(el.dataset.sym === 'ANKH' || el.dataset.sym === 'WILD' ? 'win' : 'dim'); });
    Sound.wind(3.4); app.classList.add('spirit');
    for (let i = 0; i < 5; i++) { FX.stars(innerWidth * Math.random(), innerHeight * (0.2 + Math.random() * 0.6), 10); await sleep(340); }
    clearMarks();
    const top = E.ANKH_MULTS[E.ANKH_MULTS.length - 1][0];
    openOverlay('<div class="card spirit-card"><h2>Breath of the Ancestors</h2><div class="big">ANKH SPIN</div>' +
      '<p>The wind carries you into the spirit world. One sacred spin, <b>certain to win</b>, blessed with a multiplier of up to <b>×' + top + '</b>.</p>' +
      '<button class="cta" id="goAnkh">BREATHE</button></div>', true);
    await waitFor($('goAnkh'), 4000);
    closeOverlay();

    // the oracle reveals the multiplier
    const mult = E.ankhMult(Math.random), all = E.ANKH_MULTS.map(m => m[0]);
    const o = document.createElement('div'); o.className = 'oracle'; frame.appendChild(o);
    Sound.wind(2.2);
    for (let i = 0, gap = 60; i < 22; i++, gap += 9) {
      o.textContent = '×' + all[(i * 3 + 1) % all.length]; Sound.pluck(3 + (i % 8), 0.14);
      await sleep(gap);
    }
    o.textContent = '×' + mult; o.classList.add('set');
    flash(); blast(...frameCenter(), 24); FX.stars(...frameCenter(), 50); Sound.bell(784, 0.3); Sound.bell(1175, 0.25, 0.1); Sound.bell(1568, 0.25, 0.2);
    if (mult >= 25) { Sound.play('lion', 1, 4); app.classList.add('rumble'); setTimeout(() => app.classList.remove('rumble'), 1500); }
    await sleep(1300);
    o.remove(); drawLadder([mult]); setLadder(0);

    // the sacred spin
    setStatus('ANKH SPIN · ×' + mult, true);
    const res = E.winningSpin(Math.random);
    Sound.lever(); Sound.wind(1.6);
    await spinTo(res.start, false);
    $('spinLabel').textContent = 'SPIN';
    const step = Object.assign({}, res.steps[0], { mult });
    const amount = step.pay * bet / 10 * mult;
    await showStep(step, amount, false, 0);
    let fresh = 0;
    for (const a of res.animals) if (state.meter.indexOf(a) < 0) { state.meter.push(a); fresh++; }
    if (fresh) drawMeter();
    app.classList.remove('spirit'); setLadder(-1);
    return amount;
  }

  // Bush Blast: the buffalo herd charges and wins a short run of stampede spins with drop-downs.
  async function startBush(bet) {
    const app = $('app'), dust = $('dust');
    setStatus('THE HERD IS COMING', true);
    for (const col of cells) col.forEach(el => { if (el.dataset.sym === 'BUFFALO') el.classList.add('win'); else el.classList.add('dim'); });
    Sound.play('stampede', 1.6); Sound.gallop(2.6, 0.85); Sound.play('buffalo', 1, 2.5);
    app.classList.add('quake'); dust.classList.add('on'); frame.classList.add('lit');
    for (let i = 0; i < 7; i++) {
      const x = innerWidth * (0.08 + Math.random() * 0.84), y = innerHeight * (0.82 + Math.random() * 0.14);
      blast(x, y, 6 + i); FX.burst(x, y, 18, ['#3f7a2a', '#6aa83a', '#c9a35a', '#8a5a2a'], 9);
      await sleep(300);
    }
    flash(); clearMarks(); app.classList.remove('quake'); dust.classList.remove('on'); frame.classList.remove('lit');
    openOverlay('<div class="card"><h2>Bush Blast</h2><div class="big">' + E.BUSH_SPINS + ' STAMPEDE SPINS</div>' +
      '<p>The bush erupts and the herd charges. <b>Buffalo run wild</b> on the middle reels, every win <b>explodes</b> and new symbols <b>drop in</b> — up to <b>×' + E.LADDER_BUSH[E.LADDER_BUSH.length - 1] + '</b>.</p>' +
      '<button class="cta" id="goBush">CHARGE</button></div>');
    await waitFor($('goBush'), 4000);
    closeOverlay();
    state.free = { left: E.BUSH_SPINS, win: 0, bet, bush: true }; Sound.setMood(1);
    app.classList.add('bush'); drawLadder(E.LADDER_BUSH); setLadder(-1);
    $('btnSpin').classList.add('free'); $('winLabel').textContent = 'BLAST WIN'; setWin(0);
  }

  async function startBonus(bet) {
    setStatus('THE GREAT MIGRATION BEGINS', true);
    for (const col of cells) col.forEach(el => { if (el.dataset.sym === 'SCATTER') { el.classList.add('win'); FX.burst(...centerOf(el), 40, SPARK, 9); } });
    Sound.play('elephant', 1); flash(); blast(...frameCenter(), 26); frame.classList.add('lit'); setTimeout(() => frame.classList.remove('lit'), 1600);
    const app = $('app'); app.classList.add('rumble'); setTimeout(() => app.classList.remove('rumble'), 1500);
    await sleep(1500);
    clearMarks();
    app.classList.add('night');
    openOverlay('<div class="card"><h2>The Great Migration</h2><div class="big">' + E.FREE_SPINS + ' FREE SPINS</div>' +
      '<p>Night falls and the herds move. Every win <b>explodes</b> and new symbols <b>drop in</b> — each drop climbs the multiplier, all the way to <b>×' + E.LADDER_FREE[E.LADDER_FREE.length - 1] + '</b>.</p>' +
      '<button class="cta" id="goBonus">BEGIN</button></div>');
    await waitFor($('goBonus'), 4000);
    closeOverlay();
    state.free = { left: E.FREE_SPINS, win: 0, bet }; Sound.setMood(1);
    drawLadder(E.LADDER_FREE); $('btnSpin').classList.add('free'); $('winLabel').textContent = 'BONUS WIN'; setWin(0); setLadder(-1);
  }

  async function endBonus() {
    const f = state.free; state.free = null; Sound.setMood(0);
    await sleep(500);
    if (f.win / f.bet >= 60) Sound.play('lion', 1); else Sound.play('elephant', 0.7, 3);
    if (f.win > 0) FX.coins(120, 1500);
    openOverlay('<div class="card"><h2>' + (f.bush ? 'The Dust Settles' : 'Migration Complete') + '</h2><p>' + (f.bush ? 'The herd thunders off. Your Bush Blast paid' : 'The herds have crossed. Your bonus round paid') + '</p><div class="big" id="endAmt">0</div><button class="cta" id="endGo">COLLECT</button></div>');
    tween($('endAmt'), 0, f.win, 1600);
    await waitFor($('endGo'), 3500);
    closeOverlay();
    $('app').classList.remove('night', 'bush'); $('btnSpin').classList.remove('free'); $('winLabel').textContent = 'WIN'; setLadder(-1);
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
    let res = E.spin(Math.random, free, free && state.free.bush, !free && state.bonusBet);
    if (!force || free) return res;
    const want = force; force = null;
    if (want === 'five') { state.meter = ['LION', 'ELEPHANT', 'LEOPARD', 'RHINO']; drawMeter(); for (let i = 0; i < 5000 && res.animals.indexOf('BUFFALO') < 0; i++) res = E.spin(Math.random, false); }
    if (want === 'drum') { for (let i = 0; i < 5000 && (res.steps.length || res.scatters >= 3); i++) res = E.spin(Math.random, false); res.drum = 5; }
    if (want === 'ankh') for (let i = 0; i < 80000 && (res.ankh < E.ANKH_REELS || res.scatters >= 3 || res.herd >= E.BUSH_HERD); i++) res = E.spin(Math.random, false);
    if (want === 'max') state.meter = ['LION', 'ELEPHANT', 'LEOPARD', 'RHINO', 'BUFFALO'];
    if (want === 'bush') for (let i = 0; i < 50000 && (res.herd < E.BUSH_HERD || res.scatters >= 3); i++) res = E.spin(Math.random, false);
    if (want === 'bonus') for (let i = 0; i < 20000 && res.scatters < 3; i++) res = E.spin(Math.random, false);
    if (want === 'jackpot') for (let i = 0; i < 400000 && res.pay < 600; i++) res = E.spin(Math.random, false);
    return res;
  }

  function spinSound(free) {
    const heat = state.betIdx + Math.floor(sessionSpins / 12);     // bigger bets and longer sessions bring the herd closer
    const dust = $('dust');
    const herd = free ? 1.1 : Math.min(1.6, 0.55 + heat * 0.22);
    Sound.play('stampede', herd, 2.2);
    Sound.gallop(1.7, Math.min(0.75, 0.25 + heat * 0.1));
    if (!free && heat < 3) Sound.play('leopard', 0.8);
    if (free || heat >= 2) {
      dust.classList.remove('on'); void dust.offsetWidth; dust.classList.add('on');
      setTimeout(() => dust.classList.remove('on'), 1500);
    }
  }

  async function spin() {
    if (busy) { slam(); return; }
    if (!overlay.hidden) return;
    Sound.init();
    const free = !!state.free;
    const bet = free ? state.free.bet : BETS[state.betIdx];
    if (!free) {
      if (state.balance < stake()) {
        if (state.balance < BETS[0]) { await refill(); return; }
        state.bonusBet = false;
        while (BETS[state.betIdx] > state.balance) state.betIdx--;
        drawBet(); toast('Bet lowered to ' + fmt(BETS[state.betIdx])); auto = false; $('btnAuto').classList.remove('on'); return;
      }
      state.balance -= stake(); drawBalance(); setWin(0);
    } else { state.free.left--; }
    busy = true; sessionSpins++; state.spins++;
    $('btnSpin').classList.add('busy'); drawBet(); clearMarks(); $('pop').innerHTML = '';
    setStatus(free ? (state.free.bush ? 'STAMPEDE SPIN · ' : 'FREE SPIN · ') + state.free.left + ' LEFT' : 'GOOD LUCK', free);
    if (free) setLadder(-1);
    spinSound(free); Sound.lever();
    const paw = $('btnSpin'); paw.classList.remove('stomp'); void paw.offsetWidth; paw.classList.add('stomp'); blast(...centerOf(paw), 5);

    const res = rollResult(free);
    await spinTo(res.start, free || auto);

    let total = 0;
    for (let i = 0; i < res.steps.length; i++) {
      const amount = res.steps[i].pay * bet / 10;
      total += amount;
      await showStep(res.steps[i], amount, free, i);
    }
    if (res.steps.length > 2) toast(res.steps.length + ' drops in a row!');
    if (!free && !res.steps.length && res.scatters < E.SCATTERS_NEEDED) {
      const dm = res.drum || E.drumPrize(Math.random);
      if (dm) total += await drumBlast(dm, bet);
    }
    if (!free && res.ankh >= E.ANKH_REELS && res.scatters < E.SCATTERS_NEEDED && res.herd < E.BUSH_HERD) total += await ankhSpin(bet);
    // hot streak: wins in a row set the frame alight and pay extra experience
    streak = total > 0 ? streak + 1 : 0;
    frame.classList.toggle('fire', streak >= 3);
    if (streak > state.bestStreak) state.bestStreak = streak;
    if (streak === 3) { toast('HOT STREAK ×3  ·  +30 XP'); addXp(30); Sound.run(4, 5, 0.05, 0.3); }
    if (streak === 5) { toast('ON FIRE ×5  ·  +80 XP'); addXp(80); Sound.play('leopard', 0.9); flash(); }
    if (streak > 5 && streak % 5 === 0) { toast('UNSTOPPABLE ×' + streak + '  ·  +120 XP'); addXp(120); flash(); }

    // Big Five collection
    let fresh = 0;
    for (const a of res.animals) if (state.meter.indexOf(a) < 0) { state.meter.push(a); fresh++; }
    if (fresh) { drawMeter(); Sound.pluck(8, 0.3); }

    if (total > 0) {
      state.balance += total; drawBalance();
      if (total > state.biggest) state.biggest = total;
      const wk = week(); wk.won += total; if (total > wk.best) wk.best = total;
      if (total / bet > state.bestX) state.bestX = Math.round(total / bet * 10) / 10;
      await celebrate(total, bet);
    }
    if (state.meter.length >= 5) {
      const prize = await pickBonus(bet);
      state.balance += prize; total += prize; drawBalance(); bumpWin(prize);
    }
    if (free) state.free.win += total;
    addXp(5 + bet / 10);

    if (free) {
      if (!state.free.bush && res.scatters >= E.SCATTERS_NEEDED) { state.free.left += E.FREE_RETRIGGER; toast('+' + E.FREE_RETRIGGER + ' FREE SPINS'); Sound.play('elephant', 0.8, 2.5); await sleep(900); }
    } else if (res.scatters >= E.SCATTERS_NEEDED) { state.bonuses++; await startBonus(bet); }
    else if (res.herd >= E.BUSH_HERD) { state.bonuses++; await startBush(bet); }
    if (state.free && state.free.left <= 0) await endBonus();

    save();
    busy = false; ctl = null; $('btnSpin').classList.remove('busy'); drawBet(); drawBalance();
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
  function drawSpeed() { [...$('speed').children].forEach((b, i) => { b.classList.toggle('on', i === (state.speed || 0)); b.setAttribute('aria-pressed', i === (state.speed || 0)); }); }
  [...$('speed').children].forEach((b, i) => b.addEventListener('click', () => {
    state.speed = i; drawSpeed(); save(); Sound.init(); Sound.pluck(2 + i * 3, 0.3); toast(SPEEDS[i][0] + ' SPEED');
  }));
  drawSpeed();
  $('btnBoost').addEventListener('click', () => {
    if (busy || state.free) return;
    state.bonusBet = !state.bonusBet; Sound.init(); drawBet(); save();
    if (state.bonusBet) { Sound.run(2, 5, 0.05, 0.3); FX.stars(...centerOf($('btnBoost')), 16); toast('BONUS BET ON · more Bonus symbols'); }
    else Sound.drum(120, 0.4);
  });
  /* ---------------- leaderboard ---------------- */
  // Scores live on this device until a shared server is connected: set BOARD.url to a service that
  // accepts POST {entry} and returns GET ?board=week|all as a list of entries, and every player appears here.
  const BOARD = { url: '' };
  const rankOf = lvl => RANKS[Math.min(RANKS.length - 1, Math.floor((lvl - 1) / 2))];
  const esc = t => String(t).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
  function myEntry() {
    const w = week();
    return { pid: state.pid, name: state.name, level: state.level, xp: Math.round(state.totalXp), coins: Math.round(state.balance), best: Math.round(state.biggest),
      weekId: w.id, weekXp: Math.round(w.xp), weekWon: Math.round(w.won), weekBest: Math.round(w.best) };
  }
  async function fetchBoard(kind) {
    const me = myEntry();
    let rows = [];
    if (BOARD.url) {
      try {
        await fetch(BOARD.url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(me) });
        rows = await (await fetch(BOARD.url + '?board=' + kind + '&week=' + me.weekId)).json();
      } catch (e) { rows = []; }
    }
    rows = rows.filter(r => r.pid !== me.pid).concat(me);
    const key = kind === 'week' ? 'weekXp' : 'xp';
    return rows.sort((a, b) => b[key] - a[key]).slice(0, 50);
  }
  function boardHtml(rows, kind) {
    const wk = kind === 'week';
    return '<div class="lb-head"><span>#</span><span>Player</span><span>XP</span><span>' + (wk ? 'Won' : 'Coins') + '</span><span>Best win</span></div>' +
      rows.map((r, i) => '<div class="lb-row' + (r.pid === state.pid ? ' me' : '') + (i < 3 ? ' top t' + i : '') + '"><span class="pos">' + (i + 1) + '</span>' +
        '<span class="who"><b>' + esc(r.name) + (r.pid === state.pid ? ' <em>YOU</em>' : '') + '</b><small>Lv ' + r.level + ' · ' + rankOf(r.level) + '</small></span>' +
        '<span>' + fmt(wk ? r.weekXp : r.xp) + '</span><span>' + fmt(wk ? r.weekWon : r.coins) + '</span><span>' + fmt(wk ? r.weekBest : r.best) + '</span></div>').join('') +
      (BOARD.url ? '' : '<p class="lb-note">Showing this device only. Other players will appear here once the shared leaderboard is switched on.</p>');
  }
  function recordsHtml() {
    const tiles = [['Level', state.level + ' · ' + rankOf(state.level)], ['Total XP', fmt(Math.round(state.totalXp))], ['Coins', fmt(Math.round(state.balance))], ['Biggest win', fmt(Math.round(state.biggest))],
      ['Best multiplier', '×' + state.bestX], ['Longest hot streak', state.bestStreak + ' wins'], ['Spins', fmt(state.spins)], ['Bonus rounds', fmt(state.bonuses)], ['Max Wins', fmt(state.maxWins)], ['Daily streak', state.streak + (state.streak === 1 ? ' day' : ' days')]];
    return '<div class="lb-tiles">' + tiles.map(t => '<div><small>' + t[0] + '</small><b>' + t[1] + '</b></div>').join('') + '</div>';
  }
  $('btnBoard').addEventListener('click', async () => {
    if (busy || !overlay.hidden) return;
    Sound.init(); Sound.run(2, 4, 0.05, 0.25);
    const left = weekStart() + WEEK_MS - Date.now(), d = Math.floor(left / 864e5), h = Math.floor(left % 864e5 / 36e5);
    openOverlay('<div class="card board"><h2>Leaderboard</h2><p class="lb-season">Weekly hunt ends in <b>' + d + 'd ' + h + 'h</b></p>' +
      '<label class="lb-name"><span>Playing as</span><input id="lbName" maxlength="16" autocomplete="off" spellcheck="false" value="' + esc(state.name) + '" aria-label="Your display name"></label>' +
      '<div class="lb-tabs" role="tablist"><button data-t="week" class="on">THIS WEEK</button><button data-t="all">ALL TIME</button><button data-t="me">MY RECORDS</button></div>' +
      '<div id="lbBody" class="lb-body"></div><button class="cta" id="lbGo">CLOSE</button></div>');
    let tab = 'week';
    const draw = async () => {
      const body = $('lbBody'); if (!body) return;
      if (tab === 'me') { body.innerHTML = recordsHtml(); return; }
      body.innerHTML = '<p class="lb-note">Loading…</p>';
      const rows = await fetchBoard(tab);
      if ($('lbBody') && tab !== 'me') $('lbBody').innerHTML = boardHtml(rows, tab);
    };
    overlay.querySelectorAll('.lb-tabs button').forEach(b => b.addEventListener('click', () => {
      tab = b.dataset.t; overlay.querySelectorAll('.lb-tabs button').forEach(o => o.classList.toggle('on', o === b)); Sound.pluck(4, 0.25); draw();
    }));
    $('lbName').addEventListener('change', e => { const v = e.target.value.trim().slice(0, 16); state.name = v || state.name; state.named = true; e.target.value = state.name; save(); draw(); });
    $('lbGo').addEventListener('click', () => { save(); closeOverlay(); });
    draw();
  });

  // Settings: music and effects volume, mute, Low Data Mode
  $('btnSound').addEventListener('click', () => {
    if (busy || !overlay.hidden) return;
    Sound.init();
    const pct = v => Math.round(v * 100);
    openOverlay('<div class="card settings"><h2>Settings</h2>' +
      '<label class="set-row"><span>Music</span><input type="range" id="setMusic" min="0" max="100" value="' + pct(state.volMusic) + '"><output id="outMusic">' + pct(state.volMusic) + '</output></label>' +
      '<label class="set-row"><span>Effects</span><input type="range" id="setSfx" min="0" max="100" value="' + pct(state.volSfx) + '"><output id="outSfx">' + pct(state.volSfx) + '</output></label>' +
      '<label class="set-row tog"><span>Sound</span><input type="checkbox" id="setSound"' + (state.sound ? ' checked' : '') + '><i></i></label>' +
      '<label class="set-row tog"><span>Low Data Mode<small>Lighter motion and effects for slower phones, and skips the big music and night-sky downloads.</small></span><input type="checkbox" id="setLite"' + (state.lite ? ' checked' : '') + '><i></i></label>' +
      '<button class="cta" id="setGo">DONE</button></div>');
    $('setMusic').addEventListener('input', e => { state.volMusic = e.target.value / 100; $('outMusic').textContent = e.target.value; Sound.setVol(); });
    $('setSfx').addEventListener('input', e => { state.volSfx = e.target.value / 100; $('outSfx').textContent = e.target.value; Sound.setVol(); });
    $('setSfx').addEventListener('change', () => { Sound.pluck(5, 0.5); Sound.coin(0); });
    $('setSound').addEventListener('change', e => { state.sound = e.target.checked; Sound.setOn(state.sound); $('btnSound').classList.toggle('off', !state.sound); });
    $('setLite').addEventListener('change', e => {
      state.lite = e.target.checked; document.documentElement.classList.toggle('lite', state.lite);
      if (state.lite) Sound.toGame(1);
    });
    $('setGo').addEventListener('click', () => { save(); closeOverlay(); });
  });
  function rulesCard(btnId) {
    const row = s => '<div>' + A.tile(s) + '<span><b>' + A.NAMES[s] + '</b><br>5 · ' + E.PAYS[s][5] + '<br>4 · ' + E.PAYS[s][4] + '<br>3 · ' + E.PAYS[s][3] + '</span></div>';
    return '<div class="card rules-card"><h2>How To Play</h2>' +
      '<div class="pay">' + E.PAYING.map(row).join('') + '</div>' +
      '<p style="font-size:12px;opacity:.8">Coins paid per way at a bet of 10. Bigger bets scale every prize.</p>' +
      '<ul class="rules">' +
      '<li><b>243 ways.</b> Match a symbol on 3 or more reels in a row from the left — any position counts.</li>' +
      '<li><b>Wild Sun</b> lands on the middle three reels and stands in for any animal or relic.</li>' +
      '<li><b>The Great Migration.</b> 3 Bonus symbols award ' + E.FREE_SPINS + ' free spins. Wins explode, new symbols drop in, and each drop raises the multiplier: ' + E.LADDER_FREE.map(m => '×' + m).join(' → ') + '.</li>' +
      '<li><b>Bush Blast.</b> A buffalo win across ' + E.BUSH_HERD + ' or 5 reels starts the stampede: ' + E.BUSH_SPINS + ' free spins where buffalo run wild on the middle reels, wins explode and new symbols drop in, up to ×' + E.LADDER_BUSH[E.LADDER_BUSH.length - 1] + '.</li>' +
      '<li><b>Breath of the Ancestors.</b> An ankh win across all ' + E.ANKH_REELS + ' reels opens the spirit world for one Ankh Spin: a certain win, multiplied by a spirit multiplier of ×2 to ×' + E.ANKH_MULTS[E.ANKH_MULTS.length - 1][0] + '.</li>' +
      '<li><b>Bonus Bet.</b> Switch it on to stake 25% more on each spin. Prizes stay based on your bet, but Bonus symbols land more often, so free spins come around about three times as often.</li>' +
      '<li><b>War Drum.</b> A spin that wins nothing can wake the drum for an instant prize of ×1 to ×25 your bet.</li>' +
      '<li><b>Collect the Big Five.</b> Win with each of the five animals to pick a shield. Find the lion for the <b>MAX WIN</b> of ×' + Math.max(...E.SHIELD_PRIZES) + ' your bet.</li>' +
      '<li><b>Rise in rank.</b> Every spin earns experience, and win streaks of 3 and 5 earn extra. New levels pay coins and unlock bigger bets.</li>' +
      '</ul><p style="font-size:12px;opacity:.7">Play-money game for fun. Coins have no cash value.</p>' +
      '<button class="cta" id="' + btnId + '">PLAY</button></div>';
  }
  $('btnInfo').addEventListener('click', () => {
    if (busy) return;
    openOverlay(rulesCard('infoGo'));
    $('infoGo').addEventListener('click', closeOverlay);
  });

  /* ---------------- start ---------------- */
  document.body.insertAdjacentHTML('afterbegin', A.defs());
  paint([['RHINO', 'LION', 'ANKH'], ['DRUM', 'ELEPHANT', 'WILD'], ['SCATTER', 'LEOPARD', 'BAOBAB'], ['SHIELD', 'RHINO', 'WILD'], ['ANKH', 'BUFFALO', 'DRUM']]);
  $('balance').textContent = fmt(state.balance);
  $('btnSound').classList.toggle('off', !state.sound);
  while (BET_LEVEL[state.betIdx] > state.level) state.betIdx--;
  drawBet(); drawRank(); drawMeter(); setStatus(IDLE);

  // Opening: title and the five animals, then the rules (first visit), then the daily gift.
  (async function welcome() {
    const today = new Date().toISOString().slice(0, 10);
    const first = !state.lastDaily;
    const logo = document.querySelector('.logo').outerHTML.replace('<h1', '<div').replace('</h1>', '</div>');
    openOverlay('<div class="intro">' + logo +
      '<div class="pride">' + ['RHINO', 'ELEPHANT', 'LION', 'LEOPARD', 'BUFFALO'].map((s, i) =>
        '<figure class="beastie b' + i + '">' + A.face(s) + '<figcaption>' + A.NAMES[s] + '</figcaption></figure>').join('') + '</div>' +
      '<p class="intro-line">Five legends rule the golden plains.<br>Track them all and claim their treasure.</p>' +
      '<button class="cta" id="introGo">ENTER THE SAVANNA</button></div>', true);
    overlay.classList.add('intro-on');
    [450, 800, 1150, 1500, 1850].forEach((ms, i) => setTimeout(() => { const f = overlay.querySelector('.b' + i); if (f) { FX.stars(...centerOf(f), 14); blast(...centerOf(f), 4); } }, ms + 350));
    await waitFor($('introGo'));
    Sound.init(); flash(); blast(innerWidth / 2, innerHeight / 2, 30); FX.coins(40, 500);
    Sound.play('lion', 0.9, 4.5); Sound.gallop(1.6, 0.5); Sound.run(0, 8, 0.07, 0.3);
    overlay.classList.remove('intro-on');

    if (first || params.get('rules')) {
      openOverlay(rulesCard('rulesGo'));
      await waitFor($('rulesGo'));
      Sound.toGame(2.5); Sound.fill(true);
    } else Sound.toGame(9);      // returning players still get a taste of the score before it fades
    if (!state.named) {          // choose the name shown on the leaderboard
      openOverlay('<div class="card namecard"><h2>Name Your Legend</h2><p>Choose the name other players will see on the leaderboard. You can change it there any time.</p>' +
        '<input id="nameIn" maxlength="16" autocomplete="off" autocapitalize="words" spellcheck="false" placeholder="' + esc(state.name) + '" aria-label="Your username">' +
        '<button class="cta" id="nameGo">START PLAYING</button></div>');
      const inp = $('nameIn');
      inp.addEventListener('keydown', e => { if (e.key === 'Enter') $('nameGo').click(); });
      await waitFor($('nameGo'));
      const v = inp.value.trim().slice(0, 16);
      if (v) state.name = v;
      state.named = true; save(); Sound.run(2, 5, 0.06, 0.3);
    }
    closeOverlay();
    if (state.lastDaily === today) return;
    const yesterday = new Date(Date.now() - 864e5).toISOString().slice(0, 10);
    state.streak = state.lastDaily === yesterday ? Math.min(7, state.streak + 1) : 1;
    state.lastDaily = today;
    if (first) { toast('5,000 coins to begin your journey'); save(); return; }
    const gift = 500 + state.streak * 250;
    openOverlay('<div class="card"><h2>The Sun Rises Again</h2><p>Day <b>' + state.streak + '</b> on the plains. Return tomorrow for a bigger gift.</p>' +
      '<div class="big">+' + fmt(gift) + '</div><button class="cta" id="hiGo">COLLECT</button></div>');
    await waitFor($('hiGo'));
    closeOverlay(); Sound.run(2, 6, 0.07, 0.35); FX.coins(40, 400);
    state.balance += gift; drawBalance(); save();
  })();

  window.BigFive = { state, spin };   // handy for testing in the console
})();
