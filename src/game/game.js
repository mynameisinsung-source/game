// 게임 규칙: 캐기·놓기·싸우기·퀘스트·저장. 화면 표시는 ui.js, 그리기는 main.js가 맡는다.
import { World, idx, W, SOLID } from '../world/world.js';
import { REGIONS, airColumns, blow, streaks, ropeLinks, ride, rideStep, flicker, flickering, catchUp } from './region.js';
import { BLOCKS, B } from '../data/blocks.js';
import { ITEMS } from '../data/items.js';
import { MACHINES, DIR } from '../data/machines.js';
import { know, sellBells, bellCount, giveBack, unmelt, buyBack, dusk, earnedWind } from './bells.js';
import { QUESTS, GOALS, SCENES, NPCS, HINTS, UPGRADE } from '../data/story.js';
import { BARKS } from '../data/act1.js';
import { Factory, newMachine, contents, accept, packMachine } from '../machines/logistics.js';
import { isKinetic } from '../machines/kinetics.js';
import { useMachine, noonStep, freeAll, openTower } from './noon.js';
import { useSalt, saltStep, saltNoise, spot, lightGates } from './salt.js';
import { useAxle, axleStep, seatTalk, holds, earned } from './axle.js';
import { Inventory } from './inventory.js';
import { Player, xpFor } from './player.js';
import { Mobs } from './mobs.js';
import { blockHeight, hits } from './physics.js';
import { sfx, mood, ambience } from '../ui/audio.js';

const KEY = 'gears.save.v1', DAY = 1080;
export const HAS_UI = { chest: 1, furnace: 1, millstone: 1, press: 1, assembler: 1, drill: 1, steam_engine: 1, trade_box: 1, sorter: 1, signpost: 1, lockbox: 1, crusher: 1, sunfire: 1, bellframe: 1, depot: 1, sunlamp: 1 };
export const readSave = () => { try { return JSON.parse(localStorage.getItem(KEY)); } catch { return null; } };
export const clearSave = () => { try { localStorage.removeItem(KEY); } catch { /* 저장소를 못 쓰는 환경 */ } };

const near_ = (g, x, y, z) => !BLOCKS[g.world.get(x, y, z)].solid && !!SOLID[g.world.get(x, y - 1, z)] && !(g.world.entity(x, y - 1, z)?.type === 'rail'); // 레일은 단단한 바닥에만 놓인다
export class Game {
  constructor({ scene, sky, particles }) { Object.assign(this, { scene, sky, particles, listeners: {}, drops: [], dropId: 0, time: 0, clock: 0.36, shake: 0, stop: 0, slow: 0, combo: 0, comboT: 0, flags: {}, qi: 0, prog: [], growing: [], rot: 0, mining: null, cool: 0, swing: 0, barkT: {}, done: false, stats: { made: 0, sold: 0 }, order: null, tally: {}, region: 'mul', away: {}, columns: [], ropes: [] }); }
  // 감김 눈금: 태엽이 얼마나 남았는지
  get wound() { const f = this.flags; if (f.healed) return 12; if (f.salt) return 10.5; if (f.freed) return 10.75; const i = QUESTS.findIndex(q => q.id === 'heap'); return f.soe ? 11.25 : this.qi >= i ? 11 : this.qi > QUESTS.findIndex(q => q.id === 'boss') ? 11.5 : 12; }
  on(e, f) { (this.listeners[e] ||= []).push(f); }
  emit(e, d) { this.track(e, d); if (this.quiet) return; for (const f of this.listeners[e] || []) f(d); }
  toast(t, c) { this.emit('toast', { t, c }); }
  dist(o) { return Math.hypot(o.x - this.player.x, o.y - this.player.y, o.z - this.player.z); }
  get quest() { return QUESTS[this.qi]; }
  get places() { return REGIONS[this.region].places; }
  place_(at) { if (this.region === 'salt') { const s = spot(this, at); if (s) return s; } const P = this.places; if (at === 'field') return { x: 89, z: 110, name: '밀밭' }; const n = this.mobs.npcs.find(n => n.id === at); return n ? { x: n.hx, z: n.hz, y: n.air ? undefined : n.y, name: n.name } : P[at] || P.veins.find(v => v.b === at); }
  // 지금 할 일이 있는 곳. 다른 지역의 일이면 길목을 가리킨다
  get goalPos() { const q = this.quest; if (this.done || !q) return null; if ((q.region || 'mul') !== this.region || q.at === 'gate') { const s = this.sign; return s && { x: s.x + 0.5, y: s.y, z: s.z + 0.5, name: '길목 이정표' }; } const at = q.goals.find((o, i) => this.prog[i] < o.n)?.at || q.at; return at ? this.place_(at) : null; }

