// Match engine. No rendering here, so it can run headless in tests.
// Pitch: x along the length (-52.5..52.5), z across (-34..34), y up. Metres and seconds.
import { FORMATIONS, rng, stylesOf } from './data.js';

export const HL = 52.5, HW = 34, GW = 3.66, GH = 2.44;
let ROLL = 3.4, WIND = null;
const G = 9.81, BR = 0.11;
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const hyp = Math.hypot;
const lerp = (a, b, t) => a + (b - a) * t;
export const angDiff = (a, b) => { let d = (a - b) % (Math.PI * 2); if (d > Math.PI) d -= Math.PI * 2; if (d < -Math.PI) d += Math.PI * 2; return d; };

// Difficulty changes the computer opponent only.
export const LEVELS = [
  { react: .62, err: 1.7, tackle: .55, speed: .9, press: .7, save: -.1 },
  { react: .42, err: 1.25, tackle: .78, speed: .96, press: .9, save: -.03 },
  { react: .28, err: 1, tackle: 1, speed: 1, press: 1, save: 0 },
  { react: .18, err: .75, tackle: 1.2, speed: 1.03, press: 1.15, save: .05 },
];

export class Match {
  /* o: { teams:[{lineup,bench,formation}x2], human:-1|0|1, mode:'team'|'player', star:idx, level, half:seconds, knockout, seed } */
  constructor(o) {
    ROLL = o.rain ? 2.7 : 3.4; WIND = o.mods && o.mods.wind ? [3.2, 1.6] : null; this.o = o; this.r = rng(o.seed ?? (Math.random() * 1e9) | 0);
    this.human = o.human; this.mode = o.mode || 'team'; this.lv = LEVELS[o.level ?? 1];
    this.halfLen = o.half || 150;
    this.t = 0; this.clock = 0; this.half = 1; this.score = [0, 0]; this.goals = [];
    this.dirs = [1, -1]; this.events = []; this.pens = null;
    this.stats = [0, 1].map(() => ({ shots: 0, on: 0, poss: 0, passes: 0, done: 0, fouls: 0, corners: 0, yellow: 0, red: 0, saves: 0 }));
    this.subsLeft = [5, 5]; this.bench = o.teams.map((t) => [...(t.bench || [])]);
    this.formation = o.teams.map((t) => t.formation || '4-3-3');
    this.mentality = [0, 0];
    this.players = [];
    for (let tm = 0; tm < 2; tm++) o.teams[tm].lineup.forEach((d, i) => this.players.push(this.mk(tm, i, d)));
    this.ball = { x: 0, y: BR, z: 0, vx: 0, vy: 0, vz: 0, curl: 0, owner: null, last: null, lastTeam: 0, rot: 0 };
    this.ctrl = this.human >= 0 ? this.team(this.human)[this.mode === 'player' ? (o.star ?? 9) : 9] : null;
    this.star = this.mode === 'player' ? this.ctrl : null;
    this.input = { x: 0, z: 0, sprint: false, acts: [] };
    this.path = []; this.pathT = -1; this.lastSwitch = 0; this.callT = 0; this.buf = null;
    this.firstKick = this.r() < .5 ? 0 : 1;
    this.mods = o.mods || {}; if (this.mods.tired) for (const p of this.players) p.stam = .4;
    if (o.start) { this.half = o.start.clock >= 45 ? 2 : 1; this.clock = o.start.clock; this.score = [...o.start.score]; }
    if (o.special === 'train') for (const p of this.players) if (p.team !== this.human && !p.gk) p.out = true;
    if (o.special === 'fk') { this.fk = { n: 0, total: o.kicks || 8, pts: 0, log: [] }; this.nextFk(); } else if (o.special === 'pens') { this.half = 2; this.clock = 90; this.startPens(); } else this.kickoff(o.special === 'train' ? this.human : this.firstKick);
  }
  nextFk() { // free-kick challenge: a new spot every time, always at the same end
    const d = 18 + this.r() * 10, a = (this.r() - .5) * 1.5; this.phase = 'dead'; this.netted = false; this.rest = { type: 'free', team: 0, x: HL - Math.cos(a) * d, z: Math.sin(a) * d, t: 0 }; this.pw = 0; this.place();
  }
  fkWatch(dt) {
    const b = this.ball; this.pw += dt; let res = null;
    if (Math.abs(b.x) > HL + BR) res = Math.abs(b.z) < GW && b.y < GH ? 1 : 0; else if (b.owner || this.pw > 3 || (this.pw > .8 && b.vx < 2)) res = 0;
    if (res !== null && !this.pdone) { const top = res && b.y > 1.55 && Math.abs(b.z) > 2.1, pts = res ? (top ? 3 : 2) : 0, F = this.fk; this.pdone = 1; this.netted = !!res; F.n++; F.pts += pts; F.log.push(pts); this.emit(res ? 'pgoal' : 'pmiss', { team: 0, pts }); this.pend = this.t + 1.8; }
    if (this.pdone && this.t > this.pend) { this.pdone = 0; if (this.fk.n >= this.fk.total) { this.phase = 'over'; this.emit('full'); } else this.nextFk(); }
  }
  mk(tm, i, d) {
    return { team: tm, i, d, gk: i === 0, x: 0, z: 0, vx: 0, vz: 0, face: 0, act: null, at: 0, dur: 0, phase: 0, stam: 1, cool: 0,
      think: 0, off: false, yellow: 0, out: false, rating: 6, goals: 0, assists: 0, run: 0, runAt: this.r() * 5, tx: 0, tz: 0, hold: false, ps: new Set(stylesOf(d)) };
  }
  team(t) { return this.players.slice(t * 11, t * 11 + 11); }
  emit(type, d) { this.events.push({ type, t: this.t, ...d }); }
  isHuman(p) { return p === this.ctrl; }
  setAct(p, a, dur, extra) { p.act = a; p.at = 0; p.dur = dur; p.ax = extra || null; }

  // ---------- restarts ----------
  slot(p, poss) {
    const f = FORMATIONS[this.formation[p.team]][p.i], d = this.dirs[p.team];
    return [f[0], f[1] * d];
  }
  kickoff(tm) {
    this.phase = 'dead'; this.rest = { type: 'kick', team: tm, x: 0, z: 0, t: 0, ready: false, cut: 0 };
    this.place();
  }
  restart(type, tm, x, z, wait = 1.3) {
    if (this.phase !== 'play') return;
    this.phase = 'dead'; this.rest = { type, team: tm, x, z, t: 0, ready: false, cut: wait };
    this.drop();
    if (type === 'corner') this.stats[tm].corners++;
    this.emit('whistle', { kind: type, team: tm });
  }
  drop() { const b = this.ball; if (b.owner) { b.owner.hold = false; b.owner = null; } b.shot = null; b.target = null; for (const p of this.players) { p.off = false; p.pend = null; } }

  // Move everyone to set positions. This happens on a camera cut.
  place() {
    const R = this.rest, b = this.ball, tm = R.team, D = this.dirs[tm];
    this.drop(); this.buf = null;
    Object.assign(b, { x: R.x, z: R.z, y: BR, vx: 0, vy: 0, vz: 0, curl: 0 });
    const bx = R.x;
    for (const p of this.players) {
      if (p.out) { p.x = 0; p.z = 60; continue; }
      const d = this.dirs[p.team], [fx, fz] = this.slot(p), mine = p.team === tm;
      let x, z;
      if (R.type === 'kick') { x = p.gk ? -HL + 1.5 : Math.min(fx * 40 * 1.05, -1.2) * 1; x = p.gk ? x : clamp(fx * 36 - 8, -45, -1.5); x *= d; z = fz * 26; if (!mine && hyp(x, z) < 9.5) x = -d * 9.8; }
      else if (R.type === 'pen') { x = p.gk ? -d * (HL - 1) : D * (HL - 19 - this.r() * 5); z = p.gk ? 0 : (p.i - 5.5) * 3.2 + (mine ? 1 : -1); if (p.gk && !mine) x = D * (HL - .3); if (p.gk && mine) x = -D * (HL - 12); if (R.shoot && !p.gk) { x = -D * 2 + p.i * .1; z = (p.i - 5.5) * 1 + (mine ? 13 : -13); } if (R.shoot && p.gk && mine) { x = D * (HL - 8); z = 24; } }
      else {
        [x, z] = this.shape(p, mine, bx, R.z); 
        if (R.type === 'corner' && !p.gk) {
          if (mine && p.i > 2 && p.i !== 1) { x = D * (HL - 5 - this.r() * 9); z = -Math.sign(R.z) * (this.r() * 11 - 6); }
          else if (!mine && p.i < 9) { x = D * (HL - 3 - this.r() * 9); z = -Math.sign(R.z) * (this.r() * 12 - 6); }
        }
        if (!mine && !p.gk) { const dd = hyp(x - bx, z - R.z), m = R.type === 'throw' ? 3 : 9.6; if (dd < m) { const gx = D * HL, a = Math.atan2(-R.z, gx - bx) + (p.i - 3) * .09; x = bx + Math.cos(a) * m; z = R.z + Math.sin(a) * m; } }
        if (R.type === 'free' && !mine && Math.abs(D * HL - bx) < 32 && !p.gk && p.i >= 5 && p.i <= 8) { // wall
          const a = Math.atan2(-R.z, D * HL - bx), k = (p.i - 6.5) * .62; x = bx + Math.cos(a) * 9.3 - Math.sin(a) * k; z = R.z + Math.sin(a) * 9.3 + Math.cos(a) * k;
        }
      }
      p.x = clamp(x, -HL, HL); p.z = clamp(z, -HW, HW); p.vx = p.vz = 0; p.act = null; p.cool = 0; p.hold = false; p.run = 0;
      p.face = Math.atan2(R.z - p.z, bx - p.x);
    }
    // taker
    const mates = this.team(tm).filter((p) => !p.out);
    let k;
    if (R.type === 'goalk') k = mates[0];
    else if (R.type === 'pen') { const L = mates.filter((p) => !p.gk).sort((a, c) => c.d.shot - a.d.shot); k = R.shoot ? L[Math.floor(this.pens.taken[tm] % L.length)] : (this.star && this.star.team === tm && !this.star.out ? this.star : L[0]); }
    else if (R.type === 'kick') k = mates.find((p) => p.i === 9) || mates[mates.length - 1];
    else if (R.type === 'throw') k = mates.filter((p) => !p.gk).sort((a, c) => hyp(a.x - bx, a.z - R.z) - hyp(c.x - bx, c.z - R.z))[0];
    else k = mates.filter((p) => !p.gk && p.i > 4).sort((a, c) => c.d.pass + c.d.shot - a.d.pass - a.d.shot)[0] || mates[1];
    R.taker = k;
    const aim = R.type === 'throw' ? -Math.sign(R.z) * Math.PI / 2 : Math.atan2(-R.z, D * HL - bx);
    const back = R.type === 'throw' ? .25 : R.type === 'pen' ? 2.6 : R.type === 'kick' ? .7 : 1.4;
    k.x = bx - Math.cos(aim) * back; k.z = R.z - Math.sin(aim) * back; k.face = aim; R.aim = aim;
    if (R.type === 'kick') { const m = mates.find((p) => p.i === 8) || mates[1]; m.x = -D * 5; m.z = 7; }
    if (R.type === 'throw') { b.y = 2; let n = 0; for (const p of mates.filter((q) => q !== k && !q.gk).sort((a, c) => hyp(a.x - bx, a.z - R.z) - hyp(c.x - bx, c.z - R.z)).slice(0, 3)) { p.x = clamp(bx + D * (n * 8 - 4), -HL + 2, HL - 2); p.z = R.z - Math.sign(R.z) * (7 + n * 3); n++; } }
    R.ready = true; R.t = 0; R.wait = R.type === 'kick' ? .7 : 1 + this.r() * .6;
    if (this.mode === 'team' && this.human === tm) this.ctrl = k;
    else if (this.mode === 'team' && this.human >= 0) this.ctrl = this.nearest(this.human, bx, R.z);
    this.emit('cut', { kind: R.type });
  }
  nearest(tm, x, z, not) {
    let best = null, bd = 1e9;
    for (const p of this.players) if (p.team === tm && !p.gk && !p.out && p !== not) { const d = hyp(p.x - x, p.z - z); if (d < bd) { bd = d; best = p; } }
    return best;
  }

