// Career rules for both careers. Plain data plus functions, no screens here.
import { LEAGUES, league, team, squad, lineup, setOverride, ageOf, valueOf, makePlayer, allTeams, ACL, UCL } from './data.js';
import * as C from './comp.js';

const R = Math.random, ri = (a, b) => a + Math.floor(R() * (b - a + 1)), cl = (v, a, b) => Math.max(a, Math.min(b, v)), pick = (a) => a[Math.floor(R() * a.length)];
const ATT = ['pace', 'shot', 'pass', 'drib', 'def', 'phys'];
const WT = { F: [.2, .34, .1, .24, .02, .1], M: [.12, .14, .32, .24, .1, .08], D: [.16, .02, .14, .08, .42, .18] };
export const calcOvr = (p) => { if (p.pos === 'G') return p.gk; const w = WT[p.pos]; return Math.round(ATT.reduce((s, k, i) => s + p[k] * w[i], 0) + { F: 1.5, M: 1.5, D: 1 }[p.pos]); };
const grow = (p, d) => { for (const k of [...ATT, 'gk']) if (k !== 'gk' || p.pos === 'G') p[k] = cl(p[k] + d, 30, 99); p.ovr = cl(p.ovr + d, 40, 97); };
const PAIRS = [['epl', 'cha', 3], ['pgpl', 'azd', 2]]; const base = {};

