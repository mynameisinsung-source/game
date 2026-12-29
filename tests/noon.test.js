// 4막 한낮: 지형, 수레길, 꼭대기까지의 계단, 퀘스트 자리
import test from 'node:test';
import assert from 'node:assert/strict';
import { World, SOLID } from '../src/world/world.js';
import { generateNoon, NOON, NOON_FIXED, TRACK, GAPS, TOWER } from '../src/world/noon.js';
import { QUESTS_N, NPCS_N, SCENES_N, wallNames } from '../src/data/noon-story.js';

const w = generateNoon(new World(7)), free = (x, y, z) => !SOLID[w.get(x, y, z)] && !SOLID[w.get(x, y + 1, z)] && SOLID[w.get(x, y - 1, z)];
test('붙박이 기계는 단단한 바닥 위의 빈칸에 놓인다', () => { for (const [t, x, y, z] of NOON_FIXED) { assert.ok(!SOLID[w.get(x, y, z)], `${t} ${x},${y},${z}`); assert.ok(SOLID[w.get(x, y - 1, z)], `${t} 바닥 ${x},${y},${z}`); } });
test('수레길은 한 바퀴 이어지고 세 군데 열두 칸이 끊겨 있다', () => { assert.equal(GAPS.length, 12); TRACK.forEach(([x, z], i) => { const [a, b] = TRACK[(i + 1) % TRACK.length]; assert.equal(Math.abs(a - x) + Math.abs(b - z), 1); assert.ok(free(x, 27, z), `${x},${z}`); }); });
test('퀘스트가 권하는 자리와 인물의 자리는 비어 있다', () => { for (const q of QUESTS_N) for (const [t, x, y, z] of q.guide || []) assert.ok(free(x, y, z), `${q.id} ${t} ${x},${y},${z}`); for (const [k, n] of Object.entries(NPCS_N)) for (const [x, z, y] of [[n.x, n.z, n.y0], n.move?.({ qi: 0 })].filter(Boolean)) assert.ok(free(Math.floor(x), y, Math.floor(z)), k); });
test('시계탑은 걸어서 꼭대기까지 오를 수 있다', () => { // 한 칸씩 오르내리며 번져 나간다
  const seen = new Set(), q = [[112, 27, 74]]; let best = 0; while (q.length) { const [x, y, z] = q.pop(), k = `${x},${y},${z}`; if (seen.has(k) || Math.abs(x - TOWER.x) > 14 || Math.abs(z - TOWER.z) > 14) continue; seen.add(k); best = Math.max(best, y); for (const [a, c] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) for (const b of [0, 1, -1]) if (free(x + a, y + b, z + c)) { q.push([x + a, y + b, z + c]); break; } } assert.ok(best > TOWER.top); assert.ok(seen.has(`${TOWER.x},${TOWER.top + 1},${TOWER.z}`)); });
test('대본과 이름이 빠짐없이 있다', () => { assert.equal(new Set(wallNames()).size, 214); for (const q of QUESTS_N) for (const s of [q.end, ...Object.values(q.talk || {}), ...Object.values(q.scenes || {})].flat().filter(Boolean)) assert.ok(SCENES_N[s]?.steps.length, s); for (const q of QUESTS_N) for (const g of q.goals) if (g.at) assert.ok(NOON[g.at] || NPCS_N[g.at] || g.at === 'hands', g.at); });
