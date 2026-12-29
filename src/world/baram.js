// 2막 지역 '바람턱'. 흰 바위 고원이 깊은 골짜기로 두 동강 나 있다. 같은 시드면 항상 같은 지형이 나온다.
import { B } from '../data/blocks.js';
import { W, H, WL, idx, inside } from './world.js';
import { makeNoise, rng } from './noise.js';

const G = 40, F = 12, TX = 96, TZ = 34; // 고원 바닥, 골짜기 바닥, 감개터 가운데
export const chasmX = z => 96 + 6 * Math.sin((z - 34) / 19);
export const BARAM = {
  spawn: { x: 158, z: 100, name: '바람턱' },
  gate: { x: 162, z: 98, y: G + 1, name: '길목' },
  village: { x: 134, z: 96, r: 17, y: G, name: '동벼랑 마을' },
  west: { x: 58, z: 98, r: 13, y: G, name: '서벼랑 마을' },
  edge: { x: 109, z: 97, y: G + 1, name: '벼랑 끝' },
  mills: { x: 126, z: 113, y: G + 1, name: '풍차대' },
  pier: { x: 102, z: 104, y: G + 1, name: '연줄나루' },
  dodam: { x: 38, z: 128, y: G + 1, name: '도담의 빈집' },
  floor: { x: 95, z: 138, y: F + 1, name: '첫 금의 바닥' },
  tower: { x: TX, z: TZ + 6, y: F + 1, near: 9, name: '바람턱 감개터' },
  ruin: { x: TX, z: TZ, r: 13, y: 50, name: '감개터 꼭대기' },
  veins: [
    { x: 152, z: 140, b: 'vein_iron', name: '쇠 광맥' }, { x: 160, z: 64, b: 'vein_copper', name: '구리 광맥' },
    { x: 36, z: 74, b: 'vein_sunstone', name: '볕돌 광맥' }, { x: 62, z: 148, b: 'vein_zinc', name: '아연 광맥' },
  ],
};
// 골짜기에서 위로 부는 바람: 접는 연을 펴면 타고 오를 수 있다
export const DRAFTS = [70, 122, 156].map(z => ({ x: chasmX(z) + (z === 122 ? -4 : 4), z, r: 2.8, y0: F + 1, y1: G + 8 }));
// 붙박이 기계: 새 지역에 처음 들어올 때 한 번 놓는다 [종류, x, y, z, 방향]
export const BARAM_FIXED = [
  ['signpost', 162, G + 1, 98, 1], ['mast', 85, G + 1, 104, 0], ['lockbox', 36, G + 1, 126, 0], ['recorder', 95, F + 1, 138, 0],
  ['bigfan', TX - 3, F + 1, TZ, 2], ['bigfan', TX + 3, 27, TZ, 2], ['bigfan', TX - 3, 39, TZ, 2],
  ['winder', TX + 5, 51, TZ - 5, 0], ['winch', TX + 9, 51, TZ, 1], ['winch', TX - 9, 51, TZ, 0], ['winch', TX, 51, TZ + 9, 5], ['winch', TX, 51, TZ - 9, 4],
];
const smooth = (a, b, t) => { t = Math.min(1, Math.max(0, (t - a) / (b - a))); return t * t * (3 - 2 * t); }, lerp = (a, b, t) => a + (b - a) * t;
// 골짜기 가장자리까지의 거리. 음수면 골짜기 안
const rift = (x, z) => Math.min(Math.max(Math.abs(x - chasmX(z)) - 11.5, z - 166, 30 - z), Math.hypot(x - TX, z - TZ) - 16.5);
const streamX = z => (z < 46 ? TX : Math.round(chasmX(z) + 2 * Math.sin(z / 9)));