  // ---------- main step ----------
  step(dt) {
    this.t += dt;
    for (const p of this.players) { if (p.act) { p.at += dt; if (p.at >= p.dur) p.act = null; } p.cool -= dt; }
    if (this.phase === 'over' || this.phase === 'break') { this.idle(dt); return; }
    if (this.phase === 'goal') {
      this.gt -= dt; this.ballPhys(dt); this.celebrate(dt);
      if (this.gt <= 0) { if (this.o.golden) { this.phase = 'over'; this.emit('full'); } else if (!this.timeUp()) this.kickoff(this.o.special === 'train' ? this.human : 1 - this.gteam); }
      return;
    }
    if (!this.pens && !this.fk && this.o.special !== 'train') this.clock += dt * 45 / this.halfLen;
    if (this.phase === 'dead') { this.dead(dt); return; }
    // play
    const b = this.ball;
    if (b.owner) this.stats[b.owner.team].poss += dt;
    this.predict(); this.humanControl(dt); this.ai(dt); this.move(dt);
    for (const p of this.players) if (p.pend && this.t >= p.pend.t) { const f = p.pend.f; p.pend = null; if (b.owner === p || p.free) f(); p.free = false; }
    if (b.owner) this.carry(dt); else { this.ballPhys(dt); if (this.phase === 'play') this.contact(dt); }
    if (this.phase === 'play' && !this.pens && !this.fk) this.bounds();
    if (this.fk) { if (this.phase === 'play') this.fkWatch(dt); return; }
    if (this.pens && this.phase === 'play') this.penWatch(dt);
    else if (this.phase === 'play') this.timeUp();
  }
  timeUp() {
    if (this.pens || this.fk || this.o.special === 'train') return false;
    const over = this.clock - this.end;
    if (over < 0) return false;
    const b = this.ball, danger = b.lastTeam >= 0 && b.x * this.dirs[b.lastTeam] > 22;
    if (over < 3 && danger && this.phase === 'play') return false;
    if (this.half === 1) { this.phase = 'break'; this.drop(); this.emit('half'); }
    else if (this.o.knockout && !this.o.golden && !this.o.start && this.half < 4 && (this.half > 2 || this.score[0] === this.score[1])) { this.half++; this.clock = this.half === 3 ? 90 : 105; this.dirs = [-this.dirs[0], -this.dirs[1]]; for (const p of this.players) p.stam = Math.min(1, p.stam + .12); this.emit('extra', { n: this.half - 2 }); this.kickoff(this.half % 2 ? this.firstKick : 1 - this.firstKick); }
    else if ((this.o.knockout || this.o.golden) && this.score[0] === this.score[1]) { this.startPens(); }
    else { this.phase = 'over'; this.drop(); this.emit('full'); }
    return true;
  }
  second() { this.half = 2; this.clock = 45; this.dirs = [-this.dirs[0], -this.dirs[1]]; for (const p of this.players) p.stam = Math.min(1, p.stam + .25); this.kickoff(1 - this.firstKick); }
  idle(dt) { for (const p of this.players) { p.vx *= .92; p.vz *= .92; p.x += p.vx * dt; p.z += p.vz * dt; } }

  dead(dt) {
    const R = this.rest, b = this.ball; R.t += dt;
    if (!R.ready) {
      this.ballPhys(dt); for (const p of this.players) { p.vx *= .96; p.vz *= .96; p.x += p.vx * dt; p.z += p.vz * dt; p.phase += hyp(p.vx, p.vz) * dt; }
      if (R.t > R.cut) this.place(); return;
    }
    const k = R.taker, hum = this.human === R.team && this.ctrl === k && (this.mode === 'team' || k === this.star);
    for (const p of this.players) if (p !== k && !p.out) { p.vx *= .8; p.vz *= .8; p.face += angDiff(Math.atan2(b.z - p.z, b.x - p.x), p.face) * .1; }
    if (R.type === 'throw') { b.x = k.x + Math.cos(k.face) * .1; b.z = k.z + Math.sin(k.face) * .1; b.y = k.d.h + .35; k.act = 'throwhold'; k.at = 0; k.dur = 9; }
    const inp = this.input;
    if (hum && !R.go) {
      if (hyp(inp.x, inp.z) > .3) { const a = Math.atan2(inp.z, inp.x); if (R.type !== 'pen') { let da = angDiff(a, k.face); const step = clamp(da, -2.4 * dt, 2.4 * dt); k.face += step; if (R.type !== 'throw') { k.x = b.x - Math.cos(k.face) * 1.4; k.z = b.z - Math.sin(k.face) * 1.4; } } R.stick = [inp.x, inp.z]; }
      const a = inp.acts.shift(); inp.acts.length = 0;
      if (a && R.t > .3) R.go = { k: a.k, p: a.p ?? .5, t: 0 };
      else if (R.t > 7) R.go = { k: R.type === 'pen' ? 'shoot' : 'pass', p: .6, t: 0 };
    } else if (!R.go) { inp.acts.length = 0; if (R.t > R.wait) R.go = { k: 'ai', p: .5, t: 0 }; }
    if (R.go) {
      R.go.t += dt;
      const d = hyp(b.x - k.x, b.z - k.z), sp = R.type === 'pen' ? 5 : 4;
      if (R.type === 'throw' || d < .75) { this.take(k, R.go, hum); return; }
      const a = Math.atan2(b.z - k.z, b.x - k.x); k.vx = Math.cos(a) * sp; k.vz = Math.sin(a) * sp; k.x += k.vx * dt; k.z += k.vz * dt; k.phase += sp * dt; k.face = R.type === 'kick' ? k.face : a;
    } else { k.vx = k.vz = 0; }
  }
  take(k, go, hum) {
    const R = this.rest, b = this.ball, D = this.dirs[k.team];
    this.phase = 'play'; b.owner = k; b.lastTeam = k.team; b.last = k; k.act = null;
    this.noOff = R.type === 'throw' || R.type === 'goalk' || R.type === 'corner';
    let kd = go.k; if (kd === 'tackle') kd = 'shoot'; if (kd === 'slide') kd = 'lob'; if (kd === 'switch' || kd === 'skill') kd = 'pass';
    const dir = hum ? k.face : null;
    if (R.type === 'pen') {
      let z, y, pw;
      if (hum) { const s = R.stick || [0, 0]; z = clamp(s[1] * 3.5, -3.4, 3.4); pw = go.p; y = .3 + pw * 1.7 + (pw > .92 ? 1 : 0); if (Math.abs(z) < .3) z = 0; z += (this.r() - .5) * .7; }
      else { z = (this.r() < .5 ? -1 : 1) * (1.6 + this.r() * 1.7) + (this.r() - .5) * .8 * (100 - k.d.shot) / 20; y = .3 + this.r() * 1.7; pw = .5 + this.r() * .4; }
      this.strike(k, D * HL, y, z, 20 + pw * 9, 0, true); this.penT = 0; return;
    }
    if (kd === 'ai' || (!hum && go.k !== 'x')) { this.aiRestart(k, R); return; }
    if (R.type === 'throw') return this.pass(k, go.p, dir, 'throw');
    if (R.type === 'corner' && kd !== 'pass') return this.pass(k, go.p, dir, 'cross');
    if (kd === 'shoot' && R.type === 'free') return this.shoot(k, go.p, this.input.z || (R.stick && R.stick[1]) || 0, true);
    if (R.type === 'goalk' && kd === 'shoot') kd = 'lob';
    if (R.type === 'kick') kd = 'pass';
    this.pass(k, go.p, dir, kd === 'lob' ? 'lob' : kd === 'through' ? 'through' : 'pass');
  }
  aiRestart(k, R) {
    const D = this.dirs[k.team], dg = hyp(D * HL - k.x, k.z);
    if (R.type === 'corner') return this.pass(k, .6, null, 'cross');
    if (R.type === 'free' && dg < 29) return this.shoot(k, .6, (this.r() - .5) * 2, true);
    if (R.type === 'throw') { const o = this.options(k, 22); return o[0] ? this.kickTo(k, o[0].p, 'throw') : this.pass(k, .4, k.face, 'throw'); }
    const o = this.options(k, R.type === 'goalk' ? 45 : 32);
    if (R.type === 'goalk' && (this.r() < .45 || !o[0])) { const m = this.team(k.team).filter((p) => p.i > 5 && !p.out); return this.kickTo(k, m[Math.floor(this.r() * m.length)], 'lob'); }
    if (o[0]) this.kickTo(k, o[0].p, o[0].d > 30 ? 'lob' : 'pass'); else this.pass(k, .5, k.face, 'pass');
  }