  start(save, progress) {
    this.inv = new Inventory(); this.player = new Player(this); this.mobs = new Mobs(this); const p = this.player; this.region = save?.region || 'mul'; this.away = save?.away || {};
    if (save) {
      Object.assign(p, save.player); this.inv.slots = save.slots; this.inv.equip = save.equip; this.inv.sel = save.sel; Object.assign(this, { clock: save.clock, qi: save.qi, prog: save.prog, flags: save.flags, done: save.done, stats: save.stats, order: save.order, tally: save.tally || {}, time: save.time || 0 });
      if (this.done && this.quest) { this.done = false; this.fresh = true; } // 새 이야기가 더해지기 전에 끝까지 한 저장
      if (this.quest && this.prog.length !== this.quest.goals.length) this.prog = this.quest.goals.map((_, i) => this.prog[i] || 0);
    } else { this.inv.add('wrench'); this.inv.add('bread', 2); this.prog = this.quest.goals.map(() => 0); }
    this.build(save, progress); if (!save) { const s = this.places.spawn; Object.assign(p, { x: s.x + 0.5, z: s.z + 0.2, y: this.world.top(s.x, s.z) + 1.01, yaw: Math.PI / 2 }); }
    bellCount(this); this.mobs.init(); if (this.flags.pal) Object.assign(this.mobs.pal, { x: p.x, y: p.y + 0.2, z: p.z + 1 }); this.factory.update(0.001);
  }
  freeAll() { freeAll(this); } openTower() { openTower(this); }
  sellBells() { return sellBells(this); } giveBack() { return giveBack(this); } unmelt() { return unmelt(this); } buyBack() { return buyBack(this); }
  // 지역 하나를 만든다. part는 저장된 지역 조각 (없으면 새로)
  build(part, progress) {
    const D = REGIONS[this.region], w = this.world = new World(part?.seed ?? ((Math.random() * 1e9) | 0)); w.gen = part ? part.gen || 1 : D.gen; D.make(w, progress); this.growing = part?.growing || []; this.drops = []; this.mining = null;
    this.factory = new Factory({ world: w, emit: (e, d) => this.emit(e, d), spill: (k, n, x, y, z) => { if (this.drops.length < 400) this.drop(k, n, x, y, z, 0); }, shoot: e => !this.quiet && this.turret(e), grab: (x, y, z, r, want) => { const i = this.drops.findIndex(d => d.t > 0.3 && Math.abs(d.x - x) < r && Math.abs(d.z - z) < r && Math.abs(d.y - y) < 1.2 && !ITEMS[d.k].bound && want(d.k)); if (i < 0) return null; const d = this.drops[i]; if (--d.n <= 0) this.drops.splice(i, 1); return d.k; } });
    if (part) {
      for (const [i, id] of part.edits) { w.blocks[i] = id; w.edits.set(i, id); }
      for (const e of part.machines) { const i = idx(e.x, e.y, e.z); w.entities.set(i, e); w.blocks[i] = B.entity; if (e.on) w.glow.set(i, 15); } w.version++; w.lightAll();
      this.growing.forEach(g => { if (typeof g.t !== 'number') g.t = 5; });
    } else {
      if (this.region === 'mul') this.addMachine('millstone', 114, 22, 94, 1); for (const t of w.towers) { const c = this.addMachine('chest', t.x, t.y, t.z, 0); this.loot(Math.hypot(t.x - 96, t.z - 96) < 45).forEach(([k, n], i) => (c.slots[i * 2] = { k, n })); }
    }
    for (const [type, x, y0, z, d] of D.fixed) { if (type === 'chained' && this.flags.freed) continue; if ([...w.entities.values()].some(e => e.type === type && (y0 ? e.x === x && e.z === z && e.y === y0 : 1))) continue; let y = y0 || w.top(x, z) + 1; this.addMachine(type, x, y, z, d).fixed = true; }
    if (this.region === 'salt') lightGates(this, false); this.sign = [...w.entities.values()].find(e => e.type === 'signpost'); this.columns = []; this.ropes = []; this.flick = null; w.wind = 1;
  }
  packRegion() { const w = this.world; return { gen: w.gen, seed: w.seed, edits: [...w.edits], machines: [...w.entities.values()].map(({ mat, light, ...e }) => packMachine(e)), growing: this.growing, left: Math.round(this.time) }; }
  // 길목을 지나 다른 지역으로 간다. 떠나 있던 만큼 그곳의 공장은 돌아가 있다
  travel(to, progress) {
    if (to === this.region || !REGIONS[to] || this.player.dead) return null; this.away[this.region] = this.packRegion(); const part = this.away[to]; delete this.away[to]; this.region = to; this.mobs.clear(); this.build(part, progress);
    const p = this.player, s = this.sign, D = [[1, 0], [-1, 0], [0, 0], [0, 0], [0, 1], [0, -1]][s.d], x = s.x + D[0] * 2, z = s.z + D[1] * 2; Object.assign(p, { x: x + 0.5, z: z + 0.5, y: this.world.top(x, z) + 1.01, vx: 0, vy: 0, vz: 0, ride: null, yaw: Math.atan2(D[0], D[1]) || 0, pitch: 0 }); this.ray = null;
    this.mobs.init(); if (this.flags.pal) Object.assign(this.mobs.pal, { x: p.x, y: p.y + 0.2, z: p.z + 1 }); this.factory.update(0.001); if (REGIONS[to].dusk) this.clock = REGIONS[to].dusk; if (!flickering(this) && !REGIONS[to].dusk && (this.clock > 0.75 || this.clock < 0.27)) this.clock = 0.3;
    const got = part ? catchUp(this, Math.min(600, this.time - part.left)) : null; this.emit('travel', { k: to }); this.emit('region', { to }); this.toast(REGIONS[to].name, 'done'); if (got?.made > 0 || got?.coin > 0) this.toast(`떠나 있는 동안 기계가 물건 ${got.made}개를 만들었다${got.coin ? `. 동전 ${got.coin}닢을 벌었다` : ''}`); this.save(); return got;
  }
  save() {
    const p = this.player, w = this.world; if (!w || p.dead) return false;
    const data = { v: 1, region: this.region, away: this.away, ...this.packRegion(), slots: this.inv.slots, equip: this.inv.equip, sel: this.inv.sel, clock: this.clock, qi: this.qi, prog: this.prog, flags: this.flags, done: this.done, stats: this.stats, order: this.order, tally: this.tally, time: Math.round(this.time),
      player: { x: p.x, y: p.y, z: p.z, yaw: p.yaw, pitch: p.pitch, level: p.level, xp: p.xp, points: p.points, stats: p.stats, hp: p.hp, st: p.st, coin: p.coin, ammo: p.ammo } };
    try { localStorage.setItem(KEY, JSON.stringify(data)); return true; } catch { if (!this.warned) { this.warned = 1; this.toast('이 화면에서는 진행이 저장되지 않습니다', 'bad'); } return false; }
  }
  addMachine(type, x, y, z, d) { const m = MACHINES[type]; return this.world.addEntity(newMachine(type, x, y, z, d, m.place === 'axis' ? d >> 1 : undefined)); }

  // ---- 물건
  // 옛 창고: 섬 곳곳의 낡은 탑에 놓인 상자
  loot(near) { const r = Math.random, pick = (a, n) => { const o = []; for (let i = 0; i < n; i++) o.push(a[(r() * a.length) | 0]); return o; }; return pick([['copper_ingot', 6], ['iron_ingot', 4], ['zinc_ingot', 4], ['sunstone', 8], ['bread', 3], ['potion', 2], ['cracked_bell', 1], ['cog', 6], ['belt', 8], ['copper_plate', 4], ...(near ? [] : [['brass_plate', 3], ['precision', 1], ['potion', 4], ['cracked_bell', 3]])], near ? 3 : 5); }
  drop(k, n, x, y, z, delay = 0.5) { if (n > 0) this.drops.push({ id: this.dropId++, k, n, x, y, z, vx: (Math.random() - 0.5) * 2, vy: 2.5, vz: (Math.random() - 0.5) * 2, r: 0.12, h: 0.25, bounce: true, t: -delay }); }
  give(k, n = 1) { const left = this.inv.add(k, n); if (n - left) this.emit('collect', { k, n: n - left }); if (left) this.drop(k, left, this.player.x, this.player.y + 1, this.player.z, 2); this.emit('inv', {}); }
  addCoin(n) { this.player.coin += n; if (n > 0) sfx('coin'); this.emit('coin', { n }); }
  gainXp(n) { const p = this.player; p.xp += n; this.emit('xp', { n }); while (p.xp >= xpFor(p.level)) { p.xp -= xpFor(p.level); p.level++; p.points++; p.hp = p.maxHp; p.st = p.maxSt; sfx('level'); this.particles.burst(p.x, p.y + 1, p.z, 40, ['#ffd35c', '#7fe3d2', '#fff6d8'], 6, { glow: 1, g: 3 }); this.toast(`레벨 ${p.level}! 성장 점수를 얻었습니다`, 'level'); this.emit('level', {}); } }
  updateDrops(dt) {
    const p = this.player, w = this.world, mag = this.flags.pal ? 3.8 : 2.7;
    this.drops = this.drops.filter(d => {
      d.t += dt; if (d.t > 240) return false; const dx = p.x - d.x, dy = p.y + 0.7 - d.y, dz = p.z - d.z, l = Math.hypot(dx, dy, dz);
      if (d.t > 0 && !p.dead && l < mag) { d.x += dx / l * dt * 9; d.y += dy / l * dt * 9; d.z += dz / l * dt * 9; if (l < 0.75) { const left = this.inv.add(d.k, d.n); if (left < d.n) { sfx('pick'); this.emit('collect', { k: d.k, n: d.n - left }); this.emit('inv', {}); } d.n = left; if (left) d.t = -2; return left > 0; } return true; }
      const wet = BLOCKS[w.get(Math.floor(d.x), Math.floor(d.y + 0.2), Math.floor(d.z))].kind === 'water'; d.vy -= (wet ? -3 : 16) * dt; if (wet) d.vy = Math.min(d.vy * 0.95, 0.6); d.vx *= 1 - dt * 3; d.vz *= 1 - dt * 3;
      const o = d.y; d.y += d.vy * dt; const bx = Math.floor(d.x), bz = Math.floor(d.z), by = Math.floor(d.y), h = blockHeight(w, bx, by, bz);
      if (h && d.y < by + h) { d.y = Math.max(by + h, Math.min(o, by + h)); d.vy = 0; const e = w.entity(bx, by, bz); if (e && (e.type === 'belt' || e.type === 'trade_box') && d.t > 0 && accept(this.factory.ctx, e, d.k, e.d)) return --d.n > 0; }
      const nx = d.x + d.vx * dt, nz = d.z + d.vz * dt; if (!blockHeight(w, Math.floor(nx), Math.floor(d.y + 0.05), Math.floor(nz))) { d.x = nx; d.z = nz; } return true;
    });
  }

