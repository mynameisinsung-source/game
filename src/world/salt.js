// 5막 지역 '볕받이'. 12년째 정오인 소금과 유리의 사막. 떨어진 밤덮개 조각 아래에 마을이 있다. 같은 시드면 항상 같은 지형이 나온다.
import { B } from '../data/blocks.js';
import { W, H, WL, idx, inside } from './world.js';
import { makeNoise, rng } from './noise.js';

const G = 26, CX = 106, CZ = 92, CR = 26; // 바닥 높이, 마을 가운데와 덮개 조각의 반지름
export const POT = { x: 136, z: 130 }, RUIN = { x0: 96, x1: 162, z0: 28, z1: 54, z: 41 }; // 해솥, 감개터 언덕
export const SALT = {
  spawn: { x: 30, z: 96, name: '볕받이' }, gate: { x: 25, z: 94, y: G + 1, name: '길목' },
  village: { x: CX, z: CZ, r: 20, y: G, name: '그늘' }, camp: { x: CX - 17, z: CZ + 3, y: G + 1, near: 8, name: '그늘 어귀' }, yard: { x: CX, z: CZ, y: G + 1, near: 6, name: '듣는 마당' },
  glass: { x: 98, z: 152, y: G + 1, near: 12, name: '유리 들판' }, pot: { x: POT.x + 0.5, z: POT.z + 0.5, y: G + 1, near: 9, name: '해솥 터' }, well: { x: POT.x - 13, z: POT.z, y: G + 1, name: '마른 우물' },
  ruin: { x: 152, z: RUIN.z, r: 11, y: G, near: 8, name: '볕받이 감개터' }, door: { x: RUIN.x0 - 3, z: RUIN.z, y: G + 1, near: 6, name: '문 없는 감개터' }, names: { x: 152, z: RUIN.z, y: G + 1, near: 9, name: '새긴 이름들' },
  mouth: { x: CX, z: 126, y: G + 1, near: 9, name: '그늘 남쪽 어귀' }, bridge: { x: 172, z: 96, y: G + 1, near: 7, name: '굴대로 가는 다리' },
  veins: [{ x: 60, z: 140, b: 'vein_sunstone', name: '볕돌 광맥' }, { x: 60, z: 56, b: 'vein_iron', name: '쇠 광맥' }, { x: 160, z: 118, b: 'vein_copper', name: '구리 광맥' }, { x: 84, z: 166, b: 'vein_zinc', name: '아연 광맥' }],
};
// 사막을 건너는 길에 선 덮개 살대들. 그 그림자에서 쉬어 간다
export const SHADES = [[41, 97], [54, 89], [67, 98]];
// ---- 감개터의 방 셋: 빛을 꺾어 자물쇠에 닿게 한다. [종류, x, z, 방향]
const R0 = RUIN.x0, F = G + 1, room = i => R0 + 16 * i;
export const WALLS = [1, 2, 3].map(room); // 자물쇠가 여는 문이 있는 벽
export const LIGHTS = [
  ['skylens', room(0) + 2, 46, 0], ['mirror', room(0) + 9, 46, 0], ['lightlock', room(0) + 9, 35, 4],
  ['skylens', room(1) + 2, 35, 0], ['mirror', room(1) + 6, 35, 0], ['mirror', room(1) + 6, 45, 5], ['lightlock', room(1) + 13, 45, 1],
  ['skylens', room(2) + 2, 46, 5], ['mirror', room(2) + 2, 37, 5], ['mirror', room(2) + 6, 46, 1], ['lightlock', room(2) + 13, 46, 1],
];
export const GAP_MIRROR = [room(2) + 6, 37, 4]; // 거울이 하나 빠진 자리
const PLATES = [[145, 34, 4], [159, 34, 4], [145, 48, 5], [159, 48, 5], [161, 41, 1]];
export const BRACES = [[88, 112], [106, 116], [124, 112]];
export const TICKERS = [[86, 99], [91, 89], [97, 102]];
export const SALT_FIXED = [
  ['signpost', 25, F, 94, 0], ['signpost', 174, F, 98, 1], ['sunpot', POT.x, F, POT.z, 0], ['pump', POT.x - 10, F, POT.z, 1],
  ...TICKERS.map(([x, z]) => ['ticker', x, F, z, 1]), ...BRACES.map(([x, z]) => ['brace', x, F, z, 4]),
  ...LIGHTS.map(([t, x, z, d]) => [t, x, F, z, d]), ...PLATES.map(([x, z, d]) => ['nameplate', x, F, z, d]), ['winder', 152, F, 34, 0],
];
const smooth = (a, b, t) => { t = Math.min(1, Math.max(0, (t - a) / (b - a))); return t * t * (3 - 2 * t); }, lerp = (a, b, t) => a + (b - a) * t;

