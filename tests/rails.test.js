import test from 'node:test';
import assert from 'node:assert/strict';
import { World } from '../src/world/world.js';
import { Factory, newMachine } from '../src/machines/logistics.js';
import { newCart, cartCount } from '../src/machines/rails.js';

const setup = () => { const w = new World(1), log = {}, f = new Factory({ world: w, emit: e => { log[e] = (log[e] || 0) + 1; }, spill() {}, shoot() {} }); const put = (t, x, z, o = {}) => w.addEntity(Object.assign(newMachine(t, x, o.y ?? 30, z, o.d ?? 0, o.axis ?? 0), o)); return { w, log, put, run: (s, each) => { for (let i = 0; i < s * 30; i++) { f.update(1 / 30); each?.(); } } }; };
const ring = (put, n = 8) => { const r = []; for (let i = 0; i < n; i++) r.push([50 + i, 50]); for (let i = 1; i < n; i++) r.push([50 + n - 1, 50 + i]); for (let i = n - 2; i >= 0; i--) r.push([50 + i, 50 + n - 1]); for (let i = n - 2; i > 0; i--) r.push([50, 50 + i]); return r.map(([x, z]) => put('rail', x, z)); };
const cart = (e, o = {}) => Object.assign(e.cart = newCart(), { from: e.a, to: e.b, wind: 60 }, o);

test('수레는 고리를 돌고, 길 끝에서는 돌아선다', () => {
  const { put, run } = setup(), r = ring(put); run(0.1); const c = cart(r[2]), seen = new Set(); run(12, () => seen.add(r.findIndex(e => e.cart === c))); assert.equal(seen.size, r.length);
  const s = setup(), l = [0, 1, 2, 3, 4, 5].map(i => s.put('rail', 60 + i, 60)); s.run(0.1); const k = cart(l[2]); const ends = new Set(); s.run(8, () => ends.add(l.findIndex(e => e.cart === k))); assert.ok(ends.has(0) && ends.has(5));
});
test('비탈을 오르내린다', () => {
  const { put, run } = setup(), l = [30, 30, 31, 32, 32, 32].map((y, i) => put('rail', 60 + i, 60, { y })); run(0.1); const c = cart(l[0], { from: 1, to: 0 }); let hi = 0; run(4, () => { hi = Math.max(hi, c.Y || 0); }); assert.ok(hi >= 32, `${hi}`);
});
test('신호가 없으면 선 수레를 들이받고, 신호가 있으면 기다린다', () => {
  const go = sig => { const { put, run, log } = setup(), r = ring(put); if (sig) { put('signal', 52, 49, { d: 4 }); put('signal', 55, 58, { d: 5 }); } run(0.1); const a = cart(r[12]); const b = cart(r[0]); a.slots[0] = { k: 'flour', n: 9 }; let t = 0; run(20, () => { t += 1 / 30; if (t > 1.5 && t < 6) a.wind = a.v = 0; else a.wind = 50; if (!log.crash) b.wind = 50; }); return log.crash || 0; };
  assert.ok(go(false) > 0); assert.equal(go(true), 0);
});
test('승강장이 상자에서 싣고 다른 상자에 내린다', () => {
  const { put, run } = setup(), r = ring(put); const A = put('chest', 53, 47), B = put('chest', 53, 60); A.slots[0] = { k: 'flour', n: 20 }; put('depot', 53, 49, { d: 4 }); A.z; const w1 = put('chest', 53, 48); w1.slots[0] = { k: 'flour', n: 20 }; const D = put('depot', 53, 58, { d: 5, mode: 'out' }), C = put('chest', 53, 59);
  put('sunfire', 52, 49, { fuel: { sunstone: 9 } }); put('sunfire', 52, 58, { fuel: { sunstone: 9 } }); run(0.1); const c = cart(r[1]); run(40); assert.equal(C.slots.reduce((n, s) => n + (s?.n || 0), 0) + cartCount(c), 20); assert.ok(C.slots[0]?.n >= 20, JSON.stringify(C.slots[0])); assert.ok(D && B);
});
