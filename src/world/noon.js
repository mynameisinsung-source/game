// 4막 지역 '한낮'. 덮개가 닫힌 채 9년째 밤인 도시. 같은 시드면 항상 같은 지형이 나온다.
import { B } from '../data/blocks.js';
import { W, H, WL, idx, inside } from './world.js';
import { makeNoise, rng } from './noise.js';

const G = 26, CX = 112, CZ = 97; // 도시 바닥 높이, 정시광장 가운데
export const RING = { x0: 94, x1: 142, z0: 80, z1: 122 }; // 도시를 도는 수레길
export const TOWER = { x: 112, z: 62, r: 9, top: 45 };
const DF = 13, HF = 8, HX = 138, HZ = 117; // 지하 복도 바닥, 지하 감개실 바닥과 가운데
export const NOON = {
  spawn: { x: 162, z: 98, name: '한낮' }, gate: { x: 167, z: 95, y: G + 1, name: '길목' },
  village: { x: CX, z: CZ, r: 13, y: G, name: '정시광장' }, plaza: { x: CX, z: CZ, y: G + 1, near: 10, name: '정시광장' },
  check: { x: 155, z: 97, y: G + 1, near: 6, name: '검문소' }, lamps: { x: 137, z: 97, y: G + 1, name: '버섯골목' },
  garage: { x: 146, z: 109, y: G + 1, near: 8, name: '수레길 차고' }, ration: { x: 99, z: 107, y: G + 1, name: '배급소' },
  bureau: { x: 78, z: 97, y: G + 1, near: 9, name: '정시국 청사' }, ward: { x: 112, z: 136, y: G + 1, near: 8, name: '햇볕 병동' }, wall: { x: 121, z: 136, y: G + 1, name: '이름의 벽' },
  door: { x: 68.5, z: 102, y: G + 1, name: '청사 뒷계단' }, hall: { x: HX - 9, z: HZ, y: HF + 1, near: 7, name: '한낮 감개터' }, ruin: { x: HX, z: HZ, r: 14, y: HF, near: 9, name: '한낮 감개터' },
  stair: { x: 112, z: 72, y: G + 1, name: '시계탑' }, tower: { x: TOWER.x, z: TOWER.z, y: TOWER.top + 1, near: 8.5, name: '시계탑 꼭대기' }, hill: { x: 40, z: 62, y: G + 5, near: 7, name: '도시 밖 언덕' },
  veins: [{ x: 60, z: 142, b: 'vein_sunstone', name: '볕돌 광맥' }, { x: 40, z: 104, b: 'vein_iron', name: '쇠 광맥' }, { x: 150, z: 46, b: 'vein_copper', name: '구리 광맥' }, { x: 74, z: 40, b: 'vein_zinc', name: '아연 광맥' }],
};
// 수레길 고리: 순서대로 한 바퀴. 세 군데가 끊겨 있다
const loop = () => { const r = [], { x0, x1, z0, z1 } = RING; for (let x = x0; x < x1; x++) r.push([x, z0]); for (let z = z0; z < z1; z++) r.push([x1, z]); for (let x = x1; x > x0; x--) r.push([x, z1]); for (let z = z1; z > z0; z--) r.push([x0, z]); return r; };
export const TRACK = loop(), GAPS = TRACK.filter(([x, z]) => z === RING.z0 && x >= 122 && x <= 125 || x === RING.x1 && z >= 87 && z <= 90 || z === RING.z1 && x >= 104 && x <= 107);
const LAMPS = [152, 147, 138, 133, 128, 123].flatMap(x => [[x, 93], [x, 101]]);
export const GUARDS = [[88, 115], [100, 119], [112, 115]]; // 지하 복도를 도는 순찰 등불
export const NOON_FIXED = [
  ['signpost', 167, G + 1, 95, 1], ...LAMPS.map(([x, z]) => ['streetlamp', x, G + 1, z, z < 97 ? 4 : 5]),
  ...TRACK.filter(p => !GAPS.includes(p)).map(([x, z]) => ['rail', x, G + 1, z, 0]),
  ...Array.from({ length: 57 }, (_, i) => { const x = 72 + i; return ['rail', x, (x < 110 ? DF : Math.max(HF, DF - (x - 109))) + 1, HZ, 0]; }),
  ['winder', HX, HF + 1, HZ, 0], ['brake', HX, HF + 1, HZ - 14, 4], ['brake', HX, HF + 1, HZ + 14, 5], ['brake', HX + 13, HF + 1, HZ, 1],
  ...[-11, -8, -5, 5, 8, 11].flatMap(z => Array.from({ length: 11 }, (_, i) => ['chained', HX - 10 + i * 2, HF + 1, HZ + z, 0])),
  ...[[-7, 0, 0], [0, -7, 4], [0, 7, 5]].map(([a, c, d]) => ['pin', TOWER.x + a, TOWER.top + 1, TOWER.z + c, d]),
];
const smooth = (a, b, t) => { t = Math.min(1, Math.max(0, (t - a) / (b - a))); return t * t * (3 - 2 * t); }, lerp = (a, b, t) => a + (b - a) * t;

