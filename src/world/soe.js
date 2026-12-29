// 3막 지역 '쇠못벌'. 거대한 못과 팔, 바퀴가 꽂힌 붉은 벌판. 덮개가 반쯤 닫혀 언제나 해 질 녘이다. 같은 시드면 항상 같은 지형이 나온다.
import { B } from '../data/blocks.js';
import { W, H, WL, idx, inside } from './world.js';
import { makeNoise, rng } from './noise.js';

const G = 26, PX = 64, PZ = 142, PF = 13, AX = 112, AZ = 142, AF = 6; // 벌판 높이, 구덩이 가운데와 바닥, 감개실 가운데와 바닥
export const SOE = {
  spawn: { x: 160, z: 98, name: '쇠못벌' },
  gate: { x: 164, z: 96, y: G + 1, name: '길목' },
  village: { x: 136, z: 96, r: 16, y: G, name: '봉출네 저울터' },
  yard: { x: 133, z: 108, y: G + 1, name: '저울터 뒷마당' },
  grave: { x: 88, z: 62, y: G + 1, near: 14, name: '손무덤' },
  bells: { x: 63, z: 104, y: 17, near: 8, name: '종방' },
  cellar: { x: 81, z: 104, y: G + 1, name: '종방 내려가는 길' },
  pit: { x: PX, z: PZ, y: PF + 1, near: 13, name: '고물 구덩이 바닥' },
  ruin: { x: AX, z: AZ, r: 13, y: AF, near: 11, name: '쇠못벌 감개터' },
  veins: [
    { x: 150, z: 136, b: 'vein_iron', name: '쇠 광맥' }, { x: 140, z: 56, b: 'vein_zinc', name: '아연 광맥' },
    { x: 42, z: 70, b: 'vein_copper', name: '구리 광맥' }, { x: 104, z: 112, b: 'vein_sunstone', name: '볕돌 광맥' },
  ],
};
export const SOE_FIXED = [
  ['signpost', 164, G + 1, 96, 1], ['bellframe', 58, 17, 100, 0],
  ['bigclaw', AX + 9, AF + 1, AZ, 1], ['bigclaw', AX - 7, AF + 1, AZ - 7, 0], ['bigclaw', AX - 7, AF + 1, AZ + 7, 0], ['bigclaw', AX, AF + 1, AZ + 9, 5],
  ['winder', AX, AF + 1, AZ - 11, 4],
];
const smooth = (a, b, t) => { t = Math.min(1, Math.max(0, (t - a) / (b - a))); return t * t * (3 - 2 * t); }, lerp = (a, b, t) => a + (b - a) * t;