  // ---------- kicks ----------
  release(p, vx, vy, vz, curl = 0) {
    const b = this.ball; b.owner = null; p.hold = false; p.cool = .38;
    Object.assign(b, { vx, vy, vz, curl, last: p, lastTeam: p.team }); b.shot = null; b.target = null;
    this.pathT = -1; this.emit('kick', { v: hyp(vx, vy, vz) });
  }
  // speed so that a rolling ball arrives at distance d with speed va
  static rollV(d, va) { return Math.sqrt(va * va + 2 * ROLL * d); }
  lead(p, m, kind) { // where to put the ball for a moving team-mate
    const d0 = hyp(m.x - p.x, m.z - p.z), D = this.dirs[p.team];
    let T = kind === 'lob' || kind === 'cross' ? clamp(d0 / 16, .9, 2.3) : d0 / 14;
    let x = m.x + m.vx * T * .75, z = m.z + m.vz * T * .75;
    if (kind === 'through') { x += D * clamp(5 + d0 * .22, 6, 13); z = lerp(z, z * .8, .5); }
    return [clamp(x, -HL + 1.5, HL - 1.5), clamp(z, -HW + 1.5, HW - 1.5)];
  }
  kickTo(p, m, kind, err = 1) {
    const b = this.ball, [x, z] = this.lead(p, m, kind);
    const e = (105 - p.d.pass) / 100 * err * (p.ps.has('inc') ? (kind === 'through' ? .45 : .8) : 1) * (kind === 'pass' ? .09 : .13), press = this.pressure(p) * .03;
    this.markOff(p); this.stats[p.team].passes++;
    let dx = x - b.x, dz = z - b.z, d = Math.max(1, hyp(dx, dz)), a = Math.atan2(dz, dx) + (this.r() - .5) * 2 * (e + press);
    d *= 1 + (this.r() - .5) * e * 1.4;
    const c = Math.cos(a), s = Math.sin(a);
    if (kind === 'pass' || kind === 'through') { const v = Math.min(27, Match.rollV(d, kind === 'through' ? 5 : 8.2)); this.release(p, c * v, 0, s * v); }
    else if (kind === 'throw') { const T = clamp(d / 13, .45, 1.3), v = d / T; b.y = 2; this.release(p, c * v, G * T / 2 - 1.6 / T, s * v); }
    else { const T = kind === 'cross' ? clamp(d / 19, .8, 1.7) : clamp(d / 17, .9, 2.6), v = d / T, y1 = kind === 'cross' ? 1.75 : .4; this.release(p, c * v, G * T / 2 + y1 / T, s * v); }
    b.target = m; b.pass = p.team; m.recv = this.t; m.run = 0;
    this.setAct(p, kind === 'throw' ? 'throw' : 'pass', .42);
    if (this.mode === 'team' && p.team === this.human && !m.gk) { this.ctrl = m; this.lastSwitch = this.t; }
  }
  // human pass: pick the team-mate that best fits the stick direction
  pass(p, pow, dir, kind) {
    const a = dir ?? p.face, D = this.dirs[p.team]; let best = null, bs = -1e9;
    if (kind === 'lob' && Math.abs(p.z) > 14 && p.x * D > 24) kind = 'cross';
    if (kind === 'cross') { // into the box
      for (const m of this.team(p.team)) { if (m === p || m.out || m.gk) continue; const gx = Math.abs(D * HL - m.x); if (gx > 20 || Math.abs(m.z) > 14) continue; const s = -Math.abs(gx - 9) - Math.abs(m.z - Math.sign(p.z) * (6 - pow * 14)) * .8 + this.r() * 4; if (s > bs) { bs = s; best = m; } }
      if (best) return this.kickTo(p, best, 'cross');
      if (dir === null) { this.markOff(p); const b = this.ball, dx = D * (HL - 9) - b.x, dz = -b.z, T = 1.3; this.release(p, dx / T, G * T / 2 + 1.5 / T, dz / T); this.setAct(p, 'pass', .4); return; }
      kind = 'lob';
    }
    const want = kind === 'lob' ? 16 + pow * 34 : kind === 'throw' ? 6 + pow * 14 : 7 + pow * 30, line = this.offLine(p.team);
    for (const m of this.team(p.team)) {
      if (m === p || m.out) continue;
      const dx = m.x - p.x, dz = m.z - p.z, d = hyp(dx, dz), da = Math.abs(angDiff(Math.atan2(dz, dx), a));
      if (da > 1.05 || d < 2.5) continue;
      let s = -da * 26 - Math.abs(d - want) * .55 + Math.min(this.lane(p, m), 4) * 1.2;
      if (m.gk) s -= 14; if (m.x * D > line + .4 && !this.noOff) s -= 14; if (kind === 'through') s += clamp(dx * D * .35, -5, 8);
      if (s > bs) { bs = s; best = m; }
    }
    if (best) return this.kickTo(p, best, kind);
    this.markOff(p); this.stats[p.team].passes++;
    const c = Math.cos(a), s = Math.sin(a), d = want;
    if (kind === 'lob') { const T = clamp(d / 17, .9, 2.4); this.release(p, c * d / T, G * T / 2, s * d / T); }
    else if (kind === 'throw') { this.ball.y = 2; this.release(p, c * 9, 2.5, s * 9); }
    else { const v = Match.rollV(d * .8, 2); this.release(p, c * v, 0, s * v); }
    this.setAct(p, kind === 'throw' ? 'throw' : 'pass', .42);
  }
  strike(p, x, y, z, v, curl, on) {
    const b = this.ball, dx = x - b.x, dz = z - b.z, d = hyp(dx, dz), T = d / v;
    const ux = dx / d, uz = dz / d; // curl = sideways acceleration, cancelled at the target
    const by = Math.max(b.y, BR);
    this.release(p, ux * v + uz * curl * T / 2, (y - by + .5 * G * T * T) / T, uz * v - ux * curl * T / 2, 0);
    b.cx = -uz * curl; b.cz = ux * curl; b.curl = T;
    b.shot = { p, team: p.team, t: this.t, d, head: by > 1.2, on: Math.abs(z) < GW && y < GH && y > 0 };
    this.stats[p.team].shots++; if (b.shot.on) this.stats[p.team].on++;
    p.rating += .1; this.setAct(p, this.ball.y > 1.2 ? 'head' : 'shoot', .5); this.emit('shot', { p, on: b.shot.on });
  }
  chip(p) { const D = this.dirs[p.team], b = this.ball, dx = D * HL - b.x, d = hyp(dx, b.z); this.markOff(p); this.strike(p, D * HL, 1.3 + this.gauss() * .7, clamp(this.gauss() * (.5 + d * .05), -4, 4), d / clamp(.75 + d * .02, .85, 1.5), 0); }
  shoot(p, pow, aim, free, fin) {
    const D = this.dirs[p.team], b = this.ball, dx = D * HL - b.x, dg = hyp(dx, b.z), mine = p.team === this.human;
    const gk = this.players[(1 - p.team) * 11];
    let z = Math.abs(aim) > .25 ? clamp(aim * 1.3, -1, 1) * 3.05 : (gk.z > .15 ? -1 : gk.z < -.15 ? 1 : (this.r() < .5 ? -1 : 1)) * (1.4 + this.r() * 1.3);
    const front = Math.abs(angDiff(p.face, Math.atan2(-b.z, dx)));
    const spread = ((108 - p.d.shot) / 100) * (1.7 + dg / 5) * (1 + this.pressure(p) * .35 + (front > 1 ? .7 : 0)) * (free ? (p.ps.has('dead') ? .55 : .75) : 1) * (fin && p.ps.has('fin') ? .65 : 1) * (mine ? (pow > .42 && pow < .7 ? .62 : .95) : this.lv.err);
    if (fin && Math.abs(aim) <= .25) z = -Math.sign(b.z || 1) * 2.9;
    z += this.gauss() * spread * (fin ? .62 : 1); let y = clamp(.25 + pow * 1.5, .2, 2.9) + Math.abs(this.gauss()) * spread * .55; if (pow > .88) y += (pow - .85) * 9 * (.5 + this.r());
    if (free) y = Math.max(y, 1.1 + this.r() * .9);
    let v = (17 + pow * 9 + p.d.shot * .07) * (free ? .92 : fin ? .8 : p.ps.has('pow') ? 1.1 : 1);
    if (free && dg > 14) while (v > 14.5) { const T = dg / v, t = 9.4 / v; if ((y / T + .5 * G * T) * t - .5 * G * t * t > 1.95) break; v -= .4; } // clear the wall
    const curl = fin ? Math.sign(z || 1) * 8 * D : dg > 15 ? Math.sign(z || 1) * (free ? 9 : 4) * D : 0;
    if (this.fk) this.noOff = true; this.markOff(p); this.strike(p, D * HL, y, z, v, curl); if (free && b.shot) b.shot.free = true;
  }
  get end() { return [0, 45, 90, 105, 120][this.half]; }
  gauss() { return (this.r() + this.r() + this.r() - 1.5) / .75; }
  clear(p) { const D = this.dirs[p.team], T = 1.7, a = (this.r() - .5) * 1.1, b = this.ball; this.markOff(p); this.release(p, D * Math.cos(a) * 24, G * T / 2, Math.sin(a) * 24 + Math.sign(p.z) * 3); this.setAct(p, b.y > 1.2 ? 'head' : 'shoot', .45); }
  offLine(tm) { // deepest legal x (in attack direction) for team tm
    const D = this.dirs[tm]; let a = -1e9, c = -1e9;
    for (const p of this.players) if (p.team !== tm && !p.out) { const x = p.x * D; if (x > a) { c = a; a = x; } else if (x > c) c = x; }
    return Math.max(c, this.ball.x * D, 0);
  }
  markOff(p) { const l = this.offLine(p.team), D = this.dirs[p.team]; for (const m of this.players) m.off = !this.noOff && !this.mods.norules && m.team === p.team && m !== p && m.x * D > l + .25; this.noOff = false; }
  pressure(p) { let s = 0; for (const q of this.players) if (q.team !== p.team && !q.out) { const d = hyp(q.x - p.x, q.z - p.z); if (d < 3.2) s += (3.2 - d) / 3.2; } return s; }
  lane(p, m) { // clearance of the pass lane
    const dx = m.x - p.x, dz = m.z - p.z, L = dx * dx + dz * dz; let best = 9;
    for (const q of this.players) { if (q.team === p.team || q.out) continue; const t = clamp(((q.x - p.x) * dx + (q.z - p.z) * dz) / L, 0, 1.05); if (t < .06) continue; const d = hyp(p.x + dx * t - q.x, p.z + dz * t - q.z) / (.45 + t * .75); if (d < best) best = d; }
    return best;
  }
  options(p, max = 34) {
    const D = this.dirs[p.team], line = this.offLine(p.team), out = [];
    for (const m of this.team(p.team)) {
      if (m === p || m.out) continue; const d = hyp(m.x - p.x, m.z - p.z);
      if (d < 4 || d > max || (!this.noOff && m.x * D > line + .1)) continue;
      const l = this.lane(p, m), prog = (m.x - p.x) * D, open = this.space(m);
      if (l < 1.5) continue;
      let s = Math.min(l, 4) * 2.4 + Math.min(open, 7) * 1.1 + prog * .3 - Math.abs(d - 14) * .12 + this.r() * 3;
      if (m.gk) s -= 13; if (m.x * D > 28 && Math.abs(m.z) < 18) s += 5; if (m === this.star && this.callT > 0) s += 16;
      out.push({ p: m, s, d, l, prog });
    }
    return out.sort((a, c) => c.s - a.s);
  }
  space(m) { let b = 99; for (const q of this.players) if (q.team !== m.team && !q.out) b = Math.min(b, hyp(q.x - m.x, q.z - m.z)); return b; }

