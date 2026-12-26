// Everything 3D: players, ball, pitch, stadium, cameras. Reads a frame, never changes the match.
import * as T from '../vendor/three.min.js';
import { HL, HW, GW, GH, angDiff } from './sim.js';

const lerp = (a, b, t) => a + (b - a) * t, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), PI = Math.PI;
const SKIN = ['#f0c8a0', '#e0ac7e', '#c98f62', '#a9714a', '#7d4f33', '#5a3825'];
const HAIR = ['#14100d', '#1e1712', '#2c2018', '#3f2b1c', '#6b4a2c'];
const BONES = ['hips', 'spine', 'chest', 'head', 'lUA', 'lFA', 'rUA', 'rFA', 'lTh', 'lSh', 'lFt', 'rTh', 'rSh', 'rFt'];
const PAR = [-1, 0, 1, 2, 2, 4, 2, 6, 0, 8, 9, 0, 11, 12];
// model faces +x; z is sideways (left = -z), y up; rest pose arms down
const REST = [[0, .95, 0], [0, .12, 0], [0, .2, 0], [0, .3, 0], [0, .2, -.185], [0, -.28, 0], [0, .2, .185], [0, -.28, 0], [0, -.03, -.095], [0, -.43, 0], [0, -.42, 0], [0, -.03, .095], [0, -.43, 0], [0, -.42, 0]];

let GEO = null;
function geometry() {
  if (GEO) return GEO;
  const pos = [], uv = [], si = [], sw = [], idx = [], W = []; REST.forEach((r, i) => { const p = PAR[i] < 0 ? [0, 0, 0] : W[PAR[i]]; W.push([p[0] + r[0], p[1] + r[1], p[2] + r[2]]); });
  // rings: [y, rx, rz, boneA, boneB, weightB, v] ; region gives the texture cell [u0,v0,u1,v1]
  const tube = (cx, cz, rings, cell, seg = 12, cap = 3) => {
    const base = pos.length / 3;
    rings.forEach(([y, rx, rz, a, b, w, ox = 0, oz = 0], k) => { for (let i = 0; i <= seg; i++) { const t = i / seg * PI * 2; pos.push(cx + ox + Math.cos(t) * rx, y, cz + oz + Math.sin(t) * rz); const v = 1 - (k / (rings.length - 1)); uv.push(lerp(cell[2], cell[0], i / seg), lerp(cell[1], cell[3], v)); si.push(a, b, 0, 0); sw.push(1 - w, w, 0, 0); } });
    const n = seg + 1; for (let k = 0; k < rings.length - 1; k++) for (let i = 0; i < seg; i++) { const p = base + k * n + i, q = p + n; idx.push(p, p + 1, q, q, p + 1, q + 1); }
    for (const e of [0, rings.length - 1]) { if (!(cap & (e ? 2 : 1))) continue; const [y, , , a, b, w, ox = 0, oz = 0] = rings[e], c = pos.length / 3; pos.push(cx + ox, y, cz + oz); uv.push((cell[0] + cell[2]) / 2, e ? cell[1] : cell[3]); si.push(a, b, 0, 0); sw.push(1 - w, w, 0, 0); for (let i = 0; i < seg; i++) { const p = base + e * n + i; e ? idx.push(p, p + 1, c) : idx.push(p + 1, p, c); } }
  };
  const m = .01, SH = [0, .5 + m, 1, 1], SKN = [.02, .02, .1, .1], SHO = [.15, .02, .23, .1], SOC = [.28, .02, .36, .22], BOO = [.41, .02, .47, .1], SLV = [.53, .02, .61, .2], HAI = [.66, .02, .72, .1];
  // shirt, top to bottom
  tube(0, 0, [[1.545, .05, .065, 2, 3, .3], [1.525, .085, .12, 2, 2, 0], [1.49, .108, .185, 2, 2, 0], [1.42, .122, .2, 2, 2, 0], [1.3, .125, .185, 2, 1, .2], [1.17, .112, .163, 1, 2, .3], [1.06, .108, .158, 1, 0, .5], [.95, .118, .172, 0, 0, 0], [.89, .124, .18, 0, 0, 0]], SH, 20, 0);
  // neck
  tube(0, 0, [[1.64, .052, .052, 3, 3, 0], [1.52, .058, .066, 2, 3, .3]], SKN, 10, 0);
  // shorts
  tube(0, 0, [[.97, .108, .16, 0, 0, 0], [.88, .118, .17, 0, 0, 0], [.81, .112, .155, 0, 0, 0], [.77, .07, .09, 0, 0, 0]], [.15, .06, .23, .1], 16, 2);
  for (const [s, U, L, F, A, B] of [[-1, 8, 9, 10, 4, 5], [1, 11, 12, 13, 6, 7]]) {
    const z = s * .095, az = s * .185;
    tube(0, z, [[.93, .09, .085, 0, U, .5], [.84, .105, .1, U, 0, .2], [.72, .1, .098, U, U, 0], [.6, .1, .1, U, U, 0]], SHO, 12, 0);
    tube(0, z, [[.74, .08, .078, U, U, 0], [.6, .07, .068, U, U, 0], [.53, .058, .056, U, L, .3], [.49, .056, .054, U, L, .6], [.45, .055, .052, L, U, .1]], SKN, 10, 0);
    tube(0, z, [[.465, .058, .054, L, U, .15], [.4, .062, .056, L, L, 0, -.008], [.33, .066, .057, L, L, 0, -.014], [.2, .047, .043, L, L, 0], [.1, .038, .037, L, F, .4], [.06, .04, .038, F, F, 0]], SOC, 10, 0);
    // boot: a tube lying along x
    { const base = pos.length / 3, R = [[-.07, .03, .03, .035], [-.05, .055, .045, .045], [.02, .055, .045, .042], [.09, .038, .05, .036], [.15, .03, .044, .03], [.185, .018, .025, .024]], n = 11; R.forEach(([x, ry, rz, y], k) => { for (let i = 0; i < n; i++) { const t = i / (n - 1) * PI * 2; pos.push(x, Math.max(.004, y + Math.cos(t) * ry), z + Math.sin(t) * rz); uv.push(lerp(BOO[0], BOO[2], i / (n - 1)), lerp(BOO[1], BOO[3], k / 5)); si.push(F, F, 0, 0); sw.push(1, 0, 0, 0); } }); for (let k = 0; k < 5; k++) for (let i = 0; i < n - 1; i++) { const p = base + k * n + i, q = p + n; idx.push(p, q, p + 1, q, q + 1, p + 1); } }
    // sleeve, arm, hand
    tube(0, az, [[1.52, .035, .03, 2, A, .5, 0, -s * .04], [1.5, .064, .058, A, 2, .35, 0, -s * .008], [1.44, .066, .062, A, A, 0, 0, s * .005], [1.34, .063, .06, A, A, 0], [1.25, .062, .06, A, A, 0]], SLV, 11, 1);
    tube(0, az, [[1.33, .044, .043, A, A, 0], [1.24, .042, .041, A, B, .2], [1.18, .04, .038, A, B, .55], [1.1, .041, .038, B, B, 0], [.98, .03, .028, B, B, 0], [.95, .034, .02, B, B, 0, .004], [.89, .038, .02, B, B, 0, .008], [.84, .02, .013, B, B, 0, .01]], SKN, 9, 2);
  }
  // head: own texture cell with a face, hair as a second shell
  { const base = pos.length / 3, nu = 20, nv = 14; for (let v = 0; v <= nv; v++) for (let u = 0; u <= nu; u++) { const th = v / nv * PI, ph = u / nu * PI * 2, x = Math.sin(th) * Math.cos(ph), y = Math.cos(th), zz = Math.sin(th) * Math.sin(ph), jaw = y < 0 ? 1 + y * .22 : 1; pos.push(.012 + x * .1 * (y < 0 ? 1 + y * .08 : 1), 1.735 + y * .13, zz * .083 * jaw); uv.push(.5 + .5 * ((u / nu + .5) % 1.0001) * .999, .25 + .245 * (1 - v / nv)); si.push(3, 3, 0, 0); sw.push(1, 0, 0, 0); } for (let v = 0; v < nv; v++) for (let u = 0; u < nu; u++) { const p = base + v * (nu + 1) + u, q = p + nu + 1; if ((uv[p * 2] > .95 && uv[(p + 1) * 2] < .55)) uv[(p + 1) * 2] = .9999; idx.push(p, p + 1, q, q, p + 1, q + 1); } }
  { const base = pos.length / 3, nu = 18, nv = 9; for (let v = 0; v <= nv; v++) for (let u = 0; u <= nu; u++) { const ph = u / nu * PI * 2, fr = Math.max(0, Math.cos(ph)), th = v / nv * (1.84 - fr * .86 + .05 * Math.sin(u * 5.1)), x = Math.sin(th) * Math.cos(ph), y = Math.cos(th), zz = Math.sin(th) * Math.sin(ph); pos.push(.006 + x * .109, 1.742 + y * .135, zz * .091); uv.push(lerp(HAI[0], HAI[2], u / nu), lerp(HAI[1], HAI[3], v / nv)); si.push(3, 3, 0, 0); sw.push(1, 0, 0, 0); } for (let v = 0; v < nv; v++) for (let u = 0; u < nu; u++) { const p = base + v * (nu + 1) + u, q = p + nu + 1; idx.push(p, p + 1, q, q, p + 1, q + 1); } }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setAttribute('skinIndex', new T.Uint16BufferAttribute(si, 4)); g.setAttribute('skinWeight', new T.Float32BufferAttribute(sw, 4)); g.setIndex(idx); g.computeVertexNormals();
  g.boundingSphere = new T.Sphere(new T.Vector3(0, 1, 0), 2.5);
  return (GEO = g);
}
export function shade(hex, k) { const c = new T.Color(hex); c.multiplyScalar(k); return '#' + c.getHexString(); }
const lum = (h) => { const n = parseInt(h.slice(1), 16); return ((n >> 16) * .3 + ((n >> 8) & 255) * .59 + (n & 255) * .11) / 255; };
export const contrast = (h) => (lum(h) > .55 ? '#101418' : '#ffffff');

