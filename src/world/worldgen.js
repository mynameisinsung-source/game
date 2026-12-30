// 섬 '가락지'의 첫 지역을 만든다. 같은 시드면 항상 같은 지형이 나온다.
import { B } from '../data/blocks.js';
import { W, H, WL, idx, inside } from './world.js';
import { makeNoise, rng } from './noise.js';

export const PLACES = {
  spawn: { x: 102, z: 96, name: '물레골' },
  village: { x: 96, z: 96, r: 17, y: 22, name: '물레골' },
  mill: { x: 116, z: 96, name: '강가 방앗간' },
  ruin: { x: 46, z: 58, r: 14, y: 30, name: '감개터' },
  veins: [
    { x: 104, z: 124, b: 'vein_copper', name: '구리 광맥' }, { x: 78, z: 122, b: 'vein_sunstone', name: '볕돌 광맥' },
    { x: 138, z: 82, b: 'vein_iron', name: '쇠 광맥' }, { x: 64, z: 102, b: 'vein_zinc', name: '아연 광맥' },
  ],
};
const smooth = (a, b, t) => { t = Math.min(1, Math.max(0, (t - a) / (b - a))); return t * t * (3 - 2 * t); };
const lerp = (a, b, t) => a + (b - a) * t;
export const riverX = z => 121 + 5 * Math.sin((z - 96) / 15);