  // ---------- human ----------
  humanControl(dt) {
    if (this.human < 0) return;
    const b = this.ball, inp = this.input; this.callT -= dt;
    if (this.mode === 'team') {
      if (b.owner && b.owner.team === this.human) this.ctrl = b.owner;
      else if (this.ctrl.out || this.ctrl.gk || (this.t - this.lastSwitch > 1.1 && !(b.target && b.target === this.ctrl))) {
        const T = b.owner ? [b.owner.x, b.owner.z] : this.at(.6), n = this.nearest(this.human, T[0], T[1]);
        const dn = n && hyp(n.x - T[0], n.z - T[1]), dc = hyp(this.ctrl.x - T[0], this.ctrl.z - T[1]);
        if (n && n !== this.ctrl && (this.ctrl.gk || this.ctrl.out || (dc > 9 && dn < dc * .55))) { this.ctrl = n; this.lastSwitch = this.t; }
      }
    } else this.ctrl = this.star.out ? null : this.star;
    const p = this.ctrl; if (!p) { inp.acts.length = 0; return; }
    let a;
    while ((a = inp.acts.shift())) {
      if (b.owner === p) this.onBall(p, a);
      else {
        const loose = !b.owner, opp = b.owner && b.owner.team !== p.team;
        if (loose && hyp(b.x - p.x, b.z - p.z) < 14 && ['shoot', 'pass', 'lob', 'through'].includes(a.k)) this.buf = { a, t: this.t, p };
        else if (b.owner && !opp) { if (a.k === 'pass' || a.k === 'through') { this.callT = 2; this.emit('call'); } }
        else if (a.k === 'pass' || a.k === 'switch') { if (this.mode === 'team') { const n = this.team(this.human).filter((q) => !q.gk && !q.out && q !== p).sort((c, d) => hyp(c.x - b.x, c.z - b.z) - hyp(d.x - b.x, d.z - b.z))[0]; if (n) { this.ctrl = n; this.lastSwitch = this.t + .8; } } return; }
        else if (a.k === 'shoot') this.tackle(p, false);
        else if (a.k === 'lob') this.tackle(p, true);
        else if (a.k === 'through') this.pressT = this.t + 2.5;
      }
    }
  }
  onBall(p, a) {
    if (p.pend) return; const inp = this.input, m = hyp(inp.x, inp.z) > .25, dir = m ? Math.atan2(inp.z, inp.x) : null, b = this.ball;
    if (p.hold && a.k !== 'pass') a.k = 'lob';
    if (a.k === 'skill') { this.skill(p, m ? angDiff(dir, p.face) : null, dir); return; }
    if (a.k === 'knock') { if (!p.hold && hyp(p.vx, p.vz) > 3) { const d = m ? dir : p.face, v = Match.rollV(6 + p.d.pace * .035, 5.5); this.release(p, Math.cos(d) * v, 0, Math.sin(d) * v); b.target = p; b.pass = -1; p.cool = .22; p.boost = this.t + 1.3; this.setAct(p, 'pass', .3); } return; }
    const go = () => { if (a.k === 'shoot') this.shoot(p, a.p, inp.z, false, a.f); else if (a.k === 'lob' && a.f && HL - p.x * this.dirs[p.team] < 32) this.chip(p); else { this.pass(p, a.p, dir, a.k === 'lob' ? 'lob' : a.k === 'through' ? 'through' : 'pass'); if (a.k === 'pass' && this.mode === 'team' && !p.gk && Math.cos(dir ?? p.face) * this.dirs[p.team] > -.2 && p.i > 0) { p.run = 1.7; p.rz = p.z * .85; p.runAt = 3; } } };
    if (a.k === 'shoot') { this.setAct(p, 'shoot', .5); p.pend = { t: this.t + .09, f: go }; } else go();
  }

  skill(p, rel, dir) { // null = stand-still feint, forward = step-over and burst, side = ball roll, back = drag-back or roulette
    if (this.t - (p.skT || -9) < .85 || p.hold) return; p.skT = this.t; p.stam = Math.max(0, p.stam - .012);
    const sp = hyp(p.vx, p.vz), A = rel === null ? 0 : Math.abs(rel); let k = 'step', dur = .46;
    if (rel === null) { p.boost = this.t + .5; }
    else if (A < .75) { p.boost = this.t + .95; }
    else if (A < 2.3) { k = 'roll'; dur = .4; const s = Math.sign(rel), f = p.face; p.vx = Math.cos(f) * sp * .55 - Math.sin(f) * s * 4.6; p.vz = Math.sin(f) * sp * .55 + Math.cos(f) * s * 4.6; }
    else if (sp > 5.4) { k = 'roul'; dur = .56; p.boost = this.t + .9; }
    else { k = 'drag'; dur = .42; p.face = dir; p.vx = Math.cos(dir) * 3.6; p.vz = Math.sin(dir) * 3.6; p.boost = this.t + .7; }
    p.safe = this.t + .2 + p.d.drib * .0036 + (k === 'roul' ? .1 : 0) + (p.ps.has('tec') ? .1 : 0); this.setAct(p, 'skill', dur, { k, s: rel === null ? 1 : Math.sign(rel) || 1 }); this.emit('skill', { p, k });
    for (const q of this.players) if (q.team !== p.team && !q.gk && !q.out && hyp(q.x - p.x, q.z - p.z) < 2.3 && this.r() < .3 + (p.d.drib - q.d.def) / 90) { q.slow = this.t + .65; q.cool = Math.max(q.cool, .6); }
  }

  // ---------- defending ----------
  tackle(p, slide) {
    if (p.act && p.act !== 'pass') return; if (p.cool > 0 && !slide) return;
    const b = this.ball, a = Math.atan2(b.z - p.z, b.x - p.x), d = hyp(b.x - p.x, b.z - p.z);
    if (slide) { if (p.gk) return; this.setAct(p, 'slide', .95); p.face = d < 7 ? a : p.face; const v = 8.6; p.vx = Math.cos(p.face) * v; p.vz = Math.sin(p.face) * v; p.slid = false; p.cool = 1; }
    else { this.setAct(p, 'tackle', .34); p.cool = .55; if (d < 2.3) { p.vx += Math.cos(a) * 2; p.vz += Math.sin(a) * 2; } if (d < 1.55 && b.owner && b.owner.team !== p.team) this.duel(p, b.owner, false); }
  }
  duel(p, o, slide) {
    if (o.hold || (o.safe || 0) > this.t) { p.cool = .8; return; }
    const behind = Math.cos(angDiff(Math.atan2(p.z - o.z, p.x - o.x), o.face)) < -.35, me = p.team === this.human;
    let win = .42 + (p.d.def - o.d.drib) / 110 + (p.d.phys - o.d.phys) / 260 + (slide ? (p.ps.has('sld') ? .28 : .16) : 0) + (p.ps.has('int') ? .07 : 0) - (o.ps.has('tec') ? .09 : 0) - (behind ? .24 : 0) + (hyp(o.vx, o.vz) > 7 ? .06 : 0);
    if (!me && this.human >= 0) win *= this.lv.tackle; else if (me && this.isHuman(p)) win += p.jk ? .16 : .06;
    if (this.r() < clamp(win, .08, .85)) {
      const b = this.ball, a = p.face + (this.r() - .5) * 1.6; b.owner = null; b.last = p; b.lastTeam = p.team; b.target = null; b.vx = Math.cos(a) * (3 + this.r() * 3); b.vz = Math.sin(a) * (3 + this.r() * 3); b.vy = 0;
      o.cool = .7; p.cool = .05; p.rating += .12; if (slide) { this.setAct(o, 'fall', 1); o.cool = 1.1; } this.emit('tackle', { p }); this.pathT = -1; return true;
    }
    const foul = this.mods.norules ? 0 : (slide ? .42 : .07) + (behind ? .26 : 0);
    if (this.r() < foul) { this.foul(p, o, slide, behind); return; }
    p.cool = .75; p.vx *= .3; p.vz *= .3;
  }
  foul(p, o, slide, behind) {
    const D = this.dirs[o.team], x = o.x, z = o.z, box = x * D > HL - 16.5 && Math.abs(z) < 20.15;
    this.stats[p.team].fouls++; this.setAct(o, 'fall', 1.6); p.rating -= .25;
    let card = null; const c = this.r();
    if (slide && behind && c < .12) card = 'red'; else if (c < (slide ? .4 : .13)) card = 'yellow';
    if (card === 'yellow' && ++p.yellow === 2) card = 'red';
    if (card) { this.stats[p.team][card]++; if (card === 'red') { p.out = true; p.rating -= 1.5; } }
    this.restart(box ? 'pen' : 'free', o.team, box ? D * (HL - 11) : clamp(x, -HL + 6, HL - 6), box ? 0 : clamp(z, -HW + 1, HW - 1), card ? 2.4 : 1.8);
    this.emit('foul', { p, o, card, pen: box });
  }

