// 5막 볕받이: 지형, 빛, 해솥, 퀘스트 자리
import test from 'node:test';
import assert from 'node:assert/strict';
import { World, SOLID } from '../src/world/world.js';
import { generateSalt, SALT, SALT_FIXED, LIGHTS, GAP_MIRROR, SHADES, POT } from '../src/world/salt.js';
import { QUESTS_T, NPCS_T, SCENES_T } from '../src/data/salt-story.js';
import { traceLight } from '../src/machines/light.js';

const w = generateSalt(new World(7)), free = (x, y, z) => !SOLID[w.get(x, y, z)] && !SOLID[w.get(x, y + 1, z)] && SOLID[w.get(x, y - 1, z)];
test('붙박이 기계는 단단한 바닥 위의 빈칸에 놓인다', () => { for (const [t, x, y, z] of SALT_FIXED) { assert.ok(!SOLID[w.get(x, y, z)], `${t} ${x},${y},${z}`); assert.ok(SOLID[w.get(x, y - 1, z)], `${t} 바닥 ${x},${y},${z}`); } });
test('퀘스트가 권하는 자리와 인물의 자리는 비어 있다', () => { for (const q of QUESTS_T) for (const [t, x, y, z] of q.guide || []) assert.ok(free(x, y, z), `${q.id} ${t} ${x},${y},${z}`); for (const [k, n] of Object.entries(NPCS_T)) for (const qi of [0, ...QUESTS_T.map((q, i) => QUESTS_T.at0 + i), 999]) for (const [x, z, y] of [n.move?.({ qi }) || [n.x, n.z, n.y0]]) assert.ok(free(Math.floor(x), y, Math.floor(z)), `${k} ${qi} ${x},${z}`); });
test('그늘은 정말 그늘이고, 해솥 터에는 볕이 든다', () => { const sky = (x, z) => w.lightAt(x, 28, z) >> 4; for (const [x, z] of SHADES) assert.ok(sky(x + 1, z) < 15, `${x},${z}`); assert.ok(sky(SALT.camp.x, SALT.camp.z) < 15); assert.equal(sky(POT.x + 6, POT.z), 15); assert.equal(sky(POT.x, POT.z - 8), 15); });
// 기계 자리에 이름표만 놓아 빛을 따라간다
const lit = list => { const saved = [...w.entities]; w.entities.clear(); for (const [t, x, y, z, d] of list) w.entities.set(x + z * 192 + y * 192 * 192, { type: t, x, y, z, d }); traceLight(w); const out = [...w.entities.values()]; w.entities.clear(); for (const [k, v] of saved) w.entities.set(k, v); return out; };
const F = 27, base = LIGHTS.map(([t, x, z, d]) => [t, x, F, z, d]), locks = l => lit(l).filter(e => e.type === 'lightlock').map(e => !!e.lit);
test('빛 자물쇠는 처음에 모두 잠겨 있고, 거울을 돌리면 모두 풀 수 있다', () => {
  assert.deepEqual(locks(base), [false, false, false]); const mir = base.filter(l => l[0] === 'mirror'); let best = null;
  const gap = ['mirror', GAP_MIRROR[0], F, GAP_MIRROR[1], GAP_MIRROR[2]], all = [...mir, gap], rest = base.filter(l => l[0] !== 'mirror');
  for (let n = 0; n < 4 ** all.length && !best; n++) { const s = all.map((m, i) => [...m.slice(0, 4), [0, 4, 1, 5][(n >> (i * 2)) & 3]]); if (locks([...rest, ...s]).every(Boolean)) best = s; } assert.ok(best);
  for (let n = 0; n < 4 ** mir.length; n++) assert.ok(!locks([...rest, ...mir.map((m, i) => [...m.slice(0, 4), [0, 4, 1, 5][(n >> (i * 2)) & 3]])])[2], '빠진 거울 없이 풀림');
});
test('권하는 자리에 거울 여덟 장을 세우면 해솥이 가득 뜨거워진다', () => { const g = QUESTS_T.find(q => q.id === 'pot').guide.filter(l => l[0] === 'mirror'); assert.equal(g.length, 8); assert.equal(lit([['sunpot', POT.x, F, POT.z, 0], ...g]).find(e => e.type === 'sunpot').heat, 8); w.sun = 0; assert.equal(lit([['sunpot', POT.x, F, POT.z, 0], ...g]).find(e => e.type === 'sunpot').heat || 0, 0); w.sun = 1; });
test('대본이 빠짐없이 있다', () => { for (const q of QUESTS_T) for (const s of [q.end, ...Object.values(q.talk || {})].flat().filter(Boolean)) assert.ok(SCENES_T[s]?.steps.length, s); for (const q of QUESTS_T.slice(1)) for (const g of q.goals) if (g.at) assert.ok(SALT[g.at] || NPCS_T[g.at] || ['tickers', 'plates', 'braces', 'lights'].includes(g.at), g.at); });
