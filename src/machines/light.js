// 빛: 볕을 받은 거울은 바라보는 쪽으로 빛줄기를 보낸다. 빛은 거울을 만나면 다시 꺾이고, 해솥과 빛 자물쇠에 닿는다. 화면 없이 돈다.
import { DIR } from '../data/machines.js';
import { OPAQUE, SOLID } from '../world/world.js';
import { B } from '../data/blocks.js';

export const REACH = 26, POT_MAX = 8;
const clear = id => !SOLID[id] || !OPAQUE[id] && id !== B.entity;
export const sunny = (w, x, y, z) => w.sun !== 0 && w.lightAt(x, y + 1, z) >> 4 === 15;
// 빛줄기 하나를 막힐 때까지 따라간다. {n: 닿은 기계 또는 null, len}
function cast(w, e) { const [a, , c] = DIR[e.d]; for (let k = 1; k <= REACH; k++) { const x = e.x + a * k, z = e.z + c * k, n = w.entity(x, e.y, z); if (n) { if (n.type === 'steam_pipe' || n.type === 'shaft' || n.type === 'rail') continue; return { n, len: k }; } if (!clear(w.get(x, e.y, z))) return { n: null, len: k - 0.5 }; } return { n: null, len: REACH }; }
// 모든 빛을 다시 계산한다. 거울의 세기 = 제 볕 하나 + 받은 빛. 바뀐 것이 있으면 true
export function traceLight(w) {
  const src = [], pots = [], locks = [], beams = []; for (const e of w.entities.values()) if (e.type === 'mirror' || e.type === 'skylens') { e.own = e.type === 'skylens' || sunny(w, e.x, e.y, e.z) ? 1 : 0; e.got = 0; src.push(e); } else if (e.type === 'sunpot') pots.push([e, 0]); else if (e.type === 'lightlock') locks.push([e, 0]);
  if (!src.length && !pots.length) { w.beams = beams; return false; }
  for (const e of src) if (e.own) { const seen = new Set([e]); let q = e; while (q) { const { n, len } = q.cast ||= cast(w, q); q.lit = true; q.len = len; if (!n || n.d === undefined || seen.has(n)) break; seen.add(n); if (n.type === 'mirror') { if (n.d === (q.d ^ 1)) break; n.got++; q = n; continue; } const o = pots.find(p => p[0] === n) || locks.find(p => p[0] === n); if (o) o[1]++; break; } }
  let ch = false; for (const e of src) { const n = e.own + e.got; if (n) beams.push({ e, n, len: e.len ?? 0 }); e.beam = n; e.cast = null; }
  for (const [e, n] of pots) { const v = Math.min(POT_MAX, n); if (v !== (e.heat || 0)) { e.heat = v; ch = true; } } for (const [e, n] of locks) { e.lit = n > 0; if (n && !e.on) { e.on = true; ch = true; } }
  w.beams = beams; return ch;
}