  // ---------- AI ----------
  predict() { // where the loose ball will be
    if (this.ball.owner || this.t - this.pathT < .1) return; this.pathT = this.t; const b = { ...this.ball }; this.path = [];
    for (let i = 0; i < 36; i++) { for (let k = 0; k < 2; k++) this.phys(b, .05); this.path.push([b.x, b.z, b.y]); }
  }
  at(t) { const b = this.ball; if (b.owner || !this.path.length) return [b.x, b.z, b.y]; return this.path[clamp(Math.round(t * 10) - 1, 0, 35)]; }
  vmax(p, sprint) {
    const b = this.ball, k = p.team !== this.human && this.human >= 0 ? this.lv.speed : 1;
    let v = sprint ? 6.1 + p.d.pace * .034 : 5.1 + p.d.pace * .012; v *= .86 + .14 * p.stam; if (b.owner === p) v *= sprint ? .87 + p.d.drib * .0005 + (p.ps.has('rap') ? .05 : 0) : .9; if (p.boost > this.t) v += .75; if (p.slow > this.t) v *= .52; return v * k;
  }
  eta(p) { const v = this.vmax(p, true); for (let i = 0; i < this.path.length; i++) { const q = this.path[i]; if (q[2] > 1.9) continue; if (hyp(q[0] - p.x, q[1] - p.z) - .7 <= v * (i + 1) * .1 * .92) return [(i + 1) * .1, q]; } const q = this.path[this.path.length - 1] || [this.ball.x, this.ball.z]; return [4 + hyp(q[0] - p.x, q[1] - p.z) / v, q]; }
  shape(p, poss, bx, bz) {
    const D = this.dirs[p.team], [fx, fz] = this.slot(p), X = bx * D, mt = this.mentality[p.team], m = mt * 4; let x, z;
    if (p.gk) { const gx = -HL, dx = X - gx, dist = hyp(dx, bz), out = clamp(dist * .085, .7, X > 0 ? 9 : 4.2); return [(gx + dx / dist * out) * D, bz / dist * out * .9]; }
    if (poss) { x = fx * 33 + X * .62 + 9 + m; z = fz * (30 + mt * 1.2) + bz * .18; if (p.i < 5) x = Math.min(x, 14 + m); }
    else { x = fx * 29 + X * .64 - 7 + m * .6; z = fz * 21 + bz * .42; x = Math.max(x, -HL + 7); if (p.i < 5) x = Math.min(x, X - 5 > -40 ? Math.max(X - 5, -38) : -42); }
    return [clamp(x, -HL + 4, HL - 5) * D, clamp(z, -HW + 2, HW - 2)];
  }
  ai(dt) {
    const b = this.ball, own = b.owner, pteam = own ? own.team : b.target ? b.target.team : b.lastTeam;
    this.chase = [null, null];
    if (!own) for (let t = 0; t < 2; t++) {
      let bt = 1e9; for (const p of this.players) { if (p.team !== t || p.out || p.act === 'fall' || p.act === 'slide') continue; const e = this.eta(p); let v = e[0] - (p === b.target ? .55 : 0); if (b.target && t !== b.target.team && this.t - b.target.recv < .32) { p.q = [p.x + p.vx * .3, p.z + p.vz * .3]; v += .3; if (v < bt) { bt = v; this.chase[t] = p; } continue; } if (p.gk) { const q = e[1]; if (!(q[0] * -this.dirs[t] > HL - 15 && Math.abs(q[1]) < 18) || b.shot) continue; } if (v < bt) { bt = v; this.chase[t] = p; p.q = e[1]; } }
    }
    for (const p of this.players) {
      if (p.out) { p.tx = p.x; p.tz = Math.sign(p.z || 1) * 44; p.spr = false; continue; }
      const D = this.dirs[p.team], poss = p.team === pteam, isH = this.isHuman(p);
      if (own === p) { if (!isH) this.aiBall(p, dt); else if (p.gk && (p.holdT = (p.holdT || 0) + dt) > 6) { p.holdT = 0; this.aiKeeper(p); } continue; }
      p.holdT = 0;
      let [x, z] = this.shape(p, poss, b.x, b.z), spr = false;
      if (p.gk) {
        if (this.keeper(p)) continue;
        if (this.chase[p.team] === p) { const o = this.chase[1 - p.team]; if (!o || this.eta(p)[0] < this.eta(o)[0] - .05) { x = p.q[0]; z = p.q[1]; spr = true; } }
        else if (own && own.team !== p.team) { const dx = own.x + D * HL * 1, dd = hyp(own.x + D * HL, own.z); if (dd < 17 && this.nearDef(own, p.team) > 4) { x = own.x - D * 1.2 * -1; z = own.z * .95; x = lerp(p.x, own.x, .6); spr = true; } }
      } else if (this.chase[p.team] === p) { [x, z] = p.q; spr = true; if (hyp(x - p.x, z - p.z) < 1.2) { x = b.x; z = b.z; } }
      else if (own && !poss) {
        const list = this.pressers(p.team, own), hum = p.team === this.human, k = list.indexOf(p);
        const gx = -D * HL, a = Math.atan2(-own.z, gx - own.x);
        if (k === 0 || (k === 1 && hum && this.pressT > this.t)) {
          const d = hyp(own.x - p.x, own.z - p.z), g = d > 3 ? 1.4 : .5; x = own.x + own.vx * .25 + Math.cos(a) * g; z = own.z + own.vz * .25 + Math.sin(a) * g; spr = d > 2.2;
          const agg = hum ? 1 : this.human >= 0 ? this.lv.press : 1; p.think -= dt * agg;
          if (!isH && d < 1.5 && p.think < 0 && p.cool < 0 && !own.hold) { p.think = .45 + this.r() * .6; this.tackle(p, false); if (this.phase !== 'play') return; }
          else if (!isH && d > 1.6 && d < 3 && p.think < -.6 && this.r() < .0025 * agg) { this.tackle(p, true); }
        } else if (k === 1) { x = own.x + Math.cos(a) * 5.5; z = own.z + Math.sin(a) * 5.5; spr = true; }
        else { // mark the nearest dangerous opponent, goal side
          let m = null, md = 11; for (const q of this.players) if (q.team !== p.team && !q.gk && !q.out && q !== own) { const d = hyp(q.x - x, q.z - z); if (d < md && !(q.mk && q.mk !== p && q.mkT === this.t)) { md = d; m = q; } }
          if (m) { m.mk = p; m.mkT = this.t; const w = clamp((-(m.x * D) - 5) / 25, .25, .85), a2 = Math.atan2(-m.z, gx - m.x); x = lerp(x, m.x + Math.cos(a2) * 1.8, w); z = lerp(z, m.z + Math.sin(a2) * 1.8, w); spr = hyp(x - p.x, z - p.z) > 6; }
        }
      } else if (poss) {
        const line = this.offLine(p.team);
        p.runAt -= dt;
        if ((p.i >= 5 || p.run > 0) && own) {
          const d = hyp(own.x - p.x, own.z - p.z);
          if (p.run <= 0 && p.runAt < 0 && d < 34 && own.x * D > -25) { p.run = 1.3 + this.r() * 1.3; p.runAt = 2.5 + this.r() * 5; p.rz = p.z * (.5 + this.r() * .5); }
          if (p.run > 0) { p.run -= dt; x = p.x + D * 12; z = p.rz; spr = true; }
          else if (d < 24 && p.i < 9 && p.i > 4) { const a = Math.atan2(p.z - own.z, p.x - own.x); x = lerp(x, own.x + Math.cos(a) * 12, .35); z = lerp(z, own.z + Math.sin(a) * 12, .35); }
          // slide out of cover shadows
          if (d < 26 && this.lane(own, p) < 1.3) z += Math.sign(p.z - own.z || 1) * 4;
          if ((p.i === 1 || p.i === 4) && p.run <= 0) { /* defenders only finish their one-two */ }
          else if (own.x * D > 30 && p.i >= 8) { x = D * (HL - 8 - (p.i - 8) * 3); z = [-5, 0, 6][p.i - 8]; spr = hyp(x - p.x, z - p.z) > 4; }
        }
        if ((p.i === 1 || p.i === 4) && own && p.run <= 0 && own.x * D > -8 && own.z * p.z > 0 && Math.abs(own.z) > 9 && own !== p && this.mentality[p.team] > -2) { x = clamp(own.x * D + 7, -20, 40) * D; z = Math.sign(own.z) * (HW - 4); spr = own.x * D > p.x * D - 2; } // overlapping full-back
        x = Math.min(x * D, line - .4) * D; z = clamp(z, -HW + 1.5, HW - 1.5);
      }
      if (this.star === p && poss) { p.gx = x; p.gz = z; }
      p.tx = x; p.tz = z; p.spr = spr;
    }
  }
  nearDef(o, tm) { let m = 99; for (const q of this.players) if (q.team === tm && !q.gk && !q.out) m = Math.min(m, hyp(q.x - o.x, q.z - o.z)); return m; }
  pressers(tm, own) {
    if (this.prT === this.t && this.prTm === tm) return this.pr;
    const D = this.dirs[tm], c = this.isHuman ? this.ctrl : null;
    this.pr = this.players.filter((p) => p.team === tm && !p.gk && !p.out && p.act !== 'fall').sort((a, e) => this.cost(a, own, D) - this.cost(e, own, D)).slice(0, 2);
    this.prT = this.t; this.prTm = tm; return this.pr;
  }
  cost(p, o, D) { return hyp(p.x - o.x, p.z - o.z) + (p.x * D > o.x * D ? 5 : 0); }
  aiKeeper(p) {
    const o = this.options(p, 40).filter((q) => q.l > 1.6); p.hold = false;
    if (o[0] && this.r() < .7) this.kickTo(p, o[0].p, o[0].d > 26 ? 'lob' : 'pass'); else { const m = this.team(p.team).filter((q) => q.i > 4 && !q.out); this.kickTo(p, m[Math.floor(this.r() * m.length)], 'lob'); }
  }
  aiBall(p, dt) {
    const D = this.dirs[p.team], b = this.ball, opp = p.team !== this.human && this.human >= 0; p.think -= dt;
    if (p.gk) { p.tx = p.x; p.tz = p.z; if (p.think < 0) { if (!p.gw) { p.gw = 1; p.think = p.hold ? 1.5 : .5; return; } p.gw = 0; this.aiKeeper(p); } return; }
    const dx = HL - p.x * D, dg = hyp(dx, p.z), pr = this.pressure(p);
    if (p.think < 0) {
      p.think = (opp ? this.lv.react : .3) * (.6 + this.r() * .8);
      const ang = Math.atan2(GW * 2 * dx, dx * dx + p.z * p.z - GW * GW), open = Math.abs(ang);
      let xg = clamp(open * 1.15 * (1 - dg / 42), 0, .9) * (.6 + p.d.shot / 200);
      let block = 0; for (const q of this.players) if (q.team !== p.team && !q.gk && !q.out) { const t = (q.x - p.x) * D / Math.max(1, dx); if (t > 0 && t < .8) { const zz = lerp(p.z, 0, t); if (Math.abs(q.z - zz) < .9) block++; } }
      xg /= 1 + block * .8;
      if (dg < 27 && (xg > .17 || this.r() < xg * 3 || (dg < 23 && Math.abs(p.z) < 14 && this.r() < .16) || (dg < 12 && this.r() < .7))) { this.setAct(p, 'shoot', .5); p.pend = { t: this.t + .1, f: () => this.shoot(p, .35 + this.r() * .4, 0, false) }; return; }
      if (dx < 13 && Math.abs(p.z) > 8) { const c = this.team(p.team).filter((q) => q !== p && !q.out && !q.gk && HL - q.x * D > 6 && HL - q.x * D < 19 && Math.abs(q.z) < 11 && this.lane(p, q) > 1.25)[0]; if (c && this.r() < .55) { this.kickTo(p, c, 'pass', opp ? this.lv.err : 1); return; } }
      const wide = Math.abs(p.z) > 15 && dx < 22; if (wide && this.r() < .55 && this.team(p.team).some((m) => m !== p && !m.out && HL - m.x * D < 18 && Math.abs(m.z) < 12)) { this.pass(p, .5, null, 'cross'); return; }
      const o = this.options(p, 36), best = o[0], fwd = this.free(p, D);
      const run = this.team(p.team).find((m) => m.run > 0 && m !== p && !m.out && (m.x - p.x) * D > 2 && hyp(m.x - p.x, m.z - p.z) < 26 && m.x * D < this.offLine(p.team) + .2 && this.lane(p, m) > 1.2);
      if (run && this.r() < .24 && this.lane(p, run) > 1.6) { this.kickTo(p, run, 'through', opp ? this.lv.err : 1); return; }
      let keep = 12 + fwd * 1.3 - pr * 9 + (dx < 30 ? 2 : 0) + p.d.drib * .04;
      if (best && best.s > keep) { this.kickTo(p, best.p, best.d > 28 || (best.l < 1.5 && best.d > 18) ? 'lob' : 'pass', opp ? this.lv.err : 1); return; }
      if (pr > 1 && p.x * D < -25 && !best) { this.clear(p); return; }
      if (pr > .5 && this.r() < (p.d.drib - 52) / 190 && this.t - (p.skT || -9) > 2.6) { const g = Math.atan2(-p.z * .4, D * 10) + (this.r() < .5 ? -1 : 1) * (this.r() < .5 ? .3 : 1.2); this.skill(p, angDiff(g, p.face), g); return; }
      // choose a dribble heading
      const goal = Math.atan2(-p.z * (dx < 32 ? 1 : .25), D * Math.max(dx, 4)); let ba = goal, bs = -1e9;
      for (let i = -5; i <= 5; i++) { const a = goal + i * .33, X = p.x + Math.cos(a) * 6, Z = p.z + Math.sin(a) * 6; let s = -Math.abs(i) * 1.1; for (const q of this.players) if (q.team !== p.team && !q.out) { const d = hyp(q.x + q.vx * .3 - X, q.z + q.vz * .3 - Z), d2 = hyp(q.x - p.x - Math.cos(a) * 2.5, q.z - p.z - Math.sin(a) * 2.5); s -= Math.max(0, 5 - d) * 1.3 + Math.max(0, 3 - d2) * 2; } if (Math.abs(Z) > HW - 1.5 || Math.abs(X) > HL - 1) s -= 14; if (s > bs) { bs = s; ba = a; } }
      p.da = ba; p.ds = fwd > 6 && p.stam > .3;
    }
    const a = p.da ?? (D > 0 ? 0 : Math.PI); p.tx = p.x + Math.cos(a) * 9; p.tz = p.z + Math.sin(a) * 9; p.spr = !!p.ds;
  }
  free(p, D) { let m = 14; for (const q of this.players) if (q.team !== p.team && !q.gk && !q.out && (q.x - p.x) * D > -.5) m = Math.min(m, hyp(q.x - p.x, (q.z - p.z) * 1.3)); return m; }

