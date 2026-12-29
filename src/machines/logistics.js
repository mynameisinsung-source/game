// 물건의 흐름: 벨트, 가공 기계, 상자. 화면에 의존하지 않는 순수 시뮬레이션.
import { traceLight } from './light.js';
import { MACHINES, DIR } from '../data/machines.js';
import { MILL, SMELT, PRESS, CRUSH, FUEL, ASSEMBLE, ITEMS } from '../data/items.js';
import { BLOCKS, B } from '../data/blocks.js';
import { shapeRails, stepRails, newCart } from './rails.js';
import { solve, sourceRpm, FLY_CAP } from './kinetics.js';

const GAP = 0.25, STACK = 32, CHEST = 18;
const SINGLE = { millstone: MILL, furnace: SMELT, press: PRESS, crusher: CRUSH };
const TIME = { millstone: 3.2, press: 2.6, assembler: 4, drill: 4, furnace: 3.5, crusher: 2.6 }; // 16rpm 기준 초

export function newMachine(type, x, y, z, d, axis) {
  const e = { type, x, y, z, d, axis, rpm: 0, angle: 0 };
  if (type === 'belt' || type === 'lift') e.items = [];
  if (type === 'sorter') Object.assign(e, { held: null, turn: 0, cool: 0, want: null });
  if (type === 'chest') e.slots = Array(CHEST).fill(null);
  if (SINGLE[type] || type === 'assembler' || type === 'drill') Object.assign(e, { inp: {}, out: {}, prog: 0 });
  if (type === 'gripper') Object.assign(e, { held: null, prog: 0, cool: 0 });
  if (type === 'furnace' || type === 'steam_engine' || type === 'sunfire') { e.burn = 0; e.fuel = {}; }
  if (type === 'assembler') e.recipe = 0;
  if (type === 'splitter' || type === 'funnel') { e.held = null; e.turn = 0; e.cool = 0; }
  if (type === 'crank') e.wind = 0;
  if (type === 'turret') e.cool = 0;
  if (type === 'trade_box') e.sold = 0;
  if (type === 'flywheel') Object.assign(e, { charge: 0, keep: 0 });
  if (type === 'winch') e.wind = 0;
  if (type === 'sunpot') e.heat = 0;
  if (type === 'depot') e.mode = 'in';
  if (type === 'sunlamp') { e.burn = 900; e.on = true; e.fuel = {}; }
  return e;
}
const add = (o, k, n = 1) => { o[k] = (o[k] || 0) + n; if (o[k] <= 0) delete o[k]; };
const total = o => { let s = 0; for (const k in o) s += o[k]; return s; };
const front = (world, e, d = e.d) => world.entity(e.x + DIR[d][0], e.y + DIR[d][1], e.z + DIR[d][2]);

