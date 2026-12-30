// 6막 굴대: 지형, 층마다의 자물쇠, 마지막 조립, 결말 조건
import test from 'node:test';
import assert from 'node:assert/strict';
import { World, SOLID } from '../src/world/world.js';
import { generateAxle, AXLE, AXLE_FIXED, GATES, CHAIRS } from '../src/world/axle.js';
import { generate } from '../src/world/worldgen.js';
import { generateBaram, BARAM_FIXED } from '../src/world/baram.js';
import { QUESTS_X, NPCS_X, SCENES_X, PLATE_X } from '../src/data/axle-story.js';
import { ready, holds, sitStep } from '../src/game/axle.js';
import { ART_KEYS } from '../src/ui/endart.js';
import { B } from '../src/data/blocks.js';

const w = generateAxle(new World(7)), free = (x, y, z) => !SOLID[w.get(x, y, z)] && !SOLID[w.get(x, y + 1, z)] && SOLID[w.get(x, y - 1, z)];
test('굴대의 붙박이 기계와 권하는 자리는 단단한 바닥 위의 빈칸이다', () => { for (const [t, x, y, z] of AXLE_FIXED) { assert.ok(!SOLID[w.get(x, y, z)], `${t} ${x},${y},${z}`); assert.ok(SOLID[w.get(x, y - 1, z)], `${t} 바닥 ${x},${y},${z}`); } for (const q of QUESTS_X) for (const [t, x, y, z] of q.guide || []) assert.ok(!SOLID[w.get(x, y, z)] && !AXLE_FIXED.some(f => f[1] === x && f[2] === y && f[3] === z), `${t} ${x},${y},${z}`); });
test('인물이 설 자리가 비어 있다', () => { for (const [k, n] of Object.entries(NPCS_X)) for (const qi of [0, 999]) { const [x, z, y] = n.move?.({ qi }) || [n.x, n.z, n.y0]; assert.ok(free(Math.floor(x), y, Math.floor(z)), `${k} ${x},${y},${z}`); } });
test('문 세 개를 지나야만 맨 아래로 내려갈 수 있다', () => {
  const walk = () => { const seen = new Set(), q = [[96, 27, 170]]; let low = 99; const gates = new Set(); while (q.length) { const [x, y, z] = q.pop(), k = `${x},${y},${z}`; if (seen.has(k) || w.get(x, y, z) === B.water) continue; seen.add(k); if (Math.hypot(x - 96, z - 96) < 21) low = Math.min(low, y); for (const [a, c] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) for (const b of [0, 1, -1, -2, -3]) if (free(x + a, y + b, z + c)) { q.push([x + a, y + b, z + c]); break; } else if (SOLID[w.get(x + a, y + b, z + c)] && b < 1 && b !== 0) break; } return { low, seen }; };
  for (const [i, [y, x, z]] of GATES.entries()) { const r = walk(); assert.equal(r.low, [27, 19, 11][i], `문 ${i}`); for (let k = 0; k < 3; k++) for (let c = -1; c <= 1; c++) { assert.equal(w.get(x, y + k, z + c), B.iron_gate); w.set(x, y + k, z + c, 0); } } const r = walk(); assert.equal(r.low, 3); assert.ok(r.seen.has(`${AXLE.room.x},3,${AXLE.room.z}`)); for (const p of [AXLE.mold, AXLE.lock1, AXLE.lock2, AXLE.wedge, AXLE.roster]) assert.ok([...r.seen].some(s => { const [x, y, z] = s.split(',').map(Number); return y === p.y && Math.hypot(x - p.x, z - p.z) < 3; }), p.name);
});
test('물레골과 바람턱의 감개 자리는 어느 씨앗에서나 비어 있다', () => { for (const s of [3, 11, 58]) { const a = generate(new World(s)); assert.ok(!SOLID[a.get(51, 31, 58)] && !SOLID[a.get(51, 32, 58)] && SOLID[a.get(51, 30, 58)], `mul ${s}`); const b = generateBaram(new World(s)), [, x, y, z] = BARAM_FIXED.find(f => f[0] === 'winder'); assert.ok(!SOLID[b.get(x, y, z)] && SOLID[b.get(x, y - 1, z)], `baram ${s}`); } });
test('결말 조건과 그림, 대본', () => { const g = { flags: { ddalkkak_trust: 6, eungyeol_open: 2, earn_mul: 1, earn_soe: 1, earn_salt: 1 }, stats: { back: 30 } }; assert.ok(ready(g)); g.stats.back = 20; assert.ok(!ready(g)); g.stats.back = 30; g.flags.eungyeol_open = 0; assert.ok(!ready(g)); g.flags.shwim_open = 2; assert.ok(ready(g)); assert.ok(holds(g, undefined));
  for (const [k, s] of Object.entries(SCENES_X)) for (const t of s.steps) { if (t.art) assert.ok(ART_KEYS.includes(t.art), `${k} ${t.art}`); if (t.type === 'line' || t.type === 'action') assert.ok(t.text, k); } assert.equal(PLATE_X.length, AXLE_FIXED.filter(f => f[0] === 'nameplate').length); assert.equal(CHAIRS.length, 5); });
test('결말을 본 뒤 가만히 곁에 있으면 놓친 믿음을 되찾는다', () => {
  const flags = { endD: 1, ddalkkak_trust: 4 }, p = { x: AXLE.fire.x, y: 27, z: AXLE.fire.z, moving: false }, npcs = [{ id: 'eungyeol_x', x: 92.5, y: 3, z: 86.5 }];
  const g = { region: 'axle', quest: { id: 'awake' }, prog: [0, 0, 0], flags, player: p, swing: 0, mobs: { npcs }, toast() {}, save() {}, particles: { burst() {} } }, run = s => { for (let i = 0; i < s * 10; i++) sitStep(g, 0.1); };
  run(10); p.moving = true; run(1); p.moving = false; run(15); assert.equal(flags.ddalkkak_trust, 4); run(60); assert.equal(flags.ddalkkak_trust, 6);
  Object.assign(p, { x: 93.5, y: 3, z: 87 }); run(70); assert.equal(flags.eungyeol_open, 2); delete flags.endD; flags.ddalkkak_trust = 0; Object.assign(p, { x: AXLE.fire.x, y: 27, z: AXLE.fire.z }); run(60); assert.equal(flags.ddalkkak_trust, 0);
});
