import test from 'node:test';
import assert from 'node:assert/strict';
import { World, SOLID } from '../src/world/world.js';
import { B } from '../src/data/blocks.js';
import { generateSoe, SOE, SOE_FIXED } from '../src/world/soe.js';
import { Factory, newMachine } from '../src/machines/logistics.js';
import { QUESTS, NPCS } from '../src/data/story.js';

for (const seed of [3, 4242, 987654]) test(`쇠못벌 지형 ${seed}: 안내한 자리와 사람 자리가 비어 있고 두 고철 벽이 길을 막는다`, () => {
  const w = generateSoe(new World(seed)), free = (x, y, z) => !SOLID[w.get(x, y, z)];
  for (const [t, x, y, z] of SOE_FIXED) { assert.ok(free(x, y, z), `${t} 자리`); assert.ok(SOLID[w.get(x, y - 1, z)], `${t} 받침`); }
  for (const q of QUESTS) if (q.region === 'soe') for (const [t, x, y, z] of [...q.guide || [], ...q.guide2 || []]) { assert.ok(free(x, y, z), `${q.id} ${t}`); assert.ok(SOLID[w.get(x, y - 1, z)], `${q.id} ${t} 받침`); }
  for (const [id, n] of Object.entries(NPCS)) if (n.region === 'soe') { const x = Math.floor(n.x), z = Math.floor(n.z), y = n.y0 ?? w.top(x, z) + 1; assert.ok(free(x, y, z) && free(x, y + 1, z) && SOLID[w.get(x, y - 1, z)], `${id} 설 자리`); }
  let junk = 0; for (let x = 72; x < 100; x++) for (let z = 140; z < 145; z++) for (let y = 7; y < 18; y++) if (w.get(x, y, z) === B.junk) junk++; assert.ok(junk >= 70, `고철 ${junk}`);
});
const flat = () => { const w = new World(1), log = {}, f = new Factory({ world: w, emit: e => { log[e] = (log[e] || 0) + 1; }, spill() {}, shoot() {} }); return { w, log, put: (t, x, z, o) => w.addEntity(Object.assign(newMachine(t, x, 30, z, 0, 0), o)), run: s => { for (let i = 0; i < s * 20; i++) f.update(0.05); } }; };
test('볕돌 화덕이 분쇄기를 돌려 고철을 부수고, 볕돌이 떨어지면 멈춘다', () => {
  const { log, put, run } = flat(); put('sunfire', 50, 50, { fuel: { sunstone: 1 } }); const c = put('crusher', 51, 50, { inp: { scrap: 30 } });
  run(30); assert.ok(log.crushed >= 8, `${log.crushed}번`); assert.equal(c.net.borrow, false); assert.ok(c.out.raw_iron >= 16); run(40); assert.equal(c.rpm, 0);
});
test('분쇄기는 앞의 고철 벽을 씹는다', () => {
  const { w, log, put, run } = flat(); put('sunfire', 50, 51, { fuel: { sunstone: 3 } }); put('crusher', 50, 50); for (let x = 51; x < 54; x++) for (let z = 49; z < 52; z++) for (let y = 30; y < 33; y++) if (z < 51 || x > 50) w.set(x, y, z, B.junk);
  run(30); assert.equal(log.crunch, 27);
});
test('물레의 힘이 섞이면 빌린 힘으로 센다', () => {
  const { w, put, run } = flat(); w.set(50, 29, 50, B.water); put('waterwheel', 50, 50); const s = put('shaft', 51, 50); run(0.2); assert.equal(s.rpm, 16); assert.equal(s.net.borrow, true);
});
