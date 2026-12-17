// Ambil angka asli dari GitHub API. Tanpa token / API gagal -> data contoh (sample:true).
import { readFileSync, writeFileSync } from 'node:fs';
const cfg = JSON.parse(readFileSync(new URL('./config.json', import.meta.url)));
const token = process.env.GITHUB_TOKEN;
const H = { 'User-Agent': 'profile-cards', Accept: 'application/vnd.github+json', ...(token ? { Authorization: `Bearer ${token}` } : {}) };
const sample = () => {
  // Kalender contoh deterministik (seed tetap) 53x7, level 0-4
  let s = 42; const rnd = () => (s = (s * 1103515245 + 12345) % 2147483648) / 2147483648;
  const cal = Array.from({ length: 371 }, (_, i) => { const r = rnd(); return r < .45 ? 0 : r < .65 ? 1 : r < .82 ? 2 : r < .94 ? 3 : 4; });
  return { sample: true, stats: { commits: 850, prs: 0, issues: 0, stars: 2, repos: 11 },
    languages: [['TypeScript', 62], ['JavaScript', 14], ['Python', 10], ['CSS', 8], ['HTML', 6]],
    calendar: cal, currentStreak: 3, longestStreak: 21, totalContributions: 640 };
};
async function get(url) { const r = await fetch(url, { headers: H }); if (!r.ok) throw new Error(url + ' ' + r.status); return r.json(); }
try {
  if (!token) throw new Error('no token');
  const u = cfg.username;
  const repos = await get(`https://api.github.com/users/${u}/repos?per_page=100&type=owner`);
  const pub = repos.filter(r => !r.private && !r.fork);
  const stars = pub.reduce((a, r) => a + r.stargazers_count, 0);
  const langBytes = {};
  for (const r of pub.slice(0, 30)) { try { const l = await get(r.languages_url); for (const [k, v] of Object.entries(l)) langBytes[k] = (langBytes[k] || 0) + v; } catch {} }
  const tot = Object.values(langBytes).reduce((a, b) => a + b, 0) || 1;
  const languages = Object.entries(langBytes).sort((a, b) => b[1] - a[1]).slice(0, 6).map(([k, v]) => [k, Math.round(v / tot * 100)]);
  const search = async q => (await get(`https://api.github.com/search/issues?q=${encodeURIComponent(q)}&per_page=1`)).total_count;
  const prs = await search(`author:${u} type:pr`), issues = await search(`author:${u} type:issue`);
  const commits = (await get(`https://api.github.com/search/commits?q=${encodeURIComponent('author:' + u)}&per_page=1`)).total_count;
  // Kalender kontribusi via GraphQL
  const gql = await fetch('https://api.github.com/graphql', { method: 'POST', headers: H, body: JSON.stringify({ query: `query{user(login:"${u}"){contributionsCollection{contributionCalendar{totalContributions weeks{contributionDays{contributionCount}}}}}}` }) }).then(r => r.json());
  const weeks = gql.data.user.contributionsCollection.contributionCalendar.weeks;
  const days = weeks.flatMap(w => w.contributionDays.map(d => d.contributionCount));
  const cal = days.map(c => c === 0 ? 0 : c < 3 ? 1 : c < 6 ? 2 : c < 10 ? 3 : 4);
  let cur = 0; for (let i = days.length - 1; i >= 0 && days[i] > 0; i--) cur++;
  let longest = 0, run = 0; for (const c of days) { run = c > 0 ? run + 1 : 0; longest = Math.max(longest, run); }
  const data = { sample: false, stats: { commits, prs, issues, stars, repos: pub.length }, languages,
    calendar: cal, currentStreak: cur, longestStreak: longest,
    totalContributions: gql.data.user.contributionsCollection.contributionCalendar.totalContributions };
  writeFileSync(new URL('./data.json', import.meta.url), JSON.stringify(data));
  console.log('data asli:', data.stats);
} catch (e) {
  console.log('fallback sample:', e.message);
  writeFileSync(new URL('./data.json', import.meta.url), JSON.stringify(sample()));
}
