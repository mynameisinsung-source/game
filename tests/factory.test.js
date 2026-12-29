import test from 'node:test';
import assert from 'node:assert/strict';
import { World } from '../src/world/world.js';
import { B, BLOCKS } from '../src/data/blocks.js';
import { ITEMS, RECIPES, MILL, SMELT, PRESS, ASSEMBLE } from '../src/data/items.js';
import { Factory, newMachine, accept, contents } from '../src/machines/logistics.js';

function setup() {
  const world = new World(1), events = [], spilled = [];
  const ctx = { world, emit: (t, d) => events.push([t, d]), spill: (k, n) => spilled.push([k, n]), shoot: () => true };
  const f = new Factory(ctx);
  const put = (type, x, z, o = {}) => world.addEntity(Object.assign(newMachine(type, x, 30, z, o.d ?? 0, o.axis ?? 0), o));
  const run = s => { for (let i = 0; i < s * 30; i++) f.update(1 / 30); };
  return { world, ctx, f, put, run, events, spilled };
}
const water = (w, x, z) => w.set(x, 29, z, B.water);

test('축은 회전을 전달하고 맞물린 톱니는 반대로 돈다', () => {
  const { world, put, run } = setup(); water(world, 50, 50);
  put('waterwheel', 50, 50); const s = put('shaft', 51, 50), a = put('cog', 52, 50), b = put('cog', 52, 51), off = put('shaft', 51, 52);
  run(0.1); assert.equal(s.rpm, 16); assert.equal(a.rpm, 16); assert.equal(b.rpm, -16); assert.equal(off.rpm, 0);
});
test('큰 톱니는 대각선의 작은 톱니를 두 배로 돌린다', () => {
  const { world, put, run } = setup(); water(world, 50, 50);
  put('waterwheel', 50, 50); put('big_cog', 51, 50); const c = world.addEntity(newMachine('cog', 51, 31, 51, 0, 0));
  run(0.1); assert.equal(c.rpm, -32);
});
test('회전비가 어긋난 고리는 멈춘다', () => {
  const { world, put, run } = setup(); water(world, 50, 50);
  put('waterwheel', 50, 50); put('big_cog', 51, 50); world.addEntity(newMachine('cog', 51, 31, 51, 0, 0)); world.addEntity(newMachine('shaft', 52, 31, 51, 0, 0)); world.addEntity(newMachine('gearbox', 53, 31, 51, 0, 0)); put('gearbox', 53, 51); put('gearbox', 53, 50); const last = put('shaft', 52, 50);
  run(0.1); assert.equal(last.net.jam, true); assert.equal(last.rpm, 0);
});
test('맷돌 앞에 바로 놓은 벨트도 움직인다', () => {
  const { world, put, run } = setup(); water(world, 50, 50); put('waterwheel', 50, 50); put('millstone', 51, 50, { d: 0 }); const b = put('belt', 52, 50, { d: 0 });
  run(0.1); assert.equal(b.rpm, 16);
});
test('부하가 넘치면 멈추고, 동력을 더하면 다시 돈다', () => {
  const { put, run, world } = setup(); water(world, 50, 50); water(world, 40, 50);
  put('waterwheel', 50, 50); const ms = []; for (let i = 1; i <= 5; i++) ms.push(put('millstone', 50 + i, 50));
  run(0.1); assert.equal(ms[0].net.over, true); assert.equal(ms[0].rpm, 0);
  water(world, 56, 50); put('waterwheel', 56, 50); run(0.1); assert.equal(ms[0].rpm, 16);
});
test('물레는 물이 없으면 돌지 않는다', () => { const { put, run } = setup(); const w = put('waterwheel', 50, 50); run(0.1); assert.equal(w.rpm, 0); });
test('굴착기 → 벨트 → 맷돌 → 화로 → 상자 자동화 줄이 이어진다', () => {
  const { world, put, run, events } = setup();
  world.set(50, 30, 50, B.vein_copper);
  put('drill', 51, 50, { d: 1 }); for (const x of [52, 53]) put('belt', x, 50, { d: 0 });
  put('millstone', 54, 50, { d: 0 }); put('belt', 55, 50, { d: 0 }); const fu = put('furnace', 56, 50, { d: 0 }); fu.fuel.sunstone = 9; const c = put('chest', 57, 50);
  for (const x of [51, 52, 53, 54, 55]) put('gearbox', x, 51); water(world, 50, 51); put('waterwheel', 50, 51);
  run(60);
  const got = c.slots.filter(Boolean); assert.equal(got[0]?.k, 'copper_ingot'); assert.ok(got[0].n >= 8, 'n=' + got[0].n);
  assert.equal(world.get(50, 30, 50), B.vein_copper); assert.ok(events.some(e => e[0] === 'drilled'));
});
test('벨트 끝이 비어 있으면 물건을 떨어뜨리고, 막히면 쌓인다', () => {
  const { world, put, run, spilled, ctx } = setup(); water(world, 50, 51); put('waterwheel', 50, 51, { axis: 2 });
  const b = put('belt', 50, 50, { d: 0 }); accept(ctx, b, 'cobble', 0); run(3); assert.deepEqual(spilled, [['cobble', 1]]);
  world.set(51, 30, 50, B.stone); for (let i = 0; i < 20; i++) { accept(ctx, b, 'cobble', 0); run(0.5); } assert.equal(b.items.length, 5); assert.equal(contents(b).cobble, 5);
});
test('깔때기는 상자에서 꺼내고 분배기는 고르게 나눈다', () => {
  const { put, run } = setup(); const c = put('chest', 50, 50); c.slots[0] = { k: 'flour', n: 30 };
  put('funnel', 51, 50, { d: 0 }); put('splitter', 52, 50, { d: 0 }); const a = put('chest', 53, 50), l = put('chest', 52, 51), r = put('chest', 52, 49);
  run(20); for (const x of [a, l, r]) assert.equal(x.slots[0].n, 10);
});
test('승강 벨트는 물건을 위로 올려 앞으로 내보낸다', () => {
  const { world, put, run, ctx } = setup(); water(world, 50, 51); put('waterwheel', 50, 51, { axis: 2, d: 4 }); const a = put('lift', 50, 50, { d: 0 }); const up = y => world.addEntity(newMachine('lift', 50, y, 50, 0)); up(31); up(32);
  const c = world.addEntity(newMachine('chest', 51, 32, 50, 0)); for (let i = 0; i < 4; i++) { assert.ok(accept(ctx, a, 'flour', 0)); run(1); } run(6); assert.equal(c.slots[0]?.n, 4);
});
test('거름 상자는 고른 물건만 앞으로 보낸다', () => {
  const { put, run } = setup(); const c = put('chest', 50, 50); c.slots[0] = { k: 'flour', n: 5 }; c.slots[1] = { k: 'cobble', n: 6 }; put('funnel', 51, 50, { d: 0 }); put('sorter', 52, 50, { d: 0, want: 'flour' });
  const f = put('chest', 53, 50), l = put('chest', 52, 51), r = put('chest', 52, 49); run(12); assert.deepEqual(f.slots.filter(Boolean), [{ k: 'flour', n: 5 }]); assert.equal(l.slots[0].n + r.slots[0].n, 6);
});
test('조립기는 고른 조합만 받는다', () => {
  const { world, put, run, ctx } = setup(); water(world, 50, 50); put('waterwheel', 50, 50); const a = put('assembler', 51, 50, { d: 0 });
  assert.equal(accept(ctx, a, 'flour', 0), false); for (const k of ['copper_ingot', 'copper_ingot', 'zinc_ingot']) assert.ok(accept(ctx, a, k, 0));
  run(5); assert.equal(a.out.brass_ingot, 3);
});
test('모든 제작법과 드롭이 실제 아이템을 가리킨다', () => {
  const ok = k => assert.ok(ITEMS[k], '없는 아이템: ' + k);
  for (const r of [...RECIPES, ...ASSEMBLE]) { ok(r.out); Object.keys(r.need).forEach(ok); }
  for (const t of [MILL, SMELT, PRESS]) for (const k in t) { ok(k); ok(t[k][0]); }
  for (const b of BLOCKS) if (b.drop) ok(b.drop);
});
test('바람이 멎으면 고름바퀴가 모아 둔 힘으로 돌리고, 다 쓰면 멈춘다', () => {
  const { world, put, run } = setup(); put('windmill', 50, 50); const f = put('flywheel', 51, 50), l = put('spinlamp', 52, 50), off = put('windmill', 60, 60), l2 = put('spinlamp', 61, 60);
  run(25); assert.ok(l.rpm && l.on && l2.on); assert.ok(f.charge > 0.99); assert.ok((world.lightAt(52, 31, 51) & 15) > 10);
  world.wind = 0; run(40); assert.ok(l.rpm, '고름바퀴가 돌린다'); assert.equal(l2.rpm, 0); assert.equal(off.rpm, 0); assert.ok(!l2.on);
  run(200); assert.equal(l.rpm, 0); assert.equal(f.charge, 0); world.wind = 1; run(1); assert.ok(l.rpm);
});
