#!/usr/bin/env node
// Builds one self-contained game page per client config.
//   node games/build.js            -> builds every client in games/clients/
//   node games/build.js pro10      -> builds just that client
// Output: games/play/<slug>/index.html (single file, no dependencies to host).
const fs = require('fs');
const path = require('path');

const dir = __dirname;
const read = f => fs.readFileSync(path.join(dir, f), 'utf8');
const only = process.argv[2];

const clients = fs.readdirSync(path.join(dir, 'clients'))
  .filter(f => f.endsWith('.json'))
  .map(f => f.replace(/\.json$/, ''))
  .filter(slug => !only || slug === only);

if (!clients.length) { console.error('No client config found' + (only ? ' for "' + only + '"' : '')); process.exit(1); }

for (const slug of clients) {
  const cfg = JSON.parse(read('clients/' + slug + '.json'));
  if (cfg.slug !== slug) throw new Error(slug + '.json: "slug" must match the file name');
  if (!cfg.rewards || !cfg.rewards.length) throw new Error(slug + ': at least one reward is required');

  const engine = cfg.engine || 'blend-rush';
  const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
  // "</" would end the inline <script> early, so escape it inside the JSON.
  const json = JSON.stringify(cfg).replace(/</g, '\\u003c');

  const html = read('engine/' + engine + '.html')
    .replace('__TITLE__', () => esc(cfg.game.title + ' | ' + cfg.brand.name))
    .replace('__DESCRIPTION__', () => esc(cfg.game.tagline))
    .replace('__FONTS__', () => esc((cfg.brand.fonts && cfg.brand.fonts.href) || 'https://fonts.googleapis.com/css2?family=Fredoka:wght@400;500;600;700&display=swap'))
    .replace('__INK__', () => esc(cfg.brand.colors.ink))
    .replace('/*__CSS__*/', () => read('engine/' + engine + '.css'))
    .replace('__CONFIG__', () => json)
    .replace('/*__JS__*/', () => read('engine/' + engine + '.js'));

  const out = path.join(dir, 'play', slug);
  fs.mkdirSync(out, { recursive: true });
  fs.writeFileSync(path.join(out, 'index.html'), html);
  console.log('built games/play/' + slug + '/index.html (' + Math.round(html.length / 1024) + ' KB)');
}