  // ---- 시선
  eyePos() { const p = this.player; return { x: p.x, y: p.y + (this.input?.sneak ? 1.42 : p.eye), z: p.z }; }
  look() { return this.ray || { o: this.eyePos(), v: { x: 0, y: 0, z: 1 } }; } // main이 카메라에 맞춰 ray를 채운다
  target(max = 5) {
    const { o, v } = this.look(), wheel = this.inv.item?.machine === 'waterwheel', hit = this.world.raycast(o, v, max, wheel ? (id, x, y, z) => id && !(BLOCKS[id].kind === 'water' && this.world.get(x, y + 1, z) === id) : undefined), who = this.mobs.pick(o, v, Math.min(max, hit ? hit.t : max)); return { hit, who };
  }
  // ---- 왼쪽 단추: 공격과 캐기
  primary(dt, fresh) {
    const p = this.player; if (p.dead) return; const it = this.inv.item, reach = it?.reach || 3.4;
    if (it?.gun) { if (this.cool <= 0) this.fire(it); return; }
    const { hit, who } = this.target(5);
    if (who?.type === 'mob' && who.t < reach || (fresh && !hit) || (fresh && it?.sword)) { if (this.cool <= 0) this.strike(it, reach); this.mining = null; return; }
    if (!hit) { this.mining = null; if (this.swing <= 0 && fresh) this.swing = 1; return; }
    this.mine(hit, dt, it);
  }
  strike(it, reach) {
    this.combo = this.time - this.comboT < 1.1 ? (this.combo + 1) % 3 : 0; this.comboT = this.time; const heavy = this.combo === 2; // 세 번째 공격은 크고 세다
    this.cool = heavy ? 0.62 : it?.sword ? 0.42 : 0.5; this.swing = 1; sfx('swing'); const p = this.player, edge = p.edge > 0, { v } = this.look(); let n = 0; if (heavy) reach += 0.4;
    for (const m of this.mobs.list) {
      if (m.dead) continue; const dx = m.x - p.x, dz = m.z - p.z, dy = m.y + m.h / 2 - p.y - 1.2, d = Math.hypot(dx, dz); if (d - m.r > reach || Math.abs(dy) > 2 + m.h / 2) continue; const dot = (dx * v.x + dz * v.z) / ((d || 1) * (Math.hypot(v.x, v.z) || 1)); if (dot < (it?.sword ? heavy ? 0.1 : 0.45 : 0.75) && d > 0.8) continue; if (!it?.sword && n) break; n++;
      const crit = edge || Math.random() < 0.1 + p.stats.ear * 0.015, lv = this.inv.held?.lv || 0; this.mobs.damage(m, (it?.dmg || 3) * (1 + lv * 0.14) * p.dmgMul * (crit ? 1.8 : 1) * (heavy ? 1.45 : 1) * (edge ? 1.3 : 1) * (0.9 + Math.random() * 0.2), dx / (d || 1) * (heavy ? 1.7 : 1), dz / (d || 1) * (heavy ? 1.7 : 1), crit);
    }
    if (n) { p.edge = 0; this.stop = heavy || edge ? 0.09 : 0.045; if (heavy) this.shake = Math.max(this.shake, 0.22); this.bark('전투시작', 90); if (!this.flags.rollTip) { this.flags.rollTip = 1; this.toast(this.input?.touch ? '구르기 단추로 공격을 피한다' : '걷는 키를 빠르게 두 번 누르면 굴러서 피한다'); } }
  }
  fire(it) {
    const p = this.player; if (p.ammo <= 0) { if (!this.inv.remove('sunstone', 1)) { this.cool = 0.5; sfx('bad'); this.toast('볕돌이 있어야 쏠 수 있습니다'); return; } p.ammo = 6; this.emit('inv', {}); }
    p.ammo--; this.cool = 0.34; this.swing = 1; const { o, v } = this.look(), e = this.eyePos(), lv = this.inv.held.lv || 0; const h = this.world.raycast(o, v, 40), t = h ? Math.max(3, h.t) : 40; this.mobs.shoot(e.x + v.x * 0.6 - v.z * 0.15, e.y - 0.12 + v.y * 0.6, e.z + v.z * 0.6 + v.x * 0.15, o.x + v.x * t, o.y + v.y * t, o.z + v.z * t, 34, it.dmg * (1 + lv * 0.14) * p.dmgMul, false);
  }
  mine(h, dt, it) {
    const b = BLOCKS[h.id], key = idx(h.x, h.y, h.z); if (!isFinite(b.hard)) { this.mining = null; return; }
    if (this.mining?.key !== key) this.mining = { key, p: 0, x: h.x, y: h.y, z: h.z, tick: 0 };
    let hard = b.hard, sp = 1; if (b.kind === 'entity') { hard = it?.key === 'wrench' ? 0.12 : 0.7; } else if (b.tool && it?.tool === b.tool) sp = it.speed; else if (b.tool === 'pick') sp = 0.32; if (b.vein && it?.tool === 'pick') hard = 5;
    const m = this.mining; m.p += dt * sp * this.player.mineMul / hard; m.tick -= dt; if (m.tick <= 0) { m.tick = 0.24; sfx('dig'); this.swing = 1; if (b.kind !== 'entity') this.particles.burst(h.x + 0.5 + DIR[h.d][0] * 0.5, h.y + 0.5 + DIR[h.d][1] * 0.5, h.z + 0.5 + DIR[h.d][2] * 0.5, 3, this.colors(b), 2); }
    if (m.p < 1) return; this.mining = null;
    if (b.kind === 'entity') { this.breakMachine(this.world.entity(h.x, h.y, h.z)); return; }
    const ok = b.tool !== 'pick' || (it?.tool === 'pick' && it.tier >= b.tier); if (!ok && b.tier > 1) this.toast(`더 좋은 곡괭이가 필요합니다 (${['', '나무', '구리', '쇠'][b.tier]} 이상)`);
    this.harvest(h.x, h.y, h.z, ok);
  }
  colors(b) { return this.palette?.(b) || ['#888']; }
  harvest(x, y, z, ok = true) {
    const w = this.world, b = BLOCKS[w.get(x, y, z)]; sfx('breaks'); this.particles.burst(x + 0.5, y + 0.5, z + 0.5, 12, this.colors(b), 3); this.emit('broke', { k: b.key });
    if (b.vein) { this.drop(b.drop, 2, x + 0.5, y + 1.1, z + 0.5, 0.1); return; }
    if (ok && b.drop) this.drop(b.drop, b.key === 'wheat' || b.key === 'berry_bush' ? 1 + ((Math.random() * 2) | 0) : 1, x + 0.5, y + 0.3, z + 0.5, 0.15);
    if (b.key === 'leaves') { const r = Math.random(); if (r < 0.06) this.drop('stick', 1, x + 0.5, y + 0.3, z + 0.5); else if (r < 0.1) this.drop('berry', 1, x + 0.5, y + 0.3, z + 0.5); }
    if (b.regrow) { w.set(x, y, z, B.sprout); this.growing.push({ x, y, z, id: b.id, t: 50 + Math.random() * 40 }); } else w.set(x, y, z, 0);
    const up = BLOCKS[w.get(x, y + 1, z)]; if (up.kind === 'cross') { if (up.drop && !up.regrow) this.drop(up.drop, 1, x + 0.5, y + 1.2, z + 0.5); w.set(x, y + 1, z, 0); } if (ok) this.gainXp(b.tier ? 1 : 0);
  }
  breakMachine(e, ruined = false) {
    if (!e) return; if (e.fixed && MACHINES[e.type].fixed || e.fixed && e.type === 'mast') { if (!ruined) this.toast('땅에 단단히 박혀 있다'); return; } for (const [k, n] of Object.entries(contents(e))) this.drop(k, n, e.x + 0.5, e.y + 0.6, e.z + 0.5, 0.2); this.world.removeEntity(e); sfx('machine', this.dist(e)); this.particles.burst(e.x + 0.5, e.y + 0.5, e.z + 0.5, 14, ['#a8784a', '#d9a546', '#565e65'], 3.5);
    this.drop(e.type, 1, e.x + 0.5, e.y + 0.5, e.z + 0.5, 0.2); if (ruined) this.toast(`헛돌이가 ${MACHINES[e.type].name}을(를) 떼어 냈습니다!`, 'bad');
  }
  // ---- 오른쪽 단추: 쓰기와 놓기
  secondary(fresh) {
    const p = this.player; if (p.dead) return; const { hit, who } = this.target(5), it = this.inv.item, sneak = this.input?.sneak; if (p.ride?.cart) return;
    if (fresh && who?.type === 'npc') return this.talk(who.who); if (fresh && who?.type === 'pal') return this.pal();
    if (hit && fresh) {
      const e = hit.id === B.entity ? this.world.entity(hit.x, hit.y, hit.z) : null;
      if (e && !sneak) {
        if (useMachine(this, e, it) || useAxle(this, e, it) || useSalt(this, e, it)) return;
        if (it?.key === 'wrench' && !e.fixed) return this.turn(e);
        if (e.type === 'mast') return ride(this, e);
        if (e.type === 'crank' || e.type === 'winch') { this.swing = 1; sfx('machine'); e.wind = Math.min(20, (e.wind || 0) + 6); return; }
        if (HAS_UI[e.type]) { this.emit('open', { e }); return; }
        if ((e.type === 'belt' || e.type === 'splitter') && it && !it.machine && !it.bound) { if (accept(this.factory.ctx, e, it.key, e.d)) { this.inv.take(this.inv.sel, 1); this.swing = 1; sfx('place'); this.emit('inv', {}); } return; }
      }
      const b = BLOCKS[hit.id]; if (b.regrow && !sneak) { this.swing = 1; return this.harvest(hit.x, hit.y, hit.z); }
      if (b.key === 'altar') return this.altar();
      if (it?.block || it?.machine) return this.place(hit, it);
    }
    if (it?.food && fresh) this.eat(it); else if (it?.equip && fresh) this.wear(this.inv.sel);
  }
  turn(e) {
    if (MACHINES[e.type].place === 'axis') { e.axis = (e.axis + 1) % 3; e.d = e.axis * 2; } else { const c = e.type === 'drill' ? [0, 4, 1, 5, 3] : e.type === 'fan' ? [2, 0, 4, 1, 5, 3] : [0, 4, 1, 5]; e.d = c[(c.indexOf(e.d) + 1) % c.length]; }
    this.world.version++; this.swing = 1; sfx('ring'); this.particles.burst(e.x + 0.5, e.y + 0.9, e.z + 0.5, 5, ['#ffd35c'], 2, { glow: 1 });
  }
  // 놓일 자리와 방향 계산 (미리보기와 실제 놓기가 같이 쓴다)
  plan(hit, it) {
    const cross = BLOCKS[hit.id].kind === 'cross', o = cross ? [0, 0, 0] : DIR[hit.d], x = hit.x + o[0], y = hit.y + o[1], z = hit.z + o[2], { v } = this.look(), cur = BLOCKS[this.world.get(x, y, z)]; if (y < 1 || y > 62 || x < 1 || z < 1 || x > W - 2 || z > W - 2) return null;
    if (it.machine === 'rail') { const t = near_(this, x, y, z); return { x, y, z, d: 0, ok: t }; } let d = 0; const flat = Math.abs(v.x) > Math.abs(v.z) ? (v.x > 0 ? 0 : 1) : v.z > 0 ? 4 : 5;
    if (it.machine) {
      const near = this.world.entity(hit.x, hit.y, hit.z);
      if (MACHINES[it.machine].place === 'axis') { let a = near && near.axis !== undefined ? near.axis : near && isKinetic(near.type) ? hit.d >> 1 : hit.d < 2 || hit.d > 3 ? hit.d >> 1 : flat >> 1; d = ((a + this.rot) % 3) * 2; }
      else { const c = [0, 4, 1, 5]; d = c[(c.indexOf(near?.type === 'belt' && it.machine === 'belt' && hit.d >> 1 === near.d >> 1 ? near.d : flat) + this.rot) % 4]; if (it.machine === 'drill' && v.y < -0.85) d = 3; if (it.machine === 'fan' && !this.rot) d = v.y < -0.55 ? 2 : v.y > 0.7 ? 3 : d; }
    }
    let ok = !cur.solid && (cur.kind !== 'water' || true); if (it.block && BLOCKS[it.block].kind === 'cross' && (!SOLID[this.world.get(x, y - 1, z)] || cur.kind === 'water')) ok = false;
    if (ok && (it.machine || BLOCKS[it.block].solid)) { const P = this.player, t = it.machine === 'belt' ? 0.5 : 1, over = q => q.x + q.r > x && q.x - q.r < x + 1 && q.z + q.r > z && q.z - q.r < z + 1 && q.y < y + t - 0.01 && q.y + q.h > y; if (over(P) || this.mobs.list.some(m => !m.dead && over(m)) || this.mobs.npcs.some(n => !n.off && over(n))) ok = false; }
    return { x, y, z, d, ok };
  }
  place(hit, it) {
    const s = this.plan(hit, it); if (!s) return; if (!s.ok) return; const w = this.world, was = w.get(s.x, s.y, s.z); this.swing = 1; if (it.machine) { if (was) w.set(s.x, s.y, s.z, 0); this.addMachine(it.machine, s.x, s.y, s.z, s.d); if (BLOCKS[was].kind === 'water') w.edits.set(idx(s.x, s.y, s.z), B.water); sfx('machine'); } else { w.set(s.x, s.y, s.z, it.block); sfx('place'); }
    this.inv.take(this.inv.sel, 1); this.emit('place', { k: it.key }); this.emit('inv', {});
  }
  eat(it) { const p = this.player; if (p.hp >= p.maxHp && p.st >= p.maxSt) return; p.hp = Math.min(p.maxHp, p.hp + (it.food.hp || 0)); p.st = Math.min(p.maxSt, p.st + (it.food.st || 0)); this.inv.take(this.inv.sel, 1); sfx('eat'); this.swing = 1; this.emit('inv', {}); if (it.key === 'bread') this.bark('빵먹기', 120); }
  wear(i) { const s = this.inv.slots[i]; if (!s) return; const slot = ITEMS[s.k].equip; const old = this.inv.equip[slot]; this.inv.equip[slot] = s; this.inv.slots[i] = old; sfx('machine'); this.emit('inv', {}); }
  dropHeld(all = false) { const s = this.inv.held; if (!s) return; if (ITEMS[s.k].bound) { this.toast('맞춤쇠는 손에서 놓을 수 없습니다'); return; } const { v } = this.look(), p = this.player, k = s.k, n = this.inv.take(this.inv.sel, all ? s.n : 1); this.drop(k, n, p.x + v.x * 0.6, p.y + 1.2, p.z + v.z * 0.6, 1.2); Object.assign(this.drops.at(-1), { vx: v.x * 6, vz: v.z * 6, vy: 2 + v.y * 3 }); this.emit('inv', {}); }
  // 울림: 딸깍이 내는 종소리. 둘레의 적을 밀고 멈춘다
  ring() {
    const p = this.player; if (p.dead) return; if (!this.flags.pal) { this.toast('아직 울림을 쓸 수 없습니다'); return; } if (p.ringCd > 0 || p.st < 30) { sfx('bad'); return; }
    p.st -= 30; p.ringCd = 9; if (saltNoise(this)) { sfx('ring'); return; } const R = 6 + p.stats.ear * 0.4, dmg = (10 + p.stats.ear * 5) * p.dmgMul; sfx('ring'); for (let i = 0; i < 60; i++) { const a = i / 60 * 6.283; this.particles.add(p.x + Math.cos(a), p.y + 0.4, p.z + Math.sin(a), { vx: Math.cos(a) * R * 1.8, vz: Math.sin(a) * R * 1.8, g: 0, life: 0.55, size: 0.14, col: i % 3 ? '#7fe3d2' : '#ffd35c', glow: 1 }); }
    for (const m of this.mobs.list) { const dx = m.x - p.x, dz = m.z - p.z, d = Math.hypot(dx, dz); if (m.dead || m.t.passive || d > R || Math.abs(m.y - p.y) > 5) continue; this.mobs.damage(m, dmg, dx / (d || 1), dz / (d || 1)); if (this.flags.echo && !m.t.boss && !m.dead && m.t.bell && m.hp < m.max * 0.6) { this.mobs.hush(m); continue; } if (!m.t.boss) m.stun = (this.flags.lullaby && m.t.bell ? 7 : 2.4) + p.stats.ear * 0.25; }
  }
  turret(e) { const m = this.mobs.nearest(e.x + 0.5, e.y + 0.7, e.z + 0.5, 11); if (!m) { e.aim = undefined; return false; } const x = e.x + 0.5, y = e.y + 0.75, z = e.z + 0.5, dx = m.x - x, dz = m.z - z, dy = m.y + m.h * 0.5 - y, d = Math.hypot(dx, dz) || 1; if (this.world.raycast({ x: x + dx / d * 0.75, y, z: z + dz / d * 0.75 }, { x: dx / d, y: dy / d, z: dz / d }, d - 1.2, (id, a, b, c) => SOLID[id] && !(a === e.x && c === e.z))) return false; const base = { 0: 0, 1: Math.PI, 4: -Math.PI / 2, 5: Math.PI / 2 }[e.d] || 0; e.aim = Math.atan2(-dz, dx) - base; this.mobs.shoot(x + dx / d * 0.75, y, z + dz / d * 0.75, m.x, m.y + m.h * 0.5, m.z, 26, 9 + this.player.stats.frame * 1.5, false); return true; }

