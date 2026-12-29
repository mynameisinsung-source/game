// 상자 충돌. 플레이어, 몹, 떨어진 물건이 함께 쓴다.
import { B, BLOCKS } from '../data/blocks.js';
import { SOLID, W } from '../world/world.js';

export function blockHeight(world, x, y, z) {
  if (x < 0 || z < 0 || x >= W || z >= W) return y < 40 ? 1 : 0;
  const id = world.get(x, y, z); if (!SOLID[id]) return 0;
  if (id === B.entity) { const t = world.entity(x, y, z)?.type; return t === 'rail' ? 0 : t === 'belt' ? 0.5 : t === 'waterwheel' || t === 'windmill' ? 0.99 : 1; }
  return 1;
}
export function hits(world, x, y, z, r, h) {
  for (let by = Math.floor(y) ; by <= Math.floor(y + h); by++) for (let bz = Math.floor(z - r); bz <= Math.floor(z + r); bz++) for (let bx = Math.floor(x - r); bx <= Math.floor(x + r); bx++) {
    const t = blockHeight(world, bx, by, bz); if (t && by + t > y + 1e-4 && by < y + h) return by + t;
  }
  return 0;
}
// o: {x,y,z,vx,vy,vz,r,h}. step만큼의 턱은 저절로 오른다
export function move(world, o, dt, step = 0.55) {
  const n = Math.max(1, Math.ceil(Math.max(Math.abs(o.vx), Math.abs(o.vy), Math.abs(o.vz)) * dt / 0.4)); dt /= n; o.blocked = false;
  for (let i = 0; i < n; i++) {
    for (const [a, v] of [['x', 'vx'], ['z', 'vz']]) {
      const was = o[a]; o[a] += o[v] * dt; const top = hits(world, o.x, o.y, o.z, o.r, o.h); if (!top) continue;
      if (o.ground && top - o.y <= step && !hits(world, o.x, top + 0.001, o.z, o.r, o.h)) { o.y = top + 0.001; continue; }
      o[a] = was; o.blocked = true; if (o.bounce) o[v] = 0;
    }
    const y = o.y; o.y += o.vy * dt; const top = hits(world, o.x, o.y, o.z, o.r, o.h);
    if (top) { if (o.vy <= 0) { o.y = top <= y + 0.05 ? top + 0.0005 : y; o.ground = true; } else o.y = y; o.land = o.vy; o.vy = 0; } else o.ground = o.vy <= 0 && hits(world, o.x, o.y - 0.02, o.z, o.r, o.h) > 0;
  }
  if (o.y < -5) { o.y = 50; o.vy = 0; }
}
export const inWater = (world, x, y, z) => BLOCKS[world.get(Math.floor(x), Math.floor(y), Math.floor(z))].kind === 'water';
