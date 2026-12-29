import { move, inWater } from './physics.js';
import { ITEMS } from '../data/items.js';
import { sfx } from '../ui/audio.js';

export const xpFor = lv => Math.round(40 * Math.pow(lv, 1.45));
export class Player {
  constructor(game) {
    this.game = game; Object.assign(this, { ride: null, glide: false, lifted: false, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, r: 0.3, h: 1.75, yaw: 0, pitch: 0, eye: 1.6, level: 1, xp: 0, points: 0, stats: { hand: 0, frame: 0, ear: 0 }, hp: 100, st: 100, coin: 0, flash: 0, inv: 0, dead: 0, regen: 0, ringCd: 0, ammo: 0, bob: 0, fly: false, dash: 0, dashCd: 0, edge: 0 });
  }
  get maxHp() { return 100 + (this.level - 1) * 6 + this.stats.hand * 8; }
  get maxSt() { return 100 + this.stats.ear * 8; }
  get dmgMul() { return 1 + (this.level - 1) * 0.04 + this.stats.hand * 0.09; }
  get mineMul() { return 1 + this.stats.frame * 0.12; }
  get def() { const b = this.game.inv.equip.body; return b ? ITEMS[b.k].def : 0; }
  get trinket() { const t = this.game.inv.equip.trinket; return t ? ITEMS[t.k].trinket : null; }
  get moving() { return Math.hypot(this.vx, this.vz) > 0.6; }
  // 구르기: 잠깐 무적. 맞기 직전에 구르면 다음 공격이 강해진다
  roll(i) {
    if (this.dead || this.dashCd > 0 || this.st < 22) return false; const f = i.f || i.s ? i.f : -1, s = i.s, l = Math.hypot(f, s), sn = Math.sin(this.yaw), cs = Math.cos(this.yaw);
    this.st -= 22; this.dash = 0.3; this.dashCd = 0.55; this.near = false; this.dx = (sn * f - cs * s) / l; this.dz = (cs * f + sn * s) / l; if (this.ground) this.vy = 2.6; sfx('swing'); this.game.particles.burst(this.x, this.y + 0.2, this.z, 8, ['#d9d0bd', '#b9ae98'], 2.5); return true;
  }
  update(dt, i) { // i: {f, s, jump, sprint, sneak}
    const w = this.game.world; this.flash = Math.max(0, this.flash - dt * 2.5); this.inv = Math.max(0, this.inv - dt); this.ringCd = Math.max(0, this.ringCd - dt);
    if (this.dead) { this.dead += dt; this.vx = this.vz = 0; this.vy -= 24 * dt; move(w, this, dt); return; }
    const wet = inWater(w, this.x, this.y + 0.4, this.z), deep = inWater(w, this.x, this.y + 1.1, this.z); if (wet && !this.wet && this.vy < -4) { sfx('splash'); this.game.particles.burst(this.x, this.y + 0.6, this.z, 18, ['#bfe6f0', '#7fc0d8'], 5); } this.wet = wet; this.deep = inWater(w, this.x, this.y + this.eye, this.z);
    const run = i.sprint && i.f > 0.3 && this.st > 1 && !i.sneak; let sp = (i.sneak ? 1.7 : run ? 6.6 : 4.4) * (wet ? 0.6 : 1); const len = Math.max(1, Math.hypot(i.f, i.s)), sn = Math.sin(this.yaw), cs = Math.cos(this.yaw);
    const tx = (sn * i.f - cs * i.s) / len * sp, tz = (cs * i.f + sn * i.s) / len * sp, k = Math.min(1, dt * (this.ground ? 13 : 3.5)); this.vx += (tx - this.vx) * k; this.vz += (tz - this.vz) * k; this.running = run && this.moving;
    if (this.running) this.st = Math.max(0, this.st - dt * 9); else if (!this.hover) this.st = Math.min(this.maxSt, this.st + dt * 16);
    this.vy -= (wet ? 7 : 25) * dt; if (wet) { this.vy = Math.max(this.vy, -3); if (i.jump) this.vy = Math.min(this.vy + 24 * dt, deep ? 3.6 : 5.6); }
    this.hover = false;
    if (i.jump && this.ground && !wet) { this.vy = this.trinket === 'boots' ? 11.2 : 8.3; this.ground = false; sfx('jump'); this.jumped = true; }
    else if (i.jump && !this.ground && !wet && this.trinket === 'pack' && this.st > 0 && this.vy < 4 && !this.jumped) { this.hover = true; this.vy = Math.min(4.6, this.vy + 46 * dt); this.st -= dt * 26; if (Math.random() < dt * 30) this.game.particles.steam(this.x - sn * 0.3, this.y + 0.7, this.z - cs * 0.3, 1.2); }
    if (!i.jump) this.jumped = false;
    // 접는 연: 떨어지는 동안 점프를 누르고 있으면 펴진다
    this.glide = !!(i.jump && !this.ground && !wet && !this.jumped && !this.hover && this.game.flags.kite && (this.vy < 0.5 || this.lifted)); if (this.glide) { if (this.vy < -2) this.vy += (-2 - this.vy) * Math.min(1, dt * 9); const g = Math.min(1, dt * 2.2), l = 8.2; this.vx += (tx / sp * l - this.vx) * g; this.vz += (tz / sp * l - this.vz) * g; }
    if (i.auto && this.blocked && this.ground && (i.f || i.s)) this.vy = 8.3;
    this.dashCd = Math.max(0, this.dashCd - dt); this.edge = Math.max(0, this.edge - dt); if (this.dash > 0) { this.dash -= dt; const v = wet ? 7 : 12.5; this.vx = this.dx * v; this.vz = this.dz * v; if (this.dash <= 0) { this.vx *= 0.4; this.vz *= 0.4; } }
    const px = this.x, pz = this.z, falling = this.vy; if (i.sneak && this.ground) { const o = { ...this }; move(w, this, dt); if (!this.ground) { Object.assign(this, { x: o.x, y: o.y, z: o.z, vx: 0, vz: 0, vy: 0, ground: true }); } } else move(w, this, dt);
    if (this.ground && falling < -15 && !wet && this.trinket !== 'boots') this.hurt((-falling - 14) * 5, 0, 0, 0, true); this.x = Math.min(190, Math.max(2, this.x)); this.z = Math.min(190, Math.max(2, this.z));
    if (this.ground) { this.bob += Math.hypot(this.x - px, this.z - pz); if (this.bob - (this.lastStep || 0) > 2.1) { this.lastStep = this.bob; sfx('step'); } }
    this.regen += dt; if (this.regen > 6) this.hp = Math.min(this.maxHp, this.hp + dt * 2.2);
  }
  hurt(n, dx, dz, kb = 7, raw = false) {
    if (this.dead) return; if (this.dash > 0 && !raw) { if (!this.near) { this.near = true; this.game.emit('near', {}); this.edge = 3; this.st = Math.min(this.maxSt, this.st + 22); this.game.slow = 0.4; sfx('beep'); this.game.toast('간발의 차! 다음 공격이 강해진다', 'done'); } return; } if (this.inv > 0) return; if (!raw) n *= 1 - this.def; this.hp -= n; this.flash = 1; this.inv = 0.45; this.regen = 0; this.vx += dx * kb; this.vz += dz * kb; if (kb) this.vy = Math.max(this.vy, 3.5); sfx('hurt'); this.game.shake = Math.max(this.game.shake, 0.25); if (this.hp < this.maxHp * 0.3) this.game.bark('체력낮음', 40);
    if (this.hp <= 0) { this.hp = 0; this.dead = 0.01; this.game.emit('death', {}); }
  }
}
