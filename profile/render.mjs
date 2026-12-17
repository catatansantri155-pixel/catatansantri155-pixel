// Render semua kartu SVG (light+dark) ke profile/cards/. Tanpa dependensi, tanpa JS di SVG.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
const cfg = JSON.parse(readFileSync(new URL('./config.json', import.meta.url)));
const data = JSON.parse(readFileSync(new URL('./data.json', import.meta.url)));
const grid = JSON.parse(readFileSync(new URL('./avatar-grid.json', import.meta.url)));
mkdirSync(new URL('./cards/', import.meta.url), { recursive: true });
const REDS = ['#fde8e9', '#f6b8ba', '#ee7d81', '#e5484d', '#b4232a'];
const TH = { light: { bg: '#ffffff', tx: '#1f2328', mu: '#59636e', ln: '#d8dee4', empty: '#eff1f3' },
             dark: { bg: '#0d1117', tx: '#e6edf3', mu: '#9198a1', ln: '#30363d', empty: '#161b22' } };
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
const FONT = `-apple-system,'Segoe UI',Helvetica,Arial,sans-serif`;
const MONO = `ui-monospace,SFMono-Regular,Menlo,Consolas,monospace`;
function svg(w, h, t, body, extraCss = '') {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img">
<style>.a{animation:pop .45s ease both}.r{animation:rise .5s ease both}.f{animation:flip .5s ease both}
@keyframes pop{from{opacity:0}to{opacity:1}}@keyframes rise{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}
@keyframes flip{from{opacity:0;transform:rotateX(80deg)}to{opacity:1;transform:none}}
@media (prefers-reduced-motion:reduce){*{animation:none!important}}${extraCss}</style>
<rect width="${w}" height="${h}" rx="12" fill="${t.bg}"/>${body}</svg>`;
}
const label = (t, txt, x = 32, y = 36) => `<text x="${x}" y="${y}" font-family="${FONT}" font-size="11" font-weight="600" letter-spacing="3" fill="${t.mu}">${txt}</text><line x1="${x}" y1="${y + 12}" x2="808" y2="${y + 12}" stroke="${t.ln}"/>`;
const box = (x, y, fill, delay, s = 10) => `<rect class="a" style="animation-delay:${delay.toFixed(2)}s" x="${x}" y="${y}" width="${s}" height="${s}" rx="2" fill="${fill}"/>`;
const sampleTag = t => data.sample ? `<text x="808" y="24" text-anchor="end" font-family="${FONT}" font-size="10" fill="${t.mu}">sample data</text>` : '';
const out = {};
function card(name, h, fn) { for (const [mode, t] of Object.entries(TH)) out[`${name}-${mode}.svg`] = svg(840, h, t, fn(t)); }

// 1 HEADER
const GLYPH = { S: ['01111','10000','10000','01110','00001','00001','11110'], A: ['01110','10001','10001','11111','10001','10001','10001'],
  N: ['10001','11001','10101','10011','10001','10001','10001'], T: ['11111','00100','00100','00100','00100','00100','00100'],
  R: ['11110','10001','10001','11110','10100','10010','10001'], I: ['01110','00100','00100','00100','00100','00100','01110'],
  C: ['01110','10001','10000','10000','10000','10001','01110'] };
card('header', 300, t => {
  let b = '';
  for (let y = 0; y < 40; y++) for (let x = 0; x < 40; x++)
    b += box(32 + x * 6.5, 24 + y * 6.5, REDS[+grid[y][x]], (x + y) * 0.012, 5.2);
  const name = cfg.displayName, cell = 13, gw = 5 * cell, gap = 18;
  [...name].forEach((ch, i) => {
    const ox = 330 + i * (gw + gap);
    GLYPH[ch].forEach((row, y) => [...row].forEach((p, x) => {
      if (p === '1') b += box(ox + x * cell, 56 + y * cell, '#e5484d', 0.5 + i * 0.22 + ((x * 7 + y * 3) % 5) * 0.05, 10);
    }));
  });
  b += `<text class="r" style="animation-delay:1.6s" x="330" y="196" font-family="${FONT}" font-size="24" font-weight="600" fill="${t.tx}">${esc(cfg.role)}</text>`;
  b += `<text class="r" style="animation-delay:1.8s" x="330" y="228" font-family="${FONT}" font-size="17" fill="${t.mu}">@${cfg.username}</text>`;
  return b;
});
// 2 ABOUT
card('about', 216, t => {
  let b = label(t, 'ABOUT'), hashes = ['a1b2c3d', 'e4f5a6b', 'c7d8e9f', 'b0a1c2d'];
  b += `<line class="a" x1="46" y1="72" x2="46" y2="${72 + cfg.about.length * 34}" stroke="#e5484d" stroke-width="2"/>`;
  cfg.about.forEach((line, i) => {
    const y = 88 + i * 34;
    b += `<circle class="a" style="animation-delay:${(i * .25).toFixed(2)}s" cx="46" cy="${y - 5}" r="5" fill="#e5484d"/>`;
    b += `<text class="r" style="animation-delay:${(i * .25).toFixed(2)}s" x="66" y="${y}" font-family="${MONO}" font-size="15"><tspan fill="#e5484d">${hashes[i]}</tspan><tspan fill="${t.tx}">  ${esc(line)}</tspan></text>`;
  });
  return b;
});
// 3 STACK
card('stack', 236, t => {
  let b = label(t, 'STACK');
  cfg.stack.forEach(([name, color, mono], i) => {
    const x = 52 + (i % 5) * 156, y = 76 + Math.floor(i / 5) * 72;
    b += `<g class="f" style="animation-delay:${(i * .12).toFixed(2)}s;transform-origin:${x + 26}px ${y + 26}px"><rect x="${x}" y="${y}" width="52" height="52" rx="12" fill="${color}"/><text x="${x + 26}" y="${y + 34}" text-anchor="middle" font-family="${FONT}" font-size="18" font-weight="700" fill="#fff">${mono}</text></g>`;
    b += `<text class="a" style="animation-delay:${(i * .12 + .2).toFixed(2)}s" x="${x + 26}" y="${y + 70}" text-anchor="middle" font-family="${FONT}" font-size="13" fill="${t.tx}">${name}</text>`;
  });
  return b;
});
// 4 STATS
card('stats', 280, t => {
  let b = label(t, 'STATS') + sampleTag(t);
  const items = [['Commits', data.stats.commits], ['PRs', data.stats.prs], ['Issues', data.stats.issues], ['Stars', data.stats.stars], ['Repos', data.stats.repos]];
  items.forEach(([name, v], i) => {
    const x = 92 + i * 150, n = Math.min(12, Math.max(1, Math.round(Math.log10(v + 1) * 6)));
    for (let k = 0; k < n; k++) b += box(x, 224 - k * 13, REDS[Math.min(4, 1 + Math.floor(k / 4))], i * .15 + k * .06);
    b += `<text class="a" style="animation-delay:${(i * .15 + n * .06).toFixed(2)}s" x="${x + 5}" y="${212 - n * 13}" text-anchor="middle" font-family="${FONT}" font-size="17" font-weight="700" fill="${t.tx}">${v.toLocaleString('id-ID')}</text>`;
    b += `<text x="${x + 5}" y="256" text-anchor="middle" font-family="${FONT}" font-size="13" fill="${t.mu}">${name}</text>`;
  });
  return b;
});
// 5 LANGUAGES
const LANGC = { TypeScript: '#3178c6', JavaScript: '#f1e05a', Python: '#3572A5', CSS: '#663399', HTML: '#e34c26', Kotlin: '#A97BFF', Java: '#b07219', Shell: '#89e051', PLpgSQL: '#336791', PHP: '#4F5D95', Go: '#00ADD8' };
card('languages', 216, t => {
  let b = label(t, 'LANGUAGES') + sampleTag(t);
  const cells = []; data.languages.forEach(([name, pct]) => { for (let i = 0; i < pct; i++) cells.push(name); });
  while (cells.length < 100) cells.push(data.languages[0][0]);
  cells.slice(0, 100).forEach((name, i) => {
    b += box(32 + (i % 10) * 13, 68 + Math.floor(i / 10) * 13, LANGC[name] || '#8b949e', i * .012);
  });
  data.languages.forEach(([name, pct], i) => {
    const y = 84 + i * 26;
    b += `<rect class="a" style="animation-delay:${(0.6 + i * .15).toFixed(2)}s" x="220" y="${y - 10}" width="10" height="10" rx="2" fill="${LANGC[name] || '#8b949e'}"/><text class="r" style="animation-delay:${(0.6 + i * .15).toFixed(2)}s" x="240" y="${y}" font-family="${FONT}" font-size="15" fill="${t.tx}">${name} <tspan fill="${t.mu}">${pct}%</tspan></text>`;
  });
  return b;
});
// 6 STREAK
card('streak', 240, t => {
  let b = label(t, 'CONTRIBUTIONS') + sampleTag(t);
  const cal = data.calendar.slice(-371);
  // cari streak terpanjang untuk disorot
  let best = [0, 0], run = 0, start = 0;
  cal.forEach((v, i) => { if (v > 0) { if (!run) start = i; run++; if (run > best[1] - best[0]) best = [start, i + 1]; } else run = 0; });
  cal.forEach((v, i) => {
    const col = Math.floor(i / 7), row = i % 7, hot = i >= best[0] && i < best[1];
    b += box(32 + col * 13, 64 + row * 13, v === 0 ? t.empty : REDS[hot ? 4 : v], col * .02 + (hot ? (i - best[0]) * .05 : 0));
  });
  const nums = [[data.currentStreak, 'current streak'], [data.longestStreak, 'longest streak'], [data.totalContributions, 'contributions / year']];
  nums.forEach(([v, lab], i) => {
    const x = 60 + i * 260;
    b += `<text class="r" style="animation-delay:${(1 + i * .2).toFixed(2)}s" x="${x}" y="196" font-family="${FONT}" font-size="26" font-weight="700" fill="#e5484d">${v}</text><text x="${x}" y="218" font-family="${FONT}" font-size="13" fill="${t.mu}">${lab}</text>`;
  });
  return b;
});
// 7 PROJECTS
cfg.projects.forEach((p, pi) => card(`project-${pi + 1}`, 128, t => {
  let b = `<text class="r" x="32" y="44" font-family="${FONT}" font-size="21" font-weight="700" fill="#e5484d">${esc(p.name)}</text>`;
  b += `<text class="r" style="animation-delay:.15s" x="32" y="72" font-family="${FONT}" font-size="15" fill="${t.mu}">${esc(p.desc)}</text>`;
  b += `<circle cx="38" cy="96" r="6" fill="${p.color}"/><text x="52" y="101" font-family="${FONT}" font-size="13" fill="${t.tx}">${p.lang}</text>`;
  b += `<text x="180" y="101" font-family="${FONT}" font-size="13" fill="${t.tx}">★ ${p.stars}</text>`;
  for (let i = 0; i < 40; i++) b += box(300 + i * 13, 90, REDS[1 + (i % 4)], .4 + i * .03);
  return b;
}));
// 8 LINKS (SVG kecil per tombol, lebar 200)
const ICONS = {
  instagram: '<rect x="4" y="4" width="24" height="24" rx="7" fill="none" stroke="#e1306c" stroke-width="2.5"/><circle cx="16" cy="16" r="6" fill="none" stroke="#e1306c" stroke-width="2.5"/><circle cx="23.5" cy="8.5" r="1.8" fill="#e1306c"/>',
  github: '<circle cx="16" cy="16" r="13" fill="none" stroke="TX" stroke-width="2.5"/><path d="M11 27c2-1 3-2 3-4M21 27c-2-1-3-2-3-4M10 12c1-2 3-3 6-3s5 1 6 3c1 3 0 6-2 7" fill="none" stroke="TX" stroke-width="2.5" stroke-linecap="round"/>',
  threads: '<circle cx="16" cy="16" r="13" fill="none" stroke="TX" stroke-width="2.5"/><path d="M21 12c-2-2-7-2-8 2-1 5 4 8 8 6 3-1.5 3-6 0-7-2.5-.8-5 1-4.5 3.5" fill="none" stroke="TX" stroke-width="2.5" stroke-linecap="round"/>',
  email: '<rect x="3" y="7" width="26" height="18" rx="3" fill="none" stroke="#e5484d" stroke-width="2.5"/><path d="M4 9l12 9L28 9" fill="none" stroke="#e5484d" stroke-width="2.5" stroke-linecap="round"/>' };
cfg.links.forEach((l, i) => {
  for (const [mode, t] of Object.entries(TH)) {
    const body = `<g class="r" style="animation-delay:${(i * .15).toFixed(2)}s"><rect x="1" y="1" width="198" height="54" rx="12" fill="${t.bg}" stroke="${t.ln}"/><g transform="translate(16,12)">${ICONS[l.icon].replaceAll('TX', t.tx)}</g><text x="60" y="35" font-family="${FONT}" font-size="16" font-weight="600" fill="${t.tx}">${l.label}</text></g>`;
    out[`link-${l.icon}-${mode}.svg`] = svg(200, 56, t, body);
  }
});
// 9 FOOTER
{
  const cmd = 'git push origin main';
  for (const [mode, t] of Object.entries(TH)) {
    let b = `<text x="32" y="52" font-family="${MONO}" font-size="17" fill="${t.mu}">$ </text>`;
    [...cmd].forEach((ch, i) => { b += `<text class="a" style="animation-delay:${(i * .06).toFixed(2)}s" x="${52 + i * 10.2}" y="52" font-family="${MONO}" font-size="17" fill="${t.tx}">${ch === ' ' ? '&#160;' : ch}</text>`; });
    for (let i = 0; i < 30; i++) b += box(32 + i * 13, 76, REDS[1 + (i % 4)], 1.4 + i * .03);
    b += `<text class="a" style="animation-delay:2.4s" x="440" y="86" font-family="${MONO}" font-size="15" fill="${t.mu}">Everything up-to-date</text>`;
    const cx = 52 + cmd.length * 10.2 + 6;
    b += `<rect x="${cx}" y="38" width="10" height="18" fill="#e5484d"><animate attributeName="opacity" values="1;0;1" dur="1s" repeatCount="indefinite"/></rect>`;
    out[`footer-${mode}.svg`] = svg(840, 120, t, b);
  }
}
for (const [name, content] of Object.entries(out)) writeFileSync(new URL('./cards/' + name, import.meta.url), content);
console.log('rendered', Object.keys(out).length, 'cards');
