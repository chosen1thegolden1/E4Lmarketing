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
    WILD: 3.5, SCATTER: 3.1
  };

  // Coins paid per way for 3 / 4 / 5 reels, at a bet of 10.
  const PAYS = {
    LION:     { 3: 15, 4: 40, 5: 150 },
    ELEPHANT: { 3: 12, 4: 30, 5: 100 },
    LEOPARD:  { 3: 9,  4: 22, 5: 70 },
    RHINO:    { 3: 7,  4: 18, 5: 50 },
    BUFFALO:  { 3: 6,  4: 14, 5: 40 },
    ANKH:     { 3: 4,  4: 9,  5: 25 },
    DRUM:     { 3: 3,  4: 7,  5: 20 },
    SHIELD:   { 3: 3,  4: 6,  5: 15 },
    BAOBAB:   { 3: 2,  4: 5,  5: 12 }
  };

  // Win multiplier for each successive drop-down in a bonus-round spin.
  const LADDER_BASE = [1];
  const LADDER_FREE = [1, 3, 5, 8, 15];

  const FREE_SPINS = 10, FREE_RETRIGGER = 5, SCATTERS_NEEDED = 3;
  // Big Five bonus: prizes behind the five shields, as multiples of the bet.
  const SHIELD_PRIZES = [5, 8, 12, 20, 50];

  function pickSymbol(rng, col) {
    const wildOk = col > 0 && col < COLS - 1;   // wilds only on the middle three reels
    let total = 0;
    for (const k in WEIGHTS) if (wildOk || k !== 'WILD') total += WEIGHTS[k];
    let x = rng() * total;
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
  function evaluate(grid) {
    const wins = [];
    for (const sym of PAYING) {
      let ways = 1, n = 0;
      const cells = [];
      for (let c = 0; c < COLS; c++) {
        const hits = [];
        for (let r = 0; r < ROWS; r++) {
          if (grid[c][r] === sym || grid[c][r] === 'WILD') hits.push([c, r]);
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
  function spin(rng, free) {
    const ladder = free ? LADDER_FREE : LADDER_BASE;
    let grid = randomGrid(rng);
    const start = grid.map(c => c.slice());
    const steps = [];
    const animals = {};
    let total = 0;

    for (let i = 0; ; i++) {
      const wins = evaluate(grid);
      if (!wins.length) break;
      const mult = ladder[Math.min(i, ladder.length - 1)];
      let pay = 0;
      const gone = {};
      for (const w of wins) {
        pay += w.pay;
        if (BIG5.indexOf(w.sym) >= 0) animals[w.sym] = true;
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

    return { start, steps, final: grid, pay: total, scatters: countScatters(grid), animals: Object.keys(animals) };
  }

  // War Drum: now and then a spin that wins nothing wakes the drum for an instant prize (multiple of the bet).
  const DRUM_CHANCE = 1 / 60;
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
    DRUM_PRIZES, spin, evaluate, shuffledPrizes, drumPrize
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.BigFiveEngine = api;
})(typeof window !== 'undefined' ? window : globalThis);
