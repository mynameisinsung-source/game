// 6막 지역 '굴대'. 다섯 다리가 모이는 기둥. 안은 네 층이고, 내려갈수록 오래된 기계가 나오며 맨 아래에 큰태엽이 있다.
import { B } from '../data/blocks.js';
import { W, H, WL, idx, inside } from './world.js';
import { makeNoise, rng } from './noise.js';

const G = 26, C = 96, R = 20, OUT = 24; // 다리 높이, 가운데, 방과 벽의 반지름
export const FLOORS = [G, 18, 10, 2]; // 층마다 바닥 블록의 높이
const F1 = 27, F2 = 19, F3 = 11, F4 = 3;
export const AXLE = {
  spawn: { x: C, z: 176, name: '굴대' }, gate: { x: C - 2, z: 172, y: F1, name: '길목' }, village: { x: C, z: 140, r: 10, y: G, name: '마지막 모닥불' },
  fire: { x: C, z: 143, y: F1, near: 6, name: '마지막 모닥불' }, door: { x: C, z: 119, y: F1, near: 5, name: '굴대의 문' }, mold: { x: 82, z: C, y: F1, near: 5, name: '도래의 종틀' },
  lock1: { x: 86, z: 89, y: F1, near: 4, name: '빠르기 자물쇠' }, lock2: { x: 106, z: 104, y: F2, near: 4, name: '고름 자물쇠' }, lock3: { x: 93, z: 86, y: F3, near: 4, name: '빛 자물쇠' },
  wedge: { x: 109, z: C, y: F3, near: 5, name: '큰쐐기' }, roster: { x: 80, z: 100, y: F3, near: 5, name: '교대 명부실' }, room: { x: 98, z: 87, y: F4, near: 6, name: '감는 방' }, ruin: { x: C, z: C, r: 24, y: G, name: '굴대' }, head: { x: 99, z: 93, y: F4, near: 4, name: '큰태엽의 머리' }, chairs: { x: C, z: C, y: F4, near: 9, name: '듣는 의자' }, pipes: { x: 87, z: C, y: F4, near: 5, name: '해솥 옆' }, veins: [],
};
// 계단을 막은 문: [층 바닥 높이, x, z 가운데]
export const GATES = [[F1, 89, 83], [F2, 103, 109], [F3, 89, 83]];
export const CHAIRS = [[103, 92, 1], [103, 100, 1], [100, 103, 5], [92, 103, 5], [94, 89, 4]];
export const RING = []; { const on = (x, z) => RING.push([x, z]); for (let x = 90; x <= 96; x++) on(x, 90); for (let z = 91; z <= 102; z++) on(90, z); for (let x = 91; x <= 102; x++) on(x, 102); for (let z = 101; z >= 92; z--) on(102, z); for (let x = 84; x < 90; x++) on(x, C); on(81, C); on(82, C); }
// 빠져 있는 자리: 플레이어가 채운다
export const MISSING = [[81, C], [84, C], [85, C], [90, 93], [90, 99], [95, 102], [96, 102], [102, 96]];
const gone = ([x, z]) => MISSING.some(m => m[0] === x && m[1] === z);
export const LEDGERS = [[77, 93], [76, 97], [78, 104]], MOBS2 = [[84, 102], [90, 108], [82, 90], [108, 90], [100, 80]];
export const AXLE_FIXED = [
  ['signpost', C - 2, F1, 172, 0], ['nameplate', C + 4, F1, 121, 4], ['nameplate', 82, F1, C, 0], ['firstbell', 82, F1, 91, 0],
  ['oldspring', 80, F1, 88, 0], ['speedlock', 86, F1 + 1, 89, 0],
  ['pulse', 110, F2, 104, 1], ['steadylock', 106, F2, 104, 1],
  ['skylens', 81, F3, 92, 0], ['lightlock', 93, F3, 86, 1], ...LEDGERS.map(([x, z]) => ['nameplate', x, F3, z, 0]), ['nameplate', 112, F3, 102, 1],
  ['sunpot', 80, F4, C, 0], ['skylens', 80, F4, C - 3, 4], ['skylens', 80, F4, C + 3, 5], ['skylens', 77, F4, C, 0], ['springhead', 99, F4, 93, 5],
  ...RING.filter(r => !gone(r)).map(([x, z]) => ['steam_pipe', x, F4, z, 0]), ...CHAIRS.map(([x, z, d]) => ['listen_chair', x, F4, z, d]),
];