function kitTexture(d, kit, label) {
  const S = 512, c = document.createElement('canvas'); c.width = c.height = S; const g = c.getContext('2d');
  const H = S / 2, cell = (x0, y0, x1, y1, col) => { g.fillStyle = col; g.fillRect(x0 * S - 6, S - y1 * S - 6, (x1 - x0) * S + 12, (y1 - y0) * S + 12); };
  // shirt: top half. u=0 is the chest, u=.5 is the back
  g.fillStyle = kit.c1; g.fillRect(0, 0, S, H); g.fillStyle = kit.c2;
  if (kit.pat === 'v') for (let i = 0; i < 12; i += 2) g.fillRect((i + .5) * S / 12, 0, S / 12, H);
  if (kit.pat === 'h') for (let i = 1; i < 7; i += 2) g.fillRect(0, i * H / 7, S, H / 7);
  if (kit.pat === 'f') g.fillRect(0, 0, S / 2, H);
  if (kit.pat === 'b') g.fillRect(0, H * .4, S, H * .2);
  g.fillStyle = kit.c2; g.fillRect(0, 0, S, 13); if (kit.pat === 's') { g.fillRect(S * .24, 0, 7, H); g.fillRect(S * .75, 0, 7, H); }
  const nCol = kit.pat === 's' ? (Math.abs(lum(kit.c1) - lum(kit.c2)) > .25 ? kit.c2 : contrast(kit.c1)) : contrast(kit.c1), out = lum(nCol) > .5 ? '#10141899' : '#ffffffaa';
  const txt = (s, x, y, f, w) => { g.save(); g.translate(x, y); g.font = f; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 5; g.strokeStyle = kit.pat === 's' ? '#0000' : out; g.fillStyle = nCol; g.strokeText(s, 0, 0, w); g.fillText(s, 0, 0, w); g.restore(); };
  if (kit.pat !== 's') { g.fillStyle = kit.c1; g.fillRect(S * .4, H * .1, S * .2, H * .75); }
  txt(String(d.num), S * .5, H * .5, '800 118px Arial, sans-serif', 150); txt(label.toUpperCase(), S * .5, H * .2, '700 25px Arial, sans-serif', 125);
  for (const x of [S * .05, S * 1.05]) txt(String(d.num), x, H * .33, '800 36px Arial, sans-serif');
  const L = d.look, reg = kit.reg, si = reg === 'ir' || reg === 'uz' ? L % 3 : reg === 'jp' || reg === 'kr' ? L % 2 : reg === 'ar' ? 1 + L % 4 : L % 6, skin = SKIN[si], hair = HAIR[(L >> 3) % (reg === 'au' ? 5 : 3)];
  g.fillStyle = skin; g.fillRect(0, H, S, H);
  cell(.02, .02, .1, .1, skin); cell(.15, .02, .23, .1, kit.c3); cell(.28, .02, .36, .22, kit.sock); cell(.53, .02, .61, .2, kit.c1);
  g.fillStyle = kit.c2; g.fillRect(.27 * S, S - .235 * S, .1 * S, 12); g.fillRect(.52 * S, S - .035 * S, .1 * S, 16); g.fillRect(.14 * S, S - .035 * S, .1 * S, 14);
  cell(.41, .02, .47, .1, ['#f2f5f7', '#111418', '#ff4d2e', '#d8ff3e', '#2fd0ff'][(L >> 5) % 5]); cell(.66, .02, .72, .1, hair);
  // face: cell u .5..1, v .25...495, front at u=.5 of the cell
  const X = S * .75, Y = S * (1 - .372), k = S / 512; g.save(); g.translate(X, Y); g.scale(k, k);
  g.fillStyle = shade(skin, .82); g.fillRect(-3, -2, 6, 15); g.fillStyle = '#fff'; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(s * 14, -5, 6, 3.6, 0, 0, 7); g.fill(); } g.fillStyle = '#20140c'; for (const s of [-1, 1]) { g.beginPath(); g.arc(s * 14, -5, 3, 0, 7); g.fill(); }
  g.fillStyle = hair; for (const s of [-1, 1]) g.fillRect(s * 14 - 8, -14, 16, 3.4); g.fillStyle = shade(skin, .62); g.fillRect(-9, 21, 18, 3);
  if ((L >> 7) % 5 > 1 && reg !== 'jp' && reg !== 'kr') { g.globalAlpha = (L >> 9) % 2 ? .85 : .4; g.fillStyle = hair; g.fillRect(-46, 28, 92, 34); g.fillRect(-10, 15, 20, 4); g.fillRect(-52, 2, 12, 34); g.fillRect(40, 2, 12, 34); }
  g.restore();
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t;
}