  // ---------- keeper ----------
  keeper(p) {
    const b = this.ball, D = this.dirs[p.team], s = b.shot;
    if (!s || s.team === p.team || b.owner) { p.sv = null; return p.act === 'dive'; }
    if (p.sv !== s) { // plan the save once per shot
      p.sv = s; const vx = b.vx * -D; if (vx < 3) { s.skip = true; return false; }
      const T = Math.max(.05, (b.x + D * HL - D * 0) * D / vx * 1), dT = Math.max(.05, Math.abs(p.x - b.x) / vx);
      const q = { ...b }; for (let t = 0; t < dT; t += 1 / 60) this.phys(q, 1 / 60, true);
      const pen = this.rest && this.rest.type === 'pen' && this.t - this.penStart() < 3;
      const react = (p.ps.has('stop') ? .27 : .3) - p.d.gk * .0014 + this.r() * .07 + (s.free ? .3 : 0); let dz = q.z - p.z;
      let reach = .85 + Math.max(0, dT - react) * (4.1 + p.d.gk * .022) + this.gauss() * .22; reach = Math.min(reach, this.fk ? 2.15 : s.free ? 2.75 : 3.3); if (Math.abs(dz) > 1.7 && q.y > 1.4) reach -= .25 + this.r() * .4;
      if (this.human >= 0 && p.team !== this.human) reach *= 1 + this.lv.save; if (p.ps.has('far')) reach += .15;
      if (pen) { let g = this.r() < .4 ? 0 : (this.r() < .5 ? -1 : 1); if (this.human === p.team && this.mode === 'team' && Math.abs(this.input.z) > .3) g = Math.sign(this.input.z); const right = g === 0 ? Math.abs(dz) < .9 : Math.sign(dz) === g; s.save = right && Math.abs(dz) < 2.9 && this.r() < .45 + p.d.gk * .003; if (!right) dz = g * 2; }
      else s.save = Math.abs(dz) < reach && q.y < 2.55 - Math.max(0, Math.abs(dz) - 2.2) * .5 && this.r() < (this.fk ? .72 + this.lv.save * 1.2 : .97);
      s.hit = { t: this.t + dT, z: q.z, y: q.y, dz }; s.start = this.t + Math.min(react, dT * .5);
      const far = clamp(dz, -3, 3); s.go = s.save ? dz : far * .8;
    }
    if (s.skip) return false;
    if (this.t > s.start && !s.dv) { s.dv = 1; if (Math.abs(s.go) > .75 || s.hit.y > 2) this.setAct(p, 'dive', 1.25, { side: Math.sign(s.go) || 1, len: Math.min(1, Math.abs(s.go) / 2.4), y: s.hit.y, T: Math.max(.16, s.hit.t - this.t) }); else this.setAct(p, 'catch', .7, { y: s.hit.y }); p.dvz = (s.go - Math.sign(s.go) * Math.min(1.1, Math.abs(s.go) * .75)) / Math.max(.16, s.hit.t - this.t); }
    if (s.dv && this.t < s.hit.t) { p.z += p.dvz * dt60; p.vx = p.vz = 0; p.face = D > 0 ? 0 : Math.PI; }
    p.tx = p.x; p.tz = p.z;
    if (this.t >= s.hit.t - .02 && s.save && !s.done && Math.abs(b.x - p.x) < 2.2) {
      s.done = true; const v = hyp(b.vx, b.vz), hold = Math.abs(s.hit.dz) < 1.5 ? v < 27 && this.r() < .75 : this.r() < .22;
      if (s.on) this.stats[p.team].saves++; p.rating += .35; this.emit('save', { p, hold });
      b.shot = null; b.last = p; b.lastTeam = p.team; p.cool = .5;
      if (hold && !this.pens && !pen60(this)) { b.owner = p; p.hold = true; p.think = 1.2; p.gw = 0; } else { const side = Math.sign(s.hit.dz) || 1; b.vx = D * (2 + this.r() * 5) * (this.r() < .3 + Math.abs(s.hit.dz) * .16 ? -1 : 1); b.vz = side * (4 + this.r() * 6); b.vy = 1 + this.r() * 3; b.curl = 0; p.cool = .9; }
      this.pathT = -1;
    }
    return true;
  }
  penStart() { return this.t - (this.penT ?? 9); }

