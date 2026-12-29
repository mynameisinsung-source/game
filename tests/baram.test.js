import test from 'node:test';
import assert from 'node:assert/strict';
import { World, SOLID } from '../src/world/world.js';
import { generateBaram, BARAM, BARAM_FIXED } from '../src/world/baram.js';
import { QUESTS, NPCS, SCENES, HINTS } from '../src/data/story.js';
import { ITEMS } from '../src/data/items.js';
import { MACHINES } from '../src/data/machines.js';

for (const seed of [3, 4242, 987654]) test(`바람턱 지형 ${seed}: 안내한 자리에 놓을 수 있고 길이 막히지 않는다`, () => {
  const w = generateBaram(new World(seed)), free = (x, y, z) => !SOLID[w.get(x, y, z)];
  for (const [t, x, y, z] of BARAM_FIXED) { assert.ok(free(x, y, z), `${t} 자리`); assert.ok(SOLID[w.get(x, y - 1, z)], `${t} 받침`); }
  for (const q of QUESTS) if (q.region === 'baram') for (const [t, x, y, z] of q.guide || []) assert.ok(free(x, y, z), `${q.id}의 ${t} ${x},${y},${z}`);
  for (const [id, n] of Object.entries(NPCS)) if (n.region === 'baram') { const x = Math.floor(n.x), z = Math.floor(n.z); assert.equal(w.top(x, z), 40, `${id}가 땅에 선다`); }
  for (let x = 158; x > 112; x--) assert.equal(w.top(x, 97), 40, `길 ${x}`);
  assert.ok(w.top(BARAM.pier.x - 8, 104) < 20, '두 벼랑 사이는 비어 있다');
});
test('퀘스트가 가리키는 대본, 물건, 기계가 모두 있다', () => {
  for (const q of QUESTS) {
    const ends = typeof q.end === 'function' ? [...q.end({ flags: { help: 1 } }), ...q.end({ flags: {} })] : [q.end].flat();
    for (const s of [q.scene, ...ends, ...Object.values(q.talk || {}).flat()]) if (s) assert.ok(SCENES[s]?.steps.length, `${q.id} ${s}`);
    for (const k of [...Object.keys(q.give || {}), ...Object.keys(q.item || {})]) assert.ok(ITEMS[k], `${q.id} ${k}`);
    for (const [t] of q.guide || []) assert.ok(MACHINES[t]); for (const g of q.goals) if (g.on) assert.ok(MACHINES[g.on]); if (q.region) assert.ok(HINTS[q.id], q.id);
  }
  for (const n of Object.values(NPCS)) for (const [k] of n.goods || []) assert.ok(ITEMS[k], k);
});
