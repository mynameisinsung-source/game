// 월드를 16x16 기둥 단위 메시로 만든다.
import * as THREE from 'three';
import { BLOCKS, B } from '../data/blocks.js';
import { W, H, idx, OPAQUE } from '../world/world.js';
import { TILE, WIDE } from './textures.js';
import { lit, surface, waterMaterial } from './materials.js';

const C = 16, NC = W / C;
// 면: 법선, 네 꼭짓점(왼쪽 위부터 반시계), 접선 두 방향
const FACES = [
  { n: [1, 0, 0], v: [[1, 1, 1], [1, 0, 1], [1, 0, 0], [1, 1, 0]], t: 'side' }, { n: [-1, 0, 0], v: [[0, 1, 0], [0, 0, 0], [0, 0, 1], [0, 1, 1]], t: 'side' },
  { n: [0, 1, 0], v: [[0, 1, 0], [0, 1, 1], [1, 1, 1], [1, 1, 0]], t: 'top' }, { n: [0, -1, 0], v: [[0, 0, 1], [0, 0, 0], [1, 0, 0], [1, 0, 1]], t: 'bottom' },
  { n: [0, 0, 1], v: [[0, 1, 1], [0, 0, 1], [1, 0, 1], [1, 1, 1]], t: 'side' }, { n: [0, 0, -1], v: [[1, 1, 0], [1, 0, 0], [0, 0, 0], [0, 1, 0]], t: 'side' },
];
const UV = [[0, 0], [0, 1], [1, 1], [1, 0]], AO = [105, 160, 212, 255];
const wide = t => TILE[t] + (WIDE.has(t) ? 128 : 0), TILES = BLOCKS.map(b => ({ side: b.kind === 'cube' ? wide(b.tiles.side) : TILE[b.tiles.side], top: b.kind === 'cube' ? wide(b.tiles.top) : TILE[b.tiles.top], bottom: b.kind === 'cube' ? wide(b.tiles.bottom) : TILE[b.tiles.bottom] }));
// 자연물: 드러난 모서리를 둥글린다. 부딪힘 계산과 저장은 그대로 네모난 칸을 쓴다
const SOFT = new Uint8Array(256), SOLIDISH = new Uint8Array(256);
for (const b of BLOCKS) { if (['grass', 'dirt', 'stone', 'sand', 'snow', 'leaves', 'log', 'path', 'bedrock', 'chalk', 'heath', 'rust_soil', 'rust_rock', 'night_grass', 'salt_sand', 'salt_crust', 'salt_rock', 'melted_sand', 'mush_cap', 'mush_stem', 'rubble', 'sunstone_ore', 'copper_ore', 'iron_ore', 'zinc_ore', 'vein_copper', 'vein_iron', 'vein_zinc', 'vein_sunstone'].includes(b.key)) SOFT[b.id] = b.key === 'leaves' || b.key === 'mush_cap' ? 2 : 1; SOLIDISH[b.id] = b.kind === 'cube' || b.kind === 'glass' || b.kind === 'entity' ? 1 : 0; }
const TUFT = Object.fromEntries([['grass', 'tuft_grass'], ['heath', 'tuft_heath'], ['night_grass', 'tuft_night']].map(([b, t]) => [B[b], TILE[t]])), LEAF = B.leaves;
const rnd = (x, y, z) => { const s = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453; return s - Math.floor(s); };

