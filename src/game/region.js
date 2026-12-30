// 지역마다 다른 것: 바람, 깜빡이는 낮밤, 줄 타기, 지역 이동. 각 함수는 Game을 받는다.
import { DIR } from '../data/machines.js';
import { SOLID, idx } from '../world/world.js';
import { PLACES, generate } from '../world/worldgen.js';
import { BARAM, BARAM_FIXED, generateBaram } from '../world/baram.js';
import { SOE, SOE_FIXED, generateSoe } from '../world/soe.js';
import { NOON, NOON_FIXED, generateNoon } from '../world/noon.js';
import { SALT, SALT_FIXED, generateSalt } from '../world/salt.js';
import { AXLE, AXLE_FIXED, generateAxle } from '../world/axle.js';
import { cartRide } from './noon.js';
import { sfx } from '../ui/audio.js';

export const REGIONS = {
  mul: { name: '물레골', act: '1막', desc: '강가 방앗간 마을. 물이 흔하고 들이 넓다.', places: PLACES, gen: 2, make: generate, fixed: [['signpost', 97, 0, 115, 5], ['winder', 51, 31, 58, 4]] },
  baram: { name: '바람턱', act: '2막', desc: '두 동강 난 흰 벼랑. 낮밤이 깜빡이고, 낮에만 바람이 분다.', places: BARAM, gen: 1, make: generateBaram, fixed: BARAM_FIXED, open: 'road' },
  soe: { name: '쇠못벌', act: '3막', desc: '거대한 못과 팔이 꽂힌 붉은 벌판. 언제나 해 질 녘이고, 종을 무게로 판다.', places: SOE, gen: 1, make: generateSoe, fixed: SOE_FIXED, open: 'dusk', dusk: 0.752, sky: '해 질 녘', nap: '해가 지지도 뜨지도 않아 눈만 붙였다. 체력이 돌아왔다', hush: 18, safe: 17 },
  noon: { name: '한낮', act: '4막', desc: '덮개가 9년째 닫힌 도시. 등불 수만 개가 켜져 있고, 수레길이 도시를 돈다.', places: NOON, gen: 1, make: generateNoon, fixed: NOON_FIXED, open: 'firstcart', dusk: 0.955, sky: '9년째 밤', nap: '아침을 기다리지 않고 눈을 붙였다. 체력이 돌아왔다', hush: 60, safe: 56 },
  salt: { name: '볕받이', act: '5막', desc: '12년째 정오인 소금과 유리의 사막. 떨어진 덮개 조각 밑에 소리 없는 마을이 있다.', places: SALT, gen: 1, make: generateSalt, fixed: SALT_FIXED, open: 'saltroad', dusk: 0.5, sky: '12년째 정오', nap: '그늘에서 눈을 붙였다. 일어나 보니 그대로 정오다. 체력이 돌아왔다', hush: 0, safe: 34 },
  axle: { name: '굴대', act: '6막', desc: '다섯 다리가 모이는 검은 기둥. 맨 아래에서 세상의 태엽이 풀리고 있다.', places: AXLE, gen: 1, make: generateAxle, fixed: AXLE_FIXED, open: 'axleroad', dusk: 0.77, sky: '멎기 직전의 저녁', nap: '모닥불 곁에서 눈을 붙였다. 체력이 돌아왔다', hush: 0, safe: 40 },
};
// ---- 바람: 바람개비와 골짜기 바람이 미는 범위
export function airColumns(g) {
  const w = g.world, out = [];
  for (const e of w.entities.values()) {
    if ((e.type !== 'fan' && e.type !== 'bigfan') || !e.rpm) continue; const big = e.type === 'bigfan', [a, b, c] = DIR[e.d], max = big ? 17 : Math.min(14, 5 + Math.abs(e.rpm) * 0.2); let n = 0;
    while (n < max && !SOLID[w.get(e.x + a * (n + 1), e.y + b * (n + 1), e.z + c * (n + 1))]) n++; out.push({ x: e.x + 0.5, y: e.y + 0.5, z: e.z + 0.5, a, b, c, len: Math.min(n, max) + 0.5, r: big ? 2.3 : 1.15, pow: big ? 1.15 : 1 });
  }
  for (const d of w.drafts || []) out.push({ x: d.x, y: d.y0, z: d.z, a: 0, b: 1, c: 0, len: d.y1 - d.y0, r: d.r, pow: 0.85 });
  return out;
}
export function blow(cols, o, dt, k = 1) { // o를 바람이 민다. 떠오르면 true
  let up = false; for (const s of cols) {
    const dx = o.x - s.x, dy = o.y + 0.4 - s.y, dz = o.z - s.z, along = dx * s.a + dy * s.b + dz * s.c; if (along < -0.3 || along > s.len) continue;
    if (Math.abs(s.a ? 0 : dx) > s.r || Math.abs(s.b ? 0 : dy) > s.r + 0.6 || Math.abs(s.c ? 0 : dz) > s.r) continue;
    if (s.b > 0) { const want = Math.min(8 * s.pow, (s.len - along) * 2.2); o.vy += (want - o.vy) * Math.min(1, dt * 6) + 25 * dt * k; if (want > 0.4) o.ground = false; up = true; } else { const f = 62 * (1 - along / s.len * 0.6) * s.pow * dt * k; o.vx += s.a * f; o.vy += s.b * f * 0.6; o.vz += s.c * f; }
  } return up;
}
// 바람이 보이게 흰 줄기를 흘려보낸다
export function streaks(g, dt) { const p = g.player; for (const s of g.columns) { if (Math.hypot(s.x - p.x, s.z - p.z) > 34 || Math.random() > dt * (s.r > 2 ? 16 : 9)) continue; const q = () => (Math.random() - 0.5) * 2 * s.r, t = Math.random() * s.len * 0.6, v = 7; g.particles.add(s.x + s.a * t + (s.a ? 0 : q()), s.y + s.b * t + (s.b ? 0 : q()), s.z + s.c * t + (s.c ? 0 : q()), { vx: s.a * v, vy: s.b * v, vz: s.c * v, g: 0, size: 0.07, life: 0.7, col: '#eef4ee' }); } }