export function apply(c) { // put the career's squads into the game; call with null to undo
  for (const id in base) { team(id).rating = base[id]; delete base[id]; }
  if (!c) { setOverride(null); return; } setOverride(null); const o = {};
  for (const id in c.gone || {}) if (id !== c.club) o[id] = squad(id).filter((p) => !c.gone[id].includes(p.num));
  if (c.type === 'manager') { o[c.club] = c.sq; const b = [...c.sq].sort((x, y) => y.ovr - x.ovr).slice(0, 13); base[c.club] = team(c.club).rating; team(c.club).rating = Math.round(b.reduce((s, p) => s + p.ovr, 0) / b.length); }
  else { const add = (id) => { const s = squad(id).filter((p) => p.num !== c.me.num); return [...s, c.me]; }; o[c.club] = add(c.club); if (c.nt && c.nat) o[c.nat] = add(c.nat); }
  setOverride(o);
}
export const kindOf = (id) => { const g = league(id.split(':')[0]).reg; return g === 'eu' ? 'ucl' : g === 'am' || g === 'nt' ? null : 'acl'; };
export function start(o) { // o: type, club, short, and for a player: me, nat
  const c = { type: o.type, club: o.club, lid: o.club.split(':')[0], short: o.short, season: 2026, trophies: [], hist: [], members: {}, gone: {}, news: [], trust: 60, t: Date.now(), name: o.name || '' }; const r = team(o.club).rating;
  if (o.type === 'manager') { c.sq = squad(o.club).map((p) => ({ ...p })); c.sq.forEach(ageOf); c.budget = Math.round(Math.max(1, (r - 60) ** 2 * .085) * 10) / 10; c.train = []; c.offers = []; }
  else { c.me = o.me; c.nat = o.nat; c.xp = 0; c.pts = 3; c.tot = { g: 0, a: 0, m: 0 }; }
  c.q = [...ACL.west, ...ACL.east, ...UCL].includes(o.club); seasonStart(c); return c;
}
export function seasonStart(c) {
  delete c.sum; delete c.nt; const teams = c.members[c.lid] || league(c.lid).teams; c.lg = C.create('league', c.lid, c.club, { teams, short: c.short }); c.lg.boot = {}; c.cup = C.create('cup', c.lid, c.club, { teams }); const k = c.q && kindOf(c.club); c.cont = k ? C.create(k, '', c.club, {}) : null;
  const ev = [], N = c.lg.rounds.length, K = Math.log2(c.cup.rounds[0].length * 2), M = c.cont ? 8 + (k === 'ucl' ? 5 : 4) : 0; for (let i = 0; i < N; i++) ev.push([(i + 1) / N, 'lg']); for (let i = 0; i < K; i++) ev.push([(i + .9) / (K + .15) * .98, 'cup']); for (let i = 0; i < M; i++) ev.push([(i + .7) / (M + .1) * .985, 'cont']);
  c.cal = ev.sort((a, b) => a[0] - b[0]).map((e) => e[1]); c.ci = 0; c.st = { g: 0, a: 0, m: 0, rs: 0 };
  const rank = [...teams].sort((a, b) => team(b).rating - team(a).rating).indexOf(c.club) + 1; c.goal = rank <= 1 ? 1 : rank <= 4 ? 4 : Math.min(teams.length - 3, rank + 2);
  if (c.type === 'manager' && c.season > 2026) for (let i = 0; i < 2; i++) youth(c); c.news = [];
}
function youth(c) { const used = new Set(c.sq.map((p) => p.num)); let n = 30; while (used.has(n)) n++; const s = squad(pick(league(c.lid).teams)).filter((p) => p.pos !== 'G'), a = pick(s).en.split(' ')[0], b = pick(s).en.split(' ').pop(), pos = pick(['D', 'M', 'M', 'F', 'F', 'G']), p = makePlayer(n, pos, a + ' ' + b, a + ' ' + b, team(c.club).rating - ri(8, 14), R); p.age = 17; p.young = true; c.sq.push(p); }
export function next(c) { // the next match to play, skipping rounds without us
  while (c.ci < c.cal.length) { const k = c.cal[c.ci], q = c[k]; if (!q || q.done) { c.ci++; continue; } const m = C.myMatch(q); if (m) return { k, q, m }; C.advance(q); c.ci++; }
  for (const k of ['lg', 'cup', 'cont', 'natc']) while (c[k] && !c[k].done && !C.myMatch(c[k])) C.advance(c[k]); return null;
}
// res: { s, p, goals:[num], star:{rating,goals,assists}, played:[num] } or null to simulate
export function finish(c, res) {
  const n = next(c); if (!n) return; const { q, m, k } = n, home = m.h === c.club || m.h === c.nat ? 0 : 1;
  if (res) { m.s = res.s; if (res.p) m.p = res.p; if (q.boot) { const mine = q.boot, me = home ? m.a : m.h; for (const g of res.goals) mine[me + '|' + g] = (mine[me + '|' + g] || 0) + 1; const o = { h: m.h, a: m.a, s: home ? [m.s[0], 0] : [0, m.s[1]] }; C.tally(q, o); } }
  else { C.quick(m); const before = c.type === 'player' && q.boot ? q.boot[(home ? m.a : m.h) + '|' + c.me.num] || 0 : 0; C.tally(q, m); if (c.type === 'player') { const mg = q.boot ? (q.boot[(home ? m.a : m.h) + '|' + c.me.num] || 0) - before : R() < .3 && m.s[home] ? 1 : 0; res = { star: { rating: cl(5.7 + R() * 1.9 + mg * .9 + (m.s[home] > m.s[1 - home] ? .5 : -.2), 4, 10), goals: mg, assists: m.s[home] > mg && R() < .25 ? 1 : 0 } }; } }
  const d = m.s[home] - m.s[1 - home] || (m.p ? (m.p[home] - m.p[1 - home]) / 9 : 0), opp = team(home ? m.h : m.a), gap = team(home ? m.a : m.h).rating - opp.rating; c.last = { k, m: { ...m }, d };
  if (k !== 'natc' && c.type === 'manager') manage(c, d, gap, home, res); if (c.type === 'player') develop(c, res.star, k);
  if (c.type === 'player' && k !== 'natc') c.trust = cl(c.trust + (res.star.rating - 6.4) * 4, 0, 100);
  C.advance(q); c.ci++; c.t = Date.now(); next(c); return c.last;
}
function manage(c, d, gap, home, res) {
  c.trust = cl(c.trust + (d > 0 ? 3 - gap * .1 : d < 0 ? -3.2 - gap * .15 : -.6 - gap * .1), 0, 100); if (!home) c.budget += Math.max(.05, (team(c.club).rating - 58) ** 2 / 900); c.budget = Math.round(c.budget * 100) / 100;
  const played = res && res.played ? new Set(res.played) : new Set(lineup(c.club).map((p) => p.num));
  for (const p of c.sq) { const a = ageOf(p), ch = (a < 21 ? .1 : a < 24 ? .06 : a < 28 ? .02 : 0) * (played.has(p.num) ? 1.3 : .5) + (c.train.includes(p.num) ? (a < 30 ? .09 : .03) : 0); if (p.ovr < 95 && R() < ch * (c.short ? 1.8 : 1)) { grow(p, 1); note(c, 'up', { n: p.en, f: p.fa, o: p.ovr }); } }
  if (R() < .13 && c.offers.length < 3) { const p = pick([...c.sq].sort((a, b) => b.ovr - a.ovr).slice(0, 16)); if (!c.offers.find((o) => o.num === p.num)) { const t = allTeams().filter((t) => !league(t.league).cupOnly && t.id !== c.club && Math.abs(t.rating - p.ovr) < 5); if (t.length) c.offers.push({ num: p.num, club: pick(t).id, fee: Math.round(valueOf(p) * (.95 + R() * .6) * 10) / 10 }); } }
  if (c.trust <= 2) c.sacked = true;
}
const note = (c, k, d) => { c.news.unshift({ k, ...d }); c.news.length = Math.min(c.news.length, 12); };
export const need = (c) => 40 + Math.max(0, c.me.ovr - 62) * 7;
function develop(c, s, k) { const x = Math.max(4, Math.round((s.rating - 5) * 15)) + s.goals * 18 + s.assists * 12; c.xp += Math.round(x * (c.short ? 1.8 : 1)); let n; while (c.xp >= (n = need(c))) { c.xp -= n; c.pts++; } c.st.g += s.goals; c.st.a += s.assists; c.st.m++; c.st.rs += s.rating; c.tot.g += s.goals; c.tot.a += s.assists; c.tot.m++; c.lastX = { x, r: s.rating, g: s.goals, a: s.assists }; }
export function spend(c, k) { if (!c.pts || c.me[k] >= 99) return; c.pts--; c.me[k]++; c.me.ovr = calcOvr(c.me); }
// ---- transfers ----
export const fee = (c, p) => Math.round(Math.max(.1, valueOf(p) * 1.2) * 10) / 10;
export function market(c, lid, pos) { const mine = new Set(c.sq.map((p) => p.en)); return league(lid).teams.filter((t) => t !== c.club).flatMap((t) => squad(t).map((p) => ({ p, t, fee: fee(c, p) }))).filter((x) => (!pos || x.p.pos === pos) && !mine.has(x.p.en)).sort((a, b) => b.p.ovr - a.p.ovr); }
export const canBuy = (c, x) => (x.fee > c.budget ? 'money' : c.sq.length >= 34 ? 'full' : x.p.ovr > team(c.club).rating + 7 ? 'no' : '');
export function buy(c, t, num) { const p = squad(t).find((q) => q.num === num); if (!p) return; const x = { p, t, fee: fee(c, p) }; if (canBuy(c, x)) return; c.budget = Math.round((c.budget - x.fee) * 100) / 100; (c.gone[t] ||= []).push(num); const q = { ...p }, used = new Set(c.sq.map((z) => z.num)); while (used.has(q.num)) q.num = (q.num % 98) + 1; delete q.gen; c.sq.push(q); note(c, 'buy', { n: q.en, f: q.fa, o: x.fee }); apply(c); return q; }
export function sell(c, num, f) { const i = c.sq.findIndex((p) => p.num === num), p = c.sq[i]; if (!p || c.sq.length <= 18 || (p.pos === 'G' && c.sq.filter((x) => x.pos === 'G').length < 3)) return false; c.sq.splice(i, 1); c.budget = Math.round((c.budget + (f ?? Math.round(valueOf(p) * .85 * 10) / 10)) * 100) / 100; c.offers = c.offers.filter((o) => o.num !== num); c.train = c.train.filter((n) => n !== num); note(c, 'sell', { n: p.en, f: p.fa }); apply(c); return true; }
// ---- end of season ----
export function seasonEnd(c) {
  const T = C.table(c.lg, 0), pos = T.findIndex((r) => r.t === c.club) + 1, reg = league(c.lid).reg, won = []; if (c.lg.champ === c.club) won.push('league'); if (c.cup.champ === c.club) won.push('cup'); if (c.cont && c.cont.champ === c.club) won.push(c.cont.kind); won.forEach((w) => c.trophies.push({ w, s: c.season, club: c.club, lid: c.lid }));
  const boot = Object.entries(c.lg.boot).sort((a, b) => b[1] - a[1]).slice(0, 5).map(([k, g]) => { const [t, n] = k.split('|'), p = squad(t).find((x) => x.num === +n); return { t, n: p ? p.en : '#' + n, f: p ? p.fa : '#' + n, g, me: c.type === 'player' && t === c.club && +n === c.me.num }; });
  if (boot[0] && boot[0].me) { won.push('boot'); c.trophies.push({ w: 'boot', s: c.season, club: c.club, lid: c.lid }); }
  c.q = won.includes('ucl') || won.includes('acl') || pos <= (reg === 'eu' ? (['epl', 'esp', 'ita', 'ger', 'fra'].includes(c.lid) ? 4 : 2) : c.lid === 'azd' ? 0 : 3) || (c.lid !== 'cha' && c.lid !== 'azd' && won.includes('cup')); if (c.lid === 'cha') c.q = false;
  let move = ''; const pr = PAIRS.find((p) => p.includes(c.lid)); if (pr) { const [A, B, n] = pr, sim = (l) => (l === c.lid ? T.map((r) => r.t) : [...(c.members[l] || league(l).teams)].map((t) => [t, team(t).rating + (R() - .5) * 9]).sort((x, y) => y[1] - x[1]).map((x) => x[0])), a = sim(A), b = sim(B), down = a.slice(-n), up = b.slice(0, n); c.members[A] = [...a.slice(0, -n), ...up]; c.members[B] = [...b.slice(n), ...down]; if (down.includes(c.club)) { move = 'down'; c.lid = B; } if (up.includes(c.club)) { move = 'up'; c.lid = A; } }
  const met = pos <= c.goal; c.trust = cl(c.trust + (met ? 18 : -22) + won.length * 10, 0, 100); const prize = c.type === 'manager' ? Math.round(Math.max(.5, (team(c.club).rating - 58) ** 2 * .06 * (1.5 - pos / T.length)) * 10) / 10 : 0;
  if (c.type === 'manager') { c.budget = Math.round((c.budget * .8 + prize) * 10) / 10; for (const p of c.sq) { p.age = ageOf(p) + 1; const a = p.age; grow(p, a < 21 ? ri(1, 3) : a < 24 ? ri(0, 2) : a < 30 ? 0 : a < 33 ? -ri(0, 1) : -ri(1, 3)); } c.sq = c.sq.filter((p) => p.age < 38 || c.sq.length < 20); if (c.trust <= 2) c.sacked = true; }
  else { c.me.age++; if (c.me.age > 32) { for (const k of ['pace', 'phys', 'drib']) c.me[k] = Math.max(40, c.me[k] - ri(1, 2)); c.me.ovr = calcOvr(c.me); } }
  c.sum = { pos, n: T.length, won, met, move, boot, prize, st: { ...c.st }, champ: c.lg.champ, cup: c.cup.champ, cont: c.cont && c.cont.champ, lid: c.lg.id, nat: c.type === 'player' && c.nat && c.me.ovr >= team(c.nat).rating - 5 ? (c.season % 2 || league(c.nat.split(':')[0]).id !== 'nat' ? 'world' : 'nations') : null };
  c.hist.unshift({ s: c.season, club: c.club, lid: c.lg.id, pos, won: [...won], st: { ...c.st } }); c.jobs = jobs(c); c.season++; return c.sum;
}
export function jobs(c) { const r = c.type === 'manager' ? team(c.club).rating : c.me.ovr, lo = c.sacked ? r - 9 : c.type === 'manager' ? r + (c.sum && c.sum.met ? 1 : -3) : r - 3, hi = c.sacked ? r - 2 : r + (c.type === 'manager' ? 6 : 5), t = allTeams().filter((t) => !league(t.league).cupOnly && !league(t.league).hidden && t.id !== c.club && t.rating >= lo && t.rating <= hi).sort(() => R() - .5); return t.slice(0, 3).map((x) => x.id); }
export function move(c, id) { apply(null); c.club = id; c.lid = id.split(':')[0]; for (const l in c.members) if (c.members[l].includes(id)) c.lid = l; c.trust = 60; delete c.sacked; const r = team(id).rating; if (c.type === 'manager') { c.sq = squad(id).filter((p) => !(c.gone[id] || []).includes(p.num)).map((p) => ({ ...p })); c.sq.forEach(ageOf); c.budget = Math.round(Math.max(1, (r - 60) ** 2 * .085) * 10) / 10; c.train = []; c.offers = []; } c.q = c.sum ? r >= 79 && !!kindOf(id) : false; }
export function natStart(c) { c.nt = true; const k = c.sum.nat; c.natc = C.create(k, 'nat', c.nat, {}); c.cal = Array(k === 'world' ? 8 : 7).fill('natc'); c.ci = 0; }
export function natEnd(c) { if (c.natc.champ === c.nat) c.trophies.push({ w: c.natc.kind, s: c.season, club: c.nat, lid: 'nat' }); c.natDone = c.natc.champ; delete c.natc; c.nt = false; c.sum.nat = null; }
export function newPlayer(o) { const p = makePlayer(o.num, o.pos, o.name, o.name, 64, () => .5); Object.assign(p, { age: 18, skin: o.skin, hair: o.hair, hairc: o.hairc, h: 1.8, look: ri(1, 9e5) }); if (o.pos !== 'G') { for (const k of ATT) p[k] = cl(p[k] + 3, 45, 74); p.ovr = calcOvr(p); } return p; }