const NONE = [0, 0, 0, 0];
class Buf {
  constructor() { this.p = []; this.n = []; this.u = []; this.d = []; this.i = []; this.e = []; this.f = []; }
  quad(ps, n, uvs, tile, ls, flip, ns, e = NONE) {
    const b = this.p.length / 3;
    for (let k = 0; k < 4; k++) { this.p.push(...ps[k]); const m = ns ? ns[k] : n; this.n.push(m[0] * 127, m[1] * 127, m[2] * 127, 0); this.f.push(n[0], n[1], n[2], 0); this.e.push(e[0], e[1], e[2], e[3]); this.u.push(...uvs[k]); this.d.push(tile, ls[k][0], ls[k][1], ls[k][2]); }
    flip ? this.i.push(b + 1, b + 2, b + 3, b + 1, b + 3, b) : this.i.push(b, b + 1, b + 2, b, b + 2, b + 3);
  }
  geo(face) {
    if (!this.i.length) return null;
    const g = new THREE.BufferGeometry(), f = (a, s, nrm) => new THREE.BufferAttribute(a, s, nrm);
    g.setAttribute('position', f(new Float32Array(this.p), 3)); g.setAttribute('normal', f(new Int8Array(this.n), 4, true));
    g.setAttribute('uv', f(new Uint8Array(this.u), 2)); g.setAttribute('aData', f(new Uint8Array(this.d), 4)); if (face) { g.setAttribute('aE', f(new Uint8Array(this.e), 4, true)); g.setAttribute('aFace', f(new Int8Array(this.f), 4)); }
    g.setIndex(f(this.p.length / 3 > 65535 ? new Uint32Array(this.i) : new Uint16Array(this.i), 1)); g.computeBoundingSphere(); return g;
  }
}
// lush: 풀과 잎을 덧붙이는 정도 (0~1)
export function meshChunk(world, cx, cz, lush = 1) {
  const solid = new Buf(), cut = new Buf(), water = new Buf(), bl = world.blocks, L = world.light;
  const get = (x, y, z) => x < 0 || z < 0 || x >= W || z >= W || y >= H ? 0 : y < 0 ? 1 : bl[idx(x, y, z)];
  const li = (x, y, z) => x < 0 || z < 0 || x >= W || z >= W || y >= H || y < 0 ? 0xf0 : L[idx(x, y, z)];
  // 칸 모서리(x, y, z)를 옮길 만큼과 둥근 법선. 둘레 여덟 칸에 만든 것이 끼어 있으면 옮기지 않는다
  const seen = new Map(), bend = (x, y, z) => {
    const key = (x - cx * C + 2) + (z - cz * C + 2) * 32 + y * 1024; let r = seen.get(key); if (r !== undefined) return r; r = null;
    let n = 0, gx = 0, gy = 0, gz = 0, soft = 0, wood = 0, ok = y > 0;
    for (let i = 0; ok && i < 8; i++) { const a = i & 1, b = (i >> 1) & 1, c = i >> 2, id = get(x - a, y - b, z - c); if (!SOLIDISH[id]) continue; if (!SOFT[id]) { ok = false; break; } n++; if (id === B.log) wood = 1; soft = Math.max(soft, SOFT[id]); gx += a ? 1 : -1; gy += b ? 1 : -1; gz += c ? 1 : -1; }
    if (ok && n && n < 8) { const l = Math.hypot(gx, gy, gz); if (l > 0.1) { const k = (0.5 - n / 8), d = Math.sign(k) * Math.min(wood ? 0.11 : soft > 1 ? 0.34 : 0.25, Math.abs(k) * (soft > 1 ? 1.5 : 1.05)), j = soft > 1 ? 0.1 : 0.05; r = [-gx / l * d + (rnd(x, y, z) - 0.5) * j, -gy / l * d + (rnd(y, z, x) - 0.5) * j * (gx || gz ? 1 : 0.6), -gz / l * d + (rnd(z, x, y) - 0.5) * j, gx / l, gy / l, gz / l]; } }
    seen.set(key, r); return r;
  };
  for (let y = 0; y < H; y++) for (let z = cz * C; z < cz * C + C; z++) for (let x = cx * C; x < cx * C + C; x++) {
    const id = bl[idx(x, y, z)]; if (!id) continue;
    const b = BLOCKS[id]; if (b.kind === 'entity') continue;
    if (b.kind === 'cross') {
      const l = li(x, y, z), v = [Math.max((l >> 4) * 4, 0), (l & 15) * 4, 254], ls = [v, v, v, v], t = TILES[id].side;
      const h = ((x * 7 + z * 13) % 5 - 2) * 0.05, a = 0.08 + h, c = 0.92 + h;
      for (const [x0, z0, x1, z1] of [[a, a, c, c], [a, c, c, a]]) cut.quad([[x + x0, y + 1, z + z0], [x + x0, y, z + z0], [x + x1, y, z + z1], [x + x1, y + 1, z + z1]], [0, 1, 0], UV, t, ls);
      continue;
    }
    const buf = b.kind === 'water' ? water : b.kind === 'glass' ? cut : solid;
    for (let f = 0; f < 6; f++) {
      const F = FACES[f], [nx, ny, nz] = F.n, o = get(x + nx, y + ny, z + nz);
      if (OPAQUE[o] || (o === id && id)) continue;
      if (y === 0 && ny < 0) continue;
      if (buf === water && (x + nx < 0 || z + nz < 0 || x + nx >= W || z + nz >= W)) continue;
      const ls = [], ps = [], soft = SOFT[id], ns = soft ? [] : null;
      const ax = nx ? 1 : 0, bx = nz ? 1 : 2; // 접선 축
      for (let k = 0; k < 4; k++) {
        const c = F.v[k], u = [0, 0, 0], v = [0, 0, 0]; u[ax] = c[ax] * 2 - 1; v[bx] = c[bx] * 2 - 1;
        const X = x + nx, Y = y + ny, Z = z + nz;
        const s1 = OPAQUE[get(X + u[0], Y + u[1], Z + u[2])], s2 = OPAQUE[get(X + v[0], Y + v[1], Z + v[2])], s3 = s1 && s2 ? 1 : OPAQUE[get(X + u[0] + v[0], Y + u[1] + v[1], Z + u[2] + v[2])];
        const l0 = li(X, Y, Z); let sun = l0 >> 4, blk = l0 & 15, n = 1;
        if (!s1) { const l = li(X + u[0], Y + u[1], Z + u[2]); sun += l >> 4; blk += l & 15; n++; }
        if (!s2) { const l = li(X + v[0], Y + v[1], Z + v[2]); sun += l >> 4; blk += l & 15; n++; }
        if (!s3) { const l = li(X + u[0] + v[0], Y + u[1] + v[1], Z + u[2] + v[2]); sun += l >> 4; blk += l & 15; n++; }
        const self = b.light ? Math.max(blk / n, b.light) : blk / n;
        ls.push([sun / n * 4, self * 4, AO[b.light > 9 ? 3 : 3 - s1 - s2 - s3]]); const q = soft || buf === solid ? bend(x + c[0], y + c[1], z + c[2]) : null;
        ps.push(q ? [x + c[0] + q[0], y + c[1] + q[1], z + c[2] + q[2]] : [x + c[0], y + c[1], z + c[2]]);
        if (ns) { if (q) { const w = soft > 1 ? 0.35 : 0.5, a = F.n[0] * w + q[3], b2 = F.n[1] * w + q[4], d = F.n[2] * w + q[5], l = Math.hypot(a, b2, d) || 1; ns.push([a / l, b2 / l, d / l]); } else ns.push(F.n); }
      }
      if (buf === water && ny > 0) for (const p of ps) { // 물가의 둥근 땅 밑까지 물을 넓힌다
        const sx = p[0] > x + 0.5 ? 1 : -1, sz = p[2] > z + 0.5 ? 1 : -1; if (OPAQUE[get(x + sx, y, z)]) p[0] += sx * 0.3; if (OPAQUE[get(x, y, z + sz)]) p[2] += sz * 0.3;
      }
      // 만든 블록: 바깥으로 드러난 모서리 (왼쪽, 오른쪽, 위, 아래)
      let e = NONE; if (!soft && buf === solid) { const V = F.v, ed = (i, j) => { const a = V[i], b2 = V[j], m = [(a[0] + b2[0]) / 2, (a[1] + b2[1]) / 2, (a[2] + b2[2]) / 2], dx = nx ? 0 : (m[0] === 0 ? -1 : m[0] === 1 ? 1 : 0), dy = ny ? 0 : (m[1] === 0 ? -1 : m[1] === 1 ? 1 : 0), dz = nz ? 0 : (m[2] === 0 ? -1 : m[2] === 1 ? 1 : 0); return OPAQUE[get(x + dx, y + dy, z + dz)] ? 0 : 255; }; e = [ed(0, 1), ed(2, 3), ed(0, 3), ed(1, 2)]; }
      buf.quad(ps, F.n, UV, TILES[id][F.t], ls, ls[0][2] + ls[2][2] < ls[1][2] + ls[3][2], ns, e);
    }
    // 풀밭 위의 짧은 풀과 나무의 삐져나온 잎
    if (lush && TUFT[id] !== undefined && !get(x, y + 1, z)) {
      const r = rnd(x, y, z); if (r < lush * 0.8) { const l = li(x, y + 1, z), v = [(l >> 4) * 4, (l & 15) * 4, 254], ls = [v, v, v, v], n = r < lush * 0.3 ? 2 : 1;
        for (let k = 0; k < n; k++) { const a = (rnd(z, x, y + k) * 3.14 + k * 1.4), px = x + 0.3 + rnd(x + k, z, y) * 0.4, pz = z + 0.3 + rnd(z + k, y, x) * 0.4, w = 0.5 + rnd(x, z + k, y) * 0.2, h = 0.62 + rnd(y, x + k, z) * 0.3, dx = Math.cos(a) * w, dz = Math.sin(a) * w; cut.quad([[px - dx, y + 0.96 + h, pz - dz], [px - dx, y + 0.96, pz - dz], [px + dx, y + 0.96, pz + dz], [px + dx, y + 0.96 + h, pz + dz]], [0, 1, 0], UV, TUFT[id], ls); } }
    } else if (lush && id === LEAF) {
      let gx = 0, gy = 0, gz = 0, open = 0, best = 0; for (const F of FACES) { const [a, b2, c] = F.n; if (!get(x + a, y + b2, z + c)) { gx += a; gy += b2; gz += c; open++; const l = li(x + a, y + b2, z + c); if ((l >> 4) >= (best >> 4)) best = l; } }
      if (open && rnd(x, y, z) < 0.35 + lush * 0.65) { const len = Math.hypot(gx, gy, gz) || 1, n = [gx / len * 0.8, gy / len * 0.8 + 0.35, gz / len * 0.8], k = Math.hypot(...n) || 1, N = n.map(q => q / k), v = [(best >> 4) * 4, (best & 15) * 4, 250], ls = [v, v, v, v], X = x + 0.5 + gx / len * 0.28, Y = y + 0.5 + gy / len * 0.28, Z = z + 0.5 + gz / len * 0.28, s = 0.8 + rnd(z, y, x) * 0.25, t = rnd(y, x, z) * 3.14;
        for (let i = 0; i < (lush > 0.7 ? 2 : 1); i++) { const a = t + i * 1.57, dx = Math.cos(a) * s, dz = Math.sin(a) * s, tl = (rnd(x + i, y, z) - 0.5) * 0.7; cut.quad([[X - dx - dz * tl, Y + s, Z - dz + dx * tl], [X - dx + dz * tl, Y - s, Z - dz - dx * tl], [X + dx + dz * tl, Y - s, Z + dz - dx * tl], [X + dx - dz * tl, Y + s, Z + dz + dx * tl]], N, UV, TILE.tuft_leaf, ls); } }
    }
  }
  return [solid.geo(true), cut.geo(), water.geo()];
}
export class Terrain {
  constructor(scene, world, { relief = false, lush = 1 } = {}) { // relief: 'full'은 금속 반사까지, 'bump'는 요철만
    this.world = world; this.lush = lush; this.group = new THREE.Group(); scene.add(this.group);
    this.mats = [relief === 'full' && surface.env ? lit('tile', { envMap: surface.env, envMapIntensity: 0.75, roughness: 1, metalness: 0 }, { pbr: true, relief }) : lit('tile', {}, { relief: relief ? 'bump' : '' }), lit('tile', { side: THREE.DoubleSide, alphaToCoverage: true }, { cut: true, sway: true }), waterMaterial()];
    this.chunks = Array.from({ length: NC * NC }, () => ({ dirty: true, meshes: null })); this.radius = 5;
    this.listen(world);
  }
  listen(world) {
    world.onDirty = (x0, z0, x1, z1) => { for (let cz = Math.max(0, z0 >> 4); cz <= Math.min(NC - 1, z1 >> 4); cz++) for (let cx = Math.max(0, x0 >> 4); cx <= Math.min(NC - 1, x1 >> 4); cx++) this.chunks[cx + cz * NC].dirty = true; };
  }
  swap(world) { this.world = world; for (const c of this.chunks) { c.meshes?.forEach(m => { this.group.remove(m); m.geometry.dispose(); }); c.meshes = null; c.dirty = true; } this.listen(world); }
  build(cx, cz) {
    const c = this.chunks[cx + cz * NC]; c.dirty = false;
    const geos = meshChunk(this.world, cx, cz, this.lush);
    c.meshes?.forEach(m => { this.group.remove(m); m.geometry.dispose(); });
    c.meshes = []; geos.forEach((g, i) => { if (!g) return; const m = new THREE.Mesh(g, this.mats[i]); m.castShadow = i === 0; m.receiveShadow = i < 2; m.renderOrder = i; m.matrixAutoUpdate = false; c.meshes.push(m); this.group.add(m); });
  }
  // 가까운 곳부터 시간 예산 안에서 다시 만든다
  update(px, pz, budget = 6) {
    const list = [];
    for (let cz = 0; cz < NC; cz++) for (let cx = 0; cx < NC; cx++) {
      const c = this.chunks[cx + cz * NC], d = Math.hypot(cx * C + 8 - px, cz * C + 8 - pz) / C, vis = d < this.radius + 0.7;
      c.meshes?.forEach(m => (m.visible = vis));
      if (c.dirty && vis) list.push([d, cx, cz]);
    }
    list.sort((a, b) => a[0] - b[0]);
    const t = performance.now(); let n = 0;
    for (const [d, cx, cz] of list) { if (d > 1.6 && n && performance.now() - t > budget) break; this.build(cx, cz); n++; }
    return list.length - n;
  }
}
