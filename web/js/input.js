// Touch stick and buttons, keyboard, and game controllers. Produces a stick vector (screen space) and timed actions.
export const stick = { x: 0, y: 0, sprint: false }; export const acts = []; export const charge = { k: null, t: 0 };
const KEYS = { KeyJ: 'pass', KeyK: 'shoot', KeyL: 'through', KeyI: 'lob', Space: 'skill' }, held = new Set(), PAD = { 0: 'pass', 1: 'shoot', 2: 'lob', 3: 'through', 4: 'switch', 5: 'skill' }; let touch = null, pad = {}, padOn = false, onPause = () => {}, active = false;
export const view = { rot: false }; const XY = (e) => (view.rot ? [e.clientY, innerWidth - e.clientX] : [e.clientX, e.clientY]);
let mod = false, used = false;
let lastS = 0; const sprint = (v) => { stick.sprint = v; if (!v) return; const n = performance.now(); if (n - lastS < 300 && active) acts.push({ k: 'knock', p: 0 }); lastS = n; };
export const enable = (v) => { active = v; if (!v) reset(); };
export function reset() { stick.x = stick.y = 0; stick.sprint = false; acts.length = 0; charge.k = null; held.clear(); touch = null; mod = false; }
const down = (k) => { if (!active) return; if (k === 'skill') { mod = true; used = false; return; } if (k === 'switch') { acts.push({ k, p: 0 }); return; } charge.k = k; charge.t = performance.now(); };
export const power = () => (charge.k ? Math.min(1, (performance.now() - charge.t) / 750) : 0);
const up = (k) => { if (k === 'skill') { if (mod && !used) acts.push({ k, p: 0 }); mod = false; return; } if (charge.k !== k) return; if (mod) used = true; acts.push({ k, p: power(), f: mod }); charge.k = null; };
export function init(el, pause) {
  onPause = pause; const zone = el.querySelector('#stick'), knob = el.querySelector('#knob'), base = el.querySelector('#base'); const R = 56;
  const mv = (e) => { const [cx, cy] = XY(e); let dx = cx - touch.x, dy = cy - touch.y; const d = Math.hypot(dx, dy); if (d > R) { touch.x += dx * (1 - R / d); touch.y += dy * (1 - R / d); dx *= R / d; dy *= R / d; } const m = Math.min(1, d / R), k = m < .12 ? 0 : 1; stick.x = dx / R * k; stick.y = dy / R * k; base.style.transform = `translate(${touch.x}px,${touch.y}px)`; knob.style.transform = `translate(${dx}px,${dy}px)`; };
  zone.addEventListener('pointerdown', (e) => { if (touch) return; const [cx, cy] = XY(e); touch = { id: e.pointerId, x: cx, y: cy }; try { zone.setPointerCapture(e.pointerId); } catch {} base.classList.add('on'); mv(e); });
  zone.addEventListener('pointermove', (e) => { if (touch && e.pointerId === touch.id) mv(e); });
  const end = (e) => { if (!touch || e.pointerId !== touch.id) return; touch = null; stick.x = stick.y = 0; base.classList.remove('on'); base.style.transform = knob.style.transform = ''; }; zone.addEventListener('pointerup', end); zone.addEventListener('pointercancel', end);
  el.querySelectorAll('[data-k]').forEach((b) => { const k = b.dataset.k; b.addEventListener('pointerdown', (e) => { e.preventDefault(); try { b.setPointerCapture(e.pointerId); } catch {} b.classList.add('on'); if (k === 'sprint') sprint(true); else down(k); }); const u = () => { b.classList.remove('on'); if (k === 'sprint') stick.sprint = false; else up(k); }; b.addEventListener('pointerup', u); b.addEventListener('pointercancel', u); });
  el.addEventListener('contextmenu', (e) => e.preventDefault());
  addEventListener('keydown', (e) => { if (!active) return; if (e.code === 'KeyP' || e.code === 'Escape') { onPause(); return; } if (e.repeat) { if (KEYS[e.code] || e.code.startsWith('Arrow')) e.preventDefault(); return; } held.add(e.code); if (KEYS[e.code]) { e.preventDefault(); down(KEYS[e.code]); } if (e.code === 'KeyQ') down('switch'); if (e.code.startsWith('Arrow')) e.preventDefault(); keys(); });
  addEventListener('keyup', (e) => { if (!held.delete(e.code)) return; if (KEYS[e.code]) up(KEYS[e.code]); keys(); }); addEventListener('blur', () => { held.clear(); if (!touch) { stick.x = stick.y = 0; stick.sprint = false; } });
}
function keys() { if (touch) return; const h = (a, b) => held.has(a) || held.has(b); let x = h('ArrowRight', 'KeyD') - h('ArrowLeft', 'KeyA'), y = h('ArrowDown', 'KeyS') - h('ArrowUp', 'KeyW'); const m = Math.hypot(x, y) || 1; stick.x = x / m; stick.y = y / m; { const q = h('ShiftLeft', 'ShiftRight'); if (q !== stick.sprint) sprint(q); } }
export function poll() {
  const g = [...(navigator.getGamepads?.() || [])].find((p) => p && p.connected); if (!g || !active) return; const x = g.axes[0] || 0, y = g.axes[1] || 0, m = Math.hypot(x, y);
  if (m > .18) { padOn = true; stick.x = x / Math.max(1, m); stick.y = y / Math.max(1, m); } else if (padOn && !touch) { padOn = false; stick.x = stick.y = 0; }
  const sp = g.buttons[7]?.pressed; if (sp !== pad.sp) { pad.sp = sp; sprint(!!sp); } for (const i in PAD) { const p = g.buttons[i]?.pressed; if (p && !pad[i]) down(PAD[i]); if (!p && pad[i]) up(PAD[i]); pad[i] = p; } const s = g.buttons[9]?.pressed; if (s && !pad.st) onPause(); pad.st = s;
}