  // ---------- movement ----------
  move(dt) {
    if (this.penT !== undefined) this.penT += dt;
    const b = this.ball;
    for (const p of this.players) {
      let dvx, dvz, acc = 13 + p.d.pace * .05; const h = this.isHuman(p), own = b.owner === p;
      if (p.act === 'slide') { if (p.at > .55) { p.vx *= .9; p.vz *= .9; } p.x += p.vx * dt; p.z += p.vz * dt; if (!p.slid) this.slideHit(p); if (this.phase !== 'play') return; continue; }
      if (p.act === 'fall' || (p.act === 'dive')) { p.vx *= .9; p.vz *= .9; p.x += p.vx * dt; p.z += p.vz * dt; continue; }
      const assist = h && hyp(this.input.x, this.input.z) < .15 && !own && !b.owner && this.chase[p.team] === p;
      if (h && !assist && !(p.gk && !own)) {
        const I = this.input, m = Math.min(1, hyp(I.x, I.z)), spr = this.input.sprint && m > .3 && p.stam > .05, v = p.hold ? 3 : this.vmax(p, spr) * (m > .12 ? Math.max(.45, m) : 0); const a = Math.atan2(I.z, I.x); dvx = Math.cos(a) * v; dvz = Math.sin(a) * v; p.spr = spr && m > .3;
        if (!own && !b.owner && this.chase[p.team] === p && m > .15) { // light steering help towards a loose ball
          const q = p.q, c = Math.atan2(q[1] - p.z, q[0] - p.x), df = angDiff(c, a); if (Math.abs(df) < .7) { dvx = Math.cos(a + df * .6) * v; dvz = Math.sin(a + df * .6) * v; } }
        if (I.jockey && b.owner && b.owner.team !== p.team && !p.gk) { const o = b.owner, gx = -this.dirs[p.team] * HL, g = Math.atan2(-o.z, gx - o.x), X = o.x + o.vx * .22 + Math.cos(g) * 1.75, Z = o.z + o.vz * .22 + Math.sin(g) * 1.75, ex = X - p.x, ez = Z - p.z, e = hyp(ex, ez), sv = Math.min(e > 5 ? this.vmax(p, true) : 6.2, e * 4); dvx = (e ? ex / e * sv : 0) * .8 + dvx * .3; dvz = (e ? ez / e * sv : 0) * .8 + dvz * .3; p.jk = e < 6; acc *= 1.25; } else p.jk = false;
      } else {
        const dx = p.tx - p.x, dz = p.tz - p.z, d = hyp(dx, dz); let v = this.vmax(p, p.spr && p.stam > .12); if (!p.spr) v *= clamp(d / 7, .35, 1); if (d < .25) v = 0; else if (d < 1.4 && !own) v = Math.min(v, d * 4.5);
        dvx = d ? dx / d * v : 0; dvz = d ? dz / d * v : 0;
      }
      if (own) acc *= p.spr ? .5 + p.d.drib * .003 : .8 + p.d.drib * .004;
      const ax = dvx - p.vx, az = dvz - p.vz, al = hyp(ax, az), mx = acc * dt; if (al > mx) { p.vx += ax / al * mx; p.vz += az / al * mx; } else { p.vx = dvx; p.vz = dvz; }
      p.x += p.vx * dt; p.z += p.vz * dt; const sp = hyp(p.vx, p.vz); p.phase += sp * dt;
      p.stam = clamp(p.stam + (sp > 7 ? -.011 * (1.35 - p.d.phys * .005) : sp < 4 ? .006 : -.0008) * dt * 150 / this.halfLen, 0, 1);
      const jog = (h && p.jk && !own) || !own && !h && this.phase === 'play' && sp > .4 && sp < 5.4 && this.chase && this.chase[p.team] !== p && hyp(b.x - p.x, b.z - p.z) < 32;
      const want = jog ? Math.atan2(b.z - p.z, b.x - p.x) : sp > 1.4 || own ? (sp > .5 ? Math.atan2(p.vz, p.vx) : p.face) : Math.atan2(b.z - p.z, b.x - p.x);
      p.face += angDiff(want, p.face) * Math.min(1, dt * (own ? 14 : 9));
      p.x = clamp(p.x, -HL - 2, HL + 2); if (!p.out) p.z = clamp(p.z, -HW - 2, HW + 2);
    }
    // keep bodies apart
    for (let i = 0; i < 22; i++) for (let j = i + 1; j < 22; j++) { const a = this.players[i], c = this.players[j]; if (a.out || c.out) continue; const dx = c.x - a.x, dz = c.z - a.z, d = hyp(dx, dz); if (d < .72 && d > 1e-4) { const k = (.72 - d) / d / 2; const wa = a.team !== c.team ? clamp(.5 + (c.d.phys - a.d.phys) / 90, .2, .8) : .5; a.x -= dx * k * 2 * wa; a.z -= dz * k * 2 * wa; c.x += dx * k * 2 * (1 - wa); c.z += dz * k * 2 * (1 - wa); } if (d < .95 && a.team !== c.team && b.owner && (b.owner === a || b.owner === c)) { const o = b.owner, q = o === a ? c : a; if (!(o.safe > this.t)) { const m = Math.exp(-dt * clamp(.55 + (q.d.phys - o.d.phys) / 40, .1, 1.6)); o.vx *= m; o.vz *= m; } } }
  }
  slideHit(p) {
    const b = this.ball, d = hyp(b.x - (p.x + Math.cos(p.face) * .7), b.z - (p.z + Math.sin(p.face) * .7)); if (d > 1 || b.y > .7) return; p.slid = true;
    if (b.owner) { if (b.owner.team !== p.team) this.duel(p, b.owner, true); } else { b.last = p; b.lastTeam = p.team; b.shot = null; b.target = null; b.vx = Math.cos(p.face) * 9; b.vz = Math.sin(p.face) * 9; this.pathT = -1; }
  }
  carry(dt) {
    const b = this.ball, p = b.owner, sp = hyp(p.vx, p.vz); let d, y = BR;
    if (p.hold) { d = .32; y = 1.15; } else { const loose = clamp((sp - 5.6) / 3, 0, 1) * (1.35 - p.d.drib * .008); d = .4 + sp * .035 + loose * .35 + (Math.sin(p.phase * 1.55) + 1) * (.012 * sp + loose * .5); if (p.act === 'skill' && p.ax && p.ax.k === 'roll') d = .45; }
    const x = p.x + Math.cos(p.face) * d, z = p.z + Math.sin(p.face) * d, k = Math.min(1, dt * 22);
    const ox = b.x, oz = b.z; b.x += (x - b.x) * k; b.z += (z - b.z) * k; b.y += (y - b.y) * k; b.vx = p.vx; b.vz = p.vz; b.vy = 0; b.rot += hyp(b.x - ox, b.z - oz) / BR; b.last = p; b.lastTeam = p.team; b.shot = null;
    if (!p.hold && sp > 5.8 && !(p.safe > this.t)) for (const q of this.players) if (q.team !== p.team && !q.out && !q.gk && q.cool <= 0 && !q.act && hyp(q.x - b.x, q.z - b.z) < .62 && hyp(q.x - b.x, q.z - b.z) < d && this.r() < dt * (q.team !== this.human && this.human >= 0 ? 4.2 * this.lv.tackle : 4.2) * (1.5 - p.d.drib / 110) * (q.ps.has('int') ? 1.5 : 1)) { b.owner = null; b.last = q; b.lastTeam = q.team; b.target = null; b.vx = q.vx * .4 + Math.cos(q.face) * 4; b.vz = q.vz * .4 + Math.sin(q.face) * 4; p.cool = .55; q.cool = .06; q.rating += .08; this.pathT = -1; this.setAct(q, 'tackle', .3); this.emit('tackle', { p: q }); break; }
  }
  phys(b, dt, noPost) {
    if (b.curl > 0) { b.vx += b.cx * dt; b.vz += b.cz * dt; b.curl -= dt; }
    if (b.y > BR + .01 || b.vy > .3) { b.vy -= G * dt; if (WIND) { b.vx += WIND[0] * dt; b.vz += WIND[1] * dt; } } else { const v = hyp(b.vx, b.vz), k = v > 0 ? Math.max(0, v - ROLL * dt) / v : 0; b.vx *= k; b.vz *= k; b.vy = 0; b.y = BR; }
    b.x += b.vx * dt; b.y += b.vy * dt; b.z += b.vz * dt;
    if (b.y < BR) { b.y = BR; if (b.vy < -1.2) { b.vy *= -.56; b.vx *= .8; b.vz *= .8; } else b.vy = 0; b.curl = 0; }
  }
  ballPhys(dt) {
    const b = this.ball, px = b.x; this.phys(b, dt); b.rot += hyp(b.vx, b.vz) * dt / BR;
    const s = Math.sign(b.x);
    if (Math.abs(px) < HL && Math.abs(b.x) >= HL) { // woodwork
      const post = Math.abs(Math.abs(b.z) - GW) < .15 && b.y < GH + .1, bar = Math.abs(b.y - GH) < .15 && Math.abs(b.z) < GW + .1;
      if (post || bar) { b.x = s * (HL - .02); b.vx *= -.62; if (post) b.vz += (this.r() - .5) * 6; else b.vy = (this.r() - .7) * 5; b.curl = 0; b.shot = null; this.pathT = -1; this.emit('post'); return; }
    }
    if (Math.abs(b.x) > HL && Math.abs(b.z) < GW + .3 && b.y < GH + .2 && (this.phase === 'goal' || this.netted)) { // net
      if (Math.abs(b.x) > HL + 1.75) { b.x = s * (HL + 1.75); b.vx *= -.08; b.vz *= .3; } if (Math.abs(b.z) > GW - .15) { b.z = Math.sign(b.z) * (GW - .15); b.vz *= -.1; } if (b.y > GH - .2) { b.y = GH - .2; b.vy = Math.min(0, b.vy); }
    }
  }
  contact() {
    const b = this.ball, v = hyp(b.vx, b.vz); let best = null, bd = 1e9;
    for (const p of this.players) {
      if (p.out || p.cool > 0 || p.act === 'fall' || p.act === 'slide' || p.act === 'dive') continue; if (p.gk && b.shot && b.shot.team !== p.team) continue; if (this.pens) continue;
      const d = hyp(p.x - b.x, p.z - b.z), r = p === b.target || this.isHuman(p) ? 1.2 : b.target && p.team !== b.target.team ? (v > 9 ? .5 : .7) + (p.ps.has('int') ? .2 : 0) : .85, top = p.gk ? 2.7 : 2.35;
      if (d < r && b.y < top && d < bd) { bd = d; best = p; }
    }
    if (!best) return; const p = best;
    if (b.shot && p.team === b.shot.team) return; if (b.shot && (bd > .55 || b.y > 1.9 || this.r() > .72)) { p.cool = .25; return; }
    if (b.shot) { this.emit('block', { p }); b.shot = null; b.vx *= -.25; b.vz = (this.r() - .5) * 12; b.vy = this.r() * 4; b.last = p; b.lastTeam = p.team; p.cool = .4; b.curl = 0; b.target = null; this.pathT = -1; return; }
    if (p.off) { this.offside(p); return; }
    const D = this.dirs[p.team], buf = this.buf && this.buf.p === p && this.t - this.buf.t < 1.1 ? this.buf.a : null; if (buf) this.buf = null;
    const dg = hyp(HL - p.x * D, p.z), cross = b.target === p;
    if (b.y > 1.25 && !p.gk) { // header
      const high = this.players.find((q) => q.team !== p.team && !q.out && !q.gk && hyp(q.x - p.x, q.z - p.z) < 1.3);
      if (high && this.r() * (p.d.phys + p.d.h * 40) * (p.ps.has('air') ? 1.35 : 1) < this.r() * (high.d.phys + high.d.h * 40) * (high.ps.has('air') ? 1.25 : .9)) { p.cool = .5; return; }
      this.took(p, cross);
      const act = buf ? buf.k : this.isHuman(p) ? null : dg < 17 && Math.abs(p.z) < 13 ? 'shoot' : p.x * D < -20 ? 'clear' : 'pass';
      if (act === 'shoot') { b.owner = p; p.face = Math.atan2(-p.z, D * HL - p.x); const z = (this.isHuman(p) && Math.abs(this.input.z) > .25 ? Math.sign(this.input.z) : this.r() < .5 ? -1 : 1) * 2.4 + this.gauss() * (.5 + dg * .12) * (1.5 - p.d.shot / 130); this.strike(p, D * HL, .3 + this.r() * 1.9 + Math.max(0, this.gauss()) * .5, z, 13 + this.r() * 5, 0); this.setAct(p, 'head', .5); return; }
      if (act === 'clear') { b.owner = p; this.clear(p); return; }
      if (act) { const o = this.options(p, 18); if (o[0]) { b.owner = p; this.kickTo(p, o[0].p, 'throw'); this.setAct(p, 'head', .5); return; } }
      if (b.y > 1.7) { b.vx *= .3; b.vz *= .3; b.vy = 1; p.cool = .35; b.last = p; b.lastTeam = p.team; this.setAct(p, 'head', .45); this.pathT = -1; return; }
    }
    // first touch
    if (!p.gk && v > 13 && this.r() < (v - 14) * .022 * (1.35 - p.d.drib / 120) * (cross ? .5 : 1.5)) { b.vx = b.vx * .25 + (this.r() - .5) * 5; b.vz = b.vz * .25 + (this.r() - .5) * 5; b.last = p; b.lastTeam = p.team; b.target = null; p.cool = .3; this.pathT = -1; return; }
    this.took(p, cross); if (this.isHuman(p) && hyp(this.input.x, this.input.z) > .3) p.face = Math.atan2(this.input.z, this.input.x); if (b.y > .85 && !p.gk) this.setAct(p, 'chest', .38); b.owner = p; b.curl = 0; b.shot = null; p.think = p.gk ? -1 : .12 + this.r() * .2; p.gw = 0; p.da = undefined; p.run = 0;
    if (p.gk) p.hold = p.x * -D > HL - 16.5 && Math.abs(p.z) < 20 && b.lastTeamKick !== p.team;
    b.target = null; this.emit('touch');
    if (buf) { p.face = buf.k === 'shoot' ? Math.atan2(-p.z, D * HL - p.x) : p.face; this.onBall(p, buf); }
  }
  took(p, cross) { const b = this.ball; if (b.last && b.last !== p && b.last.team === p.team && b.pass === p.team) { this.stats[p.team].done++; p.from = b.last; b.last.rating += .02; } else if (b.last && b.last.team !== p.team) { p.from = null; p.rating += .05; } b.pass = -1; for (const q of this.players) q.off = false; if (this.mode === 'team' && p.team === this.human && !p.gk) { this.ctrl = p; this.lastSwitch = this.t; } }
  offside(p) { this.emit('offside', { p }); this.restart('free', 1 - p.team, p.x, clamp(p.z, -HW + 1, HW - 1), 1.6); }

