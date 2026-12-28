/* Big Five — symbol tiles: painted artwork from img/, framed in SVG. */
(function (root) {
  'use strict';

  const BG = {
    LION: ['#c8322b', '#4a0a0a'], ELEPHANT: ['#7b3fc4', '#220a45'], LEOPARD: ['#1f9d63', '#06301f'],
    RHINO: ['#2f6fd0', '#0a1c45'], BUFFALO: ['#b5691f', '#3a1a05'],
    ANKH: ['#3b2a55', '#140d22'], DRUM: ['#4a2a22', '#190c08'], SHIELD: ['#2a3f4a', '#0b161c'], BAOBAB: ['#2f4425', '#0e170a'],
    WILD: ['#fff1a8', '#c47a00'], SCATTER: ['#ff9a3d', '#7a1038']
  };

  function defs() {
    let g = `<linearGradient id="bf-gold" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#fff3b0"/><stop offset=".35" stop-color="#f5c542"/><stop offset=".7" stop-color="#c8860a"/><stop offset="1" stop-color="#ffe27a"/></linearGradient>
      <clipPath id="bf-clip"><rect x="4" y="4" width="92" height="92" rx="15"/></clipPath>
      <clipPath id="bf-round"><circle cx="50" cy="50" r="45"/></clipPath>
      <linearGradient id="bf-glass" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".28"/><stop offset=".32" stop-color="#fff" stop-opacity=".04"/><stop offset=".7" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".38"/></linearGradient>
      <linearGradient id="bf-sunset" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7a1a5a"/><stop offset=".55" stop-color="#ff6a2a"/><stop offset="1" stop-color="#ffd15a"/></linearGradient>`;
    for (const k in BG) {
      g += `<radialGradient id="bf-bg-${k}" cx=".5" cy=".4" r=".75"><stop offset="0" stop-color="${BG[k][0]}"/><stop offset="1" stop-color="${BG[k][1]}"/></radialGradient>`;
    }
    return `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>${g}</defs></svg>`;
  }

  const LABEL = { WILD: 'WILD', SCATTER: 'BONUS' };
  const img = sym => 'img/' + sym.toLowerCase() + '.webp';

  // A symbol tile: painted artwork in a bevelled gold frame, with a glass highlight on top.
  function tile(sym) {
    const label = LABEL[sym] ? `
      <rect x="14" y="71" width="72" height="20" rx="7" fill="#14070c" fill-opacity=".88" stroke="url(#bf-gold)" stroke-width="2"/>
      <text x="50" y="86" text-anchor="middle" font-family="Cinzel, Georgia, serif" font-weight="900" font-size="14.5" fill="#ffe27a" letter-spacing="1.2">${LABEL[sym]}</text>` : '';
    return `<svg viewBox="0 0 100 100" aria-hidden="true">
      <rect x="4" y="4" width="92" height="92" rx="15" fill="url(#bf-bg-${sym})"/>
      <image href="${img(sym)}" x="4" y="4" width="92" height="92" preserveAspectRatio="xMidYMid slice" clip-path="url(#bf-clip)"/>
      <rect x="4" y="4" width="92" height="92" rx="15" fill="url(#bf-glass)"/>
      <rect x="4" y="4" width="92" height="92" rx="15" fill="none" stroke="#3a1c00" stroke-width="5"/>
      <rect x="4" y="4" width="92" height="92" rx="15" fill="none" stroke="url(#bf-gold)" stroke-width="3.2"/>
      <rect x="7.6" y="7.6" width="84.8" height="84.8" rx="12" fill="none" stroke="#fff3b0" stroke-opacity=".35" stroke-width=".8"/>
      ${label}</svg>`;
  }

  // Round portrait in a gold ring, used for the Big Five medallions and the jackpot.
  function face(sym) {
    return `<svg viewBox="0 0 100 100" aria-hidden="true">
      <image href="${img(sym)}" x="5" y="5" width="90" height="90" preserveAspectRatio="xMidYMid slice" clip-path="url(#bf-round)"/>
      <circle cx="50" cy="50" r="45" fill="none" stroke="#3a1c00" stroke-width="6"/>
      <circle cx="50" cy="50" r="45" fill="none" stroke="url(#bf-gold)" stroke-width="4"/></svg>`;
  }

  const NAMES = {
    LION: 'Lion', ELEPHANT: 'Elephant', LEOPARD: 'Leopard', RHINO: 'Rhino', BUFFALO: 'Buffalo',
    ANKH: 'Ankh', DRUM: 'Djembe', SHIELD: 'Shield', BAOBAB: 'Baobab', WILD: 'Wild Sun', SCATTER: 'Bonus'
  };

  root.BigFiveArt = { tile, face, defs, NAMES, BG };
})(window);
