// My Club: build a club from division 8 to division 1. Also the daily scenario, Gauntlet and achievements. Rules only.
import { LEAGUES, team, squad, allTeams, league, makePlayer, setMine, lineup, valueOf, stylesOf, rng, hash } from './data.js';
const R = Math.random, ri = (a, b) => a + Math.floor(R() * (b - a + 1)), cl = (v, a, b) => Math.max(a, Math.min(b, v)), pick = (a, r = R) => a[Math.floor(r() * a.length)];
export const DIV = { games: 10, up: 18, stay: 9 };
const playable = () => allTeams().filter((t) => { const l = league(t.league); return !l.cupOnly && !l.hidden; });
export function rate(c) { const b = [...c.sq].sort((x, y) => y.ovr - x.ovr).slice(0, 11); c.rating = Math.round(b.reduce((s, p) => s + p.ovr, 0) / b.length); return c.rating; }
export function use(c) { if (c) rate(c); setMine(c); }
export function create(o) { // o: name, c1, c2, c3, pat, pool, star
  const base = LEAGUES.find((l) => l.names === o.pool) || LEAGUES[0], src = squad(base.teams[base.teams.length - 1]), c = { ...o, coins: 1500, div: 8, fac: { stadium: 1, training: 1, commercial: 1 }, sq: [], best: 8, seasons: 0, total: { w: 0, d: 0, l: 0, g: 0 } };
  const fn = src.map((p) => [p.en.split(' ')[0], p.fa.split(' ')[0]]), ln = src.map((p) => [p.en.split(' ').slice(1).join(' ') || p.en, p.fa.split(' ').slice(1).join(' ') || p.fa]); 'GGDDDDDDMMMMMMFFFF'.split('').forEach((pos, i) => { const a = pick(fn), b = pick(ln), p = makePlayer([1, 12, 2, 3, 4, 5, 13, 15, 6, 8, 10, 14, 16, 18, 7, 9, 11, 17][i], pos, a[0] + ' ' + b[0], a[1] + ' ' + b[1], ri(57, 63), R); p.age = ri(18, 27); c.sq.push(p); });
  if (o.star) add(c, o.star); season(c); refresh(c); return c;
}
export const starters = () => { const t = playable().flatMap((t) => (t.rating < 80 ? squad(t.id) : [])).filter((p) => !p.gen && p.ovr >= 73 && p.ovr <= 76 && p.pos !== 'G'); return ['D', 'M', 'F'].map((k) => pick(t.filter((p) => p.pos === k))); };
export function add(c, p) { const q = { ...p }, u = new Set(c.sq.map((x) => x.num)); while (u.has(q.num)) q.num = (q.num % 98) + 1; delete q.gen; q.up = 0; c.sq.push(q); rate(c); return q; }
export function season(c) { c.s = { p: 0, pts: 0, f: 0, a: 0, log: [] }; opponent(c); }
export function opponent(c) { const want = 60 + (8 - c.div) * 3.6, t = playable().filter((t) => Math.abs(t.rating - want) < 2.6 && t.id !== c.next); c.next = pick(t.length ? t : playable()).id; c.home = !c.home; }
export function refresh(c) { const all = playable().flatMap((t) => squad(t.id)).filter((p) => !p.gen && !c.sq.some((q) => q.en === p.en)); c.shop = []; for (let i = 0; i < 9; i++) { const w = cl(rate(c) + ri(-2, 10), 60, 92), o = all.filter((p) => Math.abs(p.ovr - w) < 2 && !c.shop.some((x) => x.en === p.en)); if (o.length) c.shop.push({ ...pick(o) }); } }
export const price = (p) => Math.round((Math.pow(Math.max(2, p.ovr - 55), 2.25) * 4 + 60) / 10) * 10;
export function buy(c, i) { const p = c.shop[i], f = price(p); if (c.coins < f || c.sq.length >= 28) return false; c.coins -= f; c.shop.splice(i, 1); add(c, p); return true; }
export function sell(c, num) { const p = c.sq.find((x) => x.num === num); if (!p || c.sq.length <= 16 || (p.pos === 'G' && c.sq.filter((x) => x.pos === 'G').length < 2)) return false; c.sq = c.sq.filter((x) => x !== p); c.coins += Math.round(price(p) * .5); rate(c); return true; }
export const upCost = (p) => Math.round(price(p) * .22 / 10) * 10; export const upMax = (c) => c.fac.training * 2;
export function upgrade(c, num) { const p = c.sq.find((x) => x.num === num), f = p && upCost(p); if (!p || c.coins < f || (p.up || 0) >= upMax(c) || p.ovr >= 97) return false; c.coins -= f; for (const k of ['pace', 'shot', 'pass', 'drib', 'def', 'phys', 'gk']) if (k !== 'gk' || p.pos === 'G') p[k] = Math.min(99, p[k] + 1); p.ovr++; p.up = (p.up || 0) + 1; rate(c); return true; }
export const facCost = (l) => [0, 1500, 4000, 9000, 18000][l]; export function build(c, k) { const f = facCost(c.fac[k]); if (c.fac[k] >= 5 || c.coins < f) return false; c.coins -= f; c.fac[k]++; return true; }
export function result(c, my, op) { // after a division match
  const s = c.s, d = my - op, base = d > 0 ? 320 : d < 0 ? 90 : 170, gate = c.home ? c.fac.stadium * 60 : 0, coins = Math.round((base + Math.min(my, 6) * 25 + gate) * (1 + (c.fac.commercial - 1) * .15) * (1 + (8 - c.div) * .16)); c.coins += coins; s.p++; s.pts += d > 0 ? 3 : d < 0 ? 0 : 1; s.f += my; s.a += op; s.log.push(d > 0 ? 'W' : d < 0 ? 'L' : 'D'); c.total[d > 0 ? 'w' : d < 0 ? 'l' : 'd']++; c.total.g += my; const out = { coins, d };
  if (s.p >= DIV.games) { out.end = s.pts >= DIV.up ? 'up' : s.pts < DIV.stay ? 'down' : 'stay'; out.pts = s.pts; out.title = c.div === 1 && out.end === 'up'; out.bonus = (out.end === 'up' ? 1200 : 400) + (8 - c.div) * 300; c.coins += out.bonus; if (out.end === 'up' && c.div > 1) c.div--; if (out.end === 'down' && c.div < 8) c.div++; c.best = Math.min(c.best, c.div); c.seasons++; if (out.title) c.titles = (c.titles || 0) + 1; season(c); } else opponent(c); refresh(c); c.last = out; return out;
}
// ---- daily scenario: the same for everyone on the same date ----
export function daily(date) {
  const r = rng(hash('meydan' + date)), T = playable().filter((t) => t.rating >= 74), a = pick(T, r); let b; do b = pick(T, r); while (b === a || Math.abs(a.rating - b.rating) > 6);
  const k = Math.floor(r() * 6), S = [{ k: 'come', clock: 70, score: [0, 1], goal: 'win' }, { k: 'hold', clock: 65, score: [1, 0], goal: 'win' }, { k: 'two', clock: 60, score: [0, 2], goal: 'draw' }, { k: 'late', clock: 78, score: [0, 0], goal: 'win' }, { k: 'rout', clock: 46, score: [0, 0], goal: 'by2' }, { k: 'clean', clock: 55, score: [1, 0], goal: 'clean' }][k]; return { ...S, home: a.id, away: b.id, date, prize: 400 + k * 60 };
}
export const dailyWon = (d, s) => (d.goal === 'win' ? s[0] > s[1] : d.goal === 'draw' ? s[0] >= s[1] : d.goal === 'by2' ? s[0] - s[1] >= 2 : s[1] === d.score[1] && s[0] > s[1]);
// ---- Gauntlet: seven rounds, each player may start twice ----
export const MODS = ['plain', 'far2', 'tired', 'wind', 'norules', 'head2', 'golden'];
export function gauntlet(club) { const base = team(club).rating, r = [...MODS.slice(1)].sort(() => R() - .5); return { club, round: 0, used: {}, lives: 1, over: false, best: 0, rounds: ['plain', ...r].map((mod, i) => { const want = cl(base - 8 + i * 2.6, 60, 90), t = playable().filter((x) => Math.abs(x.rating - want) < 2.5 && x.id !== club); return { mod, opp: pick(t.length ? t : playable()).id }; }) }; }
export const fresh = (g, p) => (g.used[p.num] || 0) < 2;
export function gauntletEnd(g, my, op, played) { played.forEach((n) => (g.used[n] = (g.used[n] || 0) + 1)); g.rounds[g.round].s = [my, op]; if (my > op) { g.round++; if (g.round >= g.rounds.length) { g.over = true; g.won = true; } } else if (g.lives > 0) { g.lives--; g.rounds[g.round].s = null; } else g.over = true; }
// ---- achievements ----
export const ACH = { goal1: ['First goal', 'اولین گل', 100], hat: ['Hat-trick', 'هت‌تریک', 300], big: ['Win by 4 or more', 'برد با ۴ گل اختلاف', 250], legend: ['Win on Legend', 'برد در سطح افسانه‌ای', 500], fk: ['10 points in free kicks', '۱۰ امتیاز در ضربه آزاد', 250], day3: ['3 daily scenarios in a row', '۳ سناریوی روزانه پشت سر هم', 400], gaunt: ['Beat the Gauntlet', 'فتح گانتلت', 1000], wc: ['Win the World Cup', 'قهرمانی جام جهانی', 1000], cl: ['Win a Champions League', 'قهرمانی لیگ قهرمانان', 800], div5: ['Reach division 5', 'صعود به دسته ۵', 400], div1: ['Reach division 1', 'صعود به دسته ۱', 1500], clean: ['10 clean sheets', '۱۰ کلین‌شیت', 300], g100: ['Score 100 goals', '۱۰۰ گل زده', 600], m50: ['Play 50 matches', '۵۰ بازی', 400] };