  // ---------- goals and lines ----------
  bounds() {
    const b = this.ball; if (Math.abs(b.x) > HL + BR) {
      const s = Math.sign(b.x), att = this.dirs[0] === s ? 0 : 1;
      if (Math.abs(b.z) < GW && b.y < GH) return this.goal(att);
      const off = b.lastTeam === att; if (b.shot) this.emit('miss', { p: b.shot.p, near: Math.abs(b.z) < 6 && b.y < 4 });
      if (off) this.restart('goalk', 1 - att, s * (HL - 5.5), Math.sign(b.z || 1) * 5); else this.restart('corner', att, s * (HL - .3), Math.sign(b.z || 1) * (HW - .3));
    } else if (Math.abs(b.z) > HW + BR) this.restart('throw', 1 - b.lastTeam, clamp(b.x, -HL + 1, HL - 1), Math.sign(b.z) * HW, 1);
  }
  goal(tm) {
    const b = this.ball; let p = b.shot ? b.shot.p : b.last, own = p.team !== tm; if (own && b.shot === null && this.lastShooter) own = p.team !== tm;
    let pts = 1; if (!own && b.shot) { if (this.mods.far2 && b.shot.d > 18) pts = 2; if (this.mods.head2 && b.shot.head) pts = 2; }
    this.score[tm] += pts; p.rating += own ? -1 : 1; if (!own) p.goals++;
    const as = !own && p.from && p.from !== p && p.from.team === tm ? p.from : null; if (as) { as.assists++; as.rating += .6; }
    this.goals.push({ team: tm, p, own, as, min: Math.min(Math.ceil(this.clock), this.end), pts }); this.drop();
    this.phase = 'goal'; this.gteam = tm; this.gt = 6.2; this.scorer = own ? null : p; this.ct = 0; this.emit('goal', { team: tm, p, own, as, pts });
  }
  celebrate(dt) {
    this.ct += dt; const s = this.scorer; for (const p of this.players) {
      if (p.out) continue; let tx = p.x, tz = p.z, v = 0;
      if (s && p === s) { tx = this.dirs[p.team] * (HL - 5); tz = Math.sign(p.z || 1) * (HW - 5); v = 6.5; } else if (s && p.team === s.team && !p.gk) { const a = p.i * .63; tx = s.x + Math.cos(a) * 1.7; tz = s.z + Math.sin(a) * 1.7; v = 6; }
      const dx = tx - p.x, dz = tz - p.z, d = hyp(dx, dz); if (d < .4) v = 0; p.vx += ((d ? dx / d * v : 0) - p.vx) * .1; p.vz += ((d ? dz / d * v : 0) - p.vz) * .1; p.x += p.vx * dt; p.z += p.vz * dt; p.phase += hyp(p.vx, p.vz) * dt; if (hyp(p.vx, p.vz) > 1) p.face += angDiff(Math.atan2(p.vz, p.vx), p.face) * .15;
      if (v === 0 && s && p.team === s.team && !p.act) this.setAct(p, 'cheer', 2 + p.i * .1); else if (p === s && this.ct > .4 && !p.act) this.setAct(p, d > 2 && p.d.look % 3 ? 'plane' : p.d.look % 2 ? 'knees' : 'cheer', d > 2 ? .6 : 3);
    }
  }

  // ---------- shoot-out ----------
  startPens() { this.drop(); this.pens = { s: [0, 0], taken: [0, 0], log: [[], []], turn: this.r() < .5 ? 0 : 1 }; this.dirs = [1, -1]; this.emit('pens'); this.nextPen(); }
  nextPen() {
    const P = this.pens, tm = P.turn; this.dirs = tm === 0 ? [1, -1] : [-1, 1]; // always at the same end
    this.phase = 'dead'; this.netted = false; this.rest = { type: 'pen', team: tm, x: HL - 11, z: 0, t: 0, shoot: true }; this.pw = 0; this.place();
  }
  penWatch(dt) {
    const b = this.ball; this.pw = (this.pw || 0) + dt; let res = null;
    if (Math.abs(b.x) > HL + BR && !this.netted) res = Math.abs(b.z) < GW && b.y < GH ? 1 : 0; else if (this.pw > 1.4 && (b.x < HL - 1 || hyp(b.vx, b.vz) < 2 || !b.shot)) res = 0; else if (this.pw > 3) res = 0;
    if (res !== null && !this.pdone) { const P = this.pens, tm = P.turn; this.pdone = 1; this.netted = res === 1; P.taken[tm]++; P.s[tm] += res; P.log[tm].push(res); this.emit(res ? 'pgoal' : 'pmiss', { team: tm }); this.pend = this.t + 1.7; }
    if (this.pdone && this.t > this.pend) {
      this.pdone = 0; this.pw = 0; const P = this.pens, [a, c] = P.s, [ta, tc] = P.taken; const la = Math.max(0, 5 - ta), lc = Math.max(0, 5 - tc);
      if ((ta >= 5 && tc >= 5) ? (ta === tc && a !== c) : (a > c + lc || c > a + la)) { this.phase = 'over'; this.emit('full'); return; } P.turn = 1 - P.turn; this.nextPen();
    }
  }
  winner() { const s = this.score; if (s[0] !== s[1]) return s[0] > s[1] ? 0 : 1; if (this.pens) return this.pens.s[0] > this.pens.s[1] ? 0 : 1; return -1; }
  sub(tm, i, j) { if (!this.subsLeft[tm]) return false; const p = this.players[tm * 11 + i], n = this.bench[tm][j]; if (!n || p.out) return false; this.bench[tm].splice(j, 1); this.subsLeft[tm]--; Object.assign(p, { d: n, ps: new Set(stylesOf(n)), stam: 1, yellow: 0, rating: 6, goals: 0, assists: 0, from: null }); this.emit('sub', { p }); return true; }
}
const dt60 = 1 / 60;
const pen60 = (m) => m.rest && m.rest.type === 'pen' && (m.penT ?? 9) < 2;