export function generateSoe(world, progress = () => {}) {
  const { seed, blocks } = world, N1 = makeNoise(seed), N2 = makeNoise(seed + 77), N3 = makeNoise(seed + 991), rand = rng(seed + 5), P = SOE;
  const height = new Int16Array(W * W), put = (x, y, z, b) => { x = Math.round(x); y = Math.round(y); z = Math.round(z); if (inside(x, y, z) && y > 0) blocks[idx(x, y, z)] = b; };
  const flat = [{ ...P.village, r: 20 }, { x: 162, z: 97, r: 6, y: G }, { x: P.grave.x, z: P.grave.z, r: 12, y: G }, { x: 74, z: 104, r: 9, y: G }, ...P.veins.map(v => ({ ...v, r: 4, y: G }))];
  const pit = (x, z) => Math.hypot(x - PX, z - PZ) + N2.fbm(x / 9, z / 9, 2) * 1.5;
  for (let z = 0; z < W; z++) for (let x = 0; x < W; x++) {
    let h = G + 1 + N1.fbm(x / 44, z / 44, 4) * 7; const m = N2.fbm(x / 34 + 9, z / 34, 3); if (m > 0.16) h += Math.floor((m - 0.16) * 34 / 3) * 3.4; // 층이 진 언덕
    for (const f of flat) h = lerp(f.y, h, smooth(f.r, f.r + 9, Math.hypot(x - f.x, z - f.z)));
    const r = pit(x, z); if (r < 32) { h = lerp(G, h, smooth(24, 32, r)); if (r < 24) h = r < 9.5 ? PF : PF + 1 + Math.floor((r - 9.5) / 3.6) * 3.2; }
    const edge = Math.hypot(x - 96, z - 96) / 96 + N1.fbm(x / 22, z / 22, 3) * 0.1; h = lerp(h, 9, smooth(0.86, 0.93, edge)); height[x + z * W] = Math.max(3, Math.min(H - 14, Math.round(h)));
  }
  progress(0.3); const top = (x, z) => height[Math.round(x) + Math.round(z) * W];
  for (let z = 0; z < W; z++) for (let x = 0; x < W; x++) {
    const h = top(x, z), edge = Math.hypot(x - 96, z - 96) / 96 > 0.8, sea = edge && h < WL, bare = N2.fbm(x / 14, z / 14, 2) > 0.16, inPit = pit(x, z) < 24;
    for (let y = 0; y <= (sea ? WL : h); y++) {
      let b; if (y === 0) b = B.bedrock; else if (y > h) b = B.water; else if (y < 11) b = B.stone; else if (inPit || bare || y < h - 3) b = Math.sin(y * 1.1 + N1.fbm(x / 20, z / 20, 2) * 4) > 0.82 ? B.patina : B.rust_rock; else b = B.rust_soil;
      if (y > 2 && y < h - 7 && Math.hypot(x - AX, z - AZ) > 24 && Math.hypot(x - 63, z - 104) > 18 && pit(x, z) > 27 && Math.abs(z - AZ) > 6) { const c = N3.n3(x / 15, y / 11, z / 15); if (Math.abs(c) < 0.085 && Math.abs(N2.n3(x / 17 + 40, y / 12, z / 17)) < 0.1) b = 0; }
      if (b) blocks[idx(x, y, z)] = b;
    }
  }
  progress(0.5);
  const vein = (id, count, y0, y1, size) => { for (let i = 0; i < count; i++) { let x = (rand() * W) | 0, y = (y0 + rand() * (y1 - y0)) | 0, z = (rand() * W) | 0; for (let k = 0; k < size; k++) { const at = inside(x, y, z) ? blocks[idx(x, y, z)] : 0; if (at === B.stone || at === B.rust_rock) blocks[idx(x, y, z)] = id; const d = (rand() * 6) | 0; if (d < 2) x += d ? 1 : -1; else if (d < 4) y += d - 2 ? 1 : -1; else z += d - 4 ? 1 : -1; } } };
  vein(B.sunstone_ore, 620, 4, 32, 9); vein(B.copper_ore, 480, 3, 32, 9); vein(B.iron_ore, 760, 3, 34, 10); vein(B.zinc_ore, 460, 3, 30, 8);
  const clearOf = (x, z, pad) => flat.every(f => Math.hypot(x - f.x, z - f.z) > f.r + pad) && pit(x, z) > 24 + pad && !(Math.abs(z - 97) < 5 + pad && x > 80 && x < 162);

  // ---- 벌판에 꽂힌 것들: 못, 손, 바퀴, 고철 무더기
  const nail = (x, z, len, r, ax, az) => { const y0 = top(x, z) - 3; for (let i = 0; i <= len; i++) { const cx = x + ax * i, cz = z + az * i, y = y0 + i, R = i > len - 2 ? r + 1.7 : i < 4 ? r : r; for (let a = -4; a <= 4; a++) for (let c = -4; c <= 4; c++) if (Math.hypot(a, c) <= R + 0.2) put(cx + a, y, cz + c, i > len - 2 || i % 9 ? (rand() < 0.07 ? B.patina : B.nail_iron) : B.patina); } };
  const hand = (x, z) => { const y = top(x, z), s = rand() < 0.5 ? 1 : -1; for (let k = -2; k < 5; k++) for (let a = -2; a <= 2; a++) for (let c = 0; c < 2; c++) put(x + a, y + k, z + c, k < 1 && Math.abs(a) === 2 ? 0 || B.rust_rock : (a + k) & 3 ? B.patina : B.casing); for (let f = 0; f < 4; f++) { const L = [4, 6, 5, 3][f]; for (let k = 0; k < L; k++) put(x - 2 + f * 1.35, y + 5 + k, z + (k > L - 3 ? 1 : 0) - (k > L - 2 ? -1 : 0), k % 3 === 1 ? B.casing : B.nail_iron); } for (let k = 0; k < 4; k++) put(x + s * (3 + (k >> 1)), y + 1 + k, z, k === 1 ? B.casing : B.nail_iron); };
  const wheel = (x, z, r, turnZ) => { const y = top(x, z) + r * 0.45; for (let a = -r - 2; a <= r + 2; a++) for (let b = -r - 2; b <= r + 2; b++) { const d = Math.hypot(a, b), t = Math.atan2(b, a), tooth = d > r + 0.5 && d < r + 1.8 && ((t / 6.283 * r * 2 + 99) | 0) % 2 === 0, spoke = d < r - 1 && d > 1.6 && Math.abs(Math.sin(t * 2.5)) < 0.22, on = d > r - 1.6 && d < r + 0.6 || tooth || d < 2.2 && d > 0.9 || spoke; if (on) for (const w of [0, 1]) turnZ ? put(x + w, y + b, z + a, d < r - 1.2 ? B.casing : B.patina) : put(x + a, y + b, z + w, d < r - 1.2 ? B.casing : B.patina); } };
  const heap = (x, z, r) => { const y = top(x, z); for (let a = -r; a <= r; a++) for (let c = -r; c <= r; c++) { const h = Math.round((r - Math.hypot(a, c)) * 0.8 + rand() * 0.9); for (let k = 0; k < h; k++) put(x + a, Math.min(y, top(x + a, z + c)) + 1 + k, z + c, rand() < 0.72 ? B.junk : rand() < 0.5 ? B.patina : B.nail_iron); } };
  for (let i = 0, n = 0; i < 400 && n < 54; i++) { const x = 16 + rand() * 160, z = 16 + rand() * 160, r = rand(); if (top(x, z) < G - 1 || !clearOf(x, z, 6)) continue; n++; if (r < 0.42) nail(x, z, 9 + rand() * 15, rand() < 0.4 ? 1.5 : 1, (rand() - 0.5) * 0.5, (rand() - 0.5) * 0.5); else if (r < 0.6) hand(x, z); else if (r < 0.78) wheel(x, z, 4 + ((rand() * 4) | 0), rand() < 0.5); else heap(x, z, 2 + ((rand() * 3) | 0)); }
  for (let z = 1; z < W - 1; z++) for (let x = 1; x < W - 1; x++) { const h = top(x, z), b = blocks[idx(x, h, z)]; if (b !== B.rust_soil || blocks[idx(x, h + 1, z)]) continue; const r = rand(); if (r < 0.07) put(x, h + 1, z, B.rustgrass); else if (r > 0.9985) put(x, h + 1, z, B.berry_bush); }
  for (const v of P.veins) { for (let a = -3; a <= 3; a++) for (let c = -3; c <= 3; c++) { for (let k = 1; k < 7; k++) put(v.x + a, G + k, v.z + c, 0); if (Math.hypot(a, c) < 3.2 && rand() < 0.75) put(v.x + a, G, v.z + c, B.cobble); } for (let a = 0; a < 2; a++) for (let c = 0; c < 2; c++) for (let k = 0; k < 3; k++) put(v.x + a, G + k, v.z + c, B[v.b]); }
  progress(0.65);

  // ---- 저울터: 돛천과 녹판으로 지은 고물 시장
  const clear = (x0, z0, x1, z1, y = G, k = 14) => { for (let x = x0; x <= x1; x++) for (let z = z0; z <= z1; z++) { for (let q = 1; q <= k; q++) put(x, y + q, z, 0); if (blocks[idx(x, y, z)] === B.water || !blocks[idx(x, y, z)]) put(x, y, z, B.rust_soil); } };
  const road = (x0, x1, z0, z1) => { for (let x = x0; x <= x1; x++) for (let z = z0; z <= z1; z++) { const h = Math.min(top(x, z), G + 2); put(x, h, z, rand() < 0.3 ? B.rust_rock : B.path); for (let k = 1; k < 6; k++) put(x, h + k, z, 0); } };
  const lampost = (x, z) => { for (let k = 1; k < 4; k++) put(x, G + k, z, B.nail_iron); put(x, G + 4, z, B.lamp); };
  clear(118, 80, 154, 114); road(80, 166, 96, 98); road(132, 134, 98, 110); for (let z = 64; z <= 97; z++) for (const a of [0, 1]) { const x = Math.round(lerp(88, 100, (z - 64) / 33)) + a, h = Math.min(top(x, z), G + 3); put(x, h, z, B.path); for (let k = 1; k < 6; k++) put(x, h + k, z, 0); }
  for (let z = 98; z <= 119; z++) for (const a of [0, 1]) { const x = Math.round(lerp(82, 66, (z - 98) / 21)) + a, h = top(x, z); put(x, h, z, B.path); for (let k = 1; k < 6; k++) put(x, h + k, z, 0); }
  const shed = (x0, z0, w, d, door, roof, wall = B.patina) => { const x1 = x0 + w - 1, z1 = z0 + d - 1, cx = (x0 + x1) >> 1, cz = (z0 + z1) >> 1;
    for (let x = x0; x <= x1; x++) for (let z = z0; z <= z1; z++) { const ex = x === x0 || x === x1, ez = z === z0 || z === z1; put(x, G, z, B.planks); for (let k = 1; k <= 4; k++) if (ex || ez) put(x, G + k, z, ex && ez ? B.nail_iron : k === 2 && ((ex ? z - z0 : x - x0) % 3 === 1) ? B.glass : (x + z + k) % 5 ? wall : B.casing); }
    for (let x = x0 - 1; x <= x1 + 1; x++) for (let z = z0 - 1; z <= z1 + 1; z++) { const s = Math.round((z - z0 + 1) / (d + 1) * 2); put(x, G + 5 + s, z, (x - x0 + 9) % 4 ? roof : B.sail_white); if ((x === x0 || x === x1) && z >= z0 && z <= z1) for (let k = 0; k < s; k++) put(x, G + 5 + k, z, wall); if (z === z1 && x >= x0 && x <= x1) for (let k = 0; k < s; k++) put(x, G + 5 + k, z, wall); }
    const p = { n: [cx, z0], s: [cx, z1], w: [x0, cz], e: [x1, cz] }[door]; for (let k = 1; k < 4; k++) put(p[0], G + k, p[1], 0); put(cx, G + 4, cz, B.lamp); };
  shed(143, 83, 9, 8, 's', B.sail_yellow); shed(121, 84, 7, 7, 's', B.sail_red); shed(142, 102, 8, 7, 'n', B.sail_red);
  // 봉출의 저울: 큰 들보에 종이 고기처럼 걸려 있다
  for (let x = 131; x <= 139; x++) { put(x, G + 6, 88, B.nail_iron); if (x % 2) put(x, G + 5, 88, B.casing); } for (const x of [131, 139]) for (let k = 1; k < 6; k++) put(x, G + k, 88, B.nail_iron);
  for (let x = 130; x <= 140; x++) for (let z = 85; z <= 91; z++) { put(x, G + 7 - (z < 88 ? 1 : 0), z, x % 3 ? B.sail_yellow : B.sail_white); put(x, G, z, B.planks); } for (const x of [130, 140]) for (let k = 1; k < 7; k++) put(x, G + k, 91, B.log); for (let x = 132; x <= 138; x++) put(x, G + 1, 86, B.bell_shelf);
  for (const [x, z] of [[134, 90], [136, 90]]) put(x, G + 1, z, B.casing);
  // 가라앉은 수레: 엎어진 화물 수레 여관
  for (let x = 119; x <= 131; x++) for (let k = 0; k < 6; k++) for (let z = 103; z <= 109; z++) { const y = G + 1 + k - Math.round((x - 119) * 0.14), ez = z === 103 || z === 109, ex = x === 119 || x === 131; if (y <= G) { put(x, G, z, B.planks); continue; } put(x, y, z, k === 5 || ez || ex ? (x % 4 === 3 ? B.nail_iron : B.planks) : 0); } for (let x = 124; x < 127; x++) for (let k = 1; k < 4; k++) put(x, G + k, 103, 0); put(122, G + 1, 107, B.lamp); put(128, G + 1, 106, B.lamp); for (const x of [121, 129]) for (let a = -2; a <= 2; a++) for (let b = -2; b <= 2; b++) if (Math.hypot(a, b) < 2.6 && Math.hypot(a, b) > 1.2) put(x + a, G + 7 + b * 0.7, 110, B.patina);
  for (const [x, z] of [[128, 95], [128, 99], [144, 95], [144, 99], [156, 95], [116, 95], [100, 95], [84, 95], [130, 101]]) lampost(x, z);
  // 뒷마당: 분쇄기를 놓는 자리
  for (let x = 131; x <= 138; x++) for (let z = 105; z <= 111; z++) put(x, G, z, B.cobble); for (const [x, z] of [[139, 105], [139, 107], [139, 106], [138, 104]]) for (let k = 1; k < 3; k++) put(x, G + k, z, rand() < 0.6 ? B.junk : B.patina);

  // ---- 손무덤: 가지런한 봉분과 이름표
  for (let x = 78; x <= 98; x++) for (let z = 52; z <= 72; z++) for (let k = 1; k < 14; k++) put(x, G + k, z, 0);
  for (let x = 78; x <= 98; x++) for (let z = 52; z <= 72; z++) { const d = Math.hypot(x - 88, z - 60), h = d < 10 ? Math.round(3 - d * 0.32) : 0; for (let k = 0; k < h; k++) put(x, G + 1 + k, z, B.rust_soil); }
  const hill = (x, z) => { let y = G + 6; while (y > G && !blocks[idx(x, y, z)]) y--; return y; }; for (let x = 80; x <= 96; x += 3) for (let z = 53; z <= 68; z += 3) { if (Math.abs(x - 88) < 2) continue; const y = hill(x, z); put(x, y + 1, z, B.cobble); put(x, y + 1, z + 1, rand() < 0.2 ? B.flower_blue : 0); }
  for (let z = 54; z <= 72; z++) { const y = hill(88, z); put(88, y, z, B.path); put(89, hill(89, z), z, B.path); } { const y = hill(88, 53); for (let k = 1; k < 5; k++) put(88, y + k, 53, B.nail_iron); put(88, y + 5, 53, B.lamp); }

  // ---- 종방: 계단으로 내려가는 지하실
  for (let x = 70; x <= 81; x++) { const f = Math.max(16, G - (81 - x)); for (let z = 102; z <= 106; z++) for (let y = f; y < f + 6; y++) { const wall = z === 102 || z === 106, up = y > G; if (up) { if (wall && y === G + 1) put(x, y, z, B.brick); else put(x, y, z, 0); continue; } put(x, y, z, y === f ? B.planks : wall ? B.brick : y === f + 5 ? B.brick : 0); } if (x % 4 === 2 && f + 3 < G) put(x, f + 3, 102, B.lamp); }
  for (const z of [102, 106]) for (let k = 1; k < 5; k++) put(82, G + k, z, k === 4 ? B.lamp : B.log);
  for (let x = 54; x <= 71; x++) for (let z = 95; z <= 113; z++) for (let y = 16; y <= 23; y++) { const ex = x === 54 || x === 71, ez = z === 95 || z === 113; put(x, y, z, y === 16 ? (x + z) % 2 ? B.planks : B.brick : y === 23 ? B.brick : ex || ez ? (y < 21 && !((ex ? z : x) % 5 === 0) ? B.bell_shelf : B.brick) : 0); }
  for (let z = 103; z <= 105; z++) for (let y = 17; y < 21; y++) put(71, y, z, 0);
  for (const x of [59, 65]) for (const z of [97, 111]) { for (let y = 17; y < 23; y++) put(x, y, z, B.log); } for (const [x, z] of [[62, 99], [62, 109], [57, 104], [68, 98], [68, 110]]) put(x, 22, z, B.lamp);
  for (let z = 107; z <= 110; z++) for (let y = 17; y < 19; y++) put(60, y, z, B.bell_shelf); for (const [x, z] of [[56, 97], [69, 97], [56, 111], [69, 111]]) put(x, 17, z, B.torch);

  // ---- 고물 구덩이: 층진 구덩이 바닥에서 굴을 뚫고 들어간다
  for (let i = 0; i < 26; i++) { const a = rand() * 6.283, r = 11 + rand() * 11; heap(PX + Math.cos(a) * r, PZ + Math.sin(a) * r, 1 + ((rand() * 2) | 0)); }
  for (let a = -9; a <= 9; a++) for (let c = -9; c <= 9; c++) if (Math.hypot(a, c) < 9) { put(PX + a, PF, PZ + c, rand() < 0.4 ? B.cobble : B.rust_rock); for (let k = 1; k < 5; k++) put(PX + a, PF + k, PZ + c, 0); }
  { const s = 30; for (let i = 0; i <= s; i++) { const t = -1.1 + i / s * 3.9, r = lerp(23.5, 9, i / s), y = Math.round(lerp(G, PF, i / s)); for (let q = -2; q <= 2; q++) for (let e = 0; e < 3; e++) { const x = PX + Math.cos(t + e * 0.035) * (r + q), z = PZ + Math.sin(t + e * 0.035) * (r + q); put(x, y, z, B.planks); for (let k = 1; k < 5; k++) put(x, y + k, z, 0); if (y > PF) put(x, y - 1, z, B.nail_iron); } } } // 바닥까지 도는 널빤지 비탈
  for (const [x, z] of [[PX - 6, PZ - 6], [PX - 6, PZ + 6], [PX + 7, PZ - 4], [PX + 7, PZ + 4]]) put(x, PF + 1, z, B.torch); nail(PX - 3, PZ + 5, 16, 1, 0.12, 0.05);
  for (let x = 72; x <= 99; x++) { const f = x < 84 ? PF : Math.max(AF, PF - (x - 83)); for (let z = AZ - 2; z <= AZ + 2; z++) for (let y = f; y <= f + 4; y++) { const wall = Math.abs(z - AZ) === 2; put(x, y, z, y === f ? B.ruin_brick : wall ? (y === f + 2 && x % 5 === 1 ? B.lamp : B.ruin_brick) : y === f + 4 ? B.casing : 0); } }
  const wallAt = (x0, y0) => { for (let x = x0; x < x0 + 5; x++) for (let z = AZ - 1; z <= AZ + 1; z++) for (let y = y0; y < y0 + 3; y++) put(x, y, z, B.junk); }; wallAt(76, PF + 1); wallAt(93, AF + 1);

  // ---- 감개실: 땅속의 둥근 방
  for (let a = -15; a <= 15; a++) for (let c = -15; c <= 15; c++) { const d = Math.hypot(a, c); if (d > 15.2) continue; const dome = AF + 6 + Math.round(Math.sqrt(Math.max(0, 1 - (d / 14.6) ** 2)) * 6); for (let y = AF; y <= dome + 1; y++) { const x = AX + a, z = AZ + c, door = a < -12 && Math.abs(c) < 2 && y > AF && y < AF + 4; if (door) { put(x, y, z, 0); continue; } put(x, y, z, y === AF ? (Math.abs(d - 7) < 0.6 || Math.abs(d - 12) < 0.5 ? B.casing : rand() < 0.2 ? B.patina : B.ruin_brick) : d > 13.6 || y > dome - 1 ? (rand() < 0.16 ? B.patina : B.ruin_brick) : 0); } }
  for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283 + 0.39, x = Math.round(AX + Math.cos(a) * 12.6), z = Math.round(AZ + Math.sin(a) * 12.6); if (x < AX - 9 && Math.abs(z - AZ) < 4) continue; for (let k = 1; k < 5; k++) put(x, AF + k, z, B.nail_iron); put(x, AF + 4, z, B.lamp); }
  put(AX + 2, AF + 1, AZ, B.altar);
  for (let i = 0; i < 6; i++) { const t = i / 6 * 6.283, x = Math.round(AX + Math.cos(t) * 6.4), z = Math.round(AZ + Math.sin(t) * 6.4); for (let y = AF + 8; y < AF + 12 && world.get(x, y, z) === 0; y++) put(x, y, z, B.nail_iron); put(x, AF + 7, z, B.lamp); if (i % 2) put(Math.round(AX + Math.cos(t) * 4), AF, Math.round(AZ + Math.sin(t) * 4), B.lamp); } // 매단 등과 바닥 등
  for (const [t, x, y, z] of SOE_FIXED) { put(x, y, z, 0); if (t === 'winder') for (let k = 1; k < 3; k++) put(x, y + k, z, 0); }
  progress(0.88); world.lightAll(); progress(1); world.towers = []; world.height = height; return world;
}