export function generateSalt(world, progress = () => {}) {
  const { seed, blocks } = world, N1 = makeNoise(seed), N2 = makeNoise(seed + 77), N3 = makeNoise(seed + 991), rand = rng(seed + 5), P = SALT;
  const height = new Int16Array(W * W), put = (x, y, z, b) => { x = Math.round(x); y = Math.round(y); z = Math.round(z); if (inside(x, y, z) && y > 0) blocks[idx(x, y, z)] = b; }, get = (x, y, z) => blocks[idx(x, y, z)];
  const box = (x0, y0, z0, x1, y1, z1, b) => { for (let x = x0; x <= x1; x++) for (let z = z0; z <= z1; z++) for (let y = y0; y <= y1; y++) put(x, y, z, typeof b === 'function' ? b(x, y, z) : b); };
  const flat = [{ x: 27, z: 96, r: 8 }, { x: CX, z: CZ, r: 30 }, { ...P.mouth, r: 14 }, { ...P.pot, r: 15 }, { ...P.glass, r: 13 }, { ...P.bridge, r: 9 }, { ...P.door, r: 7 }, ...SHADES.map(([x, z]) => ({ x, z, r: 5 })), ...P.veins.map(v => ({ ...v, r: 4 }))];
  for (let z = 0; z < W; z++) for (let x = 0; x < W; x++) {
    let h = G + 2 + N1.fbm(x / 40, z / 40, 3) * 6 + Math.abs(Math.sin(x * 0.11 + z * 0.07 + N2.fbm(x / 34, z / 34, 2) * 4)) * 4; const m = N2.fbm(x / 30 + 4, z / 30, 3); if (m > 0.2) h += (m - 0.2) * 30; // 모래 언덕과 소금 바위
    if (z > 82 && z < 110 && (x < 92 || x > 126)) h = lerp(G + 1, h, 0.3); for (const f of flat) h = lerp(G, h, smooth(f.r, f.r + 9, Math.hypot(x - f.x, z - f.z)));
    const edge = Math.hypot(x - 98, z - 96) / 94 + N1.fbm(x / 22, z / 22, 3) * 0.1; if (Math.hypot(x - 27, z - 96) > 12 && Math.hypot(x - 170, z - 96) > 12) h = lerp(h, 9, smooth(0.84, 0.94, edge)); height[x + z * W] = Math.max(3, Math.min(H - 14, Math.round(h)));
  }
  progress(0.3); const top = (x, z) => height[Math.round(x) + Math.round(z) * W];
  for (let z = 0; z < W; z++) for (let x = 0; x < W; x++) {
    const h = top(x, z), sea = h < WL, crust = N2.fbm(x / 12 + 9, z / 12, 2);
    for (let y = 0; y <= (sea ? WL : h); y++) {
      let b; if (y === 0) b = B.bedrock; else if (y > h) b = B.water; else if (y > h - 3) b = crust > 0.08 && y === h && !sea ? B.salt_crust : B.salt_sand; else if (y > h - 7) b = B.salt_rock; else b = B.stone;
      if (y > 2 && y < h - 6) { const c = N3.n3(x / 15, y / 11, z / 15); if (Math.abs(c) < 0.08 && Math.abs(N2.n3(x / 17 + 40, y / 12, z / 17)) < 0.1) b = 0; }
      if (b) blocks[idx(x, y, z)] = b;
    }
  }
  progress(0.5);
  const vein = (id, count, y0, y1, size) => { for (let i = 0; i < count; i++) { let x = (rand() * W) | 0, y = (y0 + rand() * (y1 - y0)) | 0, z = (rand() * W) | 0; for (let k = 0; k < size; k++) { if (inside(x, y, z) && get(x, y, z) === B.stone) blocks[idx(x, y, z)] = id; const d = (rand() * 6) | 0; if (d < 2) x += d ? 1 : -1; else if (d < 4) y += d - 2 ? 1 : -1; else z += d - 4 ? 1 : -1; } } };
  vein(B.sunstone_ore, 620, 4, 32, 9); vein(B.copper_ore, 480, 3, 32, 9); vein(B.iron_ore, 700, 3, 34, 10); vein(B.zinc_ore, 520, 3, 30, 8);
  const clearOf = (x, z, pad) => flat.every(f => Math.hypot(x - f.x, z - f.z) > f.r + pad) && !(x > RUIN.x0 - 6 && x < RUIN.x1 + 6 && z > RUIN.z0 - 6 && z < RUIN.z1 + 6);
  // ---- 사막: 소금 바위 기둥, 번개 맞은 유리 가지, 멀리 떨어진 덮개 조각
  for (let i = 0, n = 0; i < 500 && n < 34; i++) { const x = 16 + rand() * 160, z = 16 + rand() * 160; if (top(x, z) < WL + 2 || !clearOf(x, z, 4)) continue; n++; const h = 3 + rand() * 8, r = 1 + rand() * 2.2, y = top(x, z); for (let k = 0; k < h; k++) { const q = r * (1 - k / h * 0.5) + (k > h - 2 ? 0.8 : 0); for (let a = -4; a <= 4; a++) for (let c = -4; c <= 4; c++) if (Math.hypot(a, c) <= q) put(x + a, y + k, z + c, k % 4 === 3 ? B.salt_crust : B.salt_rock); } }
  const spike = (x, z, h) => { const y = top(x, z); let a = 0, c = 0; for (let k = 1; k <= h; k++) { put(x + a, y + k, z + c, B.fulgurite); if (k > 1 && rand() < 0.35) { a += rand() < 0.5 ? 1 : -1; put(x + a, y + k, z + c, B.fulgurite); } else if (rand() < 0.25) { c += rand() < 0.5 ? 1 : -1; put(x + a, y + k, z + c, B.fulgurite); } } };
  for (let i = 0, n = 0; i < 400 && n < 46; i++) { const x = 16 + (rand() * 160 | 0), z = 16 + (rand() * 160 | 0); if (top(x, z) < WL + 2 || !clearOf(x, z, 3)) continue; n++; spike(x, z, 2 + (rand() * 4 | 0)); }
  const rib = (x0, z0, x1, z1, hh, y = G) => { const n = Math.ceil(Math.hypot(x1 - x0, z1 - z0) * 2 + hh * 2); for (let i = 0; i <= n; i++) { const t = i / n, a = x0 + (x1 - x0) * t, c = z0 + (z1 - z0) * t, h = y + Math.sin(t * Math.PI) ** 0.6 * hh; put(a, h, c, B.casing); put(a, h + 1, c, B.casing); } };
  for (let i = 0, n = 0; i < 300 && n < 7; i++) { const x = 30 + rand() * 130, z = 24 + rand() * 144; if (top(x, z) < WL + 3 || !clearOf(x, z, 12)) continue; n++; const a = rand() * 3.14, l = 9 + rand() * 6, y = top(x, z), dx = Math.cos(a) * l, dz = Math.sin(a) * l; rib(x - dx, z - dz, x + dx, z + dz, 7 + rand() * 4, y - 2); for (let q = -6; q <= 6; q++) for (let c = -4; c <= 4; c++) if (rand() < 0.8 - Math.abs(c) * 0.1) put(x + Math.cos(a) * q - Math.sin(a) * c, y + 2 + Math.abs(c) * 0.9, z + Math.sin(a) * q + Math.cos(a) * c, B.cover_plate); }
  for (let z = 2; z < W - 2; z++) for (let x = 2; x < W - 2; x++) { const h = top(x, z); if (h <= WL || get(x, h + 1, z) || h < 25) continue; const r = rand(); if (r < 0.006) put(x, h + 1, z, B.salt_crystal); else if (r < 0.014) put(x, h + 1, z, B.rustgrass); }
  for (const v of P.veins) { for (let a = -3; a <= 3; a++) for (let c = -3; c <= 3; c++) { for (let k = 1; k < 9; k++) put(v.x + a, G + k, v.z + c, 0); if (Math.hypot(a, c) < 3.2 && rand() < 0.75) put(v.x + a, G, v.z + c, B.salt_rock); } for (let a = 0; a < 2; a++) for (let c = 0; c < 2; c++) for (let k = 0; k < 3; k++) put(v.x + a, G + k, v.z + c, B[v.b]); }
  // ---- 그늘 길: 살대 두 줄에 걸린 덮개 조각
  for (const [x, z] of SHADES) { rib(x - 5, z - 3, x + 5, z - 3, 7); rib(x - 5, z + 3, x + 5, z + 3, 7); for (let a = -4; a <= 4; a++) for (let c = -4; c <= 4; c++) if (Math.abs(a) + Math.abs(c) < 7) put(x + a, G + 7 - (Math.abs(a) > 3 ? 1 : 0), z + c, B.cover_plate); put(x, G + 1, z + 2, B.casing); }
  progress(0.6);

  // ---- 떨어진 큰 덮개 조각과 그 아래 마을
  const cover = (x, z) => Math.round(G + 12 + (z - CZ) * 0.2 + Math.sin(x * 0.13) * 1.2), inCover = (x, z) => Math.hypot(x - CX, z - CZ) < CR + Math.sin(Math.atan2(z - CZ, x - CX) * 5) * 1.6 + Math.sin(Math.atan2(z - CZ, x - CX) * 13) * 0.8, hole = (x, z) => Math.hypot(x - CX, z - CZ) < 2.4 || Math.hypot(x - 119, z - 84) < 1.8;
  for (let z = CZ - 30; z <= CZ + 30; z++) for (let x = CX - 30; x <= CX + 30; x++) { if (Math.hypot(x - CX, z - CZ) < 24 && top(x, z) === G) put(x, G, z, rand() < 0.3 ? B.salt_crust : B.salt_sand); if (!inCover(x, z) || hole(x, z)) continue; const y = cover(x, z), beam = (x - CX) % 8 === 0 || (z - CZ) % 10 === 0 && Math.abs(x - CX) < 22; put(x, y, z, B.cover_plate); put(x, y + 1, z, beam ? B.casing : B.cover_plate); if (beam) put(x, y - 1, z, B.casing); }
  for (const [a, c] of [[-20, -8], [-20, 14], [20, -8], [20, 14], [-7, -21], [9, -21], [0, 23]]) { const x = CX + a, z = CZ + c; for (let y = G; y < cover(x, z); y++) { put(x, y, z, B.casing); put(x + 1, y, z, B.casing); } put(x, G + 1, z + 1, B.chalk_brick); put(x + 1, G + 1, z + 1, B.chalk_brick); }
  // 듣는 마당: 둥근 돌바닥과 낮은 돌 의자
  for (let a = -8; a <= 8; a++) for (let c = -8; c <= 8; c++) { const d = Math.hypot(a, c); if (d < 7.6) put(CX + a, G, CZ + c, d > 6.6 || d < 1.5 ? B.chalk_brick : Math.abs(d - 4) < 0.5 ? B.white_tile : B.salt_crust); }
  // 천막집: 흰 천 지붕, 쪽빛 천 벽, 문간의 매트. 안에 등 하나
  const tent = (x, z, w, d, dir) => { const t = rand(); for (let a = 0; a < w; a++) for (let c = 0; c < d; c++) { const e = a === 0 || a === w - 1 || c === 0 || c === d - 1, corner = (a === 0 || a === w - 1) && (c === 0 || c === d - 1); put(x + a, G, z + c, B.planks); for (let k = 1; k <= 3; k++) put(x + a, G + k, z + c, !e ? 0 : corner ? B.log : k === 3 ? B.sail_white : t < 0.5 ? B.shade_cloth : B.sail_white); const r = Math.min(a, w - 1 - a, c, d - 1 - c); put(x + a, G + 4 + Math.min(2, r), z + c, B.sail_white); if (r > 0) for (let k = 4; k < 4 + Math.min(2, r); k++) put(x + a, G + k, z + c, 0); }
    const m = (dir < 2 ? d : w) >> 1, [dx, dz] = [[w - 1, m], [0, m], [m, d - 1], [m, 0]][dir]; put(x + dx, G + 1, z + dz, 0); put(x + dx, G + 2, z + dz, 0); put(x + (w >> 1), G + 5, z + (d >> 1), B.lamp); put(x + 1, G + 1, z + 1, B.planks); put(x + w - 2, G + 1, z + d - 2, B.sail_white); };
  for (const [x, z, w, d, dir] of [[CX - 17, CZ - 14, 6, 6, 0], [CX - 8, CZ - 18, 6, 6, 2], [CX + 3, CZ - 18, 6, 6, 2], [CX + 12, CZ - 12, 6, 6, 1], [CX + 14, CZ - 2, 6, 7, 1], [CX + 11, CZ + 9, 6, 6, 1], [CX - 5, CZ + 12, 7, 6, 3], [CX - 17, CZ + 9, 6, 6, 0]]) tent(x, z, w, d, dir);
  for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283 + 0.26, x = Math.round(CX + Math.cos(a) * 10.4), z = Math.round(CZ + Math.sin(a) * 10.4); if (get(x, G + 1, z)) continue; put(x, G + 1, z, B.log); put(x, G + 2, z, i % 3 ? B.sail_white : B.lamp); }
  // 빨랫줄처럼 걸린 흰 천
  for (const [x0, z0, n] of [[CX - 12, CZ - 6, 5], [CX + 9, CZ + 4, 4], [CX - 12, CZ + 5, 4]]) for (let i = 0; i < n; i++) { put(x0, G + 3, z0 - 2 + i, i % 2 ? B.sail_white : B.shade_cloth); }

  // ---- 유리 들판: 볕에 녹아 굳은 모래
  for (let a = -15; a <= 15; a++) for (let c = -15; c <= 15; c++) { const x = P.glass.x + a, z = P.glass.z + c, d = Math.hypot(a, c); if (d > 15 || top(x, z) !== G) continue; put(x, G + 1, z, 0); if (rand() < 1.15 - d / 15) { put(x, G, z, B.melted_sand); if (rand() < 0.4) put(x, G - 1, z, B.melted_sand); } }
  for (let i = 0; i < 16; i++) { const a = rand() * 6.28, d = 3 + rand() * 11; spike(Math.round(P.glass.x + Math.cos(a) * d), Math.round(P.glass.z + Math.sin(a) * d), 2 + (rand() * 5 | 0)); }
  // ---- 해솥 터: 첫장이가 놓은 둥근 단과 마른 우물
  for (let a = -12; a <= 12; a++) for (let c = -12; c <= 12; c++) { const d = Math.hypot(a, c), x = POT.x + a, z = POT.z + c; if (d > 12.4) continue; for (let k = 1; k < 5; k++) put(x, G + k, z, 0); put(x, G, z, d > 11.4 ? B.casing : d < 1.5 ? B.casing : a === 0 || c === 0 ? B.white_tile : (Math.round(d) & 3) === 0 ? B.chalk_brick : B.salt_rock); }
  for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283 + 0.39, x = POT.x + Math.cos(a) * 11.6, z = POT.z + Math.sin(a) * 11.6; for (let k = 1; k < 4 - i % 3; k++) put(x, G + k, z, B.chalk_brick); }
  const wx = P.well.x, wz = P.well.z; for (let a = -3; a <= 3; a++) for (let c = -3; c <= 3; c++) { const r = Math.max(Math.abs(a), Math.abs(c)); for (let k = 1; k < 6; k++) put(wx + a, G + k, wz + c, 0); if (r === 3) put(wx + a, G, wz + c, B.chalk_brick); else if (r === 2) { put(wx + a, G, wz + c, B.chalk_brick); if (!(a === 2 && c === 0)) put(wx + a, G + 1, wz + c, B.chalk_brick); } else { for (let k = 0; k < 5; k++) put(wx + a, G - k, wz + c, 0); put(wx + a, G - 5, wz + c, B.salt_rock); } }
  for (const [i, [a, c]] of [[-1, -1], [0, -1], [1, -1], [1, 0]].entries()) for (let k = 0; k <= i; k++) put(wx + a, G - 4 + k, wz + c, B.salt_rock); // 빠져도 걸어 나올 수 있는 돌계단
  for (const [a, c] of [[-2, -2], [-2, 2]]) for (let k = 2; k < 5; k++) put(wx + a, G + k, wz + c, B.log); for (let c = -2; c <= 2; c++) put(wx - 2, G + 5, wz + c, B.planks);
  progress(0.75);

  // ---- 감개터: 소금 언덕 속의 방 셋과 이름의 방
  const { x0, x1, z0, z1 } = RUIN, roof = G + 8;
  for (let x = x0 - 4; x <= x1 + 6; x++) for (let z = z0 - 5; z <= z1 + 5; z++) { const out = Math.max(x0 + 1 - x, x - x1, z0 - z, z - z1, 0), h = Math.round(roof + 5 + N1.fbm(x / 9, z / 9, 3) * 4 - out * (1.6 + N2.fbm(x / 7, z / 7, 2) * 2)); if (x < x0 && Math.abs(z - RUIN.z) < 5) continue; for (let y = 4; y <= h; y++) if (y >= top(x, z) || !get(x, y, z)) put(x, y, z, y === h ? B.salt_crust : B.salt_rock); if (h > G) for (let y = h + 1; y < h + 6; y++) if (get(x, y, z) !== B.salt_rock) put(x, y, z, 0); }
  const cz = RUIN.z, hallX = room(3), brick = (x, y) => (y === G + 5 ? B.casing : B.chalk_brick);
  for (let i = 0; i < 3; i++) { const a = room(i); box(a, G, 33, a + 16, roof, 49, brick); box(a + 1, G + 1, 34, a + 15, roof - 1, 48, 0); box(a + 1, G, 34, a + 15, G, 48, (x, y, z) => (z === cz ? B.casing : (x + z) % 2 ? B.white_tile : B.chalk_brick)); for (const [lx, lz] of [[a + 4, 34], [a + 12, 34], [a + 4, 48], [a + 12, 48], [a + 8, 34], [a + 8, 48]]) put(lx, G + 5, lz, B.lamp); for (const [px, pz] of [[a + 3, 40], [a + 3, 42], [a + 13, 40], [a + 13, 42]].filter((_, k) => (k + i) % 2)) { void px; void pz; } }
  box(hallX, G, 31, hallX + 18, roof + 3, 51, brick); box(hallX + 1, G + 1, 32, hallX + 17, roof + 2, 50, 0); box(hallX + 1, G, 32, hallX + 17, G, 50, (x, y, z) => (Math.abs(Math.hypot(x - 153, z - cz) - 6) < 0.6 ? B.casing : (x + z) % 2 ? B.white_tile : B.chalk_brick));
  for (let x = hallX + 1; x < hallX + 18; x++) for (const z of [31, 51]) for (let y = G + 1; y < G + 5; y++) put(x, y, z, (x - hallX) % 5 === 0 ? B.casing : B.carved_names); for (let z = 32; z < 51; z++) for (let y = G + 1; y < G + 5; y++) if (z !== cz || y > G + 3) put(hallX + 18, y, z, z % 5 === 0 ? B.casing : B.carved_names);
  for (const [a, c] of [[2, 33], [16, 33], [2, 49], [16, 49], [9, 33], [9, 49]]) put(hallX + a, G + 6, c, B.lamp); for (let a = -1; a <= 1; a++) for (let c = -1; c <= 1; c++) for (let y = roof; y < H - 2; y++) put(153 + a, y, cz + 4 + c, 0); // 천장의 빛구멍
  box(x0, G + 1, cz - 2, x0, G + 4, cz + 2, 0); for (const c of [-3, 3]) box(x0 - 1, G + 1, cz + c, x0 - 1, G + 5, cz + c, B.casing); box(x0 - 1, G + 6, cz - 4, x0 - 1, G + 6, cz + 4, B.casing); for (let c = 0; c < 4; c++) put(x0 - 5, G + 1, cz + 4 + c, B.casing); // 떼어 낸 문
  for (const x of WALLS) { box(x, G + 1, cz - 1, x, G + 3, cz + 1, B.iron_gate); box(x, G + 4, cz - 2, x, G + 4, cz + 2, B.casing); }
  box(room(1) + 10, G + 1, 35, room(1) + 10, G + 4, 35, B.casing); box(room(2) + 9, G + 1, 37, room(2) + 9, G + 4, 37, B.casing); // 빛을 막는 기둥
  for (const [t, x, z] of LIGHTS) if (t === 'skylens') for (let y = G + 3; y < roof; y++) put(x, y, z, B.glass);
  // ---- 굴대로 가는 다리: 바다 위로 뻗다가 끊겨 있다
  for (let x = 164; x < 190; x++) { const w = 3; for (let c = -w; c <= w; c++) { if (x > 178 && rand() < (x - 178) / 12) continue; if (x >= 166) put(x, G, 96 + c, Math.abs(c) === w ? B.casing : B.slate); if (x > 172 && Math.abs(c) < w) put(x, G - 1, 96 + c, B.nail_iron); } if (x > 170 && x % 6 === 0 && x < 184) for (const c of [-w, w]) { for (let k = 1; k < 4; k++) put(x, G + k, 96 + c, B.casing); put(x, G + 4, 96 + c, B.lamp); if (x > 172) for (let y = 4; y < G; y++) put(x, y, 96 + c, B.casing); } }
  for (const [t, x, y, z] of SALT_FIXED) { put(x, y, z, 0); put(x, y + 1, z, t === 'skylens' ? B.glass : 0); }
  world.towers = []; world.drafts = []; progress(0.9); world.lightAll(); progress(1); return world;
}
