// 적과 동물, 동료 딸깍, 마을 사람
import { move, inWater } from './physics.js';
import { Puppet } from '../render/view.js';
import { NPCS, QUESTS } from '../data/story.js';
import { hits } from './physics.js';
import { B, BLOCKS } from '../data/blocks.js';
import { heap } from './heap.js';
import { hands } from './hands.js';
import { patrol } from './noon.js';
import { nureum } from './nureum.js';
import { axleSpawn } from './axle.js';
import { REGIONS } from './region.js';
import { sfx } from '../ui/audio.js';

export const MOBS = {
  sheep: { name: '뭉실양', hp: 14, speed: 1.1, r: 0.35, h: 0.95, xp: 3, drops: [['raw_meat', 1, 2]], passive: true },
  rustbug: { name: '녹벌레', hp: 22, speed: 3.3, r: 0.3, h: 0.55, dmg: 5, xp: 12, reach: 1.3, rate: 1.1, coin: [1, 4], drops: [['scrap', 1, 2]] },
  hollow: { name: '헛돌이', hp: 55, speed: 2.5, r: 0.35, h: 1.85, dmg: 11, xp: 30, reach: 1.9, rate: 1.5, coin: [4, 10], drops: [['cracked_bell', 1, 1], ['scrap', 1, 3]], breaker: true, bell: true },
  boiler: { name: '끓는 헛돌이', hp: 45, speed: 1.9, r: 0.42, h: 1.6, dmg: 12, xp: 36, reach: 13, rate: 2.6, ranged: true, coin: [5, 12], drops: [['sunstone', 1, 3], ['scrap', 1, 2]] },
  sailor: { name: '헛돌이 돛꾼', hp: 35, speed: 4.6, r: 0.42, h: 1.7, dmg: 10, xp: 34, reach: 1.9, rate: 1.7, coin: [4, 11], drops: [['cracked_bell', 1, 1], ['sail_white', 1, 2]], breaker: true, fly: true, bell: true },
  nailer: { name: '헛돌이 못박이', hp: 85, speed: 2.1, r: 0.42, h: 1.85, scale: 1.08, dmg: 16, xp: 44, reach: 2.3, rate: 2, coin: [6, 13], drops: [['cracked_bell', 1, 1], ['iron_ingot', 0, 2], ['scrap', 1, 3]], breaker: true, bell: true, beat: true },
  blob: { name: '녹덩이', hp: 115, speed: 3.4, r: 0.6, h: 1.2, dmg: 13, xp: 48, reach: 1.8, rate: 1.6, coin: [4, 12], drops: [['scrap', 4, 7]], split: true },
  heap: { name: '주워담이', hp: 1200, speed: 2.4, r: 1.5, h: 4.4, dmg: 22, xp: 0, reach: 4, rate: 2, boss: true },
  patrol: { name: '순찰 등불', hp: 60, speed: 1.5, r: 0.35, h: 1.9, xp: 25, drops: [['sunstone', 1, 2], ['scrap', 1, 2]] },
  guard: { name: '초침대원', hp: 90, speed: 3.6, r: 0.33, h: 1.8, dmg: 13, xp: 26, reach: 2.1, rate: 1.6, drops: [], yields: true },
  bighand: { name: '큰바늘', hp: 2100, speed: 2.9, r: 0.8, h: 3.6, dmg: 24, xp: 0, boss: true, duo: true },
  smallhand: { name: '작은바늘', hp: 1700, speed: 5, r: 0.5, h: 2.2, dmg: 19, xp: 0, boss: true, duo: true },
  glassbug: { name: '유리벌레', hp: 48, speed: 3.9, r: 0.45, h: 0.75, dmg: 15, xp: 40, reach: 1.7, rate: 1.4, coin: [5, 12], drops: [['glass', 1, 3], ['zinc_ingot', 0, 2]], ghost: true },
  nureum: { name: '누름', hp: 9999, speed: 2.6, r: 1.1, h: 4.4, dmg: 24, xp: 0, boss: true },
  sail: { name: '돛등', hp: 2200, speed: 6, r: 1.3, h: 3.6, scale: 1.55, dmg: 24, xp: 0, reach: 4, rate: 2, boss: true, fly: true, coin: [180, 180], drops: [['precision', 3, 3], ['sail_red', 12, 12]] },
  boss: { name: '물레치기', hp: 1900, speed: 2.7, r: 1.1, h: 4.6, dmg: 26, xp: 0, reach: 4.6, rate: 3, boss: true, coin: [150, 150], drops: [['great_spring', 1, 1], ['precision', 3, 3], ['brass_ingot', 12, 12]] },
};
const R = (a, b) => a + Math.random() * (b - a), turn = (a, b, k) => a + Math.atan2(Math.sin(b - a), Math.cos(b - a)) * Math.min(1, k);

