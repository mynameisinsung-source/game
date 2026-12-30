// 회전 동력망: 이어진 축·톱니를 묶어 회전수와 부하를 계산한다.
import { MACHINES, DIR } from '../data/machines.js';
import { W, idx, inside } from '../world/world.js';
import { BLOCKS } from '../data/blocks.js';

const TOOTHED = { cog: 1, big_cog: 1 };
export const FLY_CAP = 360; // 고름바퀴 하나가 버티는 부하
export const isKinetic = type => MACHINES[type]?.load !== undefined;

// 기계 e의 d쪽 면이 축과 이어지는가
export function connects(e, d) {
  switch (e.type) {
    case 'shaft': case 'cog': case 'big_cog': case 'crank': case 'waterwheel': case 'windmill': case 'flywheel': return (d >> 1) === e.axis;
    case 'gearbox': case 'steam_pipe': return true;
    case 'sunpot': return d !== 2;
    case 'belt': return d !== 2 && d !== 3 && (d >> 1) !== (e.d >> 1);
    case 'drill': case 'fan': return d !== e.d;
    case 'mast': return d !== 2;
    case 'lift': return d !== e.d;
    case 'crusher': return d !== e.d && d !== 2;
    case 'depot': return d !== e.d && d !== 2;
    case 'sunfire': case 'gripper': return d !== 2;
    case 'steam_engine': return d === e.d || d === (e.d ^ 1);
    default: return isKinetic(e.type);
  }
}
export function waterNear(world, e) {
  let n = 0;
  for (let d = 0; d < 6; d++) if ((d >> 1) !== e.axis) { const [a, b, c] = DIR[d]; if (BLOCKS[world.get(e.x + a, e.y + b, e.z + c)].kind === 'water') n++; }
  return n;
}
export function sourceRpm(world, e) {
  const m = MACHINES[e.type];
  if (e.type === 'crank') return e.wind > 0 ? m.rpm : 0;
  if (e.type === 'waterwheel') return waterNear(world, e) ? m.rpm : 0;
  if (e.type === 'windmill') return world.wind === 0 ? 0 : e.y < 24 ? 8 : e.y < 34 ? 16 : 32;
  if (e.type === 'oldspring') return m.rpm; if (e.type === 'pulse') return e.on ? m.rpm : 0;
  if (e.type === 'sunpot') return e.heat > 0 ? m.rpm : 0;
  if (e.type === 'steam_engine' || e.type === 'sunfire') return e.burn > 0 ? m.rpm : 0;
  return 0;
}
// 도는 가공 기계는 맞닿은 벨트를 앞뒤로도 돌려 준다 (맷돌 앞에 벨트만 놓아도 움직이게)
const BODY = { lift: 1, millstone: 1, press: 1, assembler: 1, drill: 1, gearbox: 1, fan: 1, crusher: 1 };
const feeds = (m, b, d) => BODY[m.type] && b.type === 'belt' && connects(m, d);
// 이웃과 회전비. 콜백(이웃, 비율)
function neighbors(world, e, cb) {
  const at = (a, b, c) => world.entity(e.x + a, e.y + b, e.z + c);
  for (let d = 0; d < 6; d++) {
    const n = at(...DIR[d]); if (!n) continue;
    if (isKinetic(n.type) && connects(e, d) && connects(n, d ^ 1)) cb(n, 1);
    else if (d !== 2 && d !== 3 && (feeds(e, n, d) || feeds(n, e, d ^ 1))) cb(n, 1);
    else if (e.type === 'cog' && n.type === 'cog' && e.axis === n.axis && (d >> 1) !== e.axis) cb(n, -1);
    else if (e.type === 'belt' && n.type === 'belt' && n.d !== (e.d ^ 1) && (e.d === d || n.d === (d ^ 1))) cb(n, 1);
  }
  if (TOOTHED[e.type]) {
    const [u, v] = [0, 1, 2].filter(a => a !== e.axis);
    for (const s of [1, -1]) for (const t of [1, -1]) {
      const o = [0, 0, 0]; o[u] = s; o[v] = t; const n = at(...o);
      if (n && n.axis === e.axis && TOOTHED[n.type] && n.type !== e.type) cb(n, e.type === 'big_cog' ? -2 : -0.5);
    }
  }
}
// 모든 동력망을 다시 계산한다. 배치나 동력원 상태가 바뀔 때만 부르면 된다.
export function solve(world) {
  const seen = new Set(), nets = [];
  for (const root of world.entities.values()) {
    if (!isKinetic(root.type) || seen.has(root)) continue;
    const members = [root], ratio = new Map([[root, 1]]); let jam = false;
    seen.add(root);
    for (let i = 0; i < members.length; i++) neighbors(world, members[i], (n, r) => {
      const want = ratio.get(members[i]) * r;
      if (ratio.has(n)) { if (Math.abs(Math.abs(ratio.get(n)) - Math.abs(want)) > 1e-6) jam = true; return; }
      ratio.set(n, want); seen.add(n); members.push(n);
    });
    let base = 0, cap = 0, borrow = false;
    for (const e of members) if (MACHINES[e.type].source) { const s = sourceRpm(world, e); if (s) { cap += MACHINES[e.type].cap * (e.type === 'sunpot' ? e.heat : 1); if (!MACHINES[e.type].earned) borrow = true; const v = s / Math.abs(ratio.get(e)); if (v > base) base = v; } }
    // 바람이 멎으면 고름바퀴에 모아 둔 힘으로 돈다
    let coast = false; if (!cap) for (const e of members) if (e.type === 'flywheel' && e.charge > 0 && e.keep) { coast = true; borrow = e.borrow !== false; cap += FLY_CAP; base = Math.max(base, e.keep / Math.abs(ratio.get(e))); }
    let load = 0;
    for (const e of members) load += MACHINES[e.type].load * Math.abs(base * ratio.get(e)) / 16;
    if (Math.max(...[...ratio.values()].map(Math.abs)) * base > 256) jam = true;
    const net = { borrow, cap, load, jam, coast, wheels: members.filter(e => e.type === 'flywheel').length, over: load > cap && cap > 0, size: members.length, id: nets.length };
    nets.push(net);
    for (const e of members) { e.net = net; e.rpm = net.jam || net.over ? 0 : base * ratio.get(e); }
  }
  return nets;
}
