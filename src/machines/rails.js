// 수레길: 이어진 레일 위를 수레가 달린다. 신호 장치가 구간을 지키고, 승강장이 싣고 내린다. 화면 없이 돈다.
import { DIR } from '../data/machines.js';
import { ITEMS } from '../data/items.js';

const FLAT = [0, 1, 4, 5], SPEED = 5.2, SLOTS = 6;
export const newCart = () => ({ slots: Array(SLOTS).fill(null), from: 1, to: 0, p: 0.5, v: 0, wind: 0 });
export const cartCount = c => c.slots.reduce((n, s) => n + (s?.n || 0), 0);
const at = (w, e, d) => { const [a, , c] = DIR[d]; for (const y of [0, 1, -1]) { const n = w.entity(e.x + a, e.y + y, e.z + c); if (n?.type === 'rail') return [n, y]; } return null; };

// 레일마다 이을 두 쪽을 고른다. up: 오르막이면 오르는 쪽 방향
export function shapeRails(world) {
  const rails = [...world.entities.values()].filter(e => e.type === 'rail');
  for (const e of rails) {
    const c = FLAT.map(d => [d, at(world, e, d)]).filter(([, n]) => n), has = d => c.some(q => q[0] === d); let two;
    if (!c.length) two = e.a === undefined ? [1, 0] : [e.a, e.b]; else if (c.length === 1) two = [c[0][0] ^ 1, c[0][0]];
    else if (c.length === 2) two = [c[0][0], c[1][0]]; else if (e.a !== undefined && has(e.a) && has(e.b)) two = [e.a, e.b]; else two = has(0) && has(1) ? [1, 0] : has(4) && has(5) ? [5, 4] : [c[0][0], c[1][0]];
    [e.a, e.b] = two; const up = c.find(([d, n]) => n[1] === 1 && two.includes(d)); e.up = up ? up[0] : -1; if (up) { e.a = up[0] ^ 1; e.b = up[0]; }
    const k = e.cart; if (k && !(k.from === e.a && k.to === e.b || k.from === e.b && k.to === e.a)) { k.from = e.a; k.to = e.b; k.p = 0.5; }
  } return rails;
}
// d쪽으로 이어지는 다음 레일 (서로 이어져 있을 때만)
export function nextRail(world, e, d) { if (d !== e.a && d !== e.b) return null; const n = at(world, e, d)?.[0]; return n && (n.a === (d ^ 1) || n.b === (d ^ 1)) ? n : null; }
export function cartPos(e, c) {
  const k = c.p, d = k < 0.5 ? c.from : c.to, t = Math.abs(k - 0.5), [a, , b] = DIR[d], y = e.up >= 0 ? (c.to === e.up ? k : 1 - k) : 0, f = DIR[c.from], o = DIR[c.to];
  const turn = f[0] + o[0] || f[2] + o[2], s = turn ? Math.min(1, Math.max(0, (k - 0.2) / 0.6)) : 1, vx = -f[0] * (1 - s) + o[0] * s, vz = -f[2] * (1 - s) + o[2] * s; return { x: e.x + 0.5 + a * t, y: e.y + y, z: e.z + 0.5 + b * t, yaw: Math.atan2(vx, vz), tilt: e.up >= 0 ? (c.to === e.up ? 1 : -1) : 0 };
}
const flip = c => { [c.from, c.to] = [c.to, c.from]; c.p = 1 - c.p; };
const signalAt = (world, e) => { for (const d of FLAT) { const s = world.entity(e.x + DIR[d][0], e.y, e.z + DIR[d][2]); if (s?.type === 'signal' && s.d === (d ^ 1)) return s; } return null; };
// 다음 신호까지의 구간에 다른 수레가 있는가
function busyAhead(world, e, c) { let q = e, d = c.to; for (let i = 0; i < 300; i++) { const n = nextRail(world, q, d); if (!n || n === e) return false; if (n.cart && n.cart !== c) return true; if (signalAt(world, n)) return false; d = n.a === (d ^ 1) ? n.b : n.a; q = n; } return false; }