class Body {
  constructor(d, kit, label, scene) {
    this.bones = BONES.map((n) => { const b = new T.Bone(); b.name = n; return b; });
    this.bones.forEach((b, i) => { b.position.fromArray(REST[i]); if (PAR[i] >= 0) this.bones[PAR[i]].add(b); });
    this.tex = kitTexture(d, kit, label); this.mat = new T.MeshLambertMaterial({ map: this.tex });
    this.mesh = new T.SkinnedMesh(geometry(), this.mat); this.mesh.add(this.bones[0]); this.mesh.updateMatrixWorld(true); this.mesh.bind(new T.Skeleton(this.bones)); this.mesh.castShadow = true; this.mesh.frustumCulled = false;
    this.root = new T.Group(); this.root.add(this.mesh); this.root.scale.setScalar(d.h / 1.86); scene.add(this.root); this.lean = 0; this.pf = 0; this.sp = 0; this.a = new Float32Array(3 * BONES.length + 3); this.b = new Float32Array(this.a.length); this.seed = d.look % 100;
  }
  free() { this.root.removeFromParent(); this.tex.dispose(); this.mat.dispose(); this.mesh.skeleton.dispose(); }
  // Pose from: speed, stride phase, action, action time. Angles: rotation z = forward swing (model faces +x).
  pose(s, time, dt) {
    const b = this.b, set = (i, x, y, z) => { b[i * 3] = x; b[i * 3 + 1] = y; b[i * 3 + 2] = z; }; b.fill(0);
    const v = s.sp, run = clamp(v / 8.2, 0, 1), w = clamp(v / 1.2, 0, 1), stride = lerp(1.5, 3.9, run), ph = s.phase / stride * PI * 2, sn = Math.sin(ph), cs = Math.cos(ph);
    const amp = lerp(.38, .98, run) * w, breathe = Math.sin(time * 2 + this.seed) * .02 * (1 - w);
    let hy = 0, hx = 0, hz = 0, rx = 0, rz = 0;
    // legs: thigh swings, shin folds on the way forward
    const leg = (U, q) => { const sw = Math.sin(q), up = Math.max(0, Math.cos(q)); const th = sw * amp + run * .22 * w; const kn = -(.12 * w + up * lerp(.7, 1.75, run) * w + Math.max(0, -sw) * .25 * w); set(U, 0, 0, th); set(U + 1, 0, 0, kn - .04); set(U + 2, 0, 0, -.25 * sw * w); };
    leg(8, ph); leg(11, ph + PI);
    const armA = lerp(.35, .95, run) * w, el = lerp(.25, 1.5, clamp(v / 5, 0, 1));
    set(4, -.14 - run * .1, 0, -sn * armA); set(5, 0, 0, el + Math.max(0, -sn) * .2); set(6, .14 + run * .1, 0, sn * armA); set(7, 0, 0, el + Math.max(0, sn) * .2);
    hy = -(.02 + run * .05) * w + Math.abs(cs) * .055 * w; set(0, 0, sn * .12 * w, -.05 * w - run * .12); set(1, 0, -sn * .1 * w, -.03 * run + breathe); set(2, 0, -sn * .14 * w, breathe); set(3, 0, sn * .1 * w, run * .13);
    if (w < 1 && s.ready) { const k = 1 - w; b[8 * 3 + 2] += .35 * k; b[9 * 3 + 2] -= .6 * k; b[11 * 3 + 2] += .35 * k; b[12 * 3 + 2] -= .6 * k; b[8 * 3] -= .14 * k; b[11 * 3] += .14 * k; b[2] -= .28 * k; hy -= .07 * k; b[4 * 3] -= .25 * k; b[6 * 3] += .25 * k; b[5 * 3 + 2] += .5 * k; b[7 * 3 + 2] += .5 * k; }
    const t = s.at, K = (a, c) => clamp((t - a) / (c - a), 0, 1), S = (x) => x * x * (3 - 2 * x);
    let quick = 16;
    if (s.act === 'shoot' || s.act === 'pass') {
      const big = s.act === 'shoot' ? 1 : .6, back = S(K(0, .09)), fw = S(K(.08, .2)), rel = 1 - S(K(.27, .48)); quick = 34;
      const m = back * rel; set(11, .1, 0, lerp(-.95 * big, 1.25 * big, fw) * m + b[35] * (1 - m)); set(12, 0, 0, lerp(-1.5 * big, -.12, fw) * m + b[38] * (1 - m)); set(13, 0, 0, -.45 * m); b[8 * 3 + 2] = lerp(b[26], .12, m); b[9 * 3 + 2] = lerp(b[29], -.3, m);
      set(4, -1.0 * m, 0, .5 * m); set(6, .6 * m, 0, -.7 * m); b[5] += -.25 * m * big; b[0] += 0; b[1 * 3 + 1] += lerp(-.3, .3, fw) * m; hy -= .03 * m;
    } else if (s.act === 'tackle') { const m = Math.sin(K(0, .34) * PI); quick = 30; set(11, .25, 0, 1.0 * m); set(12, 0, 0, -.25); set(8, 0, 0, -.2 * m); set(9, 0, 0, -.7 * m); hy -= .16 * m; b[2] += .2 * m; }
    else if (s.act === 'slide') { const m = S(K(0, .15)) * (1 - S(K(.68, .95))); quick = 26; hy = -.66 * m; hx = 0; set(0, .25 * m, 0, 1.0 * m); set(1, 0, 0, -.25 * m); set(2, 0, 0, -.2 * m); set(3, 0, 0, -.35 * m); set(11, 0, 0, .55 * m); set(12, 0, 0, -.1); set(8, .3 * m, 0, .7 * m); set(9, 0, 0, -1.7 * m); set(4, -.9 * m, 0, -1 * m); set(5, 0, 0, .3); set(6, .8 * m, 0, -.4 * m); }
    else if (s.act === 'fall') { const D = s.dur, m = S(K(0, .35)) * (1 - S(clamp((t - D + .45) / .45, 0, 1))); quick = 20; hy = -.8 * m; set(0, 0, .4 * m, -1.5 * m); set(3, 0, 0, .4 * m); set(4, -1.1 * m, 0, 1.6 * m); set(6, 1.1 * m, 0, 1.5 * m); set(8, 0, 0, .1); set(9, 0, 0, -.6 * m); set(11, 0, 0, .3 * m); set(12, 0, 0, -.9 * m); }
    else if (s.act === 'head') { const m = Math.sin(K(0, .42) * PI); quick = 30; hy = .34 * m; set(1, 0, 0, lerp(.3, -.35, K(.08, .22)) * m); set(3, 0, 0, lerp(.3, -.35, K(.08, .22)) * m); set(8, 0, 0, -.25 * m); set(9, 0, 0, -.7 * m); set(11, 0, 0, -.1 * m); set(12, 0, 0, -.8 * m); set(4, -.8 * m, 0, .4 * m); set(6, .8 * m, 0, .4 * m); }
    else if (s.act === 'skill') { const m = Math.sin(K(0, .5) * PI); b[1] += m * .8; b[3 * 1 + 1] -= m * .5; b[11 * 3] += m * .7; hy -= .05 * m; }
    else if (s.act === 'dive') { const a = s.ax || { side: 1, len: 1, y: 1, T: .4 }, up = S(clamp(t / a.T, 0, 1)), dn = S(clamp((t - a.T) / .35, 0, 1)), get = S(clamp((t - .95) / .3, 0, 1)), m = up * (1 - get), L = .45 + a.len * .55; quick = 40; const side = a.side * s.fs; rx = side * 1.45 * m * L; hy = (clamp(a.y - .95, -.72, .55) * (1 - dn) - .72 * dn * L) * m; set(4, -1.0 * (side < 0 ? 1 : .6) * m, 0, 2.6 * m); set(5, 0, 0, .15); set(6, 1.0 * (side > 0 ? 1 : .6) * m, 0, 2.6 * m); set(7, 0, 0, .15); set(8, 0, 0, .15 * m); set(9, 0, 0, -.5 * m); set(11, 0, 0, .4 * m); set(12, 0, 0, -.8 * m); set(1, 0, 0, 0); set(2, 0, 0, 0); set(0, 0, 0, 0); }
    else if (s.act === 'catch') { const m = Math.sin(K(0, .7) * PI), hi = clamp((s.ax ? s.ax.y : 1) - .9, -.8, 1.2); quick = 30; set(4, 0, .1, (1.2 + hi) * m); set(6, 0, -.1, (1.2 + hi) * m); set(5, 0, 0, .5 * m); set(7, 0, 0, .5 * m); if (hi < 0) { b[2] += hi * .8 * m; hy += hi * .3 * m; } }
    else if (s.act === 'throwhold') { set(4, -.05, 0, 2.7); set(5, .2, 0, .9); set(6, .05, 0, 2.7); set(7, -.2, 0, .9); set(1, 0, 0, .12); }
    else if (s.act === 'throw') { const f = S(K(0, .16)), m = 1 - S(K(.25, .42)); quick = 34; const a = lerp(3, 1.3, f) * m; set(4, -.05, 0, a); set(6, .05, 0, a); set(5, 0, 0, .3); set(7, 0, 0, .3); set(1, 0, 0, lerp(.2, -.3, f) * m); }
    else if (s.act === 'cheer') { const j = Math.abs(Math.sin(t * 6 + this.seed)); hy = j * .22; set(4, -.35, 0, 2.7); set(6, .35, 0, 2.7); set(5, 0, 0, .3 + j * .3); set(7, 0, 0, .3 + j * .3); set(3, 0, 0, .2); set(9, 0, 0, -j * .5); set(12, 0, 0, -j * .5); }
    if (s.hold) { set(4, -.12, .2, .75); set(6, .12, -.2, .75); set(5, 0, .5, 1.3); set(7, 0, -.5, 1.3); }
    for (const i of [4, 6, 8, 11]) b[i * 3] *= -Math.cos(b[i * 3 + 2]); // same sign means outward, arm up or down
    const k = dt > 0 ? 1 - Math.exp(-quick * dt) : 1, n = BONES.length * 3; b[n] = hx; b[n + 1] = hy; b[n + 2] = rx; for (let i = 0; i < b.length; i++) this.a[i] += (b[i] - this.a[i]) * k;
    const A = this.a; for (let i = 0; i < BONES.length; i++) this.bones[i].rotation.set(A[i * 3], A[i * 3 + 1], A[i * 3 + 2]);
    this.bones[0].position.set(A[n], REST[0][1] + A[n + 1], 0);
    if (dt > 0) { const tr = angDiff(s.face, this.pf) / dt; this.lean += (clamp(-tr * v * .018, -.3, .3) - this.lean) * Math.min(1, dt * 8); } this.pf = s.face;
    this.mesh.rotation.x = A[n + 2] - this.lean * (s.act ? 0 : 1); this.root.position.set(s.x, 0, s.z); this.root.rotation.y = -s.face;
  }
}

