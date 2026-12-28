/* Big Five — symbol artwork, drawn as inline SVG so the game needs no image files. */
(function (root) {
  'use strict';

  const BG = {
    LION: ['#c8322b', '#4a0a0a'], ELEPHANT: ['#7b3fc4', '#220a45'], LEOPARD: ['#1f9d63', '#06301f'],
    RHINO: ['#2f6fd0', '#0a1c45'], BUFFALO: ['#b5691f', '#3a1a05'],
    ANKH: ['#3b2a55', '#140d22'], DRUM: ['#4a2a22', '#190c08'], SHIELD: ['#2a3f4a', '#0b161c'], BAOBAB: ['#2f4425', '#0e170a'],
    WILD: ['#fff1a8', '#c47a00'], SCATTER: ['#ff9a3d', '#7a1038']
  };

  function star(cx, cy, n, r1, r2) {
    const p = [];
    for (let i = 0; i < n * 2; i++) {
      const a = Math.PI * i / n - Math.PI / 2, r = i % 2 ? r2 : r1;
      p.push((cx + Math.cos(a) * r).toFixed(1) + ',' + (cy + Math.sin(a) * r).toFixed(1));
    }
    return p.join(' ');
  }

  const ART = {
    LION: `
      <polygon points="${star(50, 54, 14, 43, 35)}" fill="#8a4513" stroke="#5a2a08" stroke-width="1.5"/>
      <polygon points="${star(50, 54, 14, 37, 30)}" fill="#b5651d"/>
      <circle cx="31" cy="34" r="8" fill="#e8a33d"/><circle cx="69" cy="34" r="8" fill="#e8a33d"/>
      <circle cx="31" cy="34" r="4" fill="#7a3b10"/><circle cx="69" cy="34" r="4" fill="#7a3b10"/>
      <circle cx="50" cy="56" r="25" fill="#eeb04a"/>
      <ellipse cx="50" cy="67" rx="13" ry="10" fill="#f8e0aa"/>
      <ellipse cx="40" cy="51" rx="4.2" ry="3.2" fill="#2a1505"/><ellipse cx="60" cy="51" rx="4.2" ry="3.2" fill="#2a1505"/>
      <circle cx="41.2" cy="50" r="1.2" fill="#ffd76a"/><circle cx="61.2" cy="50" r="1.2" fill="#ffd76a"/>
      <path d="M44 60 H56 L50 67 Z" fill="#3a1a08"/>
      <path d="M50 67 V71 M50 71 Q45 76 41 72 M50 71 Q55 76 59 72" fill="none" stroke="#3a1a08" stroke-width="1.8" stroke-linecap="round"/>
      <path d="M35 22 L38 8 L45 17 L50 5 L55 17 L62 8 L65 22 Z" fill="url(#bf-gold)" stroke="#7a4a00" stroke-width="1.2"/>
      <circle cx="50" cy="16" r="2.2" fill="#e0263a"/>`,
    ELEPHANT: `
      <ellipse cx="21" cy="46" rx="19" ry="25" fill="#8587a0" stroke="#55576e" stroke-width="1.5"/>
      <ellipse cx="79" cy="46" rx="19" ry="25" fill="#8587a0" stroke="#55576e" stroke-width="1.5"/>
      <ellipse cx="22" cy="47" rx="11" ry="17" fill="#c99aa5" opacity=".75"/><ellipse cx="78" cy="47" rx="11" ry="17" fill="#c99aa5" opacity=".75"/>
      <ellipse cx="50" cy="42" rx="23" ry="26" fill="#a9abc0"/>
      <path d="M39 54 Q39 80 46 90 Q50 95 54 90 Q61 80 61 54 Z" fill="#a9abc0"/>
      <path d="M43 68 H57 M44 75 H56 M45.5 82 H54.5" stroke="#70728a" stroke-width="1.6" stroke-linecap="round"/>
      <path d="M35 60 Q28 78 39 85" fill="none" stroke="#fff8e1" stroke-width="5.5" stroke-linecap="round"/>
      <path d="M65 60 Q72 78 61 85" fill="none" stroke="#fff8e1" stroke-width="5.5" stroke-linecap="round"/>
      <circle cx="40" cy="44" r="3" fill="#1a1a2a"/><circle cx="60" cy="44" r="3" fill="#1a1a2a"/>
      <circle cx="40.8" cy="43.2" r="1" fill="#fff"/><circle cx="60.8" cy="43.2" r="1" fill="#fff"/>
      <path d="M50 18 L56 27 L50 36 L44 27 Z" fill="url(#bf-gold)" stroke="#7a4a00" stroke-width="1"/>
      <circle cx="50" cy="27" r="2.4" fill="#e0263a"/>`,
    LEOPARD: `
      <circle cx="27" cy="29" r="10" fill="#e0a030"/><circle cx="73" cy="29" r="10" fill="#e0a030"/>
      <circle cx="27" cy="29" r="5" fill="#3a2208"/><circle cx="73" cy="29" r="5" fill="#3a2208"/>
      <circle cx="50" cy="54" r="32" fill="#f2bb45"/>
      <g fill="none" stroke="#3a2208" stroke-width="3">
        <circle cx="50" cy="29" r="3"/><circle cx="37" cy="33" r="2.6"/><circle cx="63" cy="33" r="2.6"/>
        <circle cx="25" cy="50" r="3"/><circle cx="75" cy="50" r="3"/><circle cx="27" cy="66" r="2.6"/><circle cx="73" cy="66" r="2.6"/>
        <circle cx="36" cy="78" r="2.4"/><circle cx="64" cy="78" r="2.4"/>
      </g>
      <ellipse cx="50" cy="69" rx="14" ry="11" fill="#fff3d6"/>
      <ellipse cx="38" cy="50" rx="6.5" ry="4.8" fill="#8dffa0"/><ellipse cx="62" cy="50" rx="6.5" ry="4.8" fill="#8dffa0"/>
      <ellipse cx="38" cy="50" rx="1.7" ry="4.4" fill="#111"/><ellipse cx="62" cy="50" rx="1.7" ry="4.4" fill="#111"/>
      <path d="M31 46 Q38 42 45 47 M55 47 Q62 42 69 46" fill="none" stroke="#3a2208" stroke-width="2" stroke-linecap="round"/>
      <path d="M45 62 H55 L50 68 Z" fill="#c0506a"/>
      <path d="M50 68 V72 M50 72 Q45 77 41 73 M50 72 Q55 77 59 73" fill="none" stroke="#3a2208" stroke-width="1.8" stroke-linecap="round"/>
      <path d="M36 68 L22 65 M36 71 L22 73 M64 68 L78 65 M64 71 L78 73" stroke="#fff" stroke-width="1" stroke-linecap="round" opacity=".8"/>`,
    RHINO: `
      <ellipse cx="29" cy="22" rx="7" ry="11" fill="#7d8a8c" transform="rotate(-18 29 22)"/>
      <ellipse cx="71" cy="22" rx="7" ry="11" fill="#7d8a8c" transform="rotate(18 71 22)"/>
      <path d="M25 30 Q50 16 75 30 Q82 60 69 85 Q50 97 31 85 Q18 60 25 30 Z" fill="#9aa8aa" stroke="#5f6c6e" stroke-width="1.5"/>
      <path d="M30 60 Q50 52 70 60" fill="none" stroke="#6f7c7e" stroke-width="1.6"/>
      <path d="M44 42 L50 22 L56 42 Z" fill="#efe3c4" stroke="#8a7a50" stroke-width="1.2"/>
      <path d="M39 78 Q44 52 50 30 Q56 52 61 78 Z" fill="#fbf3dc" stroke="#8a7a50" stroke-width="1.4"/>
      <circle cx="33" cy="46" r="3.2" fill="#14181a"/><circle cx="67" cy="46" r="3.2" fill="#14181a"/>
      <circle cx="33.8" cy="45.2" r="1" fill="#fff"/><circle cx="67.8" cy="45.2" r="1" fill="#fff"/>
      <ellipse cx="41" cy="86" rx="3" ry="2" fill="#3f4a4c"/><ellipse cx="59" cy="86" rx="3" ry="2" fill="#3f4a4c"/>`,
    BUFFALO: `
      <path d="M36 34 Q8 42 9 14" fill="none" stroke="#3a2c18" stroke-width="12" stroke-linecap="round"/>
      <path d="M64 34 Q92 42 91 14" fill="none" stroke="#3a2c18" stroke-width="12" stroke-linecap="round"/>
      <path d="M36 34 Q8 42 9 14" fill="none" stroke="#e8dcc0" stroke-width="8" stroke-linecap="round"/>
      <path d="M64 34 Q92 42 91 14" fill="none" stroke="#e8dcc0" stroke-width="8" stroke-linecap="round"/>
      <ellipse cx="19" cy="54" rx="10" ry="6" fill="#33231a" transform="rotate(-15 19 54)"/>
      <ellipse cx="81" cy="54" rx="10" ry="6" fill="#33231a" transform="rotate(15 81 54)"/>
      <path d="M29 32 Q50 24 71 32 Q76 60 65 85 Q50 95 35 85 Q24 60 29 32 Z" fill="#4d3729" stroke="#22160f" stroke-width="1.5"/>
      <ellipse cx="50" cy="31" rx="22" ry="9" fill="#d6cab0" stroke="#3a2c18" stroke-width="1.5"/>
      <path d="M50 23 V39" stroke="#3a2c18" stroke-width="1.5"/>
      <ellipse cx="50" cy="80" rx="16" ry="11" fill="#735846"/>
      <ellipse cx="43" cy="81" rx="3.2" ry="2.4" fill="#1a0f0a"/><ellipse cx="57" cy="81" rx="3.2" ry="2.4" fill="#1a0f0a"/>
      <circle cx="37" cy="54" r="3.6" fill="#ffcf5a"/><circle cx="63" cy="54" r="3.6" fill="#ffcf5a"/>
      <circle cx="37" cy="54" r="1.7" fill="#111"/><circle cx="63" cy="54" r="1.7" fill="#111"/>`,
    ANKH: `
      <g fill="none" stroke="url(#bf-gold)" stroke-width="9" stroke-linecap="round" stroke-linejoin="round">
        <ellipse cx="50" cy="31" rx="12" ry="16"/><path d="M50 47 V88 M27 54 H73"/>
      </g>
      <circle cx="50" cy="54" r="3.5" fill="#35c8d8"/>`,
    DRUM: `
      <path d="M27 22 H73 L62 54 L68 88 H32 L38 54 Z" fill="#9a5424" stroke="#4a2408" stroke-width="1.5"/>
      <path d="M29 26 L40 50 L50 26 L60 50 L71 26" fill="none" stroke="#f3e2bd" stroke-width="2"/>
      <path d="M38 54 H62" stroke="url(#bf-gold)" stroke-width="5"/>
      <path d="M36 66 H64 M34 78 H66" stroke="#e0263a" stroke-width="3"/>
      <path d="M35 72 H65" stroke="#1f9d63" stroke-width="3"/>
      <ellipse cx="50" cy="22" rx="23" ry="7.5" fill="#f6e8c6" stroke="#4a2408" stroke-width="1.5"/>`,
    SHIELD: `
      <path d="M22 14 L78 86 M78 14 L22 86" stroke="#b98a4a" stroke-width="3.5" stroke-linecap="round"/>
      <path d="M22 14 l-3 -8 l8 3 Z M78 14 l3 -8 l-8 3 Z" fill="#dfe6ea"/>
      <path d="M50 8 Q79 50 50 92 Q21 50 50 8 Z" fill="#f5efe0" stroke="#3a2208" stroke-width="2"/>
      <path d="M50 8 Q64 50 50 92 Q36 50 50 8 Z" fill="#1c1410"/>
      <path d="M50 10 V90" stroke="url(#bf-gold)" stroke-width="3"/>
      <g fill="#c8322b"><rect x="36" y="30" width="6" height="5"/><rect x="58" y="30" width="6" height="5"/><rect x="33" y="47" width="6" height="5"/><rect x="61" y="47" width="6" height="5"/><rect x="36" y="64" width="6" height="5"/><rect x="58" y="64" width="6" height="5"/></g>`,
    BAOBAB: `
      <path d="M40 90 Q45 62 36 42 L45 47 L44 32 L50 42 L56 32 L55 47 L64 42 Q55 62 60 90 Z" fill="#9a6a3c" stroke="#4a2c10" stroke-width="1.5"/>
      <path d="M36 42 L24 30 M44 32 L40 20 M56 32 L60 20 M64 42 L76 30" stroke="#9a6a3c" stroke-width="3.5" stroke-linecap="round"/>
      <g fill="#58b04a" stroke="#1f5a1c" stroke-width="1">
        <circle cx="22" cy="28" r="9"/><circle cx="38" cy="17" r="10"/><circle cx="62" cy="17" r="10"/><circle cx="78" cy="28" r="9"/><circle cx="50" cy="13" r="9"/>
      </g>`,
    WILD: `
      <polygon points="${star(50, 46, 16, 42, 30)}" fill="#ff8a00" opacity=".9"/>
      <circle cx="50" cy="46" r="27" fill="url(#bf-gold)" stroke="#7a4a00" stroke-width="2"/>
      <circle cx="50" cy="46" r="20" fill="none" stroke="#7a4a00" stroke-width="1.2" stroke-dasharray="3 3"/>
      <path d="M38 50 L41 38 L46 45 L50 35 L54 45 L59 38 L62 50 Z" fill="#7a1038"/>
      <rect x="18" y="70" width="64" height="20" rx="6" fill="#1c1410" stroke="url(#bf-gold)" stroke-width="2"/>
      <text x="50" y="85" text-anchor="middle" font-family="Cinzel, Georgia, serif" font-weight="900" font-size="15" fill="#ffd76a" letter-spacing="1.5">WILD</text>`,
    SCATTER: `
      <circle cx="50" cy="44" r="36" fill="url(#bf-sunset)" stroke="url(#bf-gold)" stroke-width="3"/>
      <circle cx="50" cy="50" r="13" fill="#fff3b0" opacity=".9"/>
      <path d="M14 62 Q50 54 86 62 A36 36 0 0 1 14 62 Z" fill="#1c0a14"/>
      <path d="M49 64 Q51 50 47 40 M50 52 Q58 46 62 38 M49 48 Q42 44 36 38" fill="none" stroke="#1c0a14" stroke-width="3" stroke-linecap="round"/>
      <ellipse cx="48" cy="34" rx="24" ry="6" fill="#1c0a14"/><ellipse cx="62" cy="31" rx="12" ry="4.5" fill="#1c0a14"/><ellipse cx="36" cy="31" rx="11" ry="4" fill="#1c0a14"/>
      <rect x="14" y="72" width="72" height="20" rx="6" fill="#1c1410" stroke="url(#bf-gold)" stroke-width="2"/>
      <text x="50" y="87" text-anchor="middle" font-family="Cinzel, Georgia, serif" font-weight="900" font-size="14" fill="#ffd76a" letter-spacing="1">BONUS</text>`
  };

  function defs() {
    let g = `<linearGradient id="bf-gold" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#fff3b0"/><stop offset=".35" stop-color="#f5c542"/><stop offset=".7" stop-color="#c8860a"/><stop offset="1" stop-color="#ffe27a"/></linearGradient>
      <linearGradient id="bf-sunset" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7a1a5a"/><stop offset=".55" stop-color="#ff6a2a"/><stop offset="1" stop-color="#ffd15a"/></linearGradient>`;
    for (const k in BG) {
      g += `<radialGradient id="bf-bg-${k}" cx=".5" cy=".4" r=".75"><stop offset="0" stop-color="${BG[k][0]}"/><stop offset="1" stop-color="${BG[k][1]}"/></radialGradient>`;
    }
    return `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>${g}</defs></svg>`;
  }

  function tile(sym) {
    return `<svg viewBox="0 0 100 100" aria-hidden="true">
      <rect x="3" y="3" width="94" height="94" rx="15" fill="url(#bf-bg-${sym})" stroke="url(#bf-gold)" stroke-width="2.5"/>
      <rect x="7.5" y="7.5" width="85" height="85" rx="11" fill="none" stroke="#000" stroke-opacity=".25" stroke-width="1"/>
      ${ART[sym]}</svg>`;
  }

  // The art on its own (no tile), used for the Big Five medallions.
  function face(sym) {
    return `<svg viewBox="0 0 100 100" aria-hidden="true">${ART[sym]}</svg>`;
  }

  const NAMES = {
    LION: 'Lion', ELEPHANT: 'Elephant', LEOPARD: 'Leopard', RHINO: 'Rhino', BUFFALO: 'Buffalo',
    ANKH: 'Ankh', DRUM: 'Djembe', SHIELD: 'Shield', BAOBAB: 'Baobab', WILD: 'Wild Sun', SCATTER: 'Bonus'
  };

  root.BigFiveArt = { tile, face, defs, NAMES, BG };
})(window);