  // ---- 사람과 이야기
  scene_(ids, then) { this.talking = true; const list = [ids].flat().filter(Boolean); this.emit('dialog', { steps: list.flatMap(i => typeof i === 'string' ? SCENES[i].steps : [i]).filter(s => holds(this, s.if)), then: () => { this.talking = false; then?.(); } }); }
  say(lines, then) { if (lines?.length) this.emit('dialog', { steps: lines.map(([s, t, art]) => s ? { type: 'line', speaker: s, text: t } : { type: 'action', text: t, art }), then }); else then?.(); }
  talk(n) { sfx('click'); if (seatTalk(this, n)) return; const q = this.quest, extra = q?.talk?.[n.id], gi = q ? q.goals.findIndex(g => g.ev === 'talk' && g.k === n.id) : -1, early = q?.seq && gi > 0 && q.goals.some((g, i) => i < gi && this.prog[i] < g.n), need = q?.needs?.[n.id]; if (n.region && extra && early) { this.emit('npc', { n, line: need?.[1] || n.idle[0] }); return; }
    if (extra && need && !this.flags['heard' + extra]) { if (!this.inv.remove(need[0], 1)) { this.emit('npc', { n, line: need[1] }); return; } this.emit('inv', {}); }
    if (extra && !this.flags['heard' + extra]) { this.flags['heard' + extra] = 1; this.scene_(extra, () => { q.after?.[n.id]?.(this); this.emit('talk', { k: n.id }); }); return; } const first = q?.goals.some((g, i) => g.ev === 'talk' && g.k === n.id && this.prog[i] < 1); if (first) { this.emit('talk', { k: n.id }); return; } this.emit('npc', { n, line: n.idle[(Math.random() * n.idle.length) | 0] }); }
  pal() { sfx('click'); if (!this.flags.pal) { if (this.quest?.id !== 'find') { this.toast('…딸깍. 돌 밑에서 소리가 난다.'); return; } this.flags.pal = 1; sfx('ring'); this.emit('find', { k: 'pal' }); return; } const h = this.quest && HINTS[this.quest.id]; this.emit('bark', { who: '딸깍', t: h || '아무것도 안 하고 계십니다. 잘하고 계십니다.' }); }
  get guides() { if (this.quest?.guide && this.quest.region !== undefined && this.quest.region !== this.region) return []; const q = this.quest, g = q?.guide2 && this.prog[1] >= 40 ? q.guide2 : q?.guide; return this.done || !g ? [] : g.filter(([, x, y, z]) => !this.world.entity(x, y, z)); }
  bark(key, every) { if (!this.flags.pal || (this.barkT[key] || -1e9) > this.time - every) return; this.barkT[key] = this.time; const l = BARKS[key]?.filter(b => b[0] === '딸깍' || (b[0] === '나래' && this.flags.narae && this.region === 'baram')); if (l?.length) { const b = l[(Math.random() * l.length) | 0]; this.emit('bark', { who: b[0], t: b[1] }); } }
  sayBoss(t, who = '물레치기') { this.emit('bark', { who, t }); }
  altar() {
    if (this.mobs.list.some(m => m.t.boss && !m.dead)) return; const r = this.places.ruin;
    if (this.region === 'baram') {
      if (this.quest?.id !== 'sail') { this.toast(this.flags.baram ? '덮개가 고르게 숨 쉰다. 고칠 것이 없다.' : '바람길이 아직 막혀 있다.'); return; }
      sfx('ring'); this.shake = 0.6; const go = () => { this.mobs.spawnAt('sail', r.x - 6, r.z, r.y + 7); this.emit('wake', { k: 'sail' }); }; if (this.flags.metSail) go(); else { this.flags.metSail = 1; this.scene_('S15a', go); } return;
    }
    if (this.region === 'soe') {
      if (this.quest?.id !== 'heap') { this.toast(this.flags.soe ? '감개가 고르게 돈다. 구덩이가 조용하다.' : '아직 길이 막혀 있다.'); return; } if (this.prog[1] >= 1) { this.toast('북쪽 감개에 볕돌 화덕을 이으면 된다'); return; }
      sfx('ring'); this.shake = 0.7; const go = () => { this.mobs.spawnAt('heap', r.x - 5, r.z, r.y + 1); sfx('boom'); this.emit('wake', { k: 'heap' }); }; if (this.flags.metHeap) go(); else { this.flags.metHeap = 1; this.scene_('S21a', go); } return;
    }
    if (this.quest?.id !== 'boss' && this.qi <= QUESTS.findIndex(q => q.id === 'boss')) { this.toast('열쇠 구멍이 있다. 아직은 때가 아니다.'); return; }
    if (!this.flags.key) { if (!this.inv.remove('winding_key', 1)) { this.toast('감개 열쇠가 필요합니다'); return; } this.flags.key = 1; this.emit('inv', {}); }
    sfx('ring'); this.shake = 0.8; const go = () => { this.mobs.spawnAt('boss', r.x - 7, r.z, r.y + 1); sfx('boom'); this.emit('wake', { k: 'boss' }); }; if (this.flags.met) go(); else { this.flags.met = 1; this.scene_('S09a', go); }
  }
  // 콩이가 전해 주는 마을 부탁: 물건을 모아 주면 동전과 경험치
  newOrder() { const lv = this.player.level, pool = [['flour', 24, 6], ['bread', 6, 12], ['copper_ingot', 14, 7], ['copper_plate', 12, 10], ['planks', 40, 1.5], ['cooked_meat', 6, 9], ['sunstone', 16, 4], ...(lv > 4 ? [['iron_plate', 12, 13], ['brass_ingot', 10, 16], ['glass', 12, 5]] : []), ...(lv > 6 ? [['brass_plate', 10, 22], ['precision', 2, 85]] : [])], who = ['배막동 할아버지가', '구월 할머니가', '강 건너 아주머니가', '빵집에서', '버들둑 사람들이'], [k, n, c] = pool[(Math.random() * pool.length) | 0]; this.order = { k, n, coin: Math.round(n * c * 1.3), xp: Math.round(30 + n * c * 0.5), who: who[(Math.random() * who.length) | 0] }; }
  turnIn() { const o = this.order; if (!o || !this.inv.remove(o.k, o.n)) return false; this.addCoin(o.coin); this.gainXp(o.xp); sfx('quest'); this.emit('order', {}); this.newOrder(); this.emit('inv', {}); return true; }
  upgrade() { const s = this.inv.held; if (!s || !(ITEMS[s.k].sword || ITEMS[s.k].gun || ITEMS[s.k].key === 'wrench')) return '강화할 무기를 손에 들어 주세요'; const lv = s.lv || 0; if (lv >= 5) return '더는 강화할 수 없습니다'; if (!this.inv.remove('cracked_bell', UPGRADE[lv])) return `금 간 종 ${UPGRADE[lv]}개가 필요합니다`; s.lv = lv + 1; this.stats.melt += UPGRADE[lv]; sfx('craft'); this.emit('inv', {}); return ''; }
  craft(r, n = 1) { let c = 0; while (c < n && this.inv.craft(r)) c++; if (!c) { sfx('bad'); return; } sfx('craft'); this.stats.melt += (r.need.cracked_bell || 0) * c; this.emit('craft', { k: r.out, n: c * r.n }); this.emit('inv', {}); }