export function generate(world, progress = () => {}) {
  const { seed, blocks } = world, N1 = makeNoise(seed), N2 = makeNoise(seed + 77), N3 = makeNoise(seed + 991), rand = rng(seed + 5);
  const height = new Int16Array(W * W);
  const flat = [{ ...PLACES.village }, { ...PLACES.ruin }, { x: 96, z: 112, r: 4, y: 22 }, ...PLACES.veins.map(v => ({ ...v, r: 4, y: 23 }))];
  for (let z = 0; z < W; z++) for (let x = 0; x < W; x++) {
    let h = 25 + N1.fbm(x / 46, z / 46, 4) * 13;
    const m = Math.exp(-((x - 98) ** 2 + (z - 36) ** 2) / 900), ridge = 1 - Math.abs(N2.fbm(x / 30, z / 30, 4)) * 2.2;
    h += m * 34 * Math.max(0.15, ridge);
    const river = z > 58 ? Math.abs(x - riverX(z)) : Math.hypot(x - riverX(58), z - 58);
    h = lerp(WL - 3, Math.max(h, WL + 1), smooth(2.2, 11, river + N2.fbm(x / 9, z / 9, 2) * 1.5));
    for (const f of flat) h = lerp(f.y, h, smooth(f.r, f.r + 9, Math.hypot(x - f.x, z - f.z)));
    const edge = Math.hypot(x - 96, z - 96) / 96 + N1.fbm(x / 24, z / 24, 3) * 0.16;
    h = lerp(h, 10, smooth(0.78, 0.98, edge));
    // 방앗간 부두와 물길
    if (z >= 90 && z <= 102) { if (x >= 110 && x <= 117) h = 21; else if (x >= 118 && x <= 124) h = Math.min(h, WL - 3); }
    height[x + z * W] = Math.max(3, Math.min(H - 6, Math.round(h)));
  }
  progress(0.25);
  for (let z = 0; z < W; z++) for (let x = 0; x < W; x++) {
    const h = height[x + z * W], beach = h <= WL + (N2.fbm(x / 12, z / 12, 2) > 0.05 ? 1 : 0), cold = h + N1.fbm(x / 10, z / 10, 2) * 5;
    for (let y = 0; y <= Math.max(h, WL); y++) {
      let b;
      if (y === 0) b = B.bedrock;
      else if (y > h) b = B.water;
      else if (y > h - 1) b = beach ? B.sand : cold > 46 ? B.snow : cold > 39 ? B.stone : B.grass;
      else if (y > h - 4) b = beach ? B.sand : cold > 37 ? B.stone : B.dirt;
      else b = B.stone;
      if (b !== B.bedrock && y <= h && y > 2 && h > WL + 2 && y < (cold > 36 ? h + 1 : h - 5)) {
        const c = N3.n3(x / 15, y / 11, z / 15); if (Math.abs(c) < 0.085 && Math.abs(N2.n3(x / 17 + 40, y / 12, z / 17)) < 0.095) b = 0;
      }
      if (b) blocks[idx(x, y, z)] = b;
    }
  }
  progress(0.55);
  const vein = (id, count, y0, y1, size) => {
    for (let i = 0; i < count; i++) {
      let x = (rand() * W) | 0, y = (y0 + rand() * (y1 - y0)) | 0, z = (rand() * W) | 0;
      for (let k = 0; k < size; k++) { if (inside(x, y, z) && blocks[idx(x, y, z)] === B.stone) blocks[idx(x, y, z)] = id; const d = (rand() * 6) | 0; if (d < 2) x += d ? 1 : -1; else if (d < 4) y += d - 2 ? 1 : -1; else z += d - 4 ? 1 : -1; }
    }
  };
  vein(B.sunstone_ore, 620, 6, 50, 9); vein(B.copper_ore, 640, 5, 46, 9); vein(B.iron_ore, 560, 3, 40, 8); vein(B.zinc_ore, 380, 3, 32, 7);
  const G = (x, y, z, b) => { if (inside(x, y, z)) blocks[idx(x, y, z)] = b; };
  const clearOf = (x, z, pad) => flat.every(f => Math.hypot(x - f.x, z - f.z) > f.r + pad);

  // 나무
  for (let gz = 3; gz < W - 3; gz += 5) for (let gx = 3; gx < W - 3; gx += 5) {
    const x = gx + ((rand() * 4) | 0), z = gz + ((rand() * 4) | 0), dens = N2.fbm(x / 28, z / 28, 3), h = height[x + z * W], r = rand();
    if (blocks[idx(x, h, z)] !== B.grass || r > 0.42 + dens * 1.6 || !clearOf(x, z, 1) || (x > 106 && x < 128 && z > 86 && z < 106)) continue;
    const pine = h > 33; const t = pine ? 6 + ((rand() * 4) | 0) : 4 + ((rand() * 3) | 0);
    if (pine) for (let y = 2; y <= t + 1; y++) { const rr = y > t ? 0 : ((t - y) % 3) * 0.7 + (t - y) * 0.16 + 0.8; for (let a = -3; a <= 3; a++) for (let c = -3; c <= 3; c++) if (Math.hypot(a, c) <= rr && blocks[idx(x + a, h + y, z + c)] === 0) G(x + a, h + y, z + c, B.leaves); }
    else for (let y = t - 2; y <= t + 2; y++) for (let a = -3; a <= 3; a++) for (let c = -3; c <= 3; c++) if (a * a + c * c + (y - t) ** 2 * 1.7 < 6.4 + rand() * 2 && inside(x + a, h + y, z + c) && blocks[idx(x + a, h + y, z + c)] === 0) G(x + a, h + y, z + c, B.leaves);
    for (let y = 1; y <= t; y++) G(x, h + y, z, B.log);
    G(x, h, z, B.dirt);
  }
  // 풀과 꽃, 산딸기
  for (let z = 1; z < W - 1; z++) for (let x = 1; x < W - 1; x++) {
    const h = height[x + z * W]; if (blocks[idx(x, h, z)] !== B.grass || blocks[idx(x, h + 1, z)]) continue;
    const r = rand(), f = N1.n3(x / 9, 5, z / 9);
    if (r < 0.10) G(x, h + 1, z, B.tallgrass); else if (r < 0.125 && f > 0.1) G(x, h + 1, z, f > 0.3 ? B.flower_blue : B.flower_red); else if (r > 0.994) G(x, h + 1, z, B.berry_bush);
  }
  progress(0.75);

  // 광맥 바위
  for (const v of PLACES.veins) {
    const y = 23;
    for (let a = -3; a <= 3; a++) for (let c = -3; c <= 3; c++) { const d = Math.hypot(a, c); for (let k = 1; k < 5; k++) G(v.x + a, y + k, v.z + c, 0); if (d < 3.2 && rand() < 0.75) G(v.x + a, y, v.z + c, B.cobble); }
    for (let a = 0; a < 2; a++) for (let c = 0; c < 2; c++) for (let k = 0; k < 3; k++) G(v.x + a, y + k, v.z + c, B[v.b]);
  }
  // 낡은 탑: 안에 상자가 있다 (상자는 game.js가 놓는다)
  world.towers = []; // 탑이 없던 때의 저장(gen 1)은 지형이 바뀌지 않게 건너뛴다
  for (let i = 0; world.gen !== 1 && i < 400 && world.towers.length < 11; i++) {
    const a = rand() * 6.283, d = 30 + rand() * 50, x = Math.round(96 + Math.cos(a) * d), z = Math.round(96 + Math.sin(a) * d); if (x < 8 || z < 8 || x > W - 9 || z > W - 9) continue; const h = height[x + z * W];
    if (h <= WL + 1 || !clearOf(x, z, 5) || (Math.abs(x - 117) < 14 && Math.abs(z - 96) < 14) || world.towers.some(t => Math.hypot(t.x - x, t.z - z) < 22)) continue;
    const top = 5 + ((rand() * 4) | 0);
    for (let p = -3; p <= 3; p++) for (let q = -3; q <= 3; q++) {
      const e = Math.max(Math.abs(p), Math.abs(q)), corner = Math.abs(p) === 3 && Math.abs(q) === 3; if (corner) continue;
      for (let y = Math.min(h, height[x + p + (z + q) * W]); y <= h; y++) G(x + p, y, z + q, rand() < 0.3 ? B.cobble : B.ruin_brick);
      for (let y = 1; y <= top + 3; y++) G(x + p, h + y, z + q, e === 3 && y <= top - ((rand() * 3) | 0) && !(q === 3 && p === 0 && y < 3) ? (rand() < 0.25 ? B.cobble : B.ruin_brick) : 0);
    }
    G(x - 2, h + 1, z - 1, B.torch); G(x + 2, h + 1, z - 2, B.log); G(x + 2, h + 2, z - 2, rand() < 0.5 ? B.lamp : 0); world.towers.push({ x, y: h + 1, z: z - 2 });
  }
  village(G, rand); ruin(G, rand);
  progress(0.85);
  world.lightAll();
  progress(1);
  world.height = height;
  return world;
}

