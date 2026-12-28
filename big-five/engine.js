/* Big Five — game math. Pure functions, no DOM. Works in the browser and in Node. */
(function (root) {
  'use strict';

  const COLS = 5, ROWS = 3;
  const BIG5 = ['LION', 'ELEPHANT', 'LEOPARD', 'RHINO', 'BUFFALO'];
  const LOWS = ['ANKH', 'DRUM', 'SHIELD', 'BAOBAB'];
  const PAYING = BIG5.concat(LOWS);

  // Chance weight of each symbol landing in a cell.
  const WEIGHTS = {
    LION: 5, ELEPHANT: 6, LEOPARD: 7, RHINO: 8, BUFFALO: 9,
    ANKH: 11, DRUM: 12, SHIELD: 13, BAOBAB: 14,
    WILD: 3.5, SCATTER: 2.9
  };

  // Coins paid per way for 3 / 4 / 5 reels, at a bet of 10.
  const PAYS = {
    LION:     { 3: 15, 4: 40, 5: 150 },
    ELEPHANT: { 3: 12, 4: 30, 5: 100 },
    LEOPARD:  { 3: 9,  4: 22, 5: 70 },
    RHINO:    { 3: 7,  4: 18, 5: 50 },
    BUFFALO:  { 3: 6,  4: 14, 5: 40 },
    ANKH:     { 3: 3,  4: 8,  5: 20 },
    DRUM:     { 3: 3,  4: 6,  5: 15 },
    SHIELD:   { 3: 2,  4: 5,  5: 12 },
    BAOBAB:   { 3: 2,  4: 4,  5: 10 }
  };

  // Win multiplier for each successive drop-down in a bonus-round spin.
  const LADDER_BASE = [1];
  const LADDER_FREE = [1, 3, 5, 8, 15];

  const FREE_SPINS = 10, FREE_RETRIGGER = 5, SCATTERS_NEEDED = 3;
  // Big Five bonus: prizes behind the five shields, as multiples of the bet.
  // Bush Blast: a buffalo win across this many reels starts the stampede spins.
  const BUSH_HERD = 4, BUSH_SPINS = 2, LADDER_BUSH = [1, 2, 3];
  // Breath of the Ancestors: an ankh win across this many reels opens the spirit world for one Ankh Spin,
  // a guaranteed winning spin whose prize is multiplied by a spirit multiplier.
  const ANKH_REELS = 5;
  const ANKH_MULTS = [[2, 30], [3, 28], [5, 20], [8, 10], [10, 6], [25, 4], [50, 1.5], [100, 0.5]];   // [multiplier, weight]
  function ankhMult(rng) {
    let x = rng() * 100;
    for (const [m, w] of ANKH_MULTS) { x -= w; if (x < 0) return m; }
    return 2;
  }
  function winningSpin(rng) {
    for (let i = 0; i < 500; i++) { const r = spin(rng, false); if (r.pay > 0) return r; }
    return spin(rng, false);
  }
  const SHIELD_PRIZES = [3, 5, 8, 12, 50];      // the top one is the Max Win

  // Bonus Bet: the player stakes 25% more and Bonus symbols land more often on the spin.
  const BONUS_BET_COST = 1.25, BONUS_BET_SCATTER = 1.6;
  let extraScatter = 0;
  function pickSymbol(rng, col) {
    const wildOk = col > 0 && col < COLS - 1;   // wilds only on the middle three reels
    let total = 0;
    for (const k in WEIGHTS) if (wildOk || k !== 'WILD') total += WEIGHTS[k];
    let x = rng() * (total + extraScatter);
    if (x >= total) return 'SCATTER';
    for (const k in WEIGHTS) {
      if (!wildOk && k === 'WILD') continue;
      x -= WEIGHTS[k];
      if (x < 0) return k;
    }
    return 'BAOBAB';
  }

  function randomGrid(rng) {
    const g = [];
    for (let c = 0; c < COLS; c++) {
      g.push([]);
      for (let r = 0; r < ROWS; r++) g[c].push(pickSymbol(rng, c));
    }
    return g;
  }

  // 243 ways: matching symbols on adjacent reels from the left, any row.
  // In a Bush Blast, buffalo also stand in for every other symbol on the middle three reels (`stampede`).
  function evaluate(grid, stampede) {
    const wins = [];
    for (const sym of PAYING) {
      let ways = 1, n = 0;
      const cells = [];
      for (let c = 0; c < COLS; c++) {
        const hits = [];
        for (let r = 0; r < ROWS; r++) {
          const s = grid[c][r];
          if (s === sym || s === 'WILD' || (stampede && c > 0 && c < COLS - 1 && s === 'BUFFALO')) hits.push([c, r]);
        }
        if (!hits.length) break;
        ways *= hits.length; n++;
        for (const h of hits) cells.push(h);
      }
      if (n >= 3) wins.push({ sym, count: n, ways, pay: PAYS[sym][n] * ways, cells });
    }
    return wins;
  }

  function countScatters(grid) {
    let n = 0;
    for (const col of grid) for (const s of col) if (s === 'SCATTER') n++;
    return n;
  }

  // One full spin. In the bonus round (free = true) wins explode and new symbols drop in. `pay` values are coins at a bet of 10.
  function spin(rng, free, stampede, bonusBet) {
    extraScatter = bonusBet && !free ? BONUS_BET_SCATTER : 0;
    try { return spinInner(rng, free, stampede); } finally { extraScatter = 0; }
  }
  function spinInner(rng, free, stampede) {
    const ladder = stampede ? LADDER_BUSH : free ? LADDER_FREE : LADDER_BASE;
    let grid = randomGrid(rng);
    const start = grid.map(c => c.slice());
    const steps = [];
    const animals = {};
    let total = 0, herd = 0, ankh = 0;          // herd: reels covered by the best buffalo win

    for (let i = 0; ; i++) {
      const wins = evaluate(grid, stampede);
      if (!wins.length) break;
      const mult = ladder[Math.min(i, ladder.length - 1)];
      let pay = 0;
      const gone = {};
      for (const w of wins) {
        pay += w.pay;
        if (BIG5.indexOf(w.sym) >= 0) animals[w.sym] = true;
        if (w.sym === 'BUFFALO' && w.count > herd) herd = w.count;
        if (w.sym === 'ANKH' && w.count > ankh) ankh = w.count;
        for (const [c, r] of w.cells) gone[c + ',' + r] = true;
      }
      pay *= mult;
      total += pay;
      const fill = [];
      const next = [];
      for (let c = 0; c < COLS; c++) {
        const kept = [];
        for (let r = 0; r < ROWS; r++) if (!gone[c + ',' + r]) kept.push(grid[c][r]);
        const fresh = [];
        while (kept.length + fresh.length < ROWS) fresh.push(pickSymbol(rng, c));
        fill.push(fresh);
        next.push(fresh.concat(kept));
      }
      steps.push({
        wins, mult, pay,
        remove: Object.keys(gone).map(k => k.split(',').map(Number)),
        fill, grid: next.map(c => c.slice())
      });
      if (!free) break;          // drop-downs only happen in the bonus round
      grid = next;
    }

    return { start, steps, final: grid, pay: total, scatters: countScatters(grid), animals: Object.keys(animals), herd, ankh };
  }

  // War Drum: now and then a spin that wins nothing wakes the drum for an instant prize (multiple of the bet).
  const DRUM_CHANCE = 1 / 90;
  const DRUM_PRIZES = [[1, 40], [2, 30], [3, 15], [5, 10], [10, 4], [25, 1]];   // [prize, weight]
  function drumPrize(rng) {
    if (rng() >= DRUM_CHANCE) return 0;
    let x = rng() * 100;
    for (const [prize, w] of DRUM_PRIZES) { x -= w; if (x < 0) return prize; }
    return 1;
  }

  function shuffledPrizes(rng) {
    const a = SHIELD_PRIZES.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  const api = {
    COLS, ROWS, BIG5, LOWS, PAYING, WEIGHTS, PAYS, LADDER_BASE, LADDER_FREE,
    FREE_SPINS, FREE_RETRIGGER, SCATTERS_NEEDED, SHIELD_PRIZES,
    DRUM_PRIZES, BONUS_BET_COST, BUSH_HERD, BUSH_SPINS, LADDER_BUSH, ANKH_REELS, ANKH_MULTS, ankhMult, winningSpin, spin, evaluate, shuffledPrizes, drumPrize
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.BigFiveEngine = api;
})(typeof window !== 'undefined' ? window : globalThis);