  // ---- 퀘스트
  // 수리 수첩
  goal(g, v) {
    const was = this.tally[g.id] || 0; if (was >= g.n || v <= was) return; this.tally[g.id] = Math.min(g.n, v); this.tallied = true; if (v < g.n) return;
    if (g.coin) this.player.coin += g.coin; if (g.pt) this.player.points += g.pt; sfx('quest'); this.toast(`수리 수첩: ${g.title}. ${g.pt ? `성장 점수 ${g.pt}` : `동전 ${g.coin}`}`, 'done'); this.emit('goal', {}); this.emit('coin', {});
  }
  track(e, d) {
    if (e === 'crunch' && !this.quiet) { sfx('breaks', this.dist(d)); this.particles.burst(d.x + 0.5, d.y + 0.5, d.z + 0.5, 9, ['#a8683f', '#8e979d', '#5c9a8c', '#c08a4a'], 3.4); } if (e === 'broke' && d.k === 'junk') this.track('crunch', { k: 'junk', x: 0, y: -99, z: 0 });
    for (const g of GOALS) if (g.ev === e && (!g.k || g.k === d.k)) this.goal(g, (this.tally[g.id] || 0) + (d.n || 1));
    if (e === 'made') { this.stats.made += d.n; if (this.stats.made >= 1000 && !this.flags.thousand) { this.flags.thousand = 1; this.bark('대량생산', 0); } }
    if (e === 'sold') { this.stats.sold++; if (d.k === 'cracked_bell') this.stats.sellbell = (this.stats.sellbell || 0) + 1; const c = ITEMS[d.k].price; this.soldSum = (this.soldSum || 0) + c; this.gainXp(Math.ceil(c / 6)); this.player.coin += c; }
    const q = this.quest; if (!q || this.done) return; let hit = false;
    q.goals.forEach((g, i) => { if (g.ev === e && (!g.k || g.k === d.k) && this.prog[i] < g.n) { this.prog[i] = Math.min(g.n, this.prog[i] + (d.n || 1)); hit = true; } }); if (hit) this.emit('quest', {});
  }
  poll() {
    let on = 0, tu = 0; for (const e of this.world.entities.values()) if (e.rpm && e.type === 'turret') { on++; tu++; } else if (e.rpm && e.type !== 'shaft' && e.type !== 'cog' && e.type !== 'big_cog' && e.type !== 'gearbox') on++; for (const g of GOALS) if (g.count) this.goal(g, g.count === 'turret' ? tu : g.count === 'earned' ? earned(this) : on); if (this.done && this.tallied) { this.tallied = false; this.emit('goal', {}); }
    for (const t of this.world.towers) if (!this.flags['t' + t.x] && Math.hypot(t.x - this.player.x, t.z - this.player.z) < 9) { this.flags['t' + t.x] = 1; this.toast('낡은 탑을 찾았다', 'done'); this.emit('tower', {}); this.gainXp(40); this.mobs.spawnAt('rustbug', t.x, t.z, t.y); this.mobs.spawnAt('rustbug', t.x, t.z + 1, t.y); }
    const q = this.quest; if (!q || this.done) return; let ch = false; const set = (i, v) => { if (v !== this.prog[i]) { this.prog[i] = v; ch = true; if (q.scenes?.[i] && v >= q.goals[i].n) this.scene_(q.scenes[i]); } };
    if ((q.region || 'mul') === this.region) q.goals.forEach((g, i) => { if (g.have && this.prog[i] < g.n) set(i, Math.min(g.n, this.inv.count(g.have))); else if (g.on && this.prog[i] < g.n) { let n = 0; for (const e of this.world.entities.values()) if (e.type === g.on && (e.rpm || e.on)) n++; if (n > this.prog[i]) set(i, Math.min(g.n, n)); } else if (g.ev === 'earned' && this.prog[i] < 1) { if (this.prog[i - 1] >= 1) set(i, earnedWind(this)); } else if (g.ev === 'unlock' && this.flags.unlock) set(i, 1); else if ((g.ev === 'powered' || g.ev === 'running') && this.prog[i] < 1) { for (const e of this.world.entities.values()) if (e.type === g.k && e.rpm) set(i, 1); } else if (g.ev === 'reach' && this.prog[i] < 1) { const a = this.place_(g.k); if (a && Math.hypot(a.x - this.player.x, a.z - this.player.z) < (a.near || 13) && (!a.y || Math.abs(a.y - this.player.y) < 7)) set(i, 1); } });
    if (ch) this.emit('quest', {}); if (!this.busyTalk && q.goals.every((g, i) => this.prog[i] >= g.n)) this.finish(q);
  }
  finish(q) {
    this.busyTalk = true; const next = () => {
      this.busyTalk = false; sfx('quest'); this.gainXp(q.xp || 0); if (q.coin) this.addCoin(q.coin); for (const k in q.item || {}) this.give(k, q.item[k]); for (const k of q.flag || []) this.flags[k] = 1; know(this); this.emit('questdone', { q }); this.qi++; this.prog = this.quest ? this.quest.goals.map(() => 0) : [];
      if (!this.quest) this.done = true; this.emit('quest', {}); if (q.act) this.emit('ending', { act: q.act }); if (this.done) this.save(); else this.begin();
    }, end = typeof q.end === 'function' ? q.end(this) : q.end; if (end) this.scene_(end, next); else this.say(q.done, next);
  }
  begin() { const q = this.quest; if (!q) return; this.busyTalk = true; for (const k in q.give || {}) this.give(k, q.give[k]); const go = () => { this.busyTalk = false; if (q.dusk && (this.sky.night < 0.6 || this.clock < 0.3)) { this.clock = 0.755; this.toast('해가 진다. 강 건너에 붉은 불빛이 보인다', 'bad'); } this.save(); }; if (q.scene) { this.scene_(q.scene, () => this.say(q.say, go)); } else this.say(q.say, go); }