function house(G, x0, z0, w, d, door, wall) {
  const y = 22, x1 = x0 + w - 1, z1 = z0 + d - 1;
  for (let x = x0; x <= x1; x++) for (let z = z0; z <= z1; z++) {
    const ex = x === x0 || x === x1, ez = z === z0 || z === z1;
    G(x, y, z, B.planks);
    for (let k = 1; k <= 4; k++) G(x, y + k, z, ex && ez ? B.log : ex || ez ? (k === 1 ? B.cobble : k === 2 && (ex ? z - z0 : x - x0) % 2 === 0 ? B.glass : wall) : 0);
  }
  const alongX = w >= d, half = ((alongX ? d : w) + 1) >> 1;
  for (let k = 0; k <= half; k++) for (let x = x0 - 1; x <= x1 + 1; x++) for (let z = z0 - 1; z <= z1 + 1; z++) {
    const e = alongX ? Math.min(z - z0 + 1, z1 + 1 - z) : Math.min(x - x0 + 1, x1 + 1 - x);
    if (e === k) G(x, y + 4 + k, z, B.roof);
    else if (e > k && (alongX ? x === x0 || x === x1 : z === z0 || z === z1) && k > 0) G(x, y + 4 + k, z, wall);
  }
  const cx = (x0 + x1) >> 1, cz = (z0 + z1) >> 1, p = { n: [cx, z0], s: [cx, z1], w: [x0, cz], e: [x1, cz] }[door];
  G(p[0], y + 1, p[1], 0); G(p[0], y + 2, p[1], 0);
  G(cx, y + 4, cz, B.lamp);
}
function village(G, rand) {
  const y = 22, cx = 96, cz = 96;
  for (let a = -20; a <= 20; a++) for (let c = -20; c <= 20; c++) if (Math.hypot(a, c) < 18) for (let k = 1; k < 9; k++) G(cx + a, y + k, cz + c, 0);
  for (let a = -18; a <= 18; a++) for (let c = -18; c <= 18; c++) { const d = Math.hypot(a, c); if (d < 5.4 || (Math.abs(a) < 2 && c > 0 && c < 18) || (Math.abs(c) < 2 && a < 0 && a > -16)) G(cx + a, y, cz + c, rand() < 0.2 ? B.cobble : B.path); }
  for (let x = 96; x <= 111; x++) for (let c = -1; c <= 0; c++) { G(x, y, 96 + c, B.path); for (let k = 1; k < 4; k++) G(x, y + k, 96 + c, 0); }
  house(G, 83, 84, 7, 6, 's', B.planks); house(G, 99, 81, 7, 7, 's', B.planks); house(G, 81, 101, 6, 7, 'e', B.brick); house(G, 102, 102, 7, 6, 'n', B.planks);
  // 광장 가운데의 멈춘 시계탑
  for (let k = 1; k <= 9; k++) for (let a = -1; a <= 1; a++) for (let c = -1; c <= 1; c++) G(cx + a, y + k, cz + c, k < 3 ? B.cobble : Math.abs(a) + Math.abs(c) === 2 ? B.log : k === 7 ? B.lamp : B.brick);
  for (let a = -2; a <= 2; a++) for (let c = -2; c <= 2; c++) G(cx + a, y + 10, cz + c, B.roof);
  G(cx, y + 11, cz, B.roof); G(cx, y + 12, cz, B.casing);
  for (const [a, c] of [[-6, -6], [6, -6], [-6, 6], [6, 6], [-3, 15], [3, 15], [-15, -3]]) { for (let k = 1; k < 4; k++) G(cx + a, y + k, cz + c, B.log); G(cx + a, y + 4, cz + c, B.lamp); }
  // 밀밭
  for (let x = 86; x <= 92; x++) for (let z = 108; z <= 112; z++) { for (let k = 1; k < 5; k++) G(x, y + k, z, 0); G(x, y, z, z === 110 ? B.water : B.farmland); if (z !== 110) G(x, y + 1, z, B.wheat); G(x, y - 1, z, B.dirt); }
  // 방앗간: 강 쪽이 트인 부두. 물레 자리만 비어 있다.
  const f = 21;
  for (let x = 110; x <= 117; x++) for (let z = 91; z <= 101; z++) {
    for (let k = 1; k < 9; k++) G(x, f + k, z, 0);
    G(x, f, z, B.planks); G(x, f - 1, z, B.cobble);
    const ex = x === 110 || x === 117, ez = z === 91 || z === 101;
    if (ex && ez) for (let k = 1; k <= 5; k++) G(x, f + k, z, B.log);
    else if (ez || (x === 110 && Math.abs(z - 95.5) > 1)) for (let k = 1; k <= 2; k++) G(x, f + k, z, k === 1 ? B.cobble : B.planks);
    if (x === 110 && Math.abs(z - 95.5) < 1) G(x, f, z, B.planks);
  }
  for (let k = 0; k <= 5; k++) for (let x = 109 + k; x <= 118 - k; x++) for (let z = 90; z <= 102; z++) if (x === 109 + k || x === 118 - k) G(x, f + 6 + k, z, B.roof); else if (z === 91 || z === 101) G(x, f + 6 + k, z, B.planks);
  // 추 구덩이: 딸깍이 돌에 눌려 있다
  for (let x = 110; x <= 114; x++) for (let z = 96; z <= 100; z++) for (let y = 17; y <= 20; y++) G(x, y, z, x > 110 && x < 114 && z > 96 && z < 100 && y > 18 ? 0 : B.cobble);
  for (let x = 111; x <= 113; x++) for (let z = 97; z <= 99; z++) G(x, 21, z, 0);
  G(113, 19, 97, B.planks); G(112, 19, 97, B.planks); G(112, 20, 97, B.planks); G(111, 19, 97, B.torch); G(112, 19, 98, B.rubble); G(112, 20, 99, B.rubble); G(111, 19, 99, B.rubble); G(113, 19, 99, B.cobble); G(113, 20, 99, 0);
  G(113, f + 5, 93, B.lamp); G(113, f + 5, 99, B.lamp); G(113, f + 6, 93, B.log); G(113, f + 6, 99, B.log);
  for (let z = 92; z <= 100; z++) for (let x = 118; x <= 123; x++) { for (let k = 22; k < 27; k++) G(x, k, z, 0); for (let k = 19; k <= 21; k++) G(x, k, z, B.water); }
}
function ruin(G, rand) {
  const { x: cx, z: cz, y, r } = PLACES.ruin;
  for (let a = -r - 2; a <= r + 2; a++) for (let c = -r - 2; c <= r + 2; c++) {
    const d = Math.hypot(a, c); if (d > r + 1.5) continue;
    for (let k = 1; k < 14; k++) G(cx + a, y + k, cz + c, 0);
    G(cx + a, y, cz + c, rand() < 0.12 ? B.cobble : Math.abs(d - 7) < 0.6 || Math.abs(d - 11) < 0.6 ? B.casing : B.ruin_brick);
    if (d > r - 0.6 && !(Math.abs(c) < 3 && a > 0)) { const h = 1 + ((rand() * 4) | 0); for (let k = 1; k <= h; k++) G(cx + a, y + k, cz + c, B.ruin_brick); }
  }
  for (let i = 0; i < 8; i++) { const t = (i + 0.5) / 8 * Math.PI * 2, x = Math.round(cx + Math.cos(t) * 10), z = Math.round(cz + Math.sin(t) * 10), h = 4 + ((rand() * 5) | 0); for (let k = 1; k <= h; k++) G(x, y + k, z, B.ruin_brick); G(x, y + h + 1, z, i % 2 ? B.torch : B.lamp); }
  G(cx, y + 1, cz, B.altar);
}
