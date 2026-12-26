import * as C from '../web/js/comp.js'; import { allTeams, lineup, LEAGUES } from '../web/js/data.js';
const ok = (v, m) => { if (!v) { console.error('FAIL', m); process.exit(1); } };
for (const t of allTeams()) for (const f of ['4-3-3', '3-5-2', '5-3-2']) ok(new Set(lineup(t.id, f)).size === 11 && lineup(t.id, f).every((p) => p && p.en && p.ovr), t.id + f);
for (const [k, id, me] of [...LEAGUES.filter((l) => !l.hidden && !l.cupOnly).flatMap((l) => [['league', l.id, l.teams[0]], ['cup', l.id, l.teams.at(-1)]]), ['acl', 'pgpl', 'pgpl:Persepolis'], ['nations', 'nat', 'nat:Iran'], ['ucl', 'x', 'epl:Arsenal'], ['ucl', 'x', 'swe:Malmö FF'], ['world', 'x', 'nat:Iran'], ['world', 'x', 'nat:China']]) {
  const c = C.create(k, id, me, {}); ok(C.myMatch(c), k + id + ' no match'); let n = 0; while (!c.done && n++ < 60) { for (const m of c.rounds[c.at]) ok(m.h && m.a && m.h !== m.a, 'pairing'); C.advance(c); } ok(c.done && c.champ, k + id);
  if (k === 'league') ok(C.table(c, 0).every((r) => r.p === (c.groups[0].length - 1) * 2), 'games played');
}
console.log('competitions ok');
