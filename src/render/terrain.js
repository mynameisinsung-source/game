// 월드를 16x16 기둥 단위 메시로 만든다.
import * as THREE from 'three';
import { BLOCKS } from '../data/blocks.js';
import { W, H, idx, OPAQUE } from '../world/world.js';
import { TILE } from './textures.js';
import { lit, waterMaterial } from './materials.js';

const C = 16, NC = W / C;
// 면: 법선, 네 꼭짓점(왼쪽 위부터 반시계), 접선 두 방향
const FACES = [
  { n: [1, 0, 0], v: [[1, 1, 1], [1, 0, 1], [1, 0, 0], [1, 1, 0]], t: 'side' }, { n: [-1, 0, 0], v: [[0, 1, 0], [0, 0, 0], [0, 0, 1], [0, 1, 1]], t: 'side' },
  { n: [0, 1, 0], v: [[0, 1, 0], [0, 1, 1], [1, 1, 1], [1, 1, 0]], t: 'top' }, { n: [0, -1, 0], v: [[0, 0, 1], [0, 0, 0], [1, 0, 0], [1, 0, 1]], t: 'bottom' },
  { n: [0, 0, 1], v: [[0, 1, 1], [0, 0, 1], [1, 0, 1], [1, 1, 1]], t: 'side' }, { n: [0, 0, -1], v: [[1, 1, 0], [1, 0, 0], [0, 0, 0], [0, 1, 0]], t: 'side' },
];
const UV = [[0, 0], [0, 1], [1, 1], [1, 0]], AO = [105, 160, 212, 255];
const TILES = BLOCKS.map(b => ({ side: TILE[b.tiles.side], top: TILE[b.tiles.top], bottom: TILE[b.tiles.bottom] }));

class Buf {
  constructor() { this.p = []; this.n = []; this.u = []; this.d = []; this.i = []; }
  quad(ps, n, uvs, tile, ls, flip) {
    const b = this.p.length / 3;
    for (let k = 0; k < 4; k++) { this.p.push(...ps[k]); this.n.push(n[0] * 127, n[1] * 127, n[2] * 127, 0); this.u.push(...uvs[k]); this.d.push(tile, ls[k][0], ls[k][1], ls[k][2]); }
    flip ? this.i.push(b + 1, b + 2, b + 3, b + 1, b + 3, b) : this.i.push(b, b + 1, b + 2, b, b + 2, b + 3);
  }
  geo() {
    if (!this.i.length) return null;
    const g = new THREE.BufferGeometry(), f = (a, s, nrm) => new THREE.BufferAttribute(a, s, nrm);
    g.setAttribute('position', f(new Float32Array(this.p), 3)); g.setAttribute('normal', f(new Int8Array(this.n), 4, true));
    g.setAttribute('uv', f(new Uint8Array(this.u), 2)); g.setAttribute('aData', f(new Uint8Array(this.d), 4));
    g.setIndex(f(this.p.length / 3 > 65535 ? new Uint32Array(this.i) : new Uint16Array(this.i), 1)); g.computeBoundingSphere(); return g;
  }
}
export function meshChunk(world, cx, cz) {
  const solid = new Buf(), cut = new Buf(), water = new Buf(), bl = world.blocks, L = world.light;
  const get = (x, y, z) => x < 0 || z < 0 || x >= W || z >= W || y >= H ? 0 : y < 0 ? 1 : bl[idx(x, y, z)];
  const li = (x, y, z) => x < 0 || z < 0 || x >= W || z >= W || y >= H || y < 0 ? 0xf0 : L[idx(x, y, z)];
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
      const ls = [], ps = [];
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
        ls.push([sun / n * 4, self * 4, AO[b.light > 9 ? 3 : 3 - s1 - s2 - s3]]); ps.push([x + c[0], y + c[1], z + c[2]]);
      }
      buf.quad(ps, F.n, UV, TILES[id][F.t], ls, ls[0][2] + ls[2][2] < ls[1][2] + ls[3][2]);
    }
  }
  return [solid.geo(), cut.geo(), water.geo()];
}
export class Terrain {
  constructor(scene, world) {
    this.world = world; this.group = new THREE.Group(); scene.add(this.group);
    this.mats = [lit('tile'), lit('tile', { side: THREE.DoubleSide }, { cut: true, sway: true }), waterMaterial()];
    this.chunks = Array.from({ length: NC * NC }, () => ({ dirty: true, meshes: null })); this.radius = 5;
    this.listen(world);
  }
  listen(world) {
    world.onDirty = (x0, z0, x1, z1) => { for (let cz = Math.max(0, z0 >> 4); cz <= Math.min(NC - 1, z1 >> 4); cz++) for (let cx = Math.max(0, x0 >> 4); cx <= Math.min(NC - 1, x1 >> 4); cx++) this.chunks[cx + cz * NC].dirty = true; };
  }
  swap(world) { this.world = world; for (const c of this.chunks) { c.meshes?.forEach(m => { this.group.remove(m); m.geometry.dispose(); }); c.meshes = null; c.dirty = true; } this.listen(world); }
  build(cx, cz) {
    const c = this.chunks[cx + cz * NC]; c.dirty = false;
    const geos = meshChunk(this.world, cx, cz);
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
