// 4막 한낮의 규칙: 거리 등불, 수레 타기, 지하의 순찰 등불, 과열된 감개, 끊긴 수레길. 각 함수는 Game을 받는다.
import { SOLID } from '../world/world.js';
import { B } from '../data/blocks.js';
import { cartCount, newCart } from '../machines/rails.js';
import { NOON, GAPS, GUARDS, TRACK } from '../world/noon.js';
import { contents } from '../machines/logistics.js';
import { sfx } from '../ui/audio.js';

export const HEAT = 95, TURNS = 6; // 감개가 터지기까지의 초, 제동 바퀴를 돌려야 하는 횟수
const is = (g, id) => !g.done && g.quest?.id === id;
// ---- 기계 쓰기. 처리했으면 true
export function useMachine(g, e, it) {
  if (e.type === 'rail') {
    if (it?.key === 'cart') { if (e.cart) return true; e.cart = Object.assign(newCart(), { from: e.a ?? 1, to: e.b ?? 0, wind: 14 }); const { v } = g.look(), D = [[1, 0], [-1, 0], 0, 0, [0, 1], [0, -1]], dot = d => v.x * D[d][0] + v.z * D[d][1]; if (dot(e.cart.from) > dot(e.cart.to)) [e.cart.from, e.cart.to] = [e.cart.to, e.cart.from]; g.inv.take(g.inv.sel, 1); g.swing = 1; sfx('machine'); g.emit('cart', { e }); g.emit('inv', {}); return true; }
    if (!e.cart) { if (it?.key === 'wrench') g.toast('레일은 이웃한 레일과 저절로 이어진다'); return !(it?.machine || it?.block); }
    if (it?.key === 'wrench') { const c = e.cart; e.cart = null; for (const [k, n] of Object.entries(contents({ cart: c }))) g.give(k, n); g.swing = 1; sfx('machine'); return true; }
    board(g, e); return true;
  }
  if (e.type === 'streetlamp') { if (!e.on) { e.on = true; g.world.setGlow(e.x, e.y, e.z, 15); g.swing = 1; sfx('ring'); g.particles.burst(e.x + 0.5, e.y + 2, e.z + 0.5, 16, ['#ffd35c', '#fff2c4'], 2, { glow: 1, g: -0.5 }); g.emit('light', { k: 'streetlamp' }); } return true; }
  if (e.type === 'brake') {
    if (g.heat === undefined) { g.toast(g.flags.freed ? '단단히 잠겨 있다' : '지금은 돌릴 까닭이 없다'); return true; } if (e.lock) return true;
    e.turn = (e.turn || 0) + 1; g.swing = 1; sfx('machine'); g.particles.burst(e.x + 0.5, e.y + 1.2, e.z + 0.5, 6, ['#ffd35c', '#ff8a4a'], 3, { glow: 1 }); if (e.turn >= TURNS) { e.lock = true; sfx('boom'); g.shake = 0.3; g.heat = Math.max(0, g.heat - 0.18); g.emit('braked', {}); g.toast('제동 바퀴가 잠겼다', 'done'); } return true;
  }
  if (e.type === 'pin') { const on = g.mobs.list.some(m => m.t.duo && !m.calm); if (!on) { g.toast('큰 시계의 톱니에 거는 빗장이다'); return true; } if (!(e.wait > 0)) { g.swing = 1; sfx('machine'); e.turn = (e.turn || 0) + 1; g.particles.burst(e.x + 0.5, e.y + 1, e.z + 0.5, 5, ['#7fe3d2', '#ffd35c'], 2.5, { glow: 1 }); if (e.turn < 4) return true; e.turn = 0; e.wait = 10; g.shake = 0.15; const n = [...g.world.entities.values()].filter(q => q.type === 'pin' && q.wait > 0).length; g.toast(`빗장 ${n}/3`, n > 2 ? 'done' : ''); } return true; }
  if (e.type === 'chained') { g.toast('대답이 없다. 막대 소리만 듣고 있다'); return true; }
  return false;
}
// ---- 수레 타기: 앞으로 밀면 태엽을 감고, 뒤로 밀면 멈춘다. 점프로 내린다
function board(g, e) { const c = e.cart, p = g.player; p.ride = { cart: c, yaw: c.yaw, t: 0 }; c.rider = true; sfx('place'); g.emit('ride', { k: 'cart' }); if (!g.flags.cartTip) { g.flags.cartTip = 1; g.toast(g.input?.touch ? '앞으로 밀면 달리고, 점프하면 내린다' : 'W로 달리고 S로 멈춘다. 점프하면 내린다', 'done'); } }
export function cartRide(g, dt) {
  const p = g.player, r = p.ride, c = r.cart, i = g.input, w = g.world; r.t += dt; if (c.X === undefined) return; if (!isFinite(r.yaw)) r.yaw = c.yaw; p.flash = Math.max(0, p.flash - dt * 2.5); p.inv = Math.max(0, p.inv - dt); p.ringCd = Math.max(0, p.ringCd - dt); p.st = Math.min(p.maxSt, p.st + dt * 16);
  const here = g.factory.rails?.some(e => e.cart === c); if (p.dead || !here || i.jump && r.t > 0.4) { c.rider = false; p.ride = null; for (const [a, b] of [[Math.cos(p.yaw), -Math.sin(p.yaw)], [-Math.cos(p.yaw), Math.sin(p.yaw)], [0, 0]]) { const x = p.x + a * 1.2, z = p.z + b * 1.2, y = Math.floor(p.y + 0.3); if (a === 0 && b === 0 || !SOLID[w.get(Math.floor(x), y, Math.floor(z))] && !SOLID[w.get(Math.floor(x), y + 1, Math.floor(z))]) { Object.assign(p, { x, z, y: y + 0.05, vy: 0, vx: 0, vz: 0 }); break; } } p.jumped = true; return; }
  if (i.f > 0.2) { if (c.v < 0.3) { const ahead = Math.cos(c.yaw - p.yaw); if (ahead < -0.3) { [c.from, c.to] = [c.to, c.from]; c.p = 1 - c.p; r.flip = true; } } c.wind = Math.max(c.wind, 1.2); } else if (i.f < -0.2) { c.wind = 0; c.v *= Math.max(0, 1 - dt * 4); }
  let d = Math.atan2(Math.sin(c.yaw - r.yaw), Math.cos(c.yaw - r.yaw)); if (r.flip) { d = 0; r.flip = false; } r.yaw = c.yaw; if (Math.abs(d) < 1.8) p.yaw += d; p.x = c.X; p.z = c.Z; p.y = c.Y + 0.28 + (c.tilt ? 0.3 : 0); p.vx = Math.sin(c.yaw) * c.v; p.vz = Math.cos(c.yaw) * c.v; p.vy = 0; p.ground = true;
  if (c.v > 1 && (r.s = (r.s || 0) - dt * c.v) < 0) { r.s = 1.6; sfx('click'); }
}
// ---- 지역이 열릴 때와 퀘스트가 바뀔 때 필요한 것
export function gate(g, open) { const w = g.world; for (let x = 67; x < 70; x++) for (let y = 27; y < 30; y++) if (w.get(x, y, 100) === B.iron_gate) { w.set(x, y, 100, 0); open = true; } if (open) sfx('machine'); }
const towerGate = g => { const w = g.world; for (let x = 111; x < 114; x++) for (let y = 46; y < 49; y++) if (w.get(x, y, 52) === B.iron_gate) w.set(x, y, 52, 0); };
export function freeAll(g) { const w = g.world; let n = 0; for (const e of [...w.entities.values()]) if (e.type === 'chained') { w.removeEntity(e); if (n++ % 6 === 0) g.particles.burst(e.x + 0.5, e.y + 0.8, e.z + 0.5, 10, ['#ffd35c', '#c3cbd0'], 3, { glow: 1 }); } }
export const openTower = g => { towerGate(g); sfx('machine'); };
const inRing = (p) => p.y < 24 && p.x > 64 && p.x < 155 && p.z > 98 && p.z < 136;