export class Renderer {
  constructor(canvas) {
    this.r = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' }); this.r.shadowMap.enabled = true; this.r.shadowMap.type = T.PCFShadowMap; this.r.toneMapping = T.ACESFilmicToneMapping;
    this.scene = new T.Scene(); this.cam = new T.PerspectiveCamera(38, 1, .5, 600); this.bodies = []; this.cp = new T.Vector3(0, 24, 48); this.ct = new T.Vector3(); this.time = 0; this.scaleQ = 1; this.slow = 0; this.q = 'auto';
    this.world(); this.resize();
  }
  quality(q) { this.q = q; this.scaleQ = q === 'low' ? .6 : q === 'high' ? 1 : .85; this.sun.castShadow = q !== 'low'; this.r.shadowMap.needsUpdate = true; this.resize(); }
  resize() { const w = innerWidth, h = innerHeight; this.r.setPixelRatio(Math.min(devicePixelRatio || 1, 2.5) * this.scaleQ); this.r.setSize(w, h, false); this.cam.aspect = w / h; this.cam.updateProjectionMatrix(); }
  world() {
    const S = this.scene; this.hemi = new T.HemisphereLight('#dcebff', '#4a6a35', 1.5); S.add(this.hemi); this.sun = new T.DirectionalLight('#fff3dc', 2.6); this.sun.castShadow = true; this.sun.shadow.mapSize.set(2048, 2048); const c = this.sun.shadow.camera; c.left = -34; c.right = 34; c.top = 26; c.bottom = -26; c.near = 10; c.far = 160; this.sun.shadow.bias = -.0006; this.sun.shadow.normalBias = .03; S.add(this.sun, this.sun.target);
    // pitch
    const W = 2048, H = 1400, cv = document.createElement('canvas'); cv.width = W; cv.height = H; const g = cv.getContext('2d'), PX = 122, PZ = 84, sx = W / PX, sz = H / PZ; g.fillStyle = '#3f8f3a'; g.fillRect(0, 0, W, H);
    for (let i = 0; i < 20; i++) { g.fillStyle = i % 2 ? '#47993f' : '#3b8836'; g.fillRect((i * 5.25 + PX / 2 - HL) * sx, (PZ / 2 - HW) * sz, 5.25 * sx + 1, HW * 2 * sz); }
    for (let i = 0; i < 26000; i++) { g.fillStyle = Math.random() < .5 ? 'rgba(20,60,10,.10)' : 'rgba(190,230,120,.07)'; g.fillRect(Math.random() * W, Math.random() * H, 2, 5); }
    g.save(); g.translate(W / 2, H / 2); g.scale(sx, sz); g.strokeStyle = g.fillStyle = 'rgba(255,255,255,.93)'; g.lineWidth = .14; g.strokeRect(-HL, -HW, HL * 2, HW * 2); const L = (f) => { g.beginPath(); f(); g.stroke(); }; L(() => { g.moveTo(0, -HW); g.lineTo(0, HW); }); L(() => g.arc(0, 0, 9.15, 0, 7)); const dot = (x) => { g.beginPath(); g.arc(x, 0, .22, 0, 7); g.fill(); }; dot(0);
    for (const s of [-1, 1]) { g.strokeRect(s > 0 ? HL - 16.5 : -HL, -20.16, 16.5, 40.32); g.strokeRect(s > 0 ? HL - 5.5 : -HL, -9.16, 5.5, 18.32); dot(s * (HL - 11)); L(() => { const a = Math.acos(5.5 / 9.15), m = s > 0 ? PI : 0; g.arc(s * (HL - 11), 0, 9.15, m - a, m + a); }); for (const z of [-1, 1]) L(() => { const a0 = s > 0 ? (z > 0 ? PI : PI / 2) : (z > 0 ? -PI / 2 : 0); g.arc(s * HL, z * HW, 1, a0, a0 + PI / 2); }); }
    g.restore(); const tx = new T.CanvasTexture(cv); tx.colorSpace = T.SRGBColorSpace; tx.anisotropy = Math.min(8, this.r.capabilities.getMaxAnisotropy()); const pitch = new T.Mesh(new T.PlaneGeometry(PX, PZ), new T.MeshLambertMaterial({ map: tx })); pitch.rotation.x = -PI / 2; pitch.receiveShadow = true; S.add(pitch);
    const ground = new T.Mesh(new T.PlaneGeometry(500, 500), new T.MeshLambertMaterial({ color: '#5d6570' })); ground.rotation.x = -PI / 2; ground.position.y = -.05; S.add(ground);
    // goals
    const white = new T.MeshLambertMaterial({ color: '#ffffff' }), nc = document.createElement('canvas'); nc.width = nc.height = 64; const n = nc.getContext('2d'); n.strokeStyle = 'rgba(255,255,255,.95)'; n.lineWidth = 5; n.strokeRect(0, 0, 64, 64); this.nets = [];
    for (const s of [-1, 1]) {
      const add = (a, b2, r) => { const d = new T.Vector3().subVectors(b2, a), m = new T.Mesh(new T.CylinderGeometry(r, r, d.length(), 10), white); m.position.copy(a).addScaledVector(d, .5); m.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), d.normalize()); m.castShadow = r > .05; S.add(m); }, V = (x, y, z) => new T.Vector3(s * (HL + x), y, z), w = GW + .06, h = GH + .06; add(V(0, 0, -w), V(0, h, -w), .06); add(V(0, 0, w), V(0, h, w), .06); add(V(0, h, -w), V(0, h, w), .06); for (const z of [-w, w]) { add(V(0, h, z), V(1.1, h, z), .025); add(V(1.1, h, z), V(1.9, 0, z), .025); add(V(1.9, 0, z), V(0, 0, z), .025); } add(V(1.9, 0, -w), V(1.9, 0, w), .025);
      const net = (P, u, v) => { const t = new T.CanvasTexture(nc); t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(u, v); t.anisotropy = 4; const G2 = new T.BufferGeometry(), nx = 12, ny = 6, p = [], q = [], ix = []; for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) { const a = i / nx, b = j / ny, A = new T.Vector3().lerpVectors(P[0], P[1], a), B = new T.Vector3().lerpVectors(P[3], P[2], a); A.lerp(B, b); p.push(A.x, A.y, A.z); q.push(a, b); if (i < nx && j < ny) { const k = j * 13 + i; ix.push(k, k + 1, k + 13, k + 13, k + 1, k + 14); } } G2.setAttribute('position', new T.Float32BufferAttribute(p, 3)); G2.setAttribute('uv', new T.Float32BufferAttribute(q, 2)); G2.setIndex(ix); G2.computeVertexNormals(); const m = new T.Mesh(G2, new T.MeshBasicMaterial({ map: t, transparent: true, opacity: .55, side: T.DoubleSide, depthWrite: false })); m.userData = { s, base: Float32Array.from(p) }; S.add(m); this.nets.push(m); };
      net([V(1.9, 0, -w), V(1.9, 0, w), V(1.1, h, w), V(1.1, h, -w)], 40, 14); net([V(0, h, -w), V(0, h, w), V(1.1, h, w), V(1.1, h, -w)], 40, 6); for (const z of [-w, w]) net([V(0, 0, z), V(1.9, 0, z), V(1.1, h, z), V(0, h, z)], 9, 14);
    }
    for (const x of [-HL, HL]) for (const z of [-HW, HW]) { const p = new T.Mesh(new T.CylinderGeometry(.03, .03, 1.5), new T.MeshLambertMaterial({ color: '#ffe14a' })); p.position.set(x, .75, z); const f = new T.Mesh(new T.PlaneGeometry(.45, .3), new T.MeshBasicMaterial({ color: '#ff3b30', side: T.DoubleSide })); f.position.set(.22, .58, 0); p.add(f); S.add(p); }
    // stands with a shader crowd
    this.crowdMat = new T.ShaderMaterial({ uniforms: { t: { value: 0 }, ex: { value: 0 }, c1: { value: new T.Color('#d3122a') }, c2: { value: new T.Color('#ffffff') }, a1: { value: new T.Color('#1144aa') }, lit: { value: 1 } }, side: T.DoubleSide,
      vertexShader: 'varying vec2 u;varying float k;attribute float side;void main(){u=uv;k=side;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: `precision highp float;varying vec2 u;varying float k;uniform float t,ex,lit;uniform vec3 c1,c2,a1;float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
      void main(){vec2 g=u;vec2 id=floor(g);float r=h(id),r2=h(id+7.3);vec2 f=fract(g);f.y-=ex*.28*abs(sin(t*7.+r*6.3))*step(.25,r2);float aisle=step(.93,fract(id.x/22.));vec3 seat=mix(c1,vec3(.35,.38,.42),.6)*.5;vec3 col=seat*(.55+.45*f.y);
      if(r2>.1&&aisle<.5){float head=1.-smoothstep(.15,.2,length((f-vec2(.5,.7))*vec2(1.,.85)));float body=step(abs(f.x-.5),.34)*step(f.y,.54)*step(0.,f.y);vec3 A=k>.5?a1:c1;vec3 sh=r<.55?A:r<.75?c2:r<.88?vec3(.12,.13,.16):vec3(.75,.72,.68);col=mix(col,sh*(.6+.4*r2),body);col=mix(col,mix(vec3(.35,.22,.15),vec3(.93,.72,.55),h(id+3.)),head);float arm=ex*step(.4,r)*step(abs(abs(f.x-.5)-.36),.07)*step(.45,f.y)*step(f.y,.95);col=mix(col,vec3(.8,.6,.46),arm);}
      float d=length(fwidth(u));col=mix(col,mix(k>.5?a1:c1,vec3(.38,.36,.35),.45)*.68,smoothstep(.5,1.3,d));gl_FragColor=vec4(col*lit*(aisle>.5?.8:1.),1.);
      #include <colorspace_fragment>
      }` });
    const P = [], U = [], K = [], I = [], conc = []; const stand = (x0, z0, x1, z1, ox, oz, rows, y0, away) => { const len = Math.hypot(x1 - x0, z1 - z0), N = 28, dep = rows * .82, hgt = rows * .5, b = P.length / 3; for (let i = 0; i <= N; i++) { const a = i / N, x = lerp(x0, x1, a), z = lerp(z0, z1, a); P.push(x, y0, z, x + ox * dep, y0 + hgt, z + oz * dep); U.push(a * len / .62, 0, a * len / .62, rows); const k = away ? 1 : 0; K.push(k, k); if (i < N) { const j = b + i * 2; I.push(j, j + 1, j + 2, j + 2, j + 1, j + 3); } } };
    const tier = (o, y, rows) => { const X = HL + 9 + o, Z = HW + 8 + o; stand(-X + 6, -Z, X - 6, -Z, 0, -1, rows, y); stand(-X + 6, Z, X - 6, Z, 0, 1, rows, y); stand(-X, -Z + 6, -X, Z - 6, -1, 0, rows, y); stand(X, -Z + 6, X, Z - 6, 1, 0, rows, y, true); for (const [sx2, sz2] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { const n2 = 7; for (let i = 0; i < n2; i++) { const a = i / n2 * PI / 2, c2 = (i + 1) / n2 * PI / 2, cx = sx2 * (X - 6), cz = sz2 * (Z - 6), dep = rows * .82, b = P.length / 3; for (const q of [a, c2]) { const ux = Math.cos(q) * sx2, uz = Math.sin(q) * sz2; P.push(cx + ux * 6, y, cz + uz * 6, cx + ux * (6 + dep), y + rows * .5, cz + uz * (6 + dep)); U.push(q * 24, 0, q * 24, rows); K.push(sx2 > 0 ? 1 : 0, sx2 > 0 ? 1 : 0); } I.push(b, b + 1, b + 2, b + 2, b + 1, b + 3); } } };
    tier(0, 1.3, 22); tier(16.5, 15.5, 26); const cg = new T.BufferGeometry(); cg.setAttribute('position', new T.Float32BufferAttribute(P, 3)); cg.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); cg.setAttribute('side', new T.Float32BufferAttribute(K, 1)); cg.setIndex(I); this.crowd = new T.Mesh(cg, this.crowdMat); S.add(this.crowd);
    // tier wall and roof, as rounded rings
    const ring = (o0, y0, o1, y1, mat) => { const p = [], ix = [], n2 = 72, pt = (o, i) => { const q = i / n2 * PI * 2, X = HL + 9 + o, Z = HW + 8 + o, R = 6 + o, sx2 = Math.sign(Math.cos(q)) || 1, sz2 = Math.sign(Math.sin(q)) || 1; return [sx2 * (HL + 3) * (Math.abs(Math.cos(q)) > 1e-6 ? 1 : 0) + Math.cos(q) * R, sz2 * (HW + 2) * (Math.abs(Math.sin(q)) > 1e-6 ? 1 : 0) + Math.sin(q) * R]; }; for (let i = 0; i <= n2; i++) { const a = pt(o0, i % n2), b = pt(o1, i % n2); p.push(a[0], y0, a[1], b[0], y1, b[1]); if (i < n2) { const j = i * 2; ix.push(j, j + 1, j + 2, j + 2, j + 1, j + 3); } } const G2 = new T.BufferGeometry(); G2.setAttribute('position', new T.Float32BufferAttribute(p, 3)); G2.setIndex(ix); G2.computeVertexNormals(); const m = new T.Mesh(G2, mat); S.add(m); return m; };
    this.wall = new T.MeshLambertMaterial({ color: '#c9ced6', side: T.DoubleSide }); this.roof = new T.MeshLambertMaterial({ color: '#eef1f5', emissive: '#5a6472', side: T.DoubleSide }); ring(0, 0, 0, 1.3, this.wall); ring(18, 12.3, 16.5, 15.5, this.wall); ring(38, 28.5, 38, 38, this.wall); ring(38, 37, 14, 40.5, this.roof); ring(14, 40.5, 14, 39.4, this.roof);
    // boards
    this.board = document.createElement('canvas'); this.board.width = 2048; this.board.height = 64; this.bt = new T.CanvasTexture(this.board); this.bt.colorSpace = T.SRGBColorSpace; this.bt.wrapS = T.RepeatWrapping; const bm = new T.MeshBasicMaterial({ map: this.bt, toneMapped: false }); for (const [w, x, z, ry] of [[104, 0, -HW - 5, 0], [104, 0, HW + 5, PI], [64, -HL - 6, 0, PI / 2], [64, HL + 6, 0, -PI / 2]]) { const geo = new T.PlaneGeometry(w, .95), a = geo.attributes.uv; for (let i = 0; i < a.count; i++) a.setX(i, a.getX(i) * w / 52); const m = new T.Mesh(geo, bm); m.position.set(x, .48, z); m.rotation.y = ry; S.add(m); }
    // floodlight glow
    this.lampMat = new T.MeshBasicMaterial({ color: '#fff', toneMapped: false }); for (const z of [-1, 1]) for (let i = -4; i <= 4; i++) { const l = new T.Mesh(new T.BoxGeometry(6, .5, .5), this.lampMat); l.position.set(i * 11, 39.6, z * (HW + 21.5)); S.add(l); }
    // sky
    this.sky = new T.Mesh(new T.SphereGeometry(400, 24, 12), new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, uniforms: { a: { value: new T.Color() }, b: { value: new T.Color() } }, vertexShader: 'varying float h;void main(){h=normalize(position).y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying float h;uniform vec3 a,b;void main(){gl_FragColor=vec4(mix(b,a,smoothstep(0.,.55,h)),1.);\n#include <colorspace_fragment>\n}' })); S.add(this.sky);
    // ball
    const bc = document.createElement('canvas'); bc.width = 256; bc.height = 128; const q = bc.getContext('2d'); q.fillStyle = '#fff'; q.fillRect(0, 0, 256, 128); q.fillStyle = '#16202c'; for (let j = 0; j < 4; j++) for (let i = 0; i < 6; i++) { q.beginPath(); const x = i * 43 + (j % 2) * 21, y = 16 + j * 32; for (let k = 0; k < 5; k++) q.lineTo(x + Math.cos(k * 1.257) * 9, y + Math.sin(k * 1.257) * 9); q.fill(); } q.fillStyle = '#ff5a36'; for (let i = 0; i < 6; i++) q.fillRect(i * 43 + 18, 60, 9, 5); const btx = new T.CanvasTexture(bc); btx.colorSpace = T.SRGBColorSpace; this.ball = new T.Mesh(new T.SphereGeometry(.135, 20, 14), new T.MeshLambertMaterial({ map: btx, emissive: '#333' })); this.ball.castShadow = true; S.add(this.ball);
    // markers
    const mk = (col, a, b) => { const m = new T.Mesh(new T.RingGeometry(a, b, 32), new T.MeshBasicMaterial({ color: col, transparent: true, opacity: .9, depthWrite: false, toneMapped: false })); m.rotation.x = -PI / 2; m.position.y = .03; m.renderOrder = 2; S.add(m); return m; }; this.mark = mk('#ffe14a', .5, .64); this.spot = mk('#7cf7ff', 1.2, 1.35); this.tri = new T.Mesh(new T.ConeGeometry(.17, .3, 4), new T.MeshBasicMaterial({ color: '#ffe14a', toneMapped: false })); this.tri.rotation.x = PI; S.add(this.tri); this.aim = new T.Mesh(new T.PlaneGeometry(1, .22), new T.MeshBasicMaterial({ color: '#ffe14a', transparent: true, opacity: .7, depthWrite: false, toneMapped: false })); this.aim.geometry.translate(.5, 0, 0); this.aim.rotation.x = -PI / 2; this.aimG = new T.Group(); this.aimG.add(this.aim); this.aimG.position.y = .04; S.add(this.aimG);
  }
  time_(n) { // day, sunset or night
    const D = { day: ['#3f86d6', '#cfe4f7', '#fff3dc', 2.7, 1.55, 1, '#e8f0ff', [30, 60, 26]], dusk: ['#34406f', '#f4a673', '#ffc48a', 2.3, 1.25, .85, '#ffe3c4', [-52, 34, 30]], night: ['#050a18', '#1a2744', '#f4f8ff', 2.5, 1.1, .72, '#cfdcff', [18, 70, 34]] }[n] || {}; this.sky.material.uniforms.a.value.set(D[0]); this.sky.material.uniforms.b.value.set(D[1]); this.sun.color.set(D[2]); this.sun.intensity = D[3]; this.hemi.intensity = D[4]; this.crowdMat.uniforms.lit.value = D[5]; this.hemi.color.set(D[6]); this.off = D[7]; this.lampMat.color.set(n === 'day' ? '#cfd6df' : '#ffffff').multiplyScalar(n === 'day' ? 1 : 1.6);
  }
  setup(match, kits, names, words, tod) {
    this.bodies.forEach((b) => b.free()); this.bodies = match.players.map((p) => new Body(p.d, p.gk ? kits[p.team].gk : kits[p.team], names(p.d), this.scene)); this.kits = kits; this.names = names; const u = this.crowdMat.uniforms; u.c1.value.set(kits[0].c1); u.c2.value.set(kits[0].c2); u.a1.value.set(kits[1].c1);
    const g = this.board.getContext('2d'); g.textBaseline = 'middle'; g.textAlign = 'center'; const n = words.length; words.forEach((w, i) => { const x = i * 2048 / n; g.fillStyle = [kits[0].c1, '#0d1b2a', kits[1].c1, '#f4f1e6'][i % 4]; g.fillRect(x, 0, 2048 / n + 1, 64); g.fillStyle = i % 4 === 3 ? '#0d1b2a' : i % 4 === 1 ? '#ffe14a' : contrast(g.fillStyle); g.font = '800 38px Vazirmatn, Arial, sans-serif'; g.fillText(w, x + 1024 / n, 34, 2048 / n - 30); }); this.bt.needsUpdate = true; this.time_(tod); this.snap = true;
  }
  swap(match, p) { const i = match.players.indexOf(p); this.bodies[i].free(); this.bodies[i] = new Body(p.d, p.gk ? this.kits[p.team].gk : this.kits[p.team], this.names(p.d), this.scene); }
  // f: frame {p:[...], b:[x,y,z,rot]}, view: {mode, ctrl, hint, replay, excite, aim}
  draw(f, view, dt) {
    this.time += dt; const u = this.crowdMat.uniforms; u.t.value = this.time; u.ex.value += (view.excite - u.ex.value) * Math.min(1, dt * 3); this.bt.offset.x += dt * .012;
    const b = f.b; for (let i = 0; i < 22; i++) this.bodies[i].pose(f.p[i], this.time, dt);
    const mv = new T.Vector3(b[0] - this.ball.position.x, 0, b[2] - this.ball.position.z), L = mv.length(); if (L > .001 && L < 3) { const ax = new T.Vector3(mv.z, 0, -mv.x).normalize(); this.ball.quaternion.premultiply(new T.Quaternion().setFromAxisAngle(ax, L / .135)); } this.ball.position.set(b[0], Math.max(b[1], .11) + .025, b[2]);
    for (const n of this.nets) { const near = Math.sign(b[0]) === n.userData.s && Math.abs(b[0]) > HL + .5 && Math.abs(b[2]) < GW && b[1] < GH; if (near || n.userData.d > .01) { const P = n.geometry.attributes.position, B = n.userData.base; n.userData.d = near ? 1 : n.userData.d * .92; for (let i = 0; i < P.count; i++) { const dx = B[i * 3] - b[0], dy = B[i * 3 + 1] - b[1], dz = B[i * 3 + 2] - b[2], w = Math.exp(-(dx * dx * .5 + dy * dy + dz * dz) * .8) * .45 * n.userData.d; P.setX(i, B[i * 3] + n.userData.s * w); } P.needsUpdate = true; } }
    const c = view.ctrl >= 0 && !view.replay && view.cam !== 'cheer' ? f.p[view.ctrl] : null; this.mark.visible = this.tri.visible = !!c; if (c) { this.mark.position.set(c.x, .03, c.z); this.tri.position.set(c.x, 2.25 + Math.sin(this.time * 5) * .06, c.z); this.tri.rotation.y = this.time * 2; }
    this.spot.visible = !!view.spot; if (view.spot) { this.spot.position.set(view.spot[0], .03, view.spot[1]); this.spot.scale.setScalar(1 + Math.sin(this.time * 4) * .1); }
    this.aimG.visible = !!view.aim; if (view.aim) { this.aimG.position.set(b[0], .04, b[2]); this.aimG.rotation.y = -view.aim[0]; this.aim.scale.x = view.aim[1]; }
    this.camera(f, view, dt); this.sun.target.position.set(this.fx, 0, this.fz); this.sun.position.set(this.fx + this.off[0], this.off[1], this.fz + this.off[2]); this.r.render(this.scene, this.cam);
  }
  camera(f, view, dt) {
    const b = f.b, port = this.cam.aspect < 1, P = new T.Vector3(), L = new T.Vector3(); let fov = 34, sp = 3.2; const X = clamp(b[0], -44, 44);
    if (view.cam === 'pen') { const s = Math.sign(b[0]) || 1; P.set(s * (HL - 23), 3.4, 1.6); L.set(s * HL, 1.1, 0); fov = port ? 52 : 34; sp = 30; }
    else if (view.replay) { const k = view.replay, s = Math.sign(k.x) || 1; sp = 5; if (k.n % 2) { P.set(s * (HL + 7), 3.6, 9 * k.side); L.set(b[0], .9 + b[1] * .4, b[2]); fov = 36; } else { P.set(b[0] - s * 9, 3.2, b[2] + 8 * k.side); L.set(b[0] + s * 5, 1, b[2] * .8); fov = 42; } if (port) fov *= 1.25; }
    else if (view.cam === 'cheer') { const p = f.p[view.who]; const a = p.face; P.set(p.x + Math.cos(a) * 6.5, 1.9, p.z + Math.sin(a) * 6.5); L.set(p.x, 1.25, p.z); fov = port ? 46 : 32; sp = 3; }
    else if (view.cam === 'back' && view.ctrl >= 0) { // behind the player, looking up the pitch
      const p = f.p[view.ctrl], D = view.dir, bx = b[0] - p.x, bz = b[2] - p.z, d = Math.hypot(bx, bz); const near = clamp(1 - d / 45, 0, 1), back = port ? 11 : 9.5; let look = Math.atan2(bz, bx) , fwd = D > 0 ? 0 : PI; let a = fwd + clamp(angDiff(look, fwd), -1.25, 1.25) * (d > 3 ? .75 : 0); if (this.ba === undefined || this.snap) this.ba = a; this.ba += angDiff(a, this.ba) * Math.min(1, dt * 1.8); a = this.ba; P.set(p.x - Math.cos(a) * back, 4.9, p.z - Math.sin(a) * back); L.set(p.x + Math.cos(a) * 9, .4, p.z + Math.sin(a) * 9); fov = port ? 62 : 48; sp = 7; }
    else { const lx = clamp((b[0] * .8 + (view.lead || 0)), -43, 43); if (port) { P.set(lx, 27, 41 + b[2] * .4); L.set(lx, 0, b[2] * .72 + 1); fov = 46; } else { const wide = view.cam === 'tele' ? 1.25 : 1; P.set(lx * .97, 17.5 * wide, b[2] * .42 + 32 * wide); L.set(lx, 0, b[2] * .62 - .5); fov = 27.5; } sp = 4; }
    const k = this.snap ? 1 : 1 - Math.exp(-sp * dt); this.cp.lerp(P, k); this.ct.lerp(L, k); this.fov = this.snap ? fov : lerp(this.fov || fov, fov, k); this.snap = false; this.cam.position.copy(this.cp); this.cam.lookAt(this.ct); if (Math.abs(this.cam.fov - this.fov) > .05) { this.cam.fov = this.fov; this.cam.updateProjectionMatrix(); } this.fx = this.ct.x; this.fz = clamp(this.ct.z, -24, 24);
    this.yaw = Math.atan2(this.ct.z - this.cp.z, this.ct.x - this.cp.x); // for turning the stick into pitch directions
  }
  adapt(ms) { if (this.q !== 'auto') return; this.avg = lerp(this.avg || 17, ms, .03); this.slow++; if (this.slow > 150) { if (this.avg > 24 && this.scaleQ > .45) { this.scaleQ -= .12; this.slow = 0; this.resize(); if (this.scaleQ < .55) this.sun.castShadow = false; } else if (this.avg < 17.5 && this.scaleQ < 1) { this.scaleQ = Math.min(1, this.scaleQ + .05); this.slow = -300; this.resize(); } } }
}
export function frame(m) { const b = m.ball; return { b: [b.x, b.y, b.z], p: m.players.map((p) => ({ x: p.x, z: p.z, face: p.face, sp: Math.hypot(p.vx, p.vz), phase: p.phase, act: p.act, at: p.at, dur: p.dur, ax: p.ax, hold: p.hold, ready: true, fs: Math.cos(p.face) >= 0 ? 1 : -1 })) }; }