export function chestAdd(slots, k, n = 1) {
  const max = ITEMS[k].max;
  for (const s of slots) if (s && s.k === k && s.n < max) { const m = Math.min(n, max - s.n); s.n += m; n -= m; if (!n) return 0; }
  for (let i = 0; i < slots.length && n; i++) if (!slots[i]) { const m = Math.min(n, max); slots[i] = { k, n: m }; n -= m; }
  return n;
}
// 이 기계가 물건 k를 받을 수 있는가 (받으면 넣고 true). dir: 물건이 움직이는 방향
export function accept(ctx, e, k, dir, dry = false) {
  if (!e) return false;
  switch (e.type) {
    case 'belt': {
      if (dir === (e.d ^ 1)) return false;
      const p = dir === e.d ? 0 : 0.5;
      if (e.items.some(i => Math.abs(i.p - p) < GAP)) return false;
      if (!dry) { e.items.push({ k, p, s: dir === e.d ? 0 : side(dir, e.d) }); e.items.sort((a, b) => b.p - a.p); }
      return true;
    }
    case 'lift': { // 옆이나 아래에서 받는다
      if (dir === (e.d ^ 1) && front(ctx.world, e, 2)?.type !== 'lift') return false;
      const p = dir === 2 ? 0 : 0.4; if (e.items.some(i => Math.abs(i.p - p) < GAP)) return false;
      if (!dry) { e.items.push({ k, p, s: 0 }); e.items.sort((a, b) => b.p - a.p); } return true;
    }
    case 'chest': {
      if (dry) return e.slots.some(s => !s || (s.k === k && s.n < ITEMS[k].max));
      const ok = chestAdd(e.slots, k) === 0; if (ok) ctx.emit('stored', { k, e }); return ok;
    }
    case 'trade_box': if (ITEMS[k].bound || !ITEMS[k].price) return false; if (!dry) { e.sold++; ctx.emit('sold', { k, e }); } return true;
    case 'sorter': case 'splitter': if (e.held) return false; if (!dry) { e.held = k; e.cool = 0.15; } return true;
    case 'steam_engine': case 'sunfire': case 'sunlamp': if (k !== 'sunstone' || (e.fuel[k] || 0) >= (e.type === 'steam_engine' ? STACK : 16)) return false; if (!dry) add(e.fuel, k); return true;
    case 'furnace': if (k === 'sunstone') { if ((e.fuel[k] || 0) >= STACK) return false; if (!dry) add(e.fuel, k); return true; } // fallthrough
    case 'millstone': case 'press': case 'crusher': if (!SINGLE[e.type][k] || (e.inp[k] || 0) >= STACK) return false; if (!dry) add(e.inp, k); return true;
    case 'assembler': { const need = ASSEMBLE[e.recipe].need[k]; if (!need || (e.inp[k] || 0) >= need * 4) return false; if (!dry) add(e.inp, k); return true; }
  }
  return false;
}
// 옆에서 들어온 물건이 어느 쪽에서 왔는지 (-1/1), 화면에서 미끄러져 들어오는 연출용
function side(dir, d) { const [ax, , az] = DIR[dir], [bx, , bz] = DIR[d]; return Math.sign(ax * -bz + az * bx) || 1; }

export function pull(e) { // 깔때기가 뒤쪽 기계에서 하나 꺼낸다
  if (e.type === 'chest') { for (let i = 0; i < e.slots.length; i++) { const s = e.slots[i]; if (s && !ITEMS[s.k].bound) { const k = s.k; if (--s.n <= 0) e.slots[i] = null; return k; } } }
  else if (e.out) { const k = Object.keys(e.out)[0]; if (k) { add(e.out, k, -1); return k; } }
  return null;
}
function eject(ctx, e, d) { const k = Object.keys(e.out)[0]; if (k && accept(ctx, front(ctx.world, e, d), k, d)) add(e.out, k, -1); }

function drillTarget(e) { return [e.x + DIR[e.d][0], e.y + DIR[e.d][1], e.z + DIR[e.d][2]]; }

