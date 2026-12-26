// Competitions: groups/league rounds first, then knock-out rounds. Plain JSON, so it can be saved.
import { league, team, ACL, rng } from './data.js';

const shuffle = (a, r) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
function circle(ids) { // single round robin, home and away balanced
  const a = [...ids], n = a.length, out = [];
  for (let r = 0; r < n - 1; r++) { const m = []; for (let i = 0; i < n / 2; i++) { const x = a[i], y = a[n - 1 - i]; m.push((r + i) % 2 ? { h: x, a: y } : { h: y, a: x }); } out.push(m); a.splice(1, 0, a.pop()); }
  return out;
}
export function create(kind, id, me, opt) {
  const r = rng((Math.random() * 1e9) | 0), c = { kind, id, me, ...opt, groups: [], rounds: [], groupRounds: 0, at: 0, done: false, champ: null, scorers: {}, played: [] };
  const addGroups = (gs, n) => { gs.forEach((g, gi) => { let rr = circle(shuffle(g, r)); if (n > rr.length) rr = rr.concat(rr.map((m) => m.map((x) => ({ h: x.a, a: x.h })))); rr.slice(0, n).forEach((m, i) => { (c.rounds[i] ||= []).push(...m); }); }); c.groups = gs; c.groupRounds = n; };
  if (kind === 'league') { const t = league(id).teams; addGroups([t], (t.length - 1) * 2); }
  else if (kind === 'cup') { // 32 clubs: the whole league plus the strongest from the division below (Iran), or 16 from one league
    let t = [...league(id).teams]; if (id === 'pgpl' || id === 'azd') t = [...league('pgpl').teams, ...league('azd').teams]; let n = 32; while (n > t.length) n /= 2; t.sort((x, y) => (x === me ? -1 : y === me ? 1 : team(y).rating - team(x).rating)); draw(c, shuffle(t.slice(0, n), r)); }
  else if (kind === 'acl') { const w = [...ACL.west], e = [...ACL.east]; if (!w.includes(me) && !e.includes(me)) { const L = me.split(':')[0], g = ['j1', 'kl1', 'aus'].includes(L) ? e : w; let i = g.findIndex((x) => x.split(':')[0] === L); if (i < 0) i = g.length - 1; g[i] = me; } addGroups([w, e], 8); }
  else if (kind === 'nations') { const t = [...league('nat').teams].sort((x, y) => team(y).rating - team(x).rating), gs = Array.from({ length: 6 }, () => []); for (let p = 0; p < 4; p++) shuffle(t.slice(p * 6, p * 6 + 6), r).forEach((x, i) => gs[i].push(x)); addGroups(gs, 3); }
  return c;
}
function draw(c, ids) { const m = []; for (let i = 0; i < ids.length; i += 2) m.push({ h: ids[i], a: ids[i + 1], ko: 1 }); c.rounds.push(m); }
export function table(c, gi, upto = 1e9) {
  const T = {}; c.groups[gi].forEach((t) => (T[t] = { t, p: 0, w: 0, d: 0, l: 0, f: 0, a: 0, pts: 0 }));
  c.rounds.slice(0, Math.min(c.groupRounds, upto)).forEach((R) => R.forEach((m) => { if (!m.s || !T[m.h]) return; const [x, y] = m.s, H = T[m.h], A = T[m.a]; H.p++; A.p++; H.f += x; H.a += y; A.f += y; A.a += x; if (x > y) { H.w++; A.l++; H.pts += 3; } else if (x < y) { A.w++; H.l++; A.pts += 3; } else { H.d++; A.d++; H.pts++; A.pts++; } }));
  return Object.values(T).sort((x, y) => y.pts - x.pts || (y.f - y.a) - (x.f - x.a) || y.f - x.f || team(y.t).rating - team(x.t).rating);
}
export const winner = (m) => (m.s[0] !== m.s[1] ? (m.s[0] > m.s[1] ? m.h : m.a) : m.p ? (m.p[0] > m.p[1] ? m.h : m.a) : null);
export const myMatch = (c) => (c.done ? null : (c.rounds[c.at] || []).find((m) => m.h === c.me || m.a === c.me) || null);
export function quick(m) { // score for a match nobody watches
  const d = (team(m.h).rating - team(m.a).rating) / 11 + (m.ko ? 0 : .22), P = (l) => { let k = 0, p = Math.exp(-l), s = p; const u = Math.random(); while (u > s && k < 9) { k++; p *= l / k; s += p; } return k; };
  m.s = [P(1.3 * Math.exp(d * .55)), P(1.2 * Math.exp(-d * .55))]; if (m.ko && m.s[0] === m.s[1]) { const x = 3 + Math.floor(Math.random() * 3); m.p = Math.random() < .5 + d * .08 ? [x, x - 1] : [x - 1, x]; }
}
export function advance(c) { // finish the current round and build the next
  const R = c.rounds[c.at]; if (!R) return; R.forEach((m) => { if (!m.s) quick(m); }); c.at++;
  if (c.at < c.groupRounds) return;
  if (c.kind === 'league') { c.done = true; c.champ = table(c, 0)[0].t; return; }
  let w;
  if (c.at === c.groupRounds) {
    if (c.kind === 'acl') { const [W, E] = [0, 1].map((g) => table(c, g).slice(0, 8).map((x) => x.t)), o = [[0, 7], [3, 4], [1, 6], [2, 5]]; w = [...o.flatMap(([a, b]) => [W[a], W[b]]), ...o.flatMap(([a, b]) => [E[a], E[b]])]; }
    else { const g = c.groups.map((_, i) => table(c, i)), th = g.map((x) => x[2]).sort((x, y) => y.pts - x.pts || (y.f - y.a) - (x.f - x.a) || y.f - x.f).slice(0, 4).map((x) => x.t), f = g.map((x) => x[0].t), s = g.map((x) => x[1].t); w = [f[0], th[0], s[1], s[2], f[1], th[1], f[4], s[3], f[2], th[2], f[5], s[4], f[3], th[3], s[0], s[5]]; }
  } else w = R.map(winner);
  if (w.length === 1) { c.done = true; c.champ = w[0]; return; }
  if (c.kind === 'acl' && w.length === 8 && c.at === c.groupRounds + 1) w = [w[0], w[5], w[1], w[4], w[2], w[7], w[3], w[6]]; // quarter-finals cross the regions
  draw(c, w);
}
export const isOut = (c) => !c.done && c.at >= c.groupRounds && c.kind !== 'league' && !myMatch(c);
