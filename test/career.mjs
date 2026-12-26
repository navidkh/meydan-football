import * as K from '../web/js/career.js'; import { squad, team, league, lineup } from '../web/js/data.js';
const ok = (v, m) => { if (!v) { console.error('FAIL', m); process.exit(1); } }; let max = 0;
for (const [type, club, nat, short] of [['manager', 'pgpl:Persepolis'], ['manager', 'cha:Wrexham', null, true], ['manager', 'mls:Inter Miami', null, true], ['player', 'azd:Saipa', 'nat:Iran', true], ['player', 'epl:Arsenal', 'wcn:Brazil'], ['player', 'swe:Hammarby', 'nat:Japan', true]]) {
  const c = K.start({ type, club, nat, short, me: type === 'player' ? K.newPlayer({ num: 99, pos: 'F', name: 'Test Player', skin: 2, hair: 1, hairc: 0 }) : null });
  for (let s = 0; s < 6; s++) {
    K.apply(c); let n = 0, m; while ((m = K.next(c)) && n++ < 120) { ok(m.m.h === c.club || m.m.a === c.club, 'my match'); if (type === 'player') { while (c.pts) { const b = c.pts; K.spend(c, ['shot', 'pace', 'drib', 'pass', 'phys'][n % 5]); if (b === c.pts) break; } ok(squad(c.club).some((p) => p.en === 'Test Player'), 'me in squad'); } else if (n % 9 === 0) { const x = K.market(c, c.lid, '').find((y) => !K.canBuy(c, y)); if (x) ok(K.buy(c, x.t, x.p.num), 'buy'); K.sell(c, c.sq.at(-1).num); } K.finish(c, null); ok(lineup(c.club).length === 11, 'lineup'); if (c.sacked) c.sacked = false; }
    ok(n > 10 && n < 80, 'matches ' + n); ok(c.lg.done && c.cup.done && (!c.cont || c.cont.done), 'all finished'); max = Math.max(max, JSON.stringify(c).length); const S = K.seasonEnd(c); if (s === 0 || s === 5) console.log(type, c.season, team(c.club).en, 'matches', n, 'pos', S.pos, S.won.join() || '-', S.move, type === 'player' ? 'ovr ' + c.me.ovr + ' goals ' + S.st.g : 'budget ' + c.budget + ' trust ' + Math.round(c.trust) + ' rating ' + team(c.club).rating, 'boot', S.boot[0].g);
    if (S.nat) { K.natStart(c); K.apply(c); let k = 0; while (K.next(c) && k++ < 12) K.finish(c, null); ok(c.natc.done, 'nat done'); K.natEnd(c); } if (s === 2 && c.jobs[0]) K.move(c, c.jobs[0]); if (c.sacked) K.move(c, K.jobs(c)[0]); K.seasonStart(c); ok(league(c.lid).teams, 'league');
  } K.apply(null);
}
console.log('career ok, save size', max);