export function generateAxle(world, progress = () => {}) {
  const { seed, blocks } = world, N1 = makeNoise(seed), N2 = makeNoise(seed + 77), rand = rng(seed + 5);
  const put = (x, y, z, b) => { x = Math.round(x); y = Math.round(y); z = Math.round(z); if (inside(x, y, z) && y > 0) blocks[idx(x, y, z)] = b; }, get = (x, y, z) => blocks[idx(x, y, z)];
  const box = (x0, y0, z0, x1, y1, z1, b) => { for (let x = x0; x <= x1; x++) for (let z = z0; z <= z1; z++) for (let y = y0; y <= y1; y++) put(x, y, z, typeof b === 'function' ? b(x, y, z) : b); };
  // ---- 바다와 굴대가 선 바위섬
  for (let z = 0; z < W; z++) for (let x = 0; x < W; x++) { const d = Math.hypot(x - C, z - C), h = Math.round(d < 34 ? G : d < 46 ? G - (d - 34) * 1.6 + N1.fbm(x / 9, z / 9, 3) * 4 : 5 + N1.fbm(x / 26, z / 26, 3) * 5); for (let y = 0; y <= Math.max(WL, h); y++) blocks[idx(x, y, z)] = y === 0 ? B.bedrock : y > h ? B.water : y === h && d < 46 ? (N2.fbm(x / 7, z / 7, 2) > 0.1 ? B.cobble : B.slate) : B.stone; }
  progress(0.3);
  // ---- 기둥: 검은 쇠 벽에 바랜 금 띠. 구름까지 이어지는 윗부분은 화면에서 그린다
  for (let z = C - OUT; z <= C + OUT; z++) for (let x = C - OUT; x <= C + OUT; x++) { const d = Math.hypot(x - C, z - C); if (d > OUT + 0.4) continue; const a = Math.atan2(z - C, x - C), rib = Math.abs(((a / 6.2832 * 15) % 1 + 1.5) % 1 - 0.5) < 0.12; for (let y = 1; y < H - 1; y++) { const wall = d > R + 0.4, slab = FLOORS.some(f => y <= f && y > f - 2) || y === 1; let b = 0; if (wall) b = d > OUT - 0.6 && rib ? B.casing : y % 12 === 0 ? B.casing : B.nail_iron; else if (slab) b = B.slate; else if (y > 46) b = y === 47 ? B.nail_iron : 0; put(x, y, z, b); } }
  progress(0.5);
  // 층마다 다른 바닥 무늬와 가운데 굴대
  const pal = [[B.navy_brick, B.casing, B.chalk_brick], [B.planks, B.copper_block || B.casing, B.brick], [B.chalk_brick, B.casing, B.white_tile], [B.slate, B.casing, B.nail_iron]];
  FLOORS.forEach((f, i) => { const [a, b, c] = pal[i]; for (let x = C - R; x <= C + R; x++) for (let z = C - R; z <= C + R; z++) { const d = Math.hypot(x - C, z - C); if (d > R + 0.4) continue; put(x, f, z, Math.abs(d - 16) < 0.6 || Math.abs(d - 6) < 0.6 ? b : (Math.round(d) + (Math.atan2(z - C, x - C) * 6 | 0)) % 3 === 0 ? c : a); if (i < 3 && d < 3.4) for (let y = f + 1; y < (i ? FLOORS[i - 1] - 1 : 47); y++) put(x, y, z, (y - f) % 4 === 2 ? B.casing : B.nail_iron); }
    const top = i ? FLOORS[i - 1] - 2 : G + 9; for (let k = 0; k < 10; k++) { const t = k / 10 * 6.2832 + 0.2, x = Math.round(C + Math.cos(t) * (R - 0.6)), z = Math.round(C + Math.sin(t) * (R - 0.6)); for (let y = f + 1; y <= top; y++) put(x, y, z, y === f + 5 ? B.lamp : y === f + 4 || y === f + 6 ? B.casing : B.nail_iron); } });
  for (let k = 0; k < 6; k++) { const t = k / 6 * 6.2832 + 0.5; put(C + Math.cos(t) * 11, G + 10, C + Math.sin(t) * 11, B.lamp); put(C + Math.cos(t) * 11, G + 11, C + Math.sin(t) * 11, B.casing); for (let y = G + 12; y < 47; y += 1) put(C + Math.cos(t) * 11, y, C + Math.sin(t) * 11, B.iron_gate); }
  // ---- 층을 잇는 계단: 난간벽과 문
  const stair = (x0, zc, s, f) => { for (let k = 0; k < 8; k++) for (let c = -1; c <= 1; c++) { const x = x0 + k * s; for (let y = f - 7; y < f + 4; y++) put(x, y, zc + c, y < f - k ? B.chalk_brick : 0); } // k번째 디딤판의 윗면은 f-k
    for (let k = -1; k <= 8; k++) for (const c of [-2, 2]) for (let y = f + 1; y <= f + 3; y++) put(x0 + k * s, y, zc + c, y === f + 3 ? B.casing : B.nail_iron); for (let c = -2; c <= 2; c++) for (let y = f + 1; y <= f + 3; y++) put(x0 + 8 * s, y, zc + c, y === f + 3 ? B.casing : B.nail_iron);
    for (let k = 0; k < 8; k++) for (const c of [-2, 2]) for (let y = f - 7; y < f - 1; y++) if (k < 7 && y <= f - k - 1) put(x0 + k * s, y, zc + c, B.chalk_brick);
    for (let c = -1; c <= 1; c++) { for (let y = f + 1; y <= f + 3; y++) put(x0 - s, y, zc + c, B.iron_gate); } for (let c = -2; c <= 2; c++) put(x0 - s, f + 4, zc + c, B.casing); };
  stair(90, 83, 1, G); stair(102, 109, -1, 18); stair(90, 83, 1, 10);
  progress(0.6);
  // ---- 1층: 도래의 종틀. 딸깍 모양의 빈 틀
  box(80, G, 93, 84, G, 99, B.chalk_brick); for (const [x, z] of [[84, 95], [84, 96], [84, 97], [85, 96], [84, 98]]) put(x, G, z, B.nail_iron);
  for (let a = -2; a <= 2; a++) put(82 + a, F1, 101, a % 2 ? B.casing : B.lamp); for (let x = 83; x <= 86; x++) put(x, F1, 89, B.casing);
  // 남쪽 큰문
  box(C - 2, F1, C + R - 1, C + 2, F1 + 5, C + OUT + 1, 0); for (const s of [-3, 3]) for (let y = F1; y < F1 + 7; y++) put(C + s, y, C + OUT, B.casing); box(C - 3, F1 + 6, C + OUT, C + 3, F1 + 7, C + OUT, B.casing); box(C - 2, G, C + R, C + 2, G, C + OUT + 1, B.casing);
  // ---- 2층: 옛 공방의 잔해. 숨을 곳과 거닐 곳
  for (const [x, z, h] of [[88, 100, 3], [87, 93, 2], [104, 88, 3], [98, 106, 2], [110, 96, 3], [80, 98, 2], [92, 78, 2]]) for (let a = 0; a < 2; a++) for (let c = 0; c < 2; c++) for (let y = 0; y < h - (a + c === 2 ? 1 : 0); y++) put(x + a, F2 + y, z + c, y ? B.junk : B.casing);
  // ---- 3층: 명부실의 벽과 큰태엽이 보이는 구멍
  for (let t = 1.95; t < 4.35; t += 0.02) for (let y = F3; y < F3 + 4; y++) put(C + Math.cos(t) * (R + 0.4), y, C + Math.sin(t) * (R + 0.4), B.carved_names);
  for (let z = 88; z <= 104; z++) for (let x = 113; x < 120; x++) for (let y = F3; y < F3 + 6; y++) if (Math.hypot(z - C, y - F3 - 1) < 7) put(x, y, z, 0); for (let z = 88; z <= 104; z++) { put(113, F3, z, B.casing); if (z % 4 === 0) for (let y = F3 + 1; y < F3 + 6; y++) put(113, y, z, B.iron_gate); }
  box(110, F3, 95, 112, F3, 97, B.nail_iron); put(111, F3 + 1, 95, B.nail_iron); put(111, F3 + 1, 97, B.nail_iron); put(112, F3 + 1, 96, B.casing); // 쐐기 받침
  // ---- 4층: 감는 방. 가운데 단 위에 큰태엽의 머리가 돈다
  for (let a = -4; a <= 4; a++) for (let c = -4; c <= 4; c++) { const d = Math.hypot(a, c); if (d < 4.2) put(C + a, F4, C + c, d > 3.2 ? B.casing : B.nail_iron); if (d < 1.4) put(C + a, F4 + 1, C + c, B.casing); }
  put(99, F4, 93, 0); put(98, F4, 92, 0); put(99, F4, 92, 0); put(98, F4, 93, 0);
  // 바닥에 박은 등: 벽등이 닿지 않는 안쪽까지 사람과 기계가 보이게 한다
  FLOORS.forEach((f, i) => { for (const [r, n, o] of [[7.5, 8, 0.39], [13, 12, 0.13]]) for (let k = 0; k < n; k++) { const t = o + k / n * 6.2832, x = Math.round(C + Math.cos(t) * r), z = Math.round(C + Math.sin(t) * r); if (get(x, f, z) && !get(x, f + 1, z) && !(i === 0 && x >= 80 && x <= 85 && z >= 93 && z <= 99)) put(x, f, z, B.lamp); } });
  progress(0.75);
  // ---- 다섯 다리와 마지막 모닥불
  const themes = [B.cover_plate, B.planks, B.chalk_brick, B.brick, B.navy_brick];
  for (let i = 0; i < 5; i++) { const a = Math.PI / 2 + i * Math.PI * 2 / 5, dx = Math.cos(a), dz = Math.sin(a), len = i ? 96 : 92; for (let r = 30; r < len; r += 0.5) for (let s = -3; s <= 3; s += 0.5) { const x = C + dx * r - dz * s, z = C + dz * r + dx * s; if (r > 88 && i && rand() < (r - 88) / 8) continue; put(x, G, z, Math.abs(s) > 2.4 ? B.casing : Math.round(r) % 9 === 0 ? B.casing : themes[i]); put(x, G - 1, z, B.nail_iron); for (let y = G + 1; y < G + 5; y++) if (r < 60) put(x, y, z, 0); }
    for (let r = 38; r < len; r += 9) for (const s of [-3, 3]) { const x = C + dx * r - dz * s, z = C + dz * r + dx * s; for (let y = G + 1; y < G + 4; y++) put(x, y, z, B.casing); put(x, G + 4, z, B.lamp); if (Math.round(r) % 18 < 9) for (let y = 2; y < G - 1; y++) if (get(Math.round(x), y, Math.round(z)) === B.water) put(x, y, z, B.nail_iron); } }
  for (let a = -10; a <= 10; a++) for (let c = -10; c <= 10; c++) { const d = Math.hypot(a, c); if (d < 9.6) { put(C + a, G, 140 + c, d > 8.6 ? B.casing : (Math.round(d) & 1) ? B.slate : B.cobble); put(C + a, G - 1, 140 + c, B.nail_iron); for (let y = G + 1; y < G + 6; y++) put(C + a, y, 140 + c, 0); } }
  for (const [x, z] of [[C - 3, 141], [C + 3, 141], [C - 2, 137], [C + 2, 137]]) put(x, F1, z, B.log); put(C, F1, 139, B.lamp); put(C, G, 139, B.casing);
  for (const [t, x, y, z] of AXLE_FIXED) { put(x, y, z, 0); if (!['steam_pipe', 'listen_chair'].includes(t)) put(x, y + 1, z, 0); if (t === 'skylens') for (let k = 2; k < 6; k++) put(x, y + k, z, B.glass); }
  world.towers = []; world.drafts = []; progress(0.9); world.lightAll(); progress(1); return world;
}
