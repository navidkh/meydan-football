import { Match } from '../web/js/sim.js';
import { lineup, allTeams } from '../web/js/data.js';
const N = +process.argv[2] || 30, T = allTeams(); const S = {}; let bad = 0, res = [0, 0, 0], pens = 0, kinds = {};
const t0 = Date.now(); let steps = 0;
for (let n = 0; n < N; n++) {
  const a = T[(n * 7) % T.length], b = T[(n * 13 + 5) % T.length], human = n % 3 === 0 ? 0 : -1;
  const m = new Match({ teams: [{ lineup: lineup(a.id) }, { lineup: lineup(b.id, '4-4-2'), formation: '4-4-2' }], human, mode: n % 2 ? 'team' : 'player', level: n % 4, half: 150, knockout: n % 2 === 0, seed: n + 1 });
  let i = 0;
  for (; i < 60 * 900 && m.phase !== 'over'; i++) {
    if (human >= 0) { m.input.x = Math.sin(i / 90); m.input.z = Math.cos(i / 70); m.input.sprint = i % 300 < 100; if (i % 47 === 0) m.input.acts.push({ k: ['pass', 'shoot', 'lob', 'through', 'skill'][Math.floor(m.r() * 5)], p: m.r() }); }
    if (m.phase === 'break') m.second(); m.step(1 / 60); steps++;
    for (const p of m.players) if (!isFinite(p.x + p.z + p.vx + p.face)) { bad++; console.log('NaN', n, i); i = 1e9; break; } if (!isFinite(m.ball.x + m.ball.y + m.ball.z)) { bad++; console.log('NaN ball', n, i, m.phase); break; }
    for (const e of m.events) kinds[e.type + (e.kind && e.type === 'whistle' ? ':' + e.kind : '')] = (kinds[e.type + (e.kind && e.type === 'whistle' ? ':' + e.kind : '')] || 0) + 1; m.events.length = 0;
  }
  if (m.phase !== 'over') { bad++; console.log('did not finish', n, m.phase, m.clock); }
  if (m.pens) pens++; if (human < 0) { for (const k in m.stats[0]) S[k] = (S[k] || 0) + m.stats[0][k] + m.stats[1][k]; S.g = (S.g || 0) + m.score[0] + m.score[1]; S.n = (S.n || 0) + 1; }
}
for (const k in S) if (k !== 'n') S[k] = +(S[k] / S.n).toFixed(1); console.log('per computer match', S); console.log(kinds, 'pens', pens, 'bad', bad, 'us/step', ((Date.now() - t0) * 1000 / steps).toFixed(0)); process.exit(bad ? 1 : 0);