export function noonStep(g, dt) {
  const p = g.player, w = g.world, F = NOON; if (g.region !== 'noon') { g.heat = undefined; return; }
  // 막대 소리: 광장과 지하에서 박자를 맞춘다
  if ((g.stick = (g.stick || 0) - dt) < 0) { g.stick = 1.2; if (p.y < 24 && !g.flags.freed) sfx('stick', Math.min(20, Math.hypot(p.x - F.ruin.x, p.z - F.ruin.z) * 0.3)); }
  if (g.heat !== undefined) {
    if (!is(g, 'under') || g.prog[3] >= 3) g.heat = undefined; else if (!g.busyTalk) {
      g.heat += dt / HEAT; if (Math.random() < dt * (4 + g.heat * 20)) g.particles.add(F.ruin.x + (Math.random() - 0.5) * 2, F.ruin.y + 2 + Math.random() * 2, F.ruin.z + (Math.random() - 0.5) * 2, { vy: 1.6, g: -0.6, col: Math.random() < 0.5 ? '#ff5a3a' : '#ffb05a', glow: 1, size: 0.12, life: 0.9 });
      if (g.heat > 1) { g.heat = 0.45; g.shake = 0.9; sfx('boom'); g.toast('감개가 불을 뿜었다! 제동 바퀴를 마저 잠가야 한다', 'bad'); const d = Math.hypot(p.x - F.ruin.x, p.z - F.ruin.z); if (d < 16) p.hurt(34, (p.x - F.ruin.x) / (d || 1), (p.z - F.ruin.z) / (d || 1), 9); }
    }
  }
  if ((g.nt = (g.nt || 0) - dt) > 0) return; g.nt = 0.5;
  for (const e of w.entities.values()) if (e.type === 'sunlamp' && e.on && Math.hypot(e.x + 0.5 - p.x, e.z + 0.5 - p.z) < 5 && Math.abs(e.y - p.y) < 4 && !p.dead) { p.hp = Math.min(p.maxHp, p.hp + 1.5); break; }
  if (g.flags.freed && !g.freedAll) { g.freedAll = true; freeAll(g); } if (g.done) return; const q = g.quest?.id;
  if (q === 'rails' && g.prog[0] < 1) { const left = GAPS.filter(([x, z]) => w.entity(x, 27, z)?.type !== 'rail').length; if (!left) { g.emit('ring', {}); g.toast('수레길이 한 바퀴 이어졌다', 'done'); sfx('ring'); } }
  if (q === 'under') {
    if (g.prog[0] >= 1) gate(g); const carts = (g.factory.rails || []).filter(e => e.y < 24);
    if (carts.length && !carts.some(e => e.cart) && !p.ride) { const e = w.entity(73, 14, 117); if (e?.type === 'rail') e.cart = Object.assign(newCart(), { from: 1, to: 0, slots: [{ k: 'cobble', n: 12 }, null, null, null, null, null] }); }
    if (inRing(p) && g.prog[2] < 1) { const L = g.mobs.list.filter(m => m.kind === 'patrol' && !m.dead); GUARDS.forEach(([x, z], i) => { if (!L.some(m => m.post === i) && Math.hypot(p.x - x, p.z - z) > 9) { const m = g.mobs.spawnAt('patrol', x, z, 14); if (m) Object.assign(m, { post: i, hx: x, hz: z }); } }); }
    if (g.prog[2] >= 1 && g.prog[3] < 3 && g.heat === undefined && !g.talking) { g.heat = 0.05; g.toast('감개가 달아오른다! 제동 바퀴 세 개를 돌려 잠그자', 'bad'); for (const e of w.entities.values()) if (e.type === 'brake' && !e.lock) e.turn = 0; }
    if (g.prog[2] >= 1) for (const m of g.mobs.list) if (m.kind === 'patrol') { m.gone = true; m.p.remove(); }
  }
  if (q === 'clock' && g.prog[1] >= 1 && g.prog[2] < 1 && p.y > 44 && !p.dead && !g.talking && !g.mobs.list.some(m => m.t.duo)) {
    const go = () => { for (const [k, x] of [['bighand', -5], ['smallhand', 5]]) g.mobs.spawnAt(k, F.tower.x + x, F.tower.z - 5, F.tower.y); g.hands = { t: 20, on: 'bighand' }; sfx('boom'); g.shake = 0.5; g.emit('wake', { k: 'hands' }); }; if (g.flags.metHands) go(); else { g.flags.metHands = 1; g.scene_('S28a', go); }
  }
}
// ---- 순찰 등불: 정해진 길을 오가며 앞을 비춘다. 걸어가는 사람은 알아보고, 수레에 탄 짐은 지나친다
export function patrol(M, m, dt, d, dx, dz) {
  const g = M.game, p = g.player; if (m.alarm > 0) { m.alarm -= dt; M.walk(m, dt, p.x, p.z, d > 4 ? 2.6 : 0); if (Math.random() < dt * 14) g.particles.add(m.x, m.y + 1.9, m.z, { col: '#ff5a3a', glow: 1, g: -1, size: 0.12, life: 0.5 }); return; }
  m.side ??= m.post % 2 ? 1 : -1; const tx = m.hx + m.side * 7; if (Math.abs(tx - m.x) < 0.8 || m.blocked) { if ((m.rest = (m.rest ?? 1.4) - dt) < 0) { m.side *= -1; m.rest = 1.4; } M.walk(m, dt, m.x, m.z, 0); } else M.walk(m, dt, tx, m.hz, 1.5);
  if ((m.beam = (m.beam || 0) - dt) < 0) { m.beam = 0.09; for (let i = 0; i < 2; i++) { const a = m.yaw + (Math.random() - 0.5) * 1.05, l = 1.5 + Math.random() * 7; g.particles.add(m.x + Math.sin(a) * l, m.y + 0.12 + Math.random() * 0.2, m.z + Math.cos(a) * l, { col: '#ffe28a', glow: 1, g: 0, size: 0.09, life: 0.5 }); } }
  const seen = !p.dead && !p.ride?.cart && d < 8.5 && Math.abs(p.y - m.y) < 3 && (d < 1.6 || (dx * Math.sin(m.yaw) + dz * Math.cos(m.yaw)) / (d || 1) > 0.86) && !g.world.raycast({ x: m.x, y: m.y + 1.5, z: m.z }, { x: dx / (d || 1) || 1e-6, y: (p.y + 1.2 - m.y - 1.5) / (d || 1) || 1e-6, z: dz / (d || 1) || 1e-6 }, d, id => SOLID[id]);
  m.see = seen ? (m.see || 0) + dt : Math.max(0, (m.see || 0) - dt * 0.6); if (m.see > (g.input?.sneak ? 0.8 : 0.35)) { m.see = 0; alarm(g, m); }
}
export function alarm(g, m) {
  m.alarm = 7; m.act = 'alarm'; sfx('bad'); sfx('ring'); g.emit('alarm', {}); g.toast('순찰 등불에 들켰다! 초침대원이 온다', 'bad'); if (g.mobs.list.filter(q => q.kind === 'guard' && !q.dead).length > 3) return;
  const p = g.player; for (const s of [-1, 1]) { const x = Math.max(70, Math.min(122, m.x + (m.x > p.x ? 7 : -7) + s)), q = g.mobs.spawnAt('guard', x, 117 + s * 2, 14); if (q) { q.angry = true; q.tough = true; } }
}
export { cartCount, TRACK };