  respawn() { const p = this.player, s = this.places.spawn, name = REGIONS[this.region].name, lost = Math.floor(p.coin * 0.1); p.coin -= lost; Object.assign(p, { x: s.x + 0.5, z: s.z + 0.5, y: this.world.top(s.x, s.z) + 1.01, vx: 0, vy: 0, vz: 0, hp: p.maxHp, st: p.maxSt, dead: 0, inv: 3, ride: null }); this.toast(lost ? `${name}에서 눈을 떴다. 동전 ${lost}닢을 잃었다` : `${name}에서 눈을 떴다`); this.emit('inv', {}); }
  rest() { if (this.mobs.nearest(this.player.x, this.player.y, this.player.z, 18)) { this.toast('가까이에 적이 있어 쉴 수 없습니다'); return false; } if (flickering(this) || REGIONS[this.region].dusk && !this.flags.healed) { this.player.hp = this.player.maxHp; this.toast(REGIONS[this.region].nap || '낮밤이 제멋대로라 눈만 붙였다. 체력이 돌아왔다'); return true; } this.clock = this.clock > 0.3 && this.clock < 0.72 ? 0.76 : 0.3; this.player.hp = this.player.maxHp; if (this.clock === 0.3) this.bark('아침', 0); return true; }

  update(dt, input) {
    this.input = input; this.time += dt; if (this.fresh) { this.fresh = false; this.emit('quest', {}); this.begin(); } if (flickering(this)) flicker(this, dt); else if (REGIONS[this.region].dusk && !this.flags.healed) dusk(this, dt, REGIONS[this.region].dusk); else { this.world.wind = 1; this.clock = (this.clock + dt / DAY) % 1; } this.cool -= dt; this.swing = Math.max(0, this.swing - dt * 4.2); this.shake = Math.max(0, this.shake - dt * 1.6); this.factory.bonus = 1 + this.player.stats.frame * 0.04;
    const p = this.player, was = this.night; this.night = this.sky.night > 0.6; if (was && !this.night) this.bark('아침', 60); mood.night = this.sky.night; mood.quiet = (this.region === 'salt' && !this.flags.salt) || !!this.quietAxle; mood.region = this.region; mood.healed = !!this.flags.healed; mood.deep = this.region !== 'axle' && this.world.lightAt(p.x, p.y + 1.5, p.z) >> 4 < 2; ambience(dt); mood.boss = this.mobs.list.some(m => m.t.boss && !m.dead);
    this.air(dt); if (p.ride) rideStep(this, dt); else p.update(dt, input); if (input.fire) this.primary(dt, input.fireNew); else this.mining = null; if (input.useNew) this.secondary(true); else if (input.use && (this.useT = (this.useT || 0) - dt) <= 0) { this.useT = 0.22; const it = this.inv.item; if (it?.block || it?.machine === 'belt' || it?.machine === 'shaft' || it?.machine === 'rail' || it?.machine === 'steam_pipe') { const { hit } = this.target(5); if (hit && hit.id !== B.altar) this.place(hit, it); } } if (input.useNew) this.useT = 0.4;
    this.world.sun = this.region === 'salt' || this.sky.night < 0.3 ? 1 : 0; this.factory.update(dt); this.mobs.update(dt); this.updateDrops(dt);
    for (const g of this.growing) g.t -= dt; if (this.growing.some(g => g.t <= 0)) this.growing = this.growing.filter(g => { if (g.t > 0) return true; if (this.world.get(g.x, g.y, g.z) === B.sprout) this.world.set(g.x, g.y, g.z, g.id); return false; });
    if ((this.pt = (this.pt || 0) - dt) <= 0) { this.pt = 0.4; this.poll(); this.idle(); this.steady(); } if ((this.st_ = (this.st_ ?? 20) - dt) <= 0) { this.st_ = 20; this.save(); }
    noonStep(this, dt); saltStep(this, dt); axleStep(this, dt); this.puffs(dt); if (this.region === 'soe' && this.quest?.id === 'hands' && this.time - (this.tapT || 0) > 1.6) { this.tapT = this.time; sfx('hammer', Math.hypot(88 - p.x, 60 - p.z) * 0.24); }
  }
  air(dt) {
    const p = this.player; if ((this.airT = (this.airT || 0) - dt) <= 0) { this.airT = 0.3; this.columns = airColumns(this); this.ropes = ropeLinks(this); } p.lifted = false; if (!this.columns.length) return;
    if (!p.dead && !p.ride) p.lifted = blow(this.columns, p, dt); for (const m of this.mobs.list) if (!m.t.boss) blow(this.columns, m, dt, m.t.fly ? 0.3 : 1); for (const d of this.drops) blow(this.columns, d, dt, 0.7); streaks(this, dt);
  }
  // 바람이 멎은 동안에도 등이 꺼지지 않는지 본다
  steady() { if (this.world.wind || !flickering(this)) { this.lit = 0; return; } let n = 0; for (const e of this.world.entities.values()) if (e.type === 'spinlamp' && e.rpm) n++; this.lit = n >= 3 ? (this.lit || 0) + 0.4 : 0; if (this.lit > 18) { this.lit = 0; this.emit('steady', {}); } }
  idle() { // 딸깍이 상황을 보고 한마디
    const p = this.player, nets = this.factory.nets; if (nets.some(n => n.over)) this.bark('힘부족', 150); if (nets.some(n => n.jam)) this.bark('톱니헛돎', 150); const on = [...this.world.entities.values()].some(e => e.type === 'waterwheel' && e.rpm); if (on && !this.wheelOn) this.bark('물레완성', 300); this.wheelOn = on;
    if (p.y > 44) this.bark('높은곳', 400); if (p.moving || this.mining) this.still = 0; else if ((this.still = (this.still || 0) + 0.4) > 45) this.bark('오래가만히', 200); if (p.wet && this.still < 1) this.bark('물가', 400);
  }
  // 자물쇠 상자: 톱니를 작은 것부터 큰 순서로 누른다
  unlock() { this.flags.unlock = 1; sfx('ring'); this.toast('찰칵. 상자가 열렸다', 'done'); this.emit('unlock', {}); }
  puffs(dt) { const p = this.player; for (const e of this.world.entities.values()) { if (Math.abs(e.x - p.x) > 28 || Math.abs(e.z - p.z) > 28) continue; if (e.type === 'furnace' && e.burn > 0 && e.busy && Math.random() < dt * 5) this.particles.add(e.x + 0.3, e.y + 1.35, e.z + 0.5, { vy: 0.8, g: -0.2, col: '#6f6a66', size: 0.1, grow: 0.25, life: 1.4 }); else if (e.type === 'sunfire' && e.burn > 0 && Math.random() < dt * 6) this.particles.add(e.x + 0.5 + (Math.random() - 0.5) * 0.3, e.y + 1.05, e.z + 0.5 + (Math.random() - 0.5) * 0.3, { vy: 1.1, g: -0.4, col: Math.random() < 0.5 ? '#ffd35c' : '#ff9a3c', glow: 1, size: 0.07, life: 0.8 }); else if (e.busy && e.type === 'crusher' && Math.random() < dt * 9) this.particles.burst(e.x + 0.5 + DIR[e.d][0] * 0.5, e.y + 0.6, e.z + 0.5 + DIR[e.d][2] * 0.5, 1, ['#a8683f', '#8e979d', '#6b7177'], 2.4); else if (e.type === 'steam_engine' && e.burn > 0 && Math.random() < dt * 7) this.particles.steam(e.x + 0.3, e.y + 1.4, e.z + 0.5, 1.4); else if (e.busy && e.type === 'drill' && Math.random() < dt * 8) { const [a, b, c] = DIR[e.d]; this.particles.burst(e.x + 0.5 + a * 0.6, e.y + 0.5 + b * 0.6, e.z + 0.5 + c * 0.6, 1, this.colors(BLOCKS[this.world.get(e.x + a, e.y + b, e.z + c)]), 2); } else if (e.busy && e.type === 'millstone' && Math.random() < dt * 3) this.particles.add(e.x + 0.5 + (Math.random() - 0.5) * 0.8, e.y + 0.55, e.z + 0.5 + (Math.random() - 0.5) * 0.8, { col: '#f3ead6', g: 2, vy: 0.6, size: 0.06 }); else if (e.net?.over && isKinetic(e.type) && Math.random() < dt * 0.6) this.particles.steam(e.x + 0.5, e.y + 1, e.z + 0.5); } }
}
export { hits };