export class Factory {
  constructor(ctx) { this.ctx = ctx; this.version = -1; this.nets = []; this.bonus = 1; this.key = ''; this.t = 0; }
  update(dt) {
    const { world } = this.ctx; this.t += dt;
    if ((this.lt = (this.lt || 0) - dt) <= 0 || world.version !== this.version) { this.lt = 0.4; if (traceLight(world)) for (const e of world.entities.values()) if (e.type === 'lightlock' && e.on && !e.told) { e.told = true; this.ctx.emit('lit', { k: 'lightlock', e }); } }
    let key = '';
    for (const e of world.entities.values()) if (MACHINES[e.type].source) {
      if (e.wind > 0) e.wind = Math.max(0, e.wind - dt);
      if (e.type === 'steam_engine') { if (e.burn > 0) e.burn -= dt; if (e.burn <= 0 && e.fuel.sunstone) { add(e.fuel, 'sunstone', -1); e.burn = 24; } }
      if (e.type === 'sunfire') { if (e.burn > 0) e.burn -= dt; if (e.burn <= 0 && e.fuel.sunstone) { add(e.fuel, 'sunstone', -1); e.burn = 45; } }
      key += sourceRpm(world, e) + (e.heat || '') + ',';
    } else if (e.type === 'flywheel') key += e.charge > 0 ? 'f' : '-'; else if (e.type === 'winch') { if (e.wind > 0) e.wind = Math.max(0, e.wind - dt); e.rpm = e.wind > 0 ? 12 : 0; }
    this.lamp = false;
    if (world.version !== this.version || key !== this.key) { this.version = world.version; this.key = key; this.nets = solve(world); this.rails = shapeRails(world); this.ctx.emit('power', {}); }
    for (const e of world.entities.values()) { e.angle = (e.angle + (e.rpm || 0) * dt * Math.PI / 30) % (Math.PI * 48); this.step(e, dt); }
    if (this.rails?.length) stepRails(this.ctx, this.rails, dt * Math.min(1.4, this.bonus), { pull, accept, chestAdd });
  }
  // 분쇄기가 앞의 엉킨 고철을 가까운 것부터 씹어 길을 낸다 (폭 3, 높이 3, 깊이 6)
  chew(e, dt, sp) {
    const { ctx } = this, w = ctx.world; if ((e.look = (e.look || 0) - dt) <= 0 || !e.prey) {
      if (e.look > 0) return false; e.look = 0.5; e.prey = null; const [a, , c] = DIR[e.d]; let bd = 99;
      for (let k = 1; k <= 6; k++) for (let s = -1; s <= 1; s++) for (let y = 0; y < 3; y++) { const p = [e.x + a * k + c * s, e.y + y, e.z + c * k + a * s], d = k * 4 + Math.abs(s) + y; if (d < bd && w.get(...p) === B.junk) { bd = d; e.prey = p; } }
    }
    if (!e.prey) { e.chew = 0; return false; } e.busy = true; e.chew = (e.chew || 0) + dt * sp / 0.55; if (e.chew < 1) return true; e.chew = 0; const p = e.prey; e.prey = null; e.look = 0; if (w.get(...p) !== B.junk) return true;
    w.set(...p, 0); ctx.emit('crunch', { x: p[0], y: p[1], z: p[2], e }); if ((p[0] + p[1] + p[2]) % 3 === 0 && total(e.out) < STACK) add(e.out, 'scrap'); return true;
  }
  step(e, dt) {
    const { ctx } = this, { world } = ctx, sp = Math.abs(e.rpm || 0) / 16 * this.bonus;
    e.busy = false;
    switch (e.type) {
      case 'belt': {
        if (!sp || !e.items.length) return;
        const v = dt * 1.1 * Math.min(sp, 6);
        let lim = Infinity;
        for (let i = 0; i < e.items.length; i++) {
          const it = e.items[i]; it.s *= Math.max(0, 1 - dt * 6);
          it.p = Math.min(it.p + v, Math.max(it.p, Math.min(1, lim - GAP)));
          if (it.p >= 1) {
            const n = front(world, e);
            if (n ? accept(ctx, n, it.k, e.d) : false) { e.items.splice(i--, 1); ctx.emit('belted', { k: it.k, e }); continue; }
            if (!n && !BLOCKS[world.get(e.x + DIR[e.d][0], e.y, e.z + DIR[e.d][2])].solid) { e.items.splice(i--, 1); ctx.spill(it.k, 1, e.x + 0.5 + DIR[e.d][0] * 0.8, e.y + 0.6, e.z + 0.5 + DIR[e.d][2] * 0.8); continue; }
          }
          lim = it.p;
        }
        return;
      }
      case 'lift': {
        if (!sp || !e.items.length) return;
        const up = front(world, e, 2), top = up?.type !== 'lift', d = top ? e.d : 2, n = top ? front(world, e) : up; let lim = Infinity;
        for (let i = 0; i < e.items.length; i++) {
          const it = e.items[i]; it.p = Math.min(it.p + dt * 1.1 * Math.min(sp, 6), Math.max(it.p, Math.min(1, lim - GAP)));
          if (it.p >= 1 && n && accept(ctx, n, it.k, d)) { e.items.splice(i--, 1); continue; }
          if (it.p >= 1 && top && !n && !BLOCKS[world.get(e.x + DIR[e.d][0], e.y, e.z + DIR[e.d][2])].solid) { e.items.splice(i--, 1); ctx.spill(it.k, 1, e.x + 0.5 + DIR[e.d][0] * 0.8, e.y + 0.6, e.z + 0.5 + DIR[e.d][2] * 0.8); continue; }
          lim = it.p;
        }
        return;
      }
      case 'sorter': {
        e.cool -= dt; if (!e.held || e.cool > 0) return;
        const sides = e.d < 2 ? [4, 5] : [0, 1], outs = !e.want || e.held === e.want ? [e.d] : e.turn ? sides : [...sides].reverse();
        for (const d of outs) if (accept(ctx, front(world, e, d), e.held, d)) { e.held = null; e.turn ^= 1; return; }
        return;
      }
      case 'funnel': {
        e.cool -= dt;
        if (!e.held && e.cool <= 0) { const b = front(world, e, e.d ^ 1); if (b) { e.held = pull(b); e.cool = 0.4; } }
        if (e.held && accept(ctx, front(world, e), e.held, e.d)) e.held = null;
        return;
      }
      case 'splitter': {
        e.cool -= dt; if (!e.held || e.cool > 0) return;
        const outs = [e.d, e.d < 2 ? 4 : 0, e.d < 2 ? 5 : 1];
        for (let i = 0; i < 3; i++) { const d = outs[(e.turn + i) % 3]; if (accept(ctx, front(world, e, d), e.held, d)) { e.held = null; e.turn = (e.turn + i + 1) % 3; return; } }
        return;
      }
      case 'crusher': if (sp && this.chew(e, dt, sp)) return; // fallthrough
      case 'millstone': case 'press': case 'furnace': {
        eject(ctx, e, e.type === 'crusher' ? e.d ^ 1 : e.d);
        const k = Object.keys(e.inp)[0], rec = SINGLE[e.type][k];
        let rate = sp;
        if (e.type === 'furnace') {
          rate = 1;
          if (e.burn <= 0 && k && total(e.out) < STACK) for (const f in e.fuel) { add(e.fuel, f, -1); e.burn += FUEL[f]; break; }
          if (e.burn <= 0) rate = 0;
        }
        if (!k || !rate || total(e.out) >= (e.type === 'crusher' ? 128 : STACK)) return;
        e.busy = true; e.prog += dt * rate / TIME[e.type];
        if (e.prog >= 1) { e.prog = 0; if (e.type === 'furnace') e.burn = Math.max(0, e.burn - 1); add(e.inp, k, -1); add(e.out, rec[0], rec[1]); ctx.emit('made', { k: rec[0], n: rec[1], e }); if (e.type === 'crusher') ctx.emit('crushed', { k, e }); }
        return;
      }
      case 'assembler': {
        eject(ctx, e, e.d);
        const r = ASSEMBLE[e.recipe];
        for (const k in r.need) if ((e.inp[k] || 0) < r.need[k]) return;
        if (!sp || total(e.out) >= STACK) return;
        e.busy = true; e.prog += dt * sp / TIME.assembler;
        if (e.prog >= 1) { e.prog = 0; for (const k in r.need) add(e.inp, k, -r.need[k]); add(e.out, r.out, r.n); ctx.emit('made', { k: r.out, n: r.n, e }); }
        return;
      }
      case 'drill': {
        eject(ctx, e, e.d ^ 1);
        const [x, y, z] = drillTarget(e), b = BLOCKS[world.get(x, y, z)];
        if (!sp || !b.solid || b.kind === 'entity' || !isFinite(b.hard) || total(e.out) >= STACK) { e.prog = 0; return; }
        e.busy = true; e.prog += dt * sp / (b.vein ? TIME.drill : 1 + b.hard);
        if (e.prog >= 1) { e.prog = 0; if (b.drop) { add(e.out, b.drop); ctx.emit('drilled', { k: b.drop, n: 1, e }); } if (!b.vein) world.set(x, y, z, B.air); }
        return;
      }
      case 'gripper': { // 뒤에서 집어 앞에 놓는다. 한 칸 건너까지 닿는다
        if (!sp) return; const reach = d => { for (const n of [1, 2]) { const o = world.entity(e.x + DIR[d][0] * n, e.y, e.z + DIR[d][2] * n); if (o && o.type !== 'shaft' && o.type !== 'gearbox') return o; } return null; };
        if (e.prog > 0) { e.busy = true; e.prog = Math.min(1, e.prog + dt * sp / 0.9); if (e.prog < 1) return; const o = reach(e.d); if (o ? accept(ctx, o, e.held, e.d) : !BLOCKS[world.get(e.x + DIR[e.d][0], e.y, e.z + DIR[e.d][2])].solid && (ctx.spill(e.held, 1, e.x + 0.5 + DIR[e.d][0] * 1.4, e.y + 0.6, e.z + 0.5 + DIR[e.d][2] * 1.4), true)) { e.held = null; e.prog = 0; e.cool = 0.5; } return; }
        if ((e.cool -= dt * sp) > 0) return; e.cool = 0.25; const b = reach(e.d ^ 1), f = reach(e.d); let k = null;
        const want = q => !f || accept(ctx, f, q, e.d, true);
        if (b) { if (b.type === 'belt') { const i = b.items.findLastIndex(q => want(q.k)); if (i >= 0) k = b.items.splice(i, 1)[0].k; } else if (b.type === 'chest') { const i = b.slots.findIndex(s => s && !ITEMS[s.k].bound && want(s.k)); if (i >= 0) { k = b.slots[i].k; if (--b.slots[i].n <= 0) b.slots[i] = null; } } else if (b.out) { k = Object.keys(b.out).find(want); if (k) add(b.out, k, -1); } }
        k ||= ctx.grab?.(e.x + 0.5 - DIR[e.d][0] * 1.5, e.y + 0.5, e.z + 0.5 - DIR[e.d][2] * 1.5, 1.3, want); if (k) { e.held = k; e.prog = 0.01; } return;
      }
      case 'flywheel': { // 도는 동안 채우고, 다른 동력이 없으면 쓴다
        if (!e.net || !e.rpm) return; if (e.net.coast) { e.charge = Math.max(0, e.charge - dt / 70 * Math.max(0.35, e.net.load / (FLY_CAP * e.net.wheels))); return; }
        e.keep = Math.abs(e.rpm); e.borrow = e.net.borrow; e.charge = Math.min(1, e.charge + dt / 22); return;
      }
      case 'spinlamp': { const on = !!e.rpm; if (on !== !!e.on && !this.lamp) { this.lamp = true; e.on = on; world.setGlow(e.x, e.y, e.z, on ? 15 : 0); } return; } // 빛 계산이 무거워 한 번에 하나씩
      case 'sunlamp': { e.burn = Math.max(0, e.burn - dt); if (!e.burn && e.fuel.sunstone) { add(e.fuel, 'sunstone', -1); e.burn = 300; } const on = e.burn > 0; e.rpm = 0; if (on !== !!e.on && !this.lamp) { this.lamp = true; e.on = on; world.setGlow(e.x, e.y, e.z, on ? 15 : 0); } return; }
      case 'turret': if (sp) { e.cool -= dt * sp; if (e.cool <= 0 && ctx.shoot(e)) e.cool = 1.4; } return;
    }
  }
}
// 저장용으로 계산값을 뺀 사본
export const packMachine = ({ own, got, beam, len, lit, cast, net, busy, rpm, light, prey, look, chew, up, red, cart, show, ...e }) => (cart ? { ...e, cart: (({ mat, light, rider, load, ...c }) => c)(cart) } : e);
// 기계를 떼어 낼 때 나오는 물건들
export function contents(e) {
  const r = {};
  for (const i of e.items || []) add(r, i.k);
  for (const s of e.slots || []) if (s) add(r, s.k, s.n);
  for (const o of [e.inp, e.out, e.fuel]) for (const k in o || {}) add(r, k, o[k]);
  if (e.held) add(r, e.held);
  if (e.cart) { add(r, 'cart'); for (const s of e.cart.slots) if (s) add(r, s.k, s.n); }
  return r;
}