// ---- 줄기둥: 서로 보이는 두 기둥 가운데 하나라도 돌면 줄이 걸린다
export const TOP = 2.35;
export function ropeLinks(g) {
  const w = g.world, ms = [...w.entities.values()].filter(e => e.type === 'mast'), out = [];
  for (let i = 0; i < ms.length; i++) for (let j = i + 1; j < ms.length; j++) {
    const a = ms[i], b = ms[j]; if (!a.rpm && !b.rpm) continue; const dx = b.x - a.x, dy = b.y - a.y, dz = b.z - a.z, l = Math.hypot(dx, dy, dz); if (l < 5 || l > 72) continue;
    if (w.raycast({ x: a.x + 0.5, y: a.y + TOP, z: a.z + 0.5 }, { x: dx / l || 1e-9, y: dy / l || 1e-9, z: dz / l || 1e-9 }, l - 0.6, id => SOLID[id])) continue; out.push([a, b, l]);
  } return out;
}
export function ride(g, e) {
  const { v } = g.look(); let best = null, bd = 0.2; for (const [a, b, l] of g.ropes) { const o = a === e ? b : b === e ? a : null; if (!o) continue; const dot = ((o.x - e.x) * v.x + (o.z - e.z) * v.z) / (l * (Math.hypot(v.x, v.z) || 1)); if (dot > bd) { bd = dot; best = [o, l]; } }
  if (!best) { sfx('bad'); g.toast(g.ropes.some(r => r.includes(e)) ? '건너편 줄기둥을 바라보고 눌러야 한다' : e.rpm ? '마주 볼 줄기둥이 없다 (72칸 안, 사이가 트여 있어야 한다)' : '줄기둥이 돌아야 줄이 걸린다'); return; }
  g.player.ride = { a: e, b: best[0], l: best[1], t: 0 }; g.swing = 1; sfx('machine');
}
export function rideStep(g, dt) {
  if (g.player.ride.cart) return cartRide(g, dt);
  const p = g.player, r = p.ride, w = g.world, sp = 9; r.t = Math.min(1, r.t + dt * sp / r.l); const k = r.t, sag = Math.sin(k * Math.PI) * Math.min(3, r.l * 0.06), at = q => r.a[q] + (r.b[q] - r.a[q]) * k + 0.5; p.vx = p.vy = p.vz = 0; p.ground = false; p.x = at('x'); p.z = at('z'); p.y = at('y') + TOP - 2.5 - sag;
  if (Math.random() < dt * 14) g.particles.add(p.x, p.y + 2.1, p.z, { col: '#ffd35c', glow: 1, g: 6, vx: (Math.random() - 0.5) * 2, vz: (Math.random() - 0.5) * 2, life: 0.4 }); if ((r.s = (r.s || 0) - dt) < 0) { r.s = 0.3; sfx('click'); }
  if (k < 1) return; const b = r.b, dx = Math.sign(Math.round((b.x - r.a.x) / r.l * 1.4)), dz = Math.sign(Math.round((b.z - r.a.z) / r.l * 1.4)); p.ride = null; let spot = [b.x, b.y + 1, b.z];
  for (const [i, j] of [[dx, dz], [dx, 0], [0, dz], [-dx, -dz], [1, 0], [-1, 0], [0, 1], [0, -1]]) for (const y of [b.y, b.y + 1]) if ((i || j) && !SOLID[w.get(b.x + i, y, b.z + j)] && !SOLID[w.get(b.x + i, y + 1, b.z + j)] && SOLID[w.get(b.x + i, y - 1, b.z + j)] && spot[0] === b.x && spot[2] === b.z) spot = [b.x + i, y, b.z + j];
  Object.assign(p, { x: spot[0] + 0.5, y: spot[1] + 0.02, z: spot[2] + 0.5 }); sfx('place'); g.emit('ride', { k: 'mast' });
}
// ---- 깜빡이는 낮밤: 감개터가 고장 난 동안 1분 남짓마다 낮과 밤이 바뀐다. 밤에는 바람이 멎는다
export const flickering = g => g.region === 'baram' && !g.flags.baram;
export function flicker(g, dt) {
  const f = g.flick ??= { night: false, t: 60 }; if ((f.t -= dt) <= 0) { f.night = !f.night; f.t = f.night ? 38 : 72; sfx('ring'); if (!g.flags.flickTip) { g.flags.flickTip = 1; g.toast('낮밤이 뒤집혔다. 바람이 멎는다', 'bad'); } }
  const want = f.night ? 0.93 : 0.5, c = g.clock; if (Math.abs(c - want) > 0.002) { const d = f.night ? (c > 0.93 ? -0.01 : 1) : c < 0.5 ? 1 : c > 0.55 ? 1 : -0.02; g.clock = (c + d * dt * 0.24 + 1) % 1; if (c < want && g.clock > want) g.clock = want; }
  g.world.wind = f.night ? 0 : 1;
}
// 떠나 있던 시간만큼 공장을 돌린다 (최대 10분, 실제 계산은 1.5초까지만)
export function catchUp(g, sec) { const n = Math.min(12000, Math.round(sec * 20)), t = Date.now(), made = g.stats.made, coin = g.player.coin; g.quiet = true; let i = 0; for (; i < n; i++) { g.factory.update(0.05); if (!(i & 127) && Date.now() - t > 1500) break; } g.quiet = false; return { sec: i / 20, made: g.stats.made - made, coin: g.player.coin - coin }; }
export const cellFree = (w, x, y, z) => !SOLID[w.get(x, y, z)] && !w.entities.has(idx(x, y, z));