export class Mobs {
  constructor(game) { this.game = game; this.list = []; this.npcs = []; this.shots = []; this.timer = 3; this.seed = 0; }
  init() {
    for (let [id, n] of Object.entries(NPCS)) { if ((n.region || 'mul') !== this.game.region) continue; const at = n.home?.(this.game); if (at) n = { ...n, x: at[0], z: at[1], y0: at[2] }; const y = n.y0 ?? this.game.world.top(Math.floor(n.x), Math.floor(n.z)) + 1; this.npcs.push({ id, ...n, y, off: !!n.when && !n.when(this.game), hx: n.x, hz: n.z, vx: 0, vy: 0, vz: 0, r: 0.3, h: 1.75, yaw: 0, wait: 2, p: new Puppet(this.game.scene, n.model, n.scale || 1) }); }
    this.pal = { x: 112.5, y: 19, z: 99.5, vx: 0, vy: 0, vz: 0, r: 0.2, h: 0.75, yaw: 3.14, p: new Puppet(this.game.scene, 'ttalkkak') };
    if (!REGIONS[this.game.region].dusk) for (let i = 0; i < 9; i++) { const a = R(0, 6.28), d = R(24, 46); this.spawnAt('sheep', 96 + Math.cos(a) * d, 96 + Math.sin(a) * d); }
  }
  clear() { for (const m of [...this.list, ...this.npcs]) m.p.remove(); this.pal?.p.remove(); this.list = []; this.npcs = []; this.shots = []; }
  spawnAt(kind, x, z, y) {
    const w = this.game.world; x = Math.floor(x) + 0.5; z = Math.floor(z) + 0.5; y = Math.floor((y ?? w.top(x | 0, z | 0) + 1) + 0.01); const t = MOBS[kind];
    if (BLOCKS[w.get(x | 0, y, z | 0)].kind === 'water' || (!t.boss && w.get(x | 0, y - 1, z | 0) === B.leaves)) return null;
    const lv = this.game.player.level, k = t.boss || t.passive ? 1 : 1 + (lv - 1) * 0.07;
    const m = { kind, t, x, y, z, vx: 0, vy: 0, vz: 0, r: t.r, h: t.h, hp: t.hp * k, max: t.hp * k, k, yaw: R(0, 6), atk: 0, cool: 1, stun: 0, flash: 0, dead: 0, wander: 0, id: ++this.seed, p: new Puppet(this.game.scene, kind, t.scale || 1) };
    this.list.push(m); return m;
  }
  spawn(dt) {
    const g = this.game, p = g.player, w = g.world, P = g.places; if (g.region === 'axle') return axleSpawn(this); if ((this.timer -= dt) > 0) return; this.timer = g.quest?.id === 'night' ? 2 : 3.5; if (this.list.some(m => m.t.boss && !m.dead)) return; const wind = g.region === 'baram', soe = g.region === 'soe', noon = g.region === 'noon', salt = g.region === 'salt';
    const foes = this.list.filter(m => !m.t.passive).length, night = g.sky.night > 0.6; if (foes > (g.quest?.id === 'night' ? 9 : 7)) return;
    if (!soe && !noon && !salt && this.list.filter(m => m.t.passive).length < 7) { const a = R(0, 6.28), x = p.x + Math.cos(a) * 34, z = p.z + Math.sin(a) * 34; if (w.get(x | 0, w.top(x | 0, z | 0), z | 0) === (wind ? B.heath : B.grass)) this.spawnAt('sheep', x, z); }
    const calm = !g.done && QUESTS.findIndex(q => q.id === 'night') > g.qi; if (calm && foes >= 2) return; // 첫 방어전 전에는 헛돌이가 오지 않는다
    for (let i = 0; i < 8; i++) {
      const a = R(0, 6.28), d = R(16, 30), x = Math.floor(p.x + Math.cos(a) * d), z = Math.floor(p.z + Math.sin(a) * d); if (x < 4 || z < 4 || x > 187 || z > 187) continue;
      let y = w.top(x, z) + 1; const v = P.village, wave = g.quest?.id === 'night';
      if (p.y < y - 6) { y = Math.floor(p.y); while (y > 2 && !BLOCKS[w.get(x, y - 1, z)].solid) y--; if (w.get(x, y, z) || w.get(x, y + 1, z)) continue; }
      const l = w.lightAt(x, y, z), sun = l >> 4, blk = l & 15; if (blk > 6 || BLOCKS[w.get(x, y, z)].kind === 'water') continue;
      if (Math.hypot(x - v.x, z - v.z) < (wave ? 19 : soe ? 32 : 25) || (P.west && Math.hypot(x - P.west.x, z - P.west.z) < 20)) continue;
      if (wind && y < 24 && foes < (g.quest?.id === 'floor' ? 6 : 3)) { this.spawnAt('rustbug', x, z, y); return; }
      if (wind && night && y > 24 && Math.random() < 0.6) { this.spawnAt('sailor', x, z, y + 6); return; }
      if (soe) { // 해 질 녘 벌판: 늘 조금씩 돌아다닌다. 손무덤과 종방 둘레에는 오지 않는다
        if (Math.hypot(x - P.grave.x, z - P.grave.z) < 20 || Math.hypot(x - 70, z - P.bells.z) < 22 || foes >= (y < 20 ? 3 : 5) || Math.random() < 0.35) continue;
        const q = Math.random(); this.spawnAt(y < 20 ? (q < 0.7 ? 'rustbug' : 'blob') : q < 0.34 ? 'nailer' : q < 0.55 ? 'hollow' : q < 0.72 ? 'blob' : 'rustbug', x, z, y); return;
      }
      if (salt) { // 유리벌레: 볕 아래에서는 그림자로만 보인다. 마을과 해솥, 감개터에는 오지 않는다
        if (Math.hypot(x - P.village.x, z - P.village.z) < 38 || Math.hypot(x - P.pot.x, z - P.pot.z) < 20 || Math.hypot(x - P.gate.x, z - P.gate.z) < 16 || x > P.door.x - 6 && z < 62 || foes >= (g.inv.count('parasol') ? 5 : 2) || Math.random() < 0.4) continue; const q = Math.random(); this.spawnAt(y < 20 ? 'rustbug' : q < 0.75 ? 'glassbug' : q < 0.9 ? 'boiler' : 'hollow', x, z, y); return;
      }
      if (noon) { // 도시 안에는 나타나지 않는다. 바깥 들판의 밤은 끝나지 않는다
        if (Math.hypot(x - 114, z - 100) < 64 || Math.hypot(x - P.hill.x, z - P.hill.z) < 14 || Math.hypot(x - P.gate.x, z - P.gate.z) < 18 || foes >= 5 || Math.random() < 0.3) continue;
        const q = Math.random(); this.spawnAt(q < 0.4 ? 'hollow' : q < 0.6 ? 'boiler' : q < 0.75 ? 'sailor' : q < 0.9 ? 'rustbug' : 'nailer', x, z, y); return;
      }
      if (sun < 4) { this.spawnAt(calm || Math.random() < 0.7 || p.level < 4 ? 'rustbug' : 'hollow', x, z, y); return; }
      if (night) { this.spawnAt(wave ? 'hollow' : calm ? 'rustbug' : Math.random() < 0.45 ? 'hollow' : p.level > 4 && Math.random() < 0.5 ? 'boiler' : 'rustbug', x, z, y); return; }
      if (P.veins.some(q => q.b !== 'vein_sunstone' && Math.hypot(x - q.x, z - q.z) < 18) && foes < 3) { this.spawnAt('rustbug', x, z, y); return; }
    }
  }
  // 나는 적: 정한 높이(m.ty)로 떠다닌다
  fly(m, dt, tx, tz, speed) {
    const d = Math.hypot(tx - m.x, tz - m.z) || 1, k = Math.min(1, dt * 3.5), dy = (m.ty ?? m.y) - m.y; if (speed) m.yaw = turn(m.yaw, Math.atan2(tx - m.x, tz - m.z), dt * 6); const v = Math.min(speed, d * 3);
    m.vx += ((tx - m.x) / d * v - m.vx) * k; m.vz += ((tz - m.z) / d * v - m.vz) * k; m.vy += (Math.max(-7, Math.min(7, dy * 2.5)) + (m.blocked ? 4 : 0) - m.vy) * k; m.ground = false; move(this.game.world, m, dt, 0);
  }
  walk(m, dt, tx, tz, speed) {
    if (m.t?.fly) return this.fly(m, dt, tx, tz, speed);
    const w = this.game.world, d = Math.hypot(tx - m.x, tz - m.z) || 1, wet = inWater(w, m.x, m.y + 0.3, m.z), k = Math.min(1, dt * 8);
    if (speed) m.yaw = turn(m.yaw, Math.atan2(tx - m.x, tz - m.z), dt * 7);
    m.vx += ((tx - m.x) / d * speed - m.vx) * k; m.vz += ((tz - m.z) / d * speed - m.vz) * k; m.vy -= (wet ? 4 : 24) * dt; if (wet) m.vy = Math.min(m.vy + 14 * dt, 2);
    if (speed && m.blocked && (m.ground || wet)) m.vy = m.kind === 'boss' ? 9 : 8; move(w, m, dt, m.t?.boss ? 1.1 : 0.55);
  }
  damage(m, dmg, dx = 0, dz = 0, crit = false) {
    if (m.dead || m.calm) return; if (m.kind === 'nureum') return nureum.hit(this, m); if (m.kind === 'heap') return heap.hit(this, m, dmg, crit); if (m.t.duo) return hands.hit(this, m, dmg, dx * Math.sin(m.yaw) + dz * Math.cos(m.yaw) > 0.2); if (m.kind === 'sail') { if (m.act !== 'mend' && !m.asked && !this.game.flags.hit && m.hp - dmg < m.max * 0.45) { m.turns = 3; dmg = Math.max(0, m.hp - m.max * 0.45); } if (m.act === 'mend') { dmg *= m.asked || this.game.flags.hit ? 2 : 0.2; crit = true; } else if (m.y > this.game.places.ruin.y + 3.5) dmg *= 0.6; } else if (m.t.boss) { const back = dx * Math.sin(m.yaw) + dz * Math.cos(m.yaw) > 0.2; if (back) { dmg *= 1.5; crit = true; } if (m.stun > 0) dmg *= 1.3; } m.hp -= dmg; m.flash = 0.6; if (m.kind === 'boss' && m.hp > 0) this.gearStop(m); const kb = m.t.boss ? 0.6 : 7; m.vx += dx * kb; m.vz += dz * kb; if (!m.t.boss) m.vy = Math.max(m.vy, 3.4); m.angry = true; const g = this.game;
    g.emit('damage', { x: m.x, y: m.y + m.h, z: m.z, n: Math.round(dmg), crit }); sfx('hit', g.dist(m)); g.particles.burst(m.x, m.y + m.h * 0.6, m.z, 6, m.t.passive ? ['#f3ecdf'] : ['#ffd35c', '#ff9a3c', '#8d4a2c'], 4, m.t.passive ? {} : { glow: 1 });
    if (m.hp <= 0) { m.dead = 0.01; if (m.t.yields && !g.flags.yieldTip) { g.flags.yieldTip = 1; g.toast('초침대원이 막대를 내려놓고 물러난다'); } sfx(m.t.yields ? 'hurt' : 'die', g.dist(m)); for (const [k, a, b] of m.t.drops) g.drop(k, Math.round(R(a, b)), m.x, m.y + 0.6, m.z); if (m.t.coin) g.addCoin(Math.round(R(...m.t.coin))); g.gainXp(Math.round(m.t.xp * m.k)); g.emit('kill', { k: m.kind }); if (m.t.split && !m.quiet) for (const o of [-0.7, 0.7]) this.spawnAt('rustbug', m.x + o, m.z, m.y); if (m.kind === 'sail') { g.flags.hit ??= 1; g.mend = 1; g.emit('sky', {}); } g.particles.burst(m.x, m.y + m.h / 2, m.z, m.t.boss ? 90 : 16, ['#c8713c', '#8e979d', '#ffd35c'], m.t.boss ? 9 : 4); }
  }
  // 되울림: 지친 헛돌이를 때리지 않고 재운다
  hush(m) { const g = this.game; m.quiet = true; m.dead = 0.01; for (const [k, a, b] of m.t.drops) g.drop(k, Math.round(R(a, b)), m.x, m.y + 0.6, m.z); g.addCoin(Math.round(R(...m.t.coin))); g.gainXp(Math.round(m.t.xp * m.k * 1.4)); g.emit('kill', { k: m.kind }); g.emit('hush', {}); for (let i = 0; i < 14; i++) g.particles.add(m.x + R(-0.4, 0.4), m.y + R(0.4, 1.8), m.z + R(-0.4, 0.4), { col: i % 2 ? '#ffd35c' : '#7fe3d2', glow: 1, g: -1.2, life: 1.2, size: 0.08 }); if (!g.flags.hushTip) { g.flags.hushTip = 1; g.toast('헛돌이가 스르르 잠들었다', 'done'); } }
  shoot(x, y, z, tx, ty, tz, speed, dmg, foe) { const d = Math.hypot(tx - x, ty - y, tz - z) || 1; this.shots.push({ x, y, z, vx: (tx - x) / d * speed, vy: (ty - y) / d * speed + (foe ? d * 0.12 : 0), vz: (tz - z) / d * speed, dmg, foe, t: 0, g: foe ? 3 : 0 }); sfx('shoot', this.game.dist({ x, y, z })); }
  nearest(x, y, z, r) { let best = null, bd = r; for (const m of this.list) { if (m.dead || m.calm || m.t.passive) continue; const d = Math.hypot(m.x - x, m.y + m.h / 2 - y, m.z - z); if (d < bd) { bd = d; best = m; } } return best; }
  update(dt) {
    const g = this.game, p = g.player, w = g.world, safe = p.y > 24 && Math.hypot(p.x - g.places.village.x, p.z - g.places.village.z) < (REGIONS[g.region].safe || 0); this.spawn(dt); if (g.region === 'noon') hands.clock(this, dt); this.targets(dt); this.apart(dt);
    for (const m of this.list) {
      m.flash = Math.max(0, m.flash - dt * 4); if (m.dead) { m.dead += dt; m.vx = m.vz = 0; m.vy -= 24 * dt; move(w, m, dt); m.p.pose(dt, w, { ...m, speed: 0 }); if (m.dead > 1.1) { m.p.remove(); m.gone = true; } continue; }
      const dx = p.x - m.x, dz = p.z - m.z, d = Math.hypot(dx, dz), dy = p.y - m.y; if (d > 70 && !m.t.boss) { m.p.remove(); m.gone = true; continue; }
      m.cool -= dt; m.kneel = m.kneel && m.stun > 0; if (m.stun > 0) { m.stun -= dt; this.walk(m, dt, m.x, m.z, 0); m.p.pose(dt, w, { ...m, speed: 0 }); if (Math.random() < dt * 6) g.particles.add(m.x, m.y + m.h + 0.2, m.z, { col: '#7fe3d2', glow: 1, g: -1, size: 0.08 }); continue; }
      if (m.kind === 'nureum') nureum.step(this, m, dt, d, dx, dz); else if (m.kind === 'heap') heap.step(this, m, dt, d, dx, dz); else if (m.t.duo) { hands.step(this, m, dt, d, dx, dz); if (m.gone) continue; } else if (m.kind === 'patrol') patrol(this, m, dt, d, dx, dz); else if (m.kind === 'sail') this.sail(m, dt, d, dx, dz); else if (m.t.boss) this.boss(m, dt, d, dx, dz);
      else if (m.t.passive) { if ((m.wander -= dt) <= 0) { m.wander = R(2, 6); m.go = Math.random() < 0.5 || m.angry; m.tx = m.x + R(-8, 8) - (m.angry ? dx : 0); m.tz = m.z + R(-8, 8) - (m.angry ? dz : 0); m.angry = false; } this.walk(m, dt, m.tx ?? m.x, m.tz ?? m.z, m.go ? m.t.speed : 0); }
      else {
        const sees = !p.dead && !(safe && !m.angry) && d < (m.angry ? 30 : 15) && Math.abs(dy) < 8, tgt = m.t.breaker && !(sees && (d < (m.t.fly ? 13 : 6) || m.angry)) ? m.lure : null;
        if (tgt && w.entity(tgt.x, tgt.y, tgt.z) === tgt) {
          const td = Math.hypot(tgt.x + 0.5 - m.x, tgt.z + 0.5 - m.z); m.ty = tgt.y + 0.4; this.walk(m, dt, tgt.x + 0.5, tgt.z + 0.5, td > 1.5 ? m.t.speed : 0);
          if (td < 2 && m.cool <= 0) { m.cool = m.t.rate; m.atk = 0.01; tgt.hp = (tgt.hp ?? 160) - 20; g.particles.burst(tgt.x + 0.5, tgt.y + 0.8, tgt.z + 0.5, 8, ['#ffd35c', '#a8784a'], 3); sfx('hit', g.dist(m)); g.emit('siege', { e: tgt }); if (tgt.hp <= 0) g.breakMachine(tgt, true); }
        } else if (sees) {
          m.ty = p.y + (d < 5 ? 0.3 : 3); const stop = m.t.ranged ? 8 : m.t.reach * 0.75; this.walk(m, dt, p.x, p.z, d > stop ? m.t.speed : m.t.ranged && d < 5 ? -m.t.speed : d < 1.35 && !m.t.beat ? -m.t.speed * 0.7 : 0); m.yaw = turn(m.yaw, Math.atan2(dx, dz), dt * 8);
          if (m.cool <= 0 && d < m.t.reach && Math.abs(dy) < 2.4 + (m.t.ranged ? 6 : 0)) { m.cool = m.t.rate; m.atk = 0.01; if (m.t.ranged) this.shoot(m.x, m.y + 1.2, m.z, p.x, p.y + 1, p.z, 11, m.t.dmg * m.k, true); else { m.strike = m.t.beat ? 0.6 : m.kind === 'hollow' ? 0.45 : 0.32; if (m.t.beat) m.cool = 1.6 - ((g.time % 1.6) < 0.2 ? 0 : g.time % 1.6) + 0.4; g.particles.burst(m.x, m.y + m.h + 0.15, m.z, 5, ['#ff5a3a', '#ffd35c'], 1.2, { glow: 1 }); } }
        } else { if ((m.wander -= dt) <= 0) { m.wander = R(2, 5); m.go = Math.random() < 0.6; m.tx = m.x + R(-7, 7); m.tz = m.z + R(-7, 7); if (m.t.fly) m.ty = w.top(Math.min(190, Math.max(1, m.tx | 0)), Math.min(190, Math.max(1, m.tz | 0))) + R(4, 8); } this.walk(m, dt, m.tx ?? m.x, m.tz ?? m.z, m.go ? m.t.speed * 0.4 : 0); }
        if (m.strike > 0 && (m.strike -= dt) <= 0 && 1) { if (m.t.beat) { sfx('hammer', d); g.particles.burst(m.x + Math.sin(m.yaw) * 1.3, m.y + 0.1, m.z + Math.cos(m.yaw) * 1.3, 10, ['#a45c40', '#cf8d63'], 4); } if (d < m.t.reach + 0.4 && Math.abs(dy) < 2) p.hurt(m.t.dmg * m.k, dx / (d || 1), dz / (d || 1)); }
        if (w.lightAt(m.x, m.y + 1, m.z) >> 4 > 13 && g.sky.night < 0.2 && m.kind !== 'rustbug' && !m.tough && !REGIONS[g.region].dusk) { m.hp -= dt * 9; if (Math.random() < dt * 5) g.particles.steam(m.x, m.y + m.h, m.z); if (m.hp <= 0) { m.p.remove(); m.gone = true; g.particles.burst(m.x, m.y + 1, m.z, 10, ['#c8713c', '#8e979d']); continue; } }
      }
      if (m.atk > 0) { m.atk += dt * (m.t.boss ? 1.1 : 2.2); if (m.atk >= 1) m.atk = 0; }
      m.p.pose(dt, w, { ...m, speed: Math.hypot(m.vx, m.vz), attack: m.atk, air: false });
    }
    this.list = this.list.filter(m => !m.gone); this.updateShots(dt); this.folk(dt);
  }
  // 떼로 몰려와도 서로 겹치지 않게 밀어낸다
  apart(dt) {
    const L = this.list.filter(m => !m.dead && !m.t.boss && !m.t.duo && m.vx !== undefined);
    for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) { const a = L[i], b = L[j], dx = b.x - a.x, dz = b.z - a.z, d = Math.hypot(dx, dz); if (d > 1.15 || Math.abs(a.y - b.y) > 1.6) continue; const k = (1.15 - d) * 45 * dt, ux = d > 0.01 ? dx / d : 1, uz = d > 0.01 ? dz / d : 0; a.vx -= ux * k; a.vz -= uz * k; b.vx += ux * k; b.vz += uz * k; }
  }
  // 헛돌이가 끌려갈 돌아가는 기계 찾기 (가끔만)
  targets(dt) {
    if ((this.lt = (this.lt || 0) - dt) > 0) return; this.lt = 1.5; const hs = this.list.filter(m => m.t.breaker && !m.dead); if (!hs.length) return; const V = this.game.places.village, quiet = REGIONS[this.game.region].hush || 0; // 저울터 안에서 도는 기계에는 달라붙지 않는다
    const run = [...this.game.world.entities.values()].filter(e => e.rpm && e.type !== 'shaft' && !e.fixed && !(quiet && Math.hypot(e.x - V.x, e.z - V.z) < quiet));
    for (const m of hs) { m.lure = null; let bd = 24; for (const e of run) { const d = Math.hypot(e.x - m.x, e.z - m.z) + Math.abs(e.y - m.y) * 2; if (d < bd) { bd = d; m.lure = e; } } }
  }
  // 등 톱니: 체력이 3분의 1씩 깎일 때마다 하나가 멈추고 무릎을 꿇는다
  gearStop(m) {
    const g = this.game, n = Math.min(3, Math.floor((1 - m.hp / m.max) * 3 + 1e-6)); if (n <= (m.gears || 0) || n > 2) return; m.gears = n; m.stun = 3; m.kneel = true; m.act = null; sfx('ring'); g.shake = 0.5;
    g.toast(`등 톱니 ${n}개가 멈췄다. 물레치기가 무릎을 꿇는다.`); g.sayBoss(n === 1 ? '자리, 비었음. 자리, 비었음.' : '내가, 할게. 내가, 다, 할게.');
  }
  boss(m, dt, d, dx, dz) {
    const g = this.game, p = g.player, A = g.places.ruin; m.act ??= null; const mad = m.hp < m.max * 0.5;
    if (mad && !m.mad) { m.mad = true; g.toast('물레치기가 더 빨리 노를 젓는다!'); sfx('ring'); for (let i = 0; i < 4; i++) this.spawnAt('rustbug', A.x + R(-8, 8), A.z + R(-8, 8), A.y + 1); }
    if (p.dead || d > 34) { this.walk(m, dt, A.x + 3, A.z, Math.hypot(A.x + 3 - m.x, A.z - m.z) > 2 ? 2 : 0); if (p.dead) m.hp = Math.min(m.max, m.hp + dt * 60); return; }
    if (!m.act) {
      this.walk(m, dt, p.x, p.z, d > 3.4 ? m.t.speed * (mad ? 1.4 : 1) : 0);
      if (m.cool <= 0) { m.act = d < 5.5 ? 'slam' : Math.random() < 0.5 ? 'charge' : 'volley'; m.at = 0; m.ax = dx / d; m.az = dz / d; m.atk = m.act === 'charge' ? 0 : 0.01; m.did = 0; sfx('beep'); }
      return;
    }
    m.at += dt; const end = () => { m.act = null; m.cool = mad ? 1.1 : 2; };
    if (m.act === 'slam') {
      this.walk(m, dt, m.x, m.z, 0); const cx = m.x + m.ax * 3, cz = m.z + m.az * 3; for (let i = 0; i < 3; i++) { const a = R(0, 6.28); g.particles.add(cx + Math.cos(a) * 3.6, m.y + 0.15, cz + Math.sin(a) * 3.6, { col: '#ff5a3a', glow: 1, g: 0, life: 0.25, size: 0.16 }); }
      if (m.at > 0.75 && !m.did) { m.did = 1; sfx('boom', d); g.shake = 0.6; g.particles.burst(cx, m.y + 0.3, cz, 40, ['#7e9090', '#5f6f70', '#ffd35c'], 8); if (Math.hypot(p.x - cx, p.z - cz) < 3.8 && p.y - m.y < 1.6) p.hurt(m.t.dmg, m.ax, m.az, 10); } if (m.at > 1.2) end();
    } else if (m.act === 'charge') {
      if (m.at < 0.8) { m.yaw = turn(m.yaw, Math.atan2(dx, dz), dt * 6); m.ax = dx / d; m.az = dz / d; this.walk(m, dt, m.x, m.z, 0); g.particles.steam(m.x, m.y + 4, m.z, 2); }
      else { m.vx = m.ax * 13; m.vz = m.az * 13; m.vy -= 24 * dt; move(g.world, m, dt, 1.1); if (!m.did && d < 2.3 && p.y - m.y < 3) { m.did = 1; p.hurt(m.t.dmg * 0.9, m.ax, m.az, 12); g.shake = 0.4; } if (m.at > 1.7 || m.blocked) { if (m.blocked) { g.shake = 0.5; sfx('boom', d); m.stun = 1.6; g.toast('물레치기가 벽에 부딪혀 비틀거린다. 지금이다!'); } end(); } }
    } else { this.walk(m, dt, m.x, m.z, 0); m.yaw = turn(m.yaw, Math.atan2(dx, dz), dt * 6); const n = mad ? 7 : 4; if (m.at > 0.4 + m.did * 0.22 && m.did < n) { m.did++; this.shoot(m.x, m.y + 3.4, m.z, p.x + R(-1.5, 1.5), p.y + 1, p.z + R(-1.5, 1.5), 13, 13, true); } if (m.at > 0.8 + n * 0.22) end(); }
  }
  // 돛등: 날아다니다 내리꽂고, 틈틈이 찢어진 밤덮개를 꿰맨다. 도우면 싸우지 않고 끝난다
  sail(m, dt, d, dx, dz) {
    const g = this.game, p = g.player, A = g.places.ruin, floor = A.y + 1, mendAt = [A.x, floor + 2.2, A.z - 10]; g.mend ??= 0; m.air = true;
    if (p.dead || d > 45) { m.act = null; m.ty = floor + 6; this.fly(m, dt, A.x, A.z, 3); if (p.dead) m.hp = Math.min(m.max, m.hp + dt * 60); return; }
    if (m.calm) { m.ty = floor; this.fly(m, dt, A.x - 2, A.z - 4, 2); m.kneel = m.y < floor + 0.3; m.stun = m.kneel ? 1 : 0; if ((m.at += dt) > 5 && !m.gone) { m.gone = true; m.p.remove(); g.emit('sky', {}); } return; }
    const lost = Math.min(3, Math.floor((1 - m.hp / m.max) * 4)); if (lost > (m.lost || 0)) { m.lost = lost; m.stun = 2.6; m.act = null; m.ty = floor; sfx('ring'); g.shake = 0.4; g.toast(`돛 ${lost}장이 떨어졌다. 돛등이 휘청인다.`); g.sayBoss(['돛, 하나, 없다. 비, 샌다.', '아직, 다, 안 꿰맸다.', '바늘, 놓으면, 안 된다.'][lost - 1], '돛등'); g.particles.burst(m.x, m.y + 2, m.z, 30, ['#b8564a', '#e4dcc6'], 6); }
    // 돕기로 한 뒤: 감개 넷을 돌려 덮개를 당기면 꿰매는 속도가 붙는다
    if (g.flags.help) {
      m.act = 'mend'; m.ty = mendAt[1]; const near = Math.hypot(m.x - mendAt[0], m.z - mendAt[2]) < 2.5; this.fly(m, dt, mendAt[0] + Math.sin(g.time * 0.8) * 2, mendAt[2], 5); m.yaw = turn(m.yaw, Math.PI, dt * 5); if (!near) return;
      let n = 0; for (const e of g.world.entities.values()) if (e.type === 'winch' && e.wind > 0) n++; g.mend = Math.min(1, g.mend + dt * n / 4 / 26); if (n && Math.random() < dt * 14) g.particles.add(m.x, m.y + 3, m.z - 0.6, { col: '#ffd977', glow: 1, g: 2, vx: R(-1, 1), vy: 1 });
      if ((m.call = (m.call ?? 6) - dt) <= 0 && this.list.filter(q => q.kind === 'sailor' && !q.dead).length < 3) { m.call = 9; const a = R(0, 6.28), s = this.spawnAt('sailor', A.x + Math.cos(a) * 16, A.z + Math.sin(a) * 16, floor + 7); if (s) { s.tough = s.angry = true; } }
      if (g.mend >= 1) { m.calm = true; m.at = 0; for (const q of this.list) if (q.kind === 'sailor') this.damage(q, 999); sfx('ring'); g.toast('마지막 땀이 지나갔다', 'done'); } return;
    }
    m.act ??= null; const mad = m.hp < m.max * 0.5; if (m.stun > 0) return;
    if (!m.act) {
      m.orb = (m.orb ?? 0) + dt * (mad ? 0.9 : 0.6); m.ty = floor + 4.6 + Math.sin(g.time * 1.7) * 0.5; this.fly(m, dt, A.x + Math.cos(m.orb) * 8, A.z + Math.sin(m.orb) * 8, mad ? 8.5 : 6.5); m.yaw = turn(m.yaw, Math.atan2(dx, dz), dt * 7);
      if (m.cool <= 0) { m.turns = (m.turns || 0) + 1; m.act = m.turns % 4 === 0 ? 'mend' : ['dive', 'needle', 'gust'][(Math.random() * 3) | 0]; if (m.turns === 1) m.act = 'dive'; m.at = 0; m.did = 0; m.tx = p.x; m.tz = p.z; sfx('beep'); }
      return;
    }
    m.at += dt; const end = (c = mad ? 0.7 : 1.4) => { m.act = null; m.cool = c; };
    if (m.act === 'dive') {
      if (m.at < 0.95) { m.tx += (p.x - m.tx) * Math.min(1, dt * 5); m.tz += (p.z - m.tz) * Math.min(1, dt * 5); m.ty = floor + 6; this.fly(m, dt, m.x, m.z, 0); m.yaw = turn(m.yaw, Math.atan2(m.tx - m.x, m.tz - m.z), dt * 9); for (let i = 0; i < 3; i++) { const a = R(0, 6.28); g.particles.add(m.tx + Math.cos(a) * 2.6, floor + 0.1, m.tz + Math.sin(a) * 2.6, { col: '#ff5a3a', glow: 1, g: 0, life: 0.25, size: 0.15 }); } }
      else if (!m.did) { const l = Math.hypot(m.tx - m.x, floor - m.y, m.tz - m.z) || 1; m.vx = (m.tx - m.x) / l * 19; m.vy = (floor - 0.2 - m.y) / l * 19; m.vz = (m.tz - m.z) / l * 19; move(g.world, m, dt, 0); if (l < 1.2 || m.ground || m.at > 2.2) { m.did = 1; m.hit = m.at; sfx('boom', d); g.shake = 0.5; g.particles.burst(m.x, floor + 0.3, m.z, 34, ['#d9d6cc', '#b8564a', '#ffd35c'], 7); if (Math.hypot(p.x - m.x, p.z - m.z) < 3.2 && p.y - floor < 2.2) p.hurt(m.t.dmg, dx / (d || 1), dz / (d || 1), 10); } }
      else { m.ty = floor; this.fly(m, dt, m.x, m.z, 0); if (m.at - m.hit > (mad ? 1.7 : 2.4)) end(); }
    } else if (m.act === 'needle') {
      m.ty = floor + 4; this.fly(m, dt, m.x, m.z, 0); m.yaw = turn(m.yaw, Math.atan2(dx, dz), dt * 8); const n = mad ? 4 : 3; if (m.at > 0.6 + m.did * 0.55 && m.did < n) { m.did++; for (const o of [-0.3, 0, 0.3]) { const c = Math.cos(o), s = Math.sin(o); this.shoot(m.x, m.y + 1.8, m.z, m.x + dx * c - dz * s, p.y + 0.9, m.z + dx * s + dz * c, 14, 11, true); } } if (m.at > 0.9 + n * 0.55) end();
    } else if (m.act === 'gust') {
      m.ty = floor + 2.4; this.fly(m, dt, A.x + Math.cos(m.orb) * 8, A.z + Math.sin(m.orb) * 8, 4); m.yaw = turn(m.yaw, Math.atan2(dx, dz), dt * 8); if (m.at > 0.7) { const f = 46 * dt; p.vx += dx / (d || 1) * f; p.vz += dz / (d || 1) * f; for (let i = 0; i < 2; i++) g.particles.add(m.x + R(-1, 1), m.y + R(0, 2.5), m.z + R(-1, 1), { vx: dx / d * 15, vz: dz / d * 15, vy: 0, g: 0, col: '#f1efe9', size: 0.08, life: 0.7 }); if (!m.did && d < 3) { m.did = 1; p.hurt(12, dx / d, dz / d, 12); } } if (m.at > (mad ? 3.2 : 2.6)) end();
    } else { // mend
      m.ty = mendAt[1]; this.fly(m, dt, ...[mendAt[0], mendAt[2]], 8); const near = Math.hypot(m.x - mendAt[0], m.z - mendAt[2]) < 2.5; if (near) { m.yaw = turn(m.yaw, Math.PI, dt * 5); if (Math.random() < dt * 10) g.particles.add(m.x, m.y + 3, m.z - 0.6, { col: '#ffd977', glow: 1, g: 2, vx: R(-1, 1), vy: 1 }); }
      if (near && !g.flags.hit && !m.asked) { m.asked = true; g.scene_('S15b', () => { if (g.flags.help) g.toast('네 귀퉁이의 감개를 돌려 덮개를 당기자', 'done'); }); }
      if (m.at > 8) end();
    }
  }
  updateShots(dt) {
    const g = this.game, p = g.player;
    this.shots = this.shots.filter(s => {
      s.t += dt; s.vy -= s.g * dt; s.x += s.vx * dt; s.y += s.vy * dt; s.z += s.vz * dt; g.particles.add(s.x, s.y, s.z, { col: s.foe ? '#ffb27a' : '#fff6d8', glow: 1, g: 0, size: s.foe ? 0.2 : 0.12, life: 0.22 });
      let hit = s.t > 3 || BLOCKS[g.world.get(Math.floor(s.x), Math.floor(s.y), Math.floor(s.z))].solid && s.t > 0.05;
      if (s.foe) { if (!p.dead && Math.hypot(p.x - s.x, p.y + 0.9 - s.y, p.z - s.z) < 0.85) { p.hurt(s.dmg, s.vx / 14, s.vz / 14); hit = true; } }
      else for (const m of this.list) if (!m.dead && Math.abs(m.x - s.x) < m.r + 0.35 && Math.abs(m.z - s.z) < m.r + 0.35 && s.y > m.y - 0.2 && s.y < m.y + m.h + 0.3) { this.damage(m, s.dmg, s.vx / 40, s.vz / 40); hit = true; break; }
      if (hit) g.particles.burst(s.x, s.y, s.z, 7, ['#f1efe9', '#ffd35c'], 3); return !hit;
    });
  }
  folk(dt) {
    const g = this.game, p = g.player, w = g.world;
    for (const n of this.npcs) {
      if (n.when) { const off = !n.when(g); if (off !== n.off) { n.off = off; if (!off) g.particles.burst(n.x, n.y + 1, n.z, 16, ['#ffd35c', '#7fe3d2'], 2, { glow: 1, g: -0.6 }); } if (off) { n.p.root.visible = false; continue; } }
      if (n.move) { const at = n.move(g); if (at && at.join() !== n.at) { n.at = at.join(); Object.assign(n, { x: at[0], z: at[1], y: at[2], hx: at[0], hz: at[1], vy: 0, tx: undefined, tz: undefined }); } }
      // 나래: 바람개비가 돌기 전에는 벼랑 위 하늘에 매달려 있고, 두 벼랑을 이은 뒤에는 따라다닌다
      if (n.id === 'narae' && QUESTS.findIndex(q => q.id === 'fall') >= g.qi) { n.air = true; const a = g.time * 0.9; n.x = 103 + Math.cos(a) * 3.5; n.z = 97 + Math.sin(a) * 3.5; n.y = 50 + Math.sin(g.time * 2.3) * 1.2; n.p.root.visible = Math.hypot(p.x - n.x, p.z - n.z) < 80; n.p.pose(dt, w, { ...n, yaw: -a, speed: 0, air: true }); continue; }
      if (n.sit) { const d = Math.hypot(p.x - n.x, p.z - n.z); n.p.root.visible = d < 60; if (d < 60) { n.yaw = d < 3 ? turn(n.yaw, Math.atan2(p.x - n.x, p.z - n.z), dt * 2) : turn(n.yaw, n.face, dt * 2); if (n.seat === undefined) this.walk(n, dt, n.x, n.z, 0); n.p.pose(dt, w, { ...n, speed: 0, act: 'sit' }); } continue; }
      if (n.air) { n.air = false; n.vy = 0; n.x = n.hx; n.z = n.hz; n.y += 0; }
      if (n.id === 'mudeon' && g.flags.truth && n.y > 20) { const at = n.home(g); if (at) Object.assign(n, { x: at[0], z: at[1], y: at[2], hx: at[0], hz: at[1], vy: 0 }); }
      if (n.id === 'narae' && g.flags.narae && !g.flags.baram || n.id === 'mudeon' && g.flags.mudeon && !g.flags.truth) { const l = Math.hypot(p.x - n.x, p.z - n.z); if (l > 22 || Math.abs(p.y - n.y) > 9) { const x = p.x - Math.sin(p.yaw) * 2.2 + 0.8, z = p.z - Math.cos(p.yaw) * 2.2; if (!hits(w, x, p.y + 0.1, z, 0.3, 1.7)) Object.assign(n, { x, z, y: p.y + 0.1, vy: 0 }); } n.hx = n.x; n.hz = n.z; if (l > 4.5) { n.p.root.visible = true; n.speed = Math.min(6.4, 2 + l * 0.7); this.walk(n, dt, p.x, p.z, n.speed); n.p.pose(dt, w, { ...n, speed: Math.hypot(n.vx, n.vz), air: !n.ground }); continue; } }
      const d = Math.hypot(p.x - n.x, p.z - n.z); if (d > 60) { n.p.root.visible = false; continue; } n.p.root.visible = true;
      if (d < 4) { this.walk(n, dt, n.x, n.z, 0); n.yaw = turn(n.yaw, Math.atan2(p.x - n.x, p.z - n.z), dt * 5); }
      else { if ((n.wait -= dt) <= 0) { n.wait = R(3, 8); n.go = Math.random() < 0.5; n.tx = n.hx + R(-2, 2); n.tz = n.hz + R(-2, 2); } const far = Math.hypot((n.tx ?? n.x) - n.x, (n.tz ?? n.z) - n.z) > 0.3; this.walk(n, dt, n.tx ?? n.x, n.tz ?? n.z, n.go && far ? 1.1 : 0); }
      n.p.pose(dt, w, { ...n, speed: Math.hypot(n.vx, n.vz), act: d < 4 && g.busyTalk ? 'talk' : n.id === 'dodam' && n.y > 9 ? 'hold' : null });
    }
    const c = this.pal, d = Math.hypot(p.x - c.x, p.z - c.z);
    if (!g.flags.pal) { c.yaw = 3.14 + Math.sin(g.time * 1.5) * 0.3; c.p.pose(dt, w, { ...c, speed: 0 }); if (Math.random() < dt * 0.8 && d < 16) { sfx('click', d); g.particles.add(c.x, c.y + 1, c.z, { col: '#7fe3d2', glow: 1, g: -0.8 }); } return; }
    if (d > 18 || Math.abs(c.y - p.y) > 9 && (p.ground || Math.abs(c.y - p.y) > 24)) { c.x = p.x - Math.sin(p.yaw) * 1.5; c.z = p.z - Math.cos(p.yaw) * 1.5; c.y = p.y + 0.5; c.vy = 0; if (BLOCKS[w.get(Math.floor(c.x), Math.floor(c.y), Math.floor(c.z))].solid) { c.x = p.x; c.z = p.z; } }
    this.walk(c, dt, p.x, p.z, d > 2.6 ? Math.min(7, 1.5 + d) : 0); if (d < 2.6) c.yaw = turn(c.yaw, Math.atan2(p.x - c.x, p.z - c.z), dt * 4); c.p.pose(dt, w, { ...c, speed: Math.hypot(c.vx, c.vz), air: !c.ground, act: (g.still || 0) > 12 ? 'sit' : null });
  }
  // 시선에 걸리는 사람이나 몹. {who, t}
  pick(o, v, max) {
    let best = null; const test = (e, type) => { const X = [[e.x - e.r - 0.12, e.x + e.r + 0.12, o.x, v.x], [e.y, e.y + e.h + 0.1, o.y, v.y], [e.z - e.r - 0.12, e.z + e.r + 0.12, o.z, v.z]]; let a = 0, b = max; for (const [lo, hi, p, d] of X) { if (Math.abs(d) < 1e-6) { if (p < lo || p > hi) return; continue; } let t0 = (lo - p) / d, t1 = (hi - p) / d; if (t0 > t1) [t0, t1] = [t1, t0]; a = Math.max(a, t0); b = Math.min(b, t1); } if (a <= b && (!best || a < best.t)) best = { who: e, type, t: a }; };
    for (const n of this.npcs) if (!n.off) test(n, 'npc'); test(this.pal, 'pal'); for (const m of this.list) if (!m.dead) test(m, 'mob'); return best;
  }
}