export function generateNoon(world, progress = () => {}) {
  const { seed, blocks } = world, N1 = makeNoise(seed), N2 = makeNoise(seed + 77), N3 = makeNoise(seed + 991), rand = rng(seed + 5), P = NOON;
  const height = new Int16Array(W * W), put = (x, y, z, b) => { x = Math.round(x); y = Math.round(y); z = Math.round(z); if (inside(x, y, z) && y > 0) blocks[idx(x, y, z)] = b; };
  const box = (x0, y0, z0, x1, y1, z1, f) => { for (let x = x0; x <= x1; x++) for (let z = z0; z <= z1; z++) for (let y = y0; y <= y1; y++) { const b = typeof f === 'function' ? f(x, y, z, x === x0 || x === x1, z === z0 || z === z1) : f; if (b !== null) put(x, y, z, b); } };
  const flat = [{ x: 114, z: 100, r: 56, y: G }, { x: 164, z: 97, r: 7, y: G }, { ...P.hill, r: 6, y: G + 4 }, ...P.veins.map(v => ({ ...v, r: 4, y: G }))];
  for (let z = 0; z < W; z++) for (let x = 0; x < W; x++) {
    let h = G + 2 + N1.fbm(x / 46, z / 46, 4) * 9; const m = N2.fbm(x / 30 + 4, z / 30, 3); if (m > 0.12) h += (m - 0.12) * 26;
    for (const f of flat) h = lerp(f.y, h, smooth(f.r, f.r + 10, Math.hypot(x - f.x, z - f.z)));
    const edge = Math.hypot(x - 100, z - 96) / 96 + N1.fbm(x / 22, z / 22, 3) * 0.1; if (Math.hypot(x - 164, z - 97) > 14) h = lerp(h, 9, smooth(0.84, 0.94, edge)); height[x + z * W] = Math.max(3, Math.min(H - 14, Math.round(h)));
  }
  progress(0.3); const top = (x, z) => height[Math.round(x) + Math.round(z) * W], city = (x, z) => Math.hypot(x - 114, z - 100) < 58;
  for (let z = 0; z < W; z++) for (let x = 0; x < W; x++) {
    const h = top(x, z), sea = h < WL && Math.hypot(x - 100, z - 96) > 70, inner = city(x, z);
    for (let y = 0; y <= (sea ? WL : h); y++) {
      let b; if (y === 0) b = B.bedrock; else if (y > h) b = B.water; else if (y === h) b = h < WL + 2 && sea ? B.sand : B.night_grass; else if (y > h - 4) b = B.dirt; else b = B.stone;
      if (!inner && y > 2 && y < h - 6) { const c = N3.n3(x / 15, y / 11, z / 15); if (Math.abs(c) < 0.085 && Math.abs(N2.n3(x / 17 + 40, y / 12, z / 17)) < 0.1) b = 0; }
      if (b) blocks[idx(x, y, z)] = b;
    }
  }
  progress(0.5);
  const vein = (id, count, y0, y1, size) => { for (let i = 0; i < count; i++) { let x = (rand() * W) | 0, y = (y0 + rand() * (y1 - y0)) | 0, z = (rand() * W) | 0; for (let k = 0; k < size; k++) { if (inside(x, y, z) && blocks[idx(x, y, z)] === B.stone) blocks[idx(x, y, z)] = id; const d = (rand() * 6) | 0; if (d < 2) x += d ? 1 : -1; else if (d < 4) y += d - 2 ? 1 : -1; else z += d - 4 ? 1 : -1; } } };
  vein(B.sunstone_ore, 520, 4, 32, 9); vein(B.copper_ore, 480, 3, 32, 9); vein(B.iron_ore, 760, 3, 34, 10); vein(B.zinc_ore, 460, 3, 30, 8);
  // ---- 도시 밖: 큰 빛버섯과 작은 빛버섯
  const clearOf = (x, z, pad) => !city(x, z) && flat.every(f => Math.hypot(x - f.x, z - f.z) > f.r + pad);
  const mush = (x, z, hh, r) => { const y = top(x, z); for (let k = 1; k <= hh; k++) put(x, y + k, z, B.mush_stem); for (let a = -r; a <= r; a++) for (let c = -r; c <= r; c++) { const d = Math.hypot(a, c); if (d > r + 0.3) continue; put(x + a, y + hh + (d < r * 0.55 ? 1 : 0), z + c, B.mush_cap); if (d > r - 0.8) put(x + a, y + hh - 1, z + c, B.mush_cap); } };
  for (let i = 0, n = 0; i < 700 && n < 70; i++) { const x = 14 + rand() * 164, z = 14 + rand() * 164; if (top(x, z) < WL + 2 || !clearOf(x, z, 4)) continue; n++; mush(x | 0, z | 0, 4 + ((rand() * 6) | 0), 2 + ((rand() * 2.4) | 0)); }
  for (let z = 2; z < W - 2; z++) for (let x = 2; x < W - 2; x++) { const h = top(x, z); if (city(x, z) || blocks[idx(x, h, z)] !== B.night_grass || blocks[idx(x, h + 1, z)]) continue; const r = rand(); if (r < 0.012) put(x, h + 1, z, B.glowshroom); else if (r < 0.09) put(x, h + 1, z, B.tallgrass); }
  for (const v of P.veins) { for (let a = -3; a <= 3; a++) for (let c = -3; c <= 3; c++) { for (let k = 1; k < 9; k++) put(v.x + a, G + k, v.z + c, 0); if (Math.hypot(a, c) < 3.2 && rand() < 0.75) put(v.x + a, G, v.z + c, B.cobble); } for (let a = 0; a < 2; a++) for (let c = 0; c < 2; c++) for (let k = 0; k < 3; k++) put(v.x + a, G + k, v.z + c, B[v.b]); put(v.x - 2, G + 1, v.z - 2, B.lamp); }

  // ---- 거리와 광장
  const { x0, x1, z0, z1 } = RING, onRing = (x, z, p) => (x >= x0 - p && x <= x1 + p && z >= z0 - p && z <= z1 + p) && !(x > x0 + p && x < x1 - p && z > z0 + p && z < z1 - p);
  const roads = [[62, 94, 170, 100], [109, 72, 115, 134], [CX - 13, CZ - 13, CX + 13, CZ + 13]], keep = [...roads, [62, 82, 92, 114], [100, 50, 124, 76], [98, 126, 128, 148], [144, 102, 160, 118], [95, 101, 106, 112]];
  for (let z = 38; z < 160; z++) for (let x = 54; x < 172; x++) { const plaza = Math.hypot(x - CX, z - CZ), road = roads.some(([a, b, c, d]) => x >= a && x <= c && z >= b && z <= d); if (!city(x, z) && !(road && x > 150)) continue; const h = top(x, z); if (h !== G) continue; if (plaza < 13.5) put(x, G, z, plaza > 11.6 && plaza < 12.4 && Math.round(Math.atan2(z - CZ, x - CX) * 12) % 6 === 0 ? B.lamp : plaza > 12.4 || Math.abs(plaza - 7) < 0.6 ? B.casing : (x + z) % 2 ? B.slate : B.white_tile); else if (road || onRing(x, z, 2)) put(x, G, z, rand() < 0.12 ? B.cobble : B.slate); else put(x, G, z, rand() < 0.5 ? B.slate : B.cobble); }
  const post = (x, z) => { for (let k = 1; k < 4; k++) put(x, G + k, z, B.navy_brick); put(x, G + 4, z, B.lamp); };
  // ---- 층층이 쌓인 집들
  const house = (hx, hz, w, d, h) => {
    let a0 = hx, a1 = hx + w - 1, b0 = hz, b1 = hz + d - 1, y = G + 1; const tone = rand() < 0.62 ? B.navy_brick : rand() < 0.5 ? B.brick : B.planks, lit = 0.35 + rand() * 0.4; const floors = Math.max(2, Math.round(h / 4));
    for (let f = 0; f < floors; f++) {
      const out = f && rand() < 0.5 ? 1 : 0; if (out && f < 3) { a0 -= rand() < 0.5 ? 1 : 0; b1 += rand() < 0.5 ? 1 : 0; } else if (f > 2 && a1 - a0 > 4 && b1 - b0 > 4) { a0++; b0++; }
      box(a0, y, b0, a1, y + 3, b1, (x, q, z, ex, ez) => { if (!ex && !ez) return q === y + 3 ? B.planks : 0; const c = ex && ez, t = (ex ? z - b0 : x - a0); if (c) return B.log; if (q === y + 3) return B.navy_tile; if ((q === y + 1 || q === y + 2) && t % 3 === 1) return rand() < lit ? B.amber_window : B.dark_window; return tone; });
      if (!f) { const mx = (a0 + a1) >> 1; for (const z of [b0, b1]) { put(mx, y, z, B.planks); put(mx, y + 1, z, B.planks); } }
      y += 4;
    }
    for (let k = 0; k < 4; k++) { if (a1 - a0 - 2 * k < -1 || b1 - b0 - 2 * k < -1) break; box(a0 - 1 + k, y + k, b0 - 1 + k, a1 + 1 - k, y + k, b1 + 1 - k, B.navy_tile); } if (rand() < 0.4) { put(a0 + 1, y + 2, b0 + 1, B.brick); put(a0 + 1, y + 3, b0 + 1, B.brick); put(a0 + 1, y + 4, b0 + 1, B.brick); }
  };
  const taken = [], hit = (a, b, c, d, L, p) => L.some(([e, f, g, h]) => a <= g + p && c >= e - p && b <= h + p && d >= f - p);
  for (let i = 0; i < 3000 && taken.length < 74; i++) { const w = 6 + ((rand() * 4) | 0), d = 6 + ((rand() * 4) | 0), x = 58 + ((rand() * 106) | 0), z = 44 + ((rand() * 108) | 0), q = [x - 1, z - 1, x + w, z + d + 1]; if (![[q[0], q[1]], [q[2], q[1]], [q[0], q[3]], [q[2], q[3]]].every(([a, b]) => Math.hypot(a - 114, b - 100) < 55)) continue; let ring = false; for (let a = q[0]; a <= q[2] && !ring; a++) for (let b = q[1]; b <= q[3]; b++) if (onRing(a, b, 2)) { ring = true; break; } if (ring || hit(...q, keep, 1) || hit(...q, taken, 1)) continue; taken.push(q); house(x, z, w, d, 7 + rand() * 13 + (Math.hypot(x - CX, z - CZ) > 34 ? 4 : 0)); }
  for (const x of [64, 82, 100, 124, 144, 160]) for (const z of [92, 102]) if (!LAMPS.some(l => Math.abs(l[0] - x) < 2)) post(x, z); for (const z of [76, 86, 112, 119, 126]) for (const x of [108, 116]) post(x, z);
  // 검문소
  for (const z of [91, 92, 102, 103]) box(154, G + 1, z, 156, G + 7, z, B.navy_brick); box(154, G + 8, 90, 156, G + 9, 104, (x, y, z) => (y === G + 9 ? B.navy_tile : z % 4 === 1 ? B.lamp : B.navy_brick)); for (const z of [94, 100]) box(155, G + 1, z, 155, G + 1, z, B.casing);
  // 광장: 큰 등과 배급소
  box(CX - 1, G + 1, CZ - 9, CX + 1, G + 1, CZ - 7, B.casing); box(CX, G + 2, CZ - 8, CX, G + 7, CZ - 8, B.navy_brick); box(CX - 1, G + 8, CZ - 9, CX + 1, G + 9, CZ - 7, B.amber_window); put(CX, G + 10, CZ - 8, B.navy_tile);
  const hallOf = (a0, b0, a1, b1, h, wall, roof, floor) => { box(a0, G + 1, b0, a1, G + h, b1, (x, y, z, ex, ez) => (ex || ez ? (ex && ez ? B.log : (y - G) % 5 > 1 && (y - G) % 5 < 4 && (ex ? z - b0 : x - a0) % 4 === 2 ? B.amber_window : wall) : 0)); box(a0, G, b0, a1, G, b1, floor); for (let k = 0; k < 3; k++) box(a0 - 1 + k, G + h + 1 + k, b0 - 1 + k, a1 + 1 - k, G + h + 1 + k, b1 + 1 - k, roof); }, gap = (a, b, c, d, h = 3) => box(a, G + 1, b, c, G + h, d, 0);
  hallOf(97, 101, 105, 111, 5, B.brick, B.navy_tile, B.planks); gap(100, 101, 102, 101); gap(97, 104, 97, 109, 2); put(101, G + 5, 106, B.lamp); box(99, G + 1, 104, 103, G + 1, 104, B.casing);
  // 차고
  hallOf(146, 103, 158, 117, 6, B.navy_brick, B.navy_tile, B.slate); gap(146, 106, 146, 112, 4); gap(151, 103, 153, 103); for (const [x, z] of [[149, 106], [155, 114], [155, 106], [149, 114]]) put(x, G + 6, z, B.lamp); for (const [x, z] of [[156, 105], [156, 106], [157, 105], [156, 115]]) box(x, G + 1, z, x, G + 2, z, B.casing);
  // ---- 정시국 청사
  hallOf(64, 85, 91, 111, 10, B.navy_brick, B.navy_tile, B.white_tile); gap(91, 95, 91, 99, 4); for (let z = 88; z < 110; z += 3) for (const x of [65, 90]) if (z < 94 || z > 100) box(x, G + 1, z, x, G + 6, z + 1, B.curtain); for (let x = 67; x < 90; x += 4) box(x, G + 1, 86, x + 1, G + 6, 86, B.curtain); for (const x of [70, 78, 86]) for (const z of [90, 97, 105]) { if (x === 70 && z === 105) continue; box(x, G + 7, z, x, G + 10, z, B.casing); put(x, G + 6, z, B.lamp); } for (const [x, z] of [[73, 95], [80, 94], [80, 101], [88, 94], [88, 101]]) put(x, G, z, B.lamp);
  box(73, G + 1, 96, 73, G + 1, 99, B.planks); box(71, G + 1, 95, 71, G + 1, 95, B.casing); box(66, G + 1, 100, 71, G + 5, 100, B.white_tile); box(71, G + 1, 100, 71, G + 5, 110, B.white_tile); gap(67, 100, 69, 100); box(67, G + 1, 100, 69, G + 3, 100, B.iron_gate); box(80, G + 1, 104, 84, G + 1, 106, B.planks);
  // 뒷계단: 남쪽으로 내려간다
  for (let z = 101; z <= 114; z++) { const f = Math.max(DF, G - (z - 101)); box(66, f, z, 70, f + 5, z, (x, y) => (y === f ? B.white_tile : x === 66 || x === 70 ? (y <= G ? B.white_tile : null) : y === f + 5 ? (y <= G ? B.white_tile : null) : 0)); box(67, f + 1, z, 69, Math.min(f + 4, G + 5), z, 0); if (z % 4 === 2 && f + 3 < G) put(66, f + 3, z, B.lamp); }
  // ---- 지하 복도와 감개실: 하얗고 밝고 깨끗하다
  const rail = x => (x < 110 ? DF : Math.max(HF, DF - (x - 109)));
  for (let x = 66; x <= 124; x++) { const f = rail(x), tall = 5; for (let z = HZ - 4; z <= HZ + 4; z++) for (let y = f; y <= f + tall + 1; y++) { const wall = Math.abs(z - HZ) === 4 || x === 66; put(x, y, z, y === f || y === f + tall + 1 ? B.white_tile : wall ? (y === f + 3 && x % 4 === 0 ? B.lamp : B.white_tile) : 0); if (x % 6 === 2) put(x, f, HZ - 2, B.lamp); if (x % 6 === 5) put(x, f, HZ + 2, B.lamp); } } for (let z = 113; z <= 114; z++) box(67, DF + 1, z, 69, DF + 4, z, 0);
  for (const x of [80, 92, 104]) for (const z of [HZ - 3, HZ + 3]) box(x, DF + 1, z, x + 1, DF + 2, z, B.casing); // 숨을 자리
  box(HX - 15, HF, HZ - 16, HX + 15, HF + 11, HZ + 16, (x, y, z, ex, ez) => (y === HF ? ((x - HX) % 5 === 0 && Math.abs(z - HZ) % 7 === 3 ? B.lamp : (x - HX) % 6 === 0 || (z - HZ) % 6 === 0 ? B.slate : B.white_tile) : y === HF + 11 ? ((x + 1) % 5 === 0 && z % 5 === 0 ? B.lamp : B.white_tile) : ex || ez ? (y === HF + 4 && ((ex ? z : x) % 7 === 3) ? B.lamp : y === HF + 6 && ez && Math.abs(x - HX) < 4 || y === HF + 6 && ex && x > HX && Math.abs(z - HZ) < 4 ? B.slogan : B.white_tile) : 0));
  box(HX - 15, HF + 1, HZ - 2, HX - 15, HF + 4, HZ + 2, 0); for (const [a, c] of [[-4, -3], [4, -3], [-4, 3], [4, 3]]) box(HX + a, HF + 1, HZ + c, HX + a, HF + 10, HZ + c, B.casing);
  // ---- 병동(옛 고아원)
  hallOf(100, 128, 125, 145, 6, B.brick, B.navy_tile, B.planks); gap(111, 128, 113, 128); box(119, G + 1, 129, 119, G + 6, 144, (x, y, z) => (z >= 135 && z <= 137 && y < G + 4 ? 0 : B.white_tile)); box(124, G + 1, 129, 124, G + 5, 144, B.name_wall); for (const [x, z] of [[106, 136], [113, 140], [113, 132], [122, 132], [122, 141]]) put(x, G + 5, z, B.lamp);
  for (const x of [102, 106, 110, 114]) for (const z of [131, 142]) { put(x, G + 1, z, B.sail_white); put(x, G + 1, z + (z < 136 ? 1 : -1), B.sail_white); put(x, G + 1, z + (z < 136 ? -1 : 1), B.planks); }
  // ---- 시계탑: 벽을 따라 도는 계단, 네 면의 시계, 꼭대기 마당
  { const { x: tx, z: tz, r, top: T } = TOWER; box(tx - r - 1, G, tz - r - 1, tx + r + 1, T, tz + r + 1, (x, y, z, ex, ez) => (ex || ez ? (ex && ez ? B.casing : y > G + 2 && y < T - 13 && (x + z) % 5 === 0 && y % 4 === 0 ? B.amber_window : B.navy_brick) : y === G ? B.slate : y === T ? (Math.max(Math.abs(x - tx), Math.abs(z - tz)) === 6 ? B.casing : B.slate) : 0));
    gap(tx - 1, tz + r + 1, tx + 1, tz + r + 1, 4); let y = G, n = 0; const L = r - 1; // 계단: 남쪽 문 오른쪽에서 시작해 벽을 따라 오른다
    const path = []; for (let turn = 0; turn < 2; turn++) { for (let z = tz + L; z > tz - L; z--) path.push([tx + L, z, 'e']); for (let x = tx + L; x > tx - L; x--) path.push([x, tz - L, 'n']); for (let z = tz - L; z < tz + L; z++) path.push([tx - L, z, 'w']); for (let x = tx - L; x < tx + L; x++) path.push([x, tz + L, 's']); }
    for (const [x, z, s] of path) { if (y >= T) break; if (n++ % 4 === 3) y++; const w = { e: [1, 0], w: [-1, 0], n: [0, -1], s: [0, 1] }[s]; for (let k = -1; k < 2; k++) { const X = x + (w[0] ? w[0] * k : 0), Z = z + (w[1] ? w[1] * k : 0); if (Math.abs(X - tx) > r || Math.abs(Z - tz) > r) continue; if (y > G) put(X, y, Z, B.planks); for (let q = 1; q < 4; q++) put(X, y + q, Z, 0); } if (n % 7 === 5) put(x + w[0] * 2, y + 3, z + w[1] * 2, B.lamp); }
    for (const yy of [G + 6, G + 11, G + 15]) for (let a = -4; a <= 4; a++) for (let c = -4; c <= 4; c++) { const d = Math.hypot(a, c), t = Math.atan2(c, a); if (d < 4.6 && d > 3 || d < 1 || d < 3 && Math.abs(Math.sin(t * 2 + yy)) < 0.25) put(tx + a, yy, tz + c, B.casing); }
    for (const [ax, az] of [[0, 1], [1, 0], [-1, 0]]) for (let a = -6; a <= 6; a++) for (let b = -6; b <= 6; b++) { const d = Math.hypot(a, b); if (d < 6.3) put(tx + ax * (r + 2) + (az ? a : 0), T - 7 + b, tz + az * (r + 2) + (ax ? a : 0), d > 5.3 ? B.casing : (Math.round(Math.atan2(b, a) / 6.283 * 12 + 12) % 3 === 0 && d > 4) ? B.navy_brick : B.white_tile); }
    for (let a = -r - 1; a <= r + 1; a++) for (const s of [-r - 1, r + 1]) { for (const [x, z] of [[tx + a, tz + s], [tx + s, tz + a]]) { put(x, T + 1, z, B.navy_brick); if (a % 3 === 0) put(x, T + 2, z, B.navy_brick); } } for (const a of [-1, 1]) for (const c of [-1, 1]) { box(tx + a * (r + 1), T + 1, tz + c * (r + 1), tx + a * (r + 1), T + 5, tz + c * (r + 1), B.navy_brick); put(tx + a * (r + 1), T + 6, tz + c * (r + 1), B.lamp); }
    for (const [a, c] of [[-4, -4], [4, -4], [-4, 4], [4, 4]]) put(tx + a, T, tz + c, B.lamp);
    box(tx - 2, T + 1, tz - r - 1, tx + 2, T + 5, tz - r - 1, B.navy_brick); box(tx - 1, T + 1, tz - r - 1, tx + 1, T + 3, tz - r - 1, B.iron_gate); }
  // ---- 언덕의 모닥불
  { const { x, z } = P.hill, y = G + 4; for (let a = -5; a <= 5; a++) for (let c = -5; c <= 5; c++) for (let k = 1; k < 9; k++) put(x + a, y + k, z + c, 0); put(x, y, z, B.cobble); put(x, y + 1, z, B.torch); for (const [a, c] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) put(x + a, y, z + c, B.cobble); for (const [a, c, d, e] of [[-3, -1, -3, 1], [-1, -3, 1, -3], [3, -1, 3, 1]]) box(x + a, y + 1, z + c, x + d, y + 1, z + e, B.log); }
  for (const [t, x, y, z] of NOON_FIXED) { put(x, y, z, 0); if (t === 'streetlamp') for (let k = 1; k < 3; k++) put(x, y + k, z, 0); }
  progress(0.88); world.lightAll(); progress(1); world.towers = []; world.height = height; return world;
}
