// 블록 데이터, 빛 계산, 광선 추적. 화면(three.js)에 의존하지 않습니다.
import { BLOCKS, B } from '../data/blocks.js';

export const W = 192, H = 64, WL = 21; // 가로·세로 크기, 높이, 수면
const N = W * W * H, WW = W * W;
export const idx = (x, y, z) => x + z * W + y * WW;
export const inside = (x, y, z) => x >= 0 && z >= 0 && y >= 0 && x < W && z < W && y < H;
export const OPAQUE = new Uint8Array(256), SOLID = new Uint8Array(256), GLOW = new Uint8Array(256), FADE = new Uint8Array(256);
for (const b of BLOCKS) { OPAQUE[b.id] = b.opaque ? 1 : 0; SOLID[b.id] = b.solid ? 1 : 0; GLOW[b.id] = b.light; FADE[b.id] = b.kind === 'water' ? 2 : 0; }
const R = 15;

export class World {
  constructor(seed = 1) {
    this.seed = seed;
    this.blocks = new Uint8Array(N);
    this.light = new Uint8Array(N);       // 위 4비트 햇빛, 아래 4비트 등불
    this.entities = new Map();            // idx -> 기계
    this.edits = new Map();               // idx -> id (저장용)
    this.onDirty = () => {};              // (x0,z0,x1,z1) 다시 그릴 범위
    this.version = 0;                     // 기계 배치가 바뀔 때마다 증가
    this.glow = new Map();                // idx -> 빛나는 기계의 밝기
    this.wind = 1;                        // 0이면 바람이 멎어 풍차가 선다
    this.queue = new Int32Array(1 << 20);
  }
  get(x, y, z) { return inside(x, y, z) ? this.blocks[idx(x, y, z)] : y < 0 ? B.bedrock : 0; }
  lightAt(x, y, z) { x |= 0; y = Math.floor(y); z |= 0; return y >= H ? 0xf0 : inside(x, y, z) ? this.light[idx(x, y, z)] : 0xf0; }
  entity(x, y, z) { return inside(x, y, z) ? this.entities.get(idx(x, y, z)) : undefined; }
  top(x, z) { let y = H - 1; while (y > 0 && !SOLID[this.blocks[idx(x, y, z)]]) y--; return y; }

  set(x, y, z, id, record = true) {
    if (!inside(x, y, z)) return false;
    const i = idx(x, y, z), old = this.blocks[i];
    if (old === id) return false;
    this.blocks[i] = id;
    if (record) this.edits.set(i, id);
    if (OPAQUE[old] !== OPAQUE[id] || GLOW[old] !== GLOW[id] || FADE[old] !== FADE[id]) this.relight(x, z);
    this.onDirty(x - 1, z - 1, x + 1, z + 1);
    return true;
  }
  addEntity(e) { this.entities.set(idx(e.x, e.y, e.z), e); this.set(e.x, e.y, e.z, B.entity, false); this.version++; return e; }
  setGlow(x, y, z, v) { const i = idx(x, y, z); if (v) this.glow.set(i, v); else this.glow.delete(i); this.relight(x, z); }
  removeEntity(e) { const lit = this.glow.delete(idx(e.x, e.y, e.z)); this.entities.delete(idx(e.x, e.y, e.z)); if (lit) this.relight(e.x, e.z); this.set(e.x, e.y, e.z, 0, false); this.version++; }