export function generateBaram(world, progress = () => {}) {
  const { seed, blocks } = world, N1 = makeNoise(seed), N2 = makeNoise(seed + 77), N3 = makeNoise(seed + 991), rand = rng(seed + 5), P = BARAM;
  const height = new Int16Array(W * W), put = (x, y, z, b) => { if (inside(x, y, z)) blocks[idx(x, y, z)] = b; };
  const flat = [{ ...P.village }, { ...P.west }, { x: 158, z: 99, r: 6, y: G }, { x: 114, z: 103, r: 9, y: G }, { x: 77, z: 103, r: 8, y: G }, { x: P.dodam.x, z: P.dodam.z, r: 8, y: G }, { x: 126, z: 116, r: 11, y: G }, ...P.veins.map(v => ({ ...v, r: 4, y: G }))];
  for (let z = 0; z < W; z++) for (let x = 0; x < W; x++) {
    let h = G + 1 + N1.fbm(x / 40, z / 40, 4) * 9 + Math.max(0, N2.fbm(x / 26, z / 26, 3) - 0.12) * 22;
    for (const f of flat) h = lerp(f.y, h, smooth(f.r, f.r + 8, Math.hypot(x - f.x, z - f.z)));
    const e = rift(x, z) + N2.fbm(x / 7, z / 7, 2) * 1.6; h = lerp(F, h, smooth(-3, 0.6, e));
    const edge = Math.hypot(x - 96, z - 96) / 96 + N1.fbm(x / 22, z / 22, 3) * 0.1; h = lerp(h, 9, smooth(0.86, 0.93, edge));
    height[x + z * W] = Math.max(3, Math.min(H - 8, Math.round(h)));
  }
  progress(0.3);
  for (let z = 0; z < W; z++) for (let x = 0; x < W; x++) {
    const h = height[x + z * W], edge = Math.hypot(x - 96, z - 96) / 96 > 0.8, sea = edge && h < WL, wall = h < G - 4, bare = N2.fbm(x / 14, z / 14, 2) > 0.2;
    for (let y = 0; y <= (sea ? WL : h); y++) {
      let b; const band = Math.sin(y * 0.9 + N1.fbm(x / 18, z / 18, 2) * 4) > 0.86;
      if (y === 0) b = B.bedrock; else if (y > h) b = B.water; else if (h <= WL + 1 && edge) b = y > h - 3 ? B.sand : B.chalk;
      else if (y === h && !wall) b = bare ? B.chalk : B.heath; else if (y > h - 3 && !wall && !bare) b = B.dirt; else if (y < 20) b = B.stone; else b = band ? B.stone : B.chalk;
      if (y > 2 && y < h - 6 && y < G - 3 && rift(x, z) > 4) { const c = N3.n3(x / 15, y / 11, z / 15); if (Math.abs(c) < 0.085 && Math.abs(N2.n3(x / 17 + 40, y / 12, z / 17)) < 0.1) b = 0; }
      if (b) blocks[idx(x, y, z)] = b;
    }
  }
  progress(0.55);
  const vein = (id, count, y0, y1, size) => { for (let i = 0; i < count; i++) { let x = (rand() * W) | 0, y = (y0 + rand() * (y1 - y0)) | 0, z = (rand() * W) | 0; for (let k = 0; k < size; k++) { const at = inside(x, y, z) ? blocks[idx(x, y, z)] : 0; if (at === B.stone || at === B.chalk) blocks[idx(x, y, z)] = id; const d = (rand() * 6) | 0; if (d < 2) x += d ? 1 : -1; else if (d < 4) y += d - 2 ? 1 : -1; else z += d - 4 ? 1 : -1; } } };
  vein(B.sunstone_ore, 520, 6, 46, 9); vein(B.copper_ore, 520, 5, 44, 9); vein(B.iron_ore, 640, 3, 44, 9); vein(B.zinc_ore, 520, 3, 42, 8);
  const top = (x, z) => height[x + z * W], clearOf = (x, z, pad) => flat.every(f => Math.hypot(x - f.x, z - f.z) > f.r + pad);
  // 골짜기 바닥의 개울
  for (let z = 18; z < 166; z++) for (const a of [0, 1]) { const x = streamX(z) + a; if (rift(x, z) < -2) { put(x, F, z, B.water); put(x, F - 1, z, B.stone); for (let k = 1; k < 4; k++) put(x, F + k, z, 0); } }
  // 바람에 휜 나무, 천 조각을 매단 장대, 풀
  for (let gz = 4; gz < W - 4; gz += 7) for (let gx = 4; gx < W - 4; gx += 7) {
    const x = gx + ((rand() * 5) | 0), z = gz + ((rand() * 5) | 0), h = top(x, z), r = rand(); if (blocks[idx(x, h, z)] !== B.heath || !clearOf(x, z, 2) || rift(x, z) < 4) continue;
    if (r < 0.3) { const t = 5 + ((rand() * 4) | 0); for (let y = 1; y <= t; y++) put(x + ((y * y) / 26 | 0), h + y, z, B.log); const ax = x + ((t * t) / 26 | 0); for (let y = -2; y <= 2; y++) for (let a = -1; a <= 4; a++) for (let c = -2; c <= 2; c++) if ((a - 1) ** 2 * 0.5 + c * c + y * y * 1.6 < 5.2 + rand() && inside(ax + a, h + t + y, z + c) && !blocks[idx(ax + a, h + t + y, z + c)]) put(ax + a, h + t + y, z + c, B.leaves); put(x, h, z, B.dirt); }
    else if (r < 0.36) { const c = [B.sail_red, B.sail_yellow, B.sail_white][(rand() * 3) | 0]; for (let y = 1; y <= 7; y++) put(x, h + y, z, B.log); for (let a = 1; a <= 3; a++) for (let y = 0; y < 2; y++) put(x + a, h + 7 - y - (a > 2 ? 1 : 0), z, c); }
  }
  for (let z = 1; z < W - 1; z++) for (let x = 1; x < W - 1; x++) { const h = top(x, z); if (blocks[idx(x, h, z)] !== B.heath || blocks[idx(x, h + 1, z)]) continue; const r = rand(); if (r < 0.16) put(x, h + 1, z, B.tallgrass); else if (r < 0.18) put(x, h + 1, z, B.flower_red); else if (r > 0.996) put(x, h + 1, z, B.berry_bush); }
  for (const v of P.veins) { for (let a = -3; a <= 3; a++) for (let c = -3; c <= 3; c++) { for (let k = 1; k < 6; k++) put(v.x + a, G + k, v.z + c, 0); if (Math.hypot(a, c) < 3.2 && rand() < 0.75) put(v.x + a, G, v.z + c, B.cobble); } for (let a = 0; a < 2; a++) for (let c = 0; c < 2; c++) for (let k = 0; k < 3; k++) put(v.x + a, G + k, v.z + c, B[v.b]); }
  progress(0.7);

  // ---- 마을
  const clear = (x0, z0, x1, z1, y = G, k = 12) => { for (let x = x0; x <= x1; x++) for (let z = z0; z <= z1; z++) for (let q = 1; q <= k; q++) put(x, y + q, z, 0); };
  const house = (x0, z0, w, d, door, cloth) => { // 흰 벽에 줄무늬 돛천 지붕
    const x1 = x0 + w - 1, z1 = z0 + d - 1; clear(x0 - 1, z0 - 1, x1 + 1, z1 + 1, G, 10);
    for (let x = x0; x <= x1; x++) for (let z = z0; z <= z1; z++) { const ex = x === x0 || x === x1, ez = z === z0 || z === z1; put(x, G, z, B.planks); for (let k = 1; k <= 4; k++) if (ex || ez) put(x, G + k, z, ex && ez ? B.log : k === 2 && (ex ? z - z0 : x - x0) % 2 === 0 ? B.glass : B.chalk_brick); }
    const half = (w + 1) >> 1; for (let k = 0; k <= half; k++) for (let x = x0 - 1; x <= x1 + 1; x++) for (let z = z0 - 1; z <= z1 + 1; z++) { const e = Math.min(x - x0 + 1, x1 + 1 - x); if (e === k) put(x, G + 4 + k, z, (z - z0 + 9) % 3 ? cloth : B.sail_white); else if (e > k && k > 0 && (z === z0 || z === z1)) put(x, G + 4 + k, z, B.chalk_brick); }
    const cx = (x0 + x1) >> 1, cz = (z0 + z1) >> 1, p = { n: [cx, z0], s: [cx, z1], w: [x0, cz], e: [x1, cz] }[door]; put(p[0], G + 1, p[1], 0); put(p[0], G + 2, p[1], 0); put(cx, G + 4, cz, B.lamp);
  };
  const road = (x0, x1, z0, z1) => { for (let x = x0; x <= x1; x++) for (let z = z0; z <= z1; z++) { if (rift(x, z) < 1) continue; put(x, G, z, rand() < 0.25 ? B.cobble : B.path); for (let k = 1; k < 5; k++) put(x, G + k, z, 0); } };
  clear(118, 80, 151, 122); clear(46, 86, 71, 111);
  road(108, 160, 96, 98); road(56, 78, 97, 99); road(125, 127, 98, 111); road(37, 39, 126, 128); for (let z = 100; z <= 126; z++) { const x = Math.round(lerp(56, 38, (z - 100) / 26)); for (let a = 0; a < 2; a++) { const h = Math.min(top(x + a, z), G + 3); put(x + a, h, z, B.path); for (let k = 1; k < 5; k++) put(x + a, h + k, z, 0); } }
  house(130, 83, 7, 8, 's', B.sail_red); house(141, 84, 7, 7, 's', B.sail_yellow); house(138, 102, 7, 7, 'n', B.sail_red); house(119, 84, 7, 7, 's', B.sail_yellow);
  house(50, 88, 7, 7, 's', B.sail_yellow); house(62, 88, 6, 7, 's', B.sail_red); house(52, 103, 7, 7, 'n', B.sail_red);
  house(34, 124, 9, 8, 'n', B.sail_white); for (const [x, z, b] of [[36, 130, B.planks], [37, 130, B.planks], [40, 130, B.log], [40, 129, B.lamp]]) put(x, G + 1, z, b); // 도담의 빈집: 책상
  for (const [x, z] of [[128, 95], [128, 100], [146, 95], [146, 100], [112, 95], [54, 95], [66, 95], [66, 101], [154, 95]]) { for (let k = 1; k < 4; k++) put(x, G + k, z, B.log); put(x, G + 4, z, B.lamp); }
  for (let x = 120; x <= 146; x += 13) for (let k = 0; k < 5; k++) put(x + k, G + 9 - Math.abs(2 - k), 99, k % 2 ? B.sail_red : B.sail_yellow); // 하늘에 건 깃발
  // 풍차대: 이 들보 위에 풍차와 축을 한 줄로 놓는다 (guide 참고)
  clear(120, 108, 132, 126); for (let z = 110; z <= 124; z++) { put(126, G + 5, z, B.planks); if (z % 7 === 5) for (let k = 1; k < 5; k++) { put(126, G + k, z, B.log); } } for (let a = -2; a <= 2; a++) for (let z = 109; z <= 125; z++) put(126 + a, G, z, B.path);
  for (let x = 105; x <= 111; x++) for (let z = 94; z <= 99; z++) { put(x, G, z, B.planks); if (x === 105) put(x, G + 1, z, z === 96 || z === 97 ? 0 : B.log); } // 벼랑 끝 전망대
  // 연줄나루의 두 부두와 끊어진 다리
  for (let z = 103; z <= 105; z++) { for (let x = 101; x <= 112; x++) { put(x, G, z, B.planks); for (let k = 1; k < 6; k++) put(x, G + k, z, 0); } for (let x = 74; x <= 85; x++) { put(x, G, z, B.planks); for (let k = 1; k < 6; k++) put(x, G + k, z, 0); } }
  for (let k = 1; k < 7; k++) { put(101 + Math.min(4, k), G - k, 104, B.log); put(85 - Math.min(4, k), G - k, 104, B.log); }
  for (const s of [1, -1]) for (let i = 0; i < 9; i++) { const x = Math.round(chasmX(92) + s * (14 - i)); if (i > 5 && rand() < 0.5) continue; for (const z of [91, 92]) put(x, G - (i > 6 ? 1 : 0), z, i > 4 && rand() < 0.3 ? 0 : B.planks); if (i < 4) { put(x, G + 1, 90, B.log); } }

  // ---- 첫 금의 바닥: 사고를 낸 감개 기계
  for (let x = 85; x <= 100; x++) for (let z = 133; z <= 149; z++) { if (rift(x, z) > -2) continue; for (let k = 1; k < 9; k++) put(x, F + k, z, 0); if (blocks[idx(x, F, z)] !== B.water) put(x, F, z, rand() < 0.3 ? B.cobble : B.stone); }
  for (let z = 134; z <= 142; z++) for (let x = 90; x <= 98; x++) put(x, F, z, x === 92 || x === 93 ? B.water : B.cobble);
  for (let a = -3; a <= 3; a++) for (let c = -3; c <= 3; c++) for (let k = 0; k < 4; k++) if (Math.abs(a) + Math.abs(c) < 6 - (k > 2 ? 2 : 0)) put(89 + a, F + 1 + k, 147 + c, (Math.abs(a) === 3 || Math.abs(c) === 3) && k % 2 ? B.casing : B.ruin_brick);
  for (let i = 0; i < 16; i++) for (const c of [0, 1]) for (const k of [0, 1]) put(89 + Math.round(i * 0.55), F + 4 + i + k, 147 + c, i % 5 === 4 ? B.casing : B.log); // 밀기만 하는 거대한 막대
  for (const [x, z] of [[98, 134], [87, 142]]) put(x, F + 1, z, B.torch);

  tower(put, rand); progress(0.85); world.lightAll(); progress(1);
  world.towers = []; world.height = height; world.drafts = DRAFTS; return world;
}
// 바람길 감개터: 골짜기 바닥에서 고원 위까지 뚫린 바람길. 층마다 큰 바람틀이 하나씩 있다
function tower(G_, rand) {
  const disc = (y, r, hole, b = () => (rand() < 0.15 ? B.chalk_brick : B.ruin_brick)) => { for (let a = -r; a <= r; a++) for (let c = -r; c <= r; c++) { const d = Math.hypot(a, c); if (d > r + 0.4) continue; G_(TX + a, y, TZ + c, hole !== undefined && Math.hypot(a - hole, c) < 2.4 ? 0 : b(d)); } };
  for (let y = F + 1; y <= 62; y++) for (let a = -9; a <= 9; a++) for (let c = -9; c <= 9; c++) { const d = Math.hypot(a, c); if (d < 7.4) G_(TX + a, y, TZ + c, 0); else if (d < 8.7 && y < 50) G_(TX + a, y, TZ + c, y % 12 === 2 ? B.casing : rand() < 0.2 ? B.chalk_brick : B.ruin_brick); }
  for (let a = -7; a <= 7; a++) for (let c = -7; c <= 7; c++) if (Math.hypot(a, c) < 7.4) G_(TX + a, F, TZ + c, B.ruin_brick);
  for (let z = TZ - 9; z <= TZ + 13; z++) for (const x of [TX, TX + 1]) { G_(x, F, z, B.water); if (Math.abs(z - TZ) > 6) for (let k = 1; k < 3; k++) G_(x, F + k, z, 0); }
  for (let x = TX - 3; x <= TX + 3; x++) for (let z = TZ + 6; z <= TZ + 11; z++) for (let k = 1; k < 5; k++) G_(x, F + k, z, 0); // 문
  disc(26, 7, -3); disc(38, 7, 3); disc(50, 13, -3, d => (Math.abs(d - 6) < 0.6 || Math.abs(d - 11) < 0.6 ? B.casing : rand() < 0.2 ? B.chalk_brick : B.ruin_brick));
  for (let y = 46; y < 50; y++) for (let a = -13; a <= 13; a++) for (let c = -13; c <= 13; c++) { const d = Math.hypot(a, c); if (d > 8.6 && d < 8.7 + (y - 45) * 1.1) G_(TX + a, y, TZ + c, B.chalk_brick); }
  for (let a = -13; a <= 13; a++) for (let c = -13; c <= 13; c++) { const d = Math.hypot(a, c); for (let k = 1; k < 13; k++) if (d < 14) G_(TX + a, 50 + k, TZ + c, 0); if (d > 12.2 && d < 13.4) { G_(TX + a, 51, TZ + c, B.ruin_brick); if ((a + c) % 3 === 0) G_(TX + a, 52, TZ + c, B.chalk_brick); } }
  for (const [y, s] of [[27, 1], [39, -1]]) for (let c = -1; c <= 1; c++) { for (let k = 0; k < 2; k++) for (const e of [7, 8, 9]) G_(TX + s * e, y + k, TZ + c, 0); for (const e of [8, 9]) G_(TX + s * e, y - 1, TZ + c, B.planks); } // 풍차를 내다 거는 창
  for (const y of [16, 30, 42]) for (const [a, c] of [[0, -6], [0, 6]]) G_(TX + a, y, TZ + c + Math.sign(c), B.lamp);
  G_(TX + 2, 51, TZ, B.altar);
  for (const [a, c] of [[8, 8], [-8, 8], [8, -8], [-8, -8]]) { for (let k = 1; k < 5; k++) G_(TX + a, 50 + k, TZ + c, B.log); G_(TX + a, 55, TZ + c, B.lamp); }
}