export function stepRails(ctx, rails, dt, tools) {
  const { world } = ctx, moved = new Set();
  for (const e of world.entities.values()) if (e.type === 'signal') e.red = false;
  for (const e of rails) {
    const c = e.cart; if (!c || moved.has(c)) continue; moved.add(c); c.wind = Math.max(0, c.wind - dt); let hold = false;
    if (c.p >= 0.5 && c.p < 0.62) {
      const dp = dock(world, e); if (dp && c.last !== dp.x + ',' + dp.z) hold = serve(ctx, dp, c, dt, tools);
      const s = signalAt(world, e); if (!hold && s && busyAhead(world, e, c)) { hold = true; s.red = true; }
    }
    if (hold) { c.v = 0; c.p = 0.5; Object.assign(c, pos(e, c)); continue; }
    c.v += ((c.wind > 0 ? SPEED : 0) - c.v) * Math.min(1, dt * (c.wind > 0 ? 2.2 : 0.9)); if (c.v < 0.05) { c.v = 0; Object.assign(c, pos(e, c)); continue; }
    const was = c.p; c.p += c.v * dt; if (was < 0.5 && c.p > 0.5 && (dock(world, e) || signalAt(world, e))) c.p = 0.5; // 승강장과 신호 앞에서는 가운데를 지나치지 않는다
    if (c.p < 1) { Object.assign(c, pos(e, c)); continue; }
    const n = nextRail(world, e, c.to);
    if (!n) { c.p = 1; flip(c); c.v *= 0.4; c.last = null; Object.assign(c, pos(e, c)); continue; } // 길 끝에서는 돌아선다
    if (n.cart) { if (c.v > 1.2) crash(ctx, e, c, n.cart); c.p = 0.98; c.v = 0; Object.assign(c, pos(e, c)); continue; }
    const d = c.to; e.cart = null; n.cart = c; c.from = d ^ 1; c.to = n.a === c.from ? n.b : n.a; c.p -= 1; c.last = null; Object.assign(c, pos(n, c)); ctx.emit('rolled', { x: n.x, y: n.y, z: n.z, c });
  }
}
const pos = (e, c) => { const q = cartPos(e, c); return { X: q.x, Y: q.y, Z: q.z, yaw: q.yaw, tilt: q.tilt }; };
function crash(ctx, e, c, o) { // 부딪치면 짐이 쏟아지고 둘 다 힘이 풀린다
  for (const k of [c, o]) { k.wind = Math.min(k.wind, 0.5); const i = k.slots.findIndex(Boolean); if (i >= 0) { const s = k.slots[i], n = Math.min(s.n, 4); ctx.spill(s.k, n, e.x + 0.5, e.y + 0.9, e.z + 0.5); s.n -= n; if (!s.n) k.slots[i] = null; } }
  ctx.emit('crash', { x: e.x, y: e.y, z: e.z });
}
function dock(world, e) { for (const d of FLAT) { const s = world.entity(e.x + DIR[d][0], e.y, e.z + DIR[d][2]); if (s?.type === 'depot' && s.d === (d ^ 1)) return s; } return null; }
function serve(ctx, dp, c, dt, { pull, accept, chestAdd }) { // 멈춰 세우고 싣거나 내린다. true면 아직 붙잡는다
  const b = ctx.world.entity(dp.x - DIR[dp.d][0], dp.y, dp.z - DIR[dp.d][2]); dp.has = 0.3; if (c.dock !== dp.x + ',' + dp.z) { c.dock = dp.x + ',' + dp.z; c.rest = 1.4; c.tick = 0; }
  c.rest -= dt; c.tick -= dt; if (b && c.tick <= 0) {
    c.tick = 0.12; let ok = false;
    if (dp.mode === 'out') { const i = c.slots.findIndex(s => s && accept(ctx, b, s.k, dp.d ^ 1, true)); if (i >= 0) { const s = c.slots[i]; accept(ctx, b, s.k, dp.d ^ 1); ctx.emit('unload', { k: s.k, e: dp }); if (--s.n <= 0) c.slots[i] = null; ok = true; } }
    else { const free = c.slots.some(s => !s) || c.slots.some(s => s.n < ITEMS[s.k].max); if (free) { const k = pull(b); if (k) { if (chestAdd(c.slots, k)) accept(ctx, b, k, dp.d ^ 1); else ok = true; } } }
    if (ok) { c.rest = 0.8; dp.busy = true; }
  }
  if (c.rest > 0) return true; if (!dp.rpm && c.wind < 8) return true; if (dp.rpm) c.wind = 90; c.last = c.dock; c.dock = null; return false;
}