  // 빛 번짐. 큐에 든 칸에서 이웃으로 1씩 줄이며 퍼뜨린다. box가 있으면 그 안에서만.
  spread(q, tail, shift, x0, z0, x1, z1) {
    const L = this.light, bl = this.blocks, mask = 15 << shift, keep = 0xff ^ mask, cap = q.length;
    let head = 0, count = tail;
    while (count > 0) {
      const i = q[head]; head = (head + 1) % cap; count--;
      const v = (L[i] & mask) >> shift; if (v < 2) continue;
      const x = i % W, z = ((i / W) | 0) % W, y = (i / WW) | 0;
      for (let d = 0; d < 6; d++) {
        let j;
        if (d === 0) { if (x >= x1) continue; j = i + 1; } else if (d === 1) { if (x <= x0) continue; j = i - 1; }
        else if (d === 2) { if (z >= z1) continue; j = i + W; } else if (d === 3) { if (z <= z0) continue; j = i - W; }
        else if (d === 4) { if (y >= H - 1) continue; j = i + WW; } else { if (y <= 0) continue; j = i - WW; }
        const b = bl[j]; if (OPAQUE[b]) continue;
        const nv = v - 1 - FADE[b];
        if (nv > ((L[j] & mask) >> shift)) { L[j] = (L[j] & keep) | (nv << shift); q[tail] = j; tail = (tail + 1) % cap; count++; }
      }
    }
  }
  // 상자 안의 빛을 처음부터 다시 계산. 바깥 경계의 빛을 씨앗으로 쓴다.
  lightBox(x0, z0, x1, z1) {
    const L = this.light, bl = this.blocks, q = this.queue;
    for (let y = 0; y < H; y++) for (let z = z0; z <= z1; z++) L.fill(0, idx(x0, y, z), idx(x1, y, z) + 1);
    const surf = new Int16Array((x1 - x0 + 1) * (z1 - z0 + 1)), sw = x1 - x0 + 1;
    for (let z = z0; z <= z1; z++) for (let x = x0; x <= x1; x++) {
      let y = H - 1, v = 15;
      for (; y >= 0; y--) { const i = idx(x, y, z), b = bl[i]; if (OPAQUE[b]) break; v = Math.max(0, v - FADE[b]); L[i] = v << 4; }
      surf[x - x0 + (z - z0) * sw] = y;
    }
    for (const shift of [4, 0]) {
      let tail = 0;
      const mask = 15 << shift;
      for (let z = z0; z <= z1; z++) for (let x = x0; x <= x1; x++) {
        if (shift === 4) { // 이웃 기둥보다 낮은 곳과 맞닿은 칸만 씨앗
          const s = surf[x - x0 + (z - z0) * sw]; let m = s;
          for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const nx = x + a, nz = z + b; if (nx >= x0 && nx <= x1 && nz >= z0 && nz <= z1) m = Math.max(m, surf[nx - x0 + (nz - z0) * sw]); }
          for (let y = s + 1; y <= Math.min(m + 1, H - 1); y++) q[tail++] = idx(x, y, z);
        } else for (let y = 0; y < H; y++) { const i = idx(x, y, z), g = GLOW[bl[i]] || (bl[i] === B.entity && this.glow.size ? this.glow.get(i) : 0); if (g) { L[i] |= g; q[tail++] = i; } }
        if (x === x0 || x === x1 || z === z0 || z === z1) for (let y = 0; y < H; y++) {
          const i = idx(x, y, z); if (OPAQUE[bl[i]]) continue;
          let best = 0;
          if (x === x0 && x > 0) best = Math.max(best, (L[i - 1] & mask) >> shift);
          if (x === x1 && x < W - 1) best = Math.max(best, (L[i + 1] & mask) >> shift);
          if (z === z0 && z > 0) best = Math.max(best, (L[i - W] & mask) >> shift);
          if (z === z1 && z < W - 1) best = Math.max(best, (L[i + W] & mask) >> shift);
          best -= 1 + FADE[bl[i]];
          if (best > ((L[i] & mask) >> shift)) { L[i] = (L[i] & (0xff ^ mask)) | (best << shift); q[tail++] = i; }
        }
      }
      this.spread(q, tail, shift, x0, z0, x1, z1);
    }
  }
  lightAll() { this.lightBox(0, 0, W - 1, W - 1); }
  relight(x, z) {
    const x0 = Math.max(0, x - R), x1 = Math.min(W - 1, x + R), z0 = Math.max(0, z - R), z1 = Math.min(W - 1, z + R), w = x1 - x0 + 1;
    const old = new Uint8Array(w * (z1 - z0 + 1) * H); let k = 0;
    for (let y = 0; y < H; y++) for (let zz = z0; zz <= z1; zz++, k += w) old.set(this.light.subarray(idx(x0, y, zz), idx(x0, y, zz) + w), k);
    this.lightBox(x0, z0, x1, z1);
    let a = W, b = -1, c = W, d = -1; k = 0;
    for (let y = 0; y < H; y++) for (let zz = z0; zz <= z1; zz++) for (let i = idx(x0, y, zz), xx = x0; xx <= x1; xx++, i++, k++)
      if (this.light[i] !== old[k]) { if (xx < a) a = xx; if (xx > b) b = xx; if (zz < c) c = zz; if (zz > d) d = zz; }
    if (b >= 0) this.onDirty(a - 1, c - 1, b + 1, d + 1);
  }

  // 시선이 처음 닿는 블록. {x,y,z,id,d(들어온 면 방향), t}
  raycast(o, v, max, hit = id => id && BLOCKS[id].kind !== 'water') {
    let x = Math.floor(o.x), y = Math.floor(o.y), z = Math.floor(o.z);
    const sx = Math.sign(v.x), sy = Math.sign(v.y), sz = Math.sign(v.z);
    const dx = sx ? Math.abs(1 / v.x) : Infinity, dy = sy ? Math.abs(1 / v.y) : Infinity, dz = sz ? Math.abs(1 / v.z) : Infinity;
    let tx = sx ? (sx > 0 ? x + 1 - o.x : o.x - x) * dx : Infinity, ty = sy ? (sy > 0 ? y + 1 - o.y : o.y - y) * dy : Infinity, tz = sz ? (sz > 0 ? z + 1 - o.z : o.z - z) * dz : Infinity;
    let t = 0, d = 2;
    while (t <= max) {
      const id = this.get(x, y, z);
      if (hit(id, x, y, z)) return { x, y, z, id, d, t };
      if (tx < ty && tx < tz) { x += sx; t = tx; tx += dx; d = sx > 0 ? 1 : 0; }
      else if (ty < tz) { y += sy; t = ty; ty += dy; d = sy > 0 ? 3 : 2; }
      else { z += sz; t = tz; tz += dz; d = sz > 0 ? 5 : 4; }
    }
    return null;
  }
}
