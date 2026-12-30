// 3막 보스 주워담이: 부서진 동료를 제 몸에 붙인 정비 담당. 때리기보다 큰 집게로 하나씩 떼어 내야 빠르다.
import { move } from './physics.js';
import { sfx } from '../ui/audio.js';

const R = (a, b) => a + Math.random() * (b - a), turn = (a, b, k) => a + Math.atan2(Math.sin(b - a), Math.cos(b - a)) * Math.min(1, k), LIMB = 100, SAY = ['여기, 붙어 있어.', '떨어지면 안 돼.', '내가, 고쳐 줄게.', '하나, 둘…… 하나가 없어.', '아프면 말해. 말할 수 있으면.', '거의 다 고쳤어. 거의.'];
const parts = m => Math.ceil(m.hp / LIMB);
function shed(M, m, n, by) { // 붙어 있던 몸이 떨어진다
  const g = M.game; sfx('breaks'); sfx('ring', 8); g.particles.burst(m.x, m.y + m.h * 0.6, m.z, 26, ['#8e979d', '#a8683f', '#5c9a8c', '#ffd35c'], 7); g.drop('scrap', 1 + ((Math.random() * 2) | 0), m.x + R(-1, 1), m.y + 2, m.z + R(-1, 1));
  m.bells = (m.bells || 0) + n; const left = parts(m); if (by) g.toast(`${by} 붙어 있던 몸을 떼어 냈다. 남은 것 ${left}개`, 'done'); if (left && left % 3 === 0) g.sayBoss(SAY[(Math.random() * SAY.length) | 0], '주워담이');
}
export const heap = {
  hit(M, m, dmg, crit) {
    const g = M.game; dmg *= m.stun > 0 ? 0.7 : 0.17; const was = parts(m); m.hp = Math.max(0, m.hp - dmg); m.flash = 0.5; m.tired = (m.tired || 0) + dmg; g.emit('damage', { x: m.x, y: m.y + m.h, z: m.z, n: Math.round(dmg), crit: m.stun > 0 }); sfx('hit', g.dist(m)); g.particles.burst(m.x, m.y + m.h * 0.5, m.z, 5, ['#ffd35c', '#a8683f'], 4);
    const n = was - parts(m); if (n > 0) shed(M, m, n); if (!g.flags.clawTip && m.tired > 28) { g.flags.clawTip = 1; g.toast('단단히 엉켜 있다. 돌아가는 큰 집게 앞으로 데려가자'); }
  },
  yank(M, m, e, big) {
    const g = M.game, was = parts(m); m.hp = Math.max(0, m.hp - LIMB * (big ? 1 : 0.5)); m.stun = big ? 2.4 : 1.2; m.act = null; m.flash = 1; g.shake = 0.35; sfx('machine', g.dist(m)); e.grab = 1; const n = was - parts(m); if (n > 0) shed(M, m, n, big ? '큰 집게가' : '집게팔이');
    for (let i = 0; i < 16; i++) { const t = i / 16; g.particles.add(m.x + (e.x + 0.5 - m.x) * t, m.y + 2 + (e.y + 2.5 - m.y - 2) * t, m.z + (e.z + 0.5 - m.z) * t, { col: '#ffd35c', glow: 1, g: 1, life: 0.6 }); }
  },
  step(M, m, dt, d, dx, dz) {
    const g = M.game, p = g.player, w = g.world, A = g.places.ruin, k = m.hp / m.max, size = m.calm ? 0.42 : 0.55 + k * 0.6; m.size = (m.size ?? size) + (size - (m.size ?? size)) * Math.min(1, dt * 3); m.p.root.scale.setScalar(m.size); m.h = 4.2 * m.size; m.r = 1.35 * m.size;
    if (m.calm) { m.kneel = false; M.walk(m, dt, m.x, m.z, 0); m.yaw = turn(m.yaw, Math.atan2(dx, dz), dt * 3); if (!m.told) { m.told = true; g.scene_('S21b', () => { g.give('cracked_bell', 12); m.gone = true; m.p.remove(); g.particles.burst(m.x, m.y + 1, m.z, 24, ['#ffd35c', '#7fe3d2'], 3, { glow: 1, g: -0.8 }); g.emit('calm', { k: 'heap' }); }); } return; }
    if (m.hp <= 0) { m.calm = true; m.act = null; m.stun = 0; sfx('ring'); g.shake = 0.6; g.particles.burst(m.x, m.y + 1.5, m.z, 80, ['#8e979d', '#a8683f', '#5c9a8c', '#ffd35c'], 9); return; }
    if (p.dead || d > 30) { m.act = null; M.walk(m, dt, A.x - 5, A.z, Math.hypot(A.x - 5 - m.x, A.z - m.z) > 1.5 ? 1.8 : 0); if (p.dead) m.hp = Math.min(m.max, m.hp + dt * 40); return; }
    // 돌아가는 집게가 가까이 온 몸을 붙잡는다
    for (const e of w.entities.values()) { if (e.type !== 'bigclaw' && e.type !== 'gripper') continue; const big = e.type === 'bigclaw'; e.wait = Math.max(0, (e.wait || 0) - dt * Math.abs(e.rpm || 0) / 16); if (!e.rpm || e.wait > 0 || !(m.stun <= 0)) continue; if (big && Math.random() < dt * 12) g.particles.add(e.x + 0.5 + R(-0.5, 0.5), e.y + R(1, 4), e.z + 0.5 + R(-0.5, 0.5), { col: '#7fe3d2', glow: 1, g: -0.6, size: 0.08 }); if (Math.hypot(e.x + 0.5 - m.x, e.z + 0.5 - m.z) < (big ? 4.4 : 2.6) + m.r * 0.4 && Math.abs(e.y - m.y) < 4) { e.wait = big ? 6.5 : 9; heap.yank(M, m, e, big); return; } }
    const mad = k < 0.5; m.act ??= null; const end = c => { m.act = null; m.cool = c; m.did = 0; };
    if (!m.act) {
      M.walk(m, dt, p.x, p.z, d > m.r + 1.6 ? (mad ? 3.6 : 2.6) : 0); m.turns ??= 0;
      if (m.cool <= 0) { m.turns++; m.act = m.turns % 5 === 0 && m.hp < m.max - LIMB ? 'gather' : d < 5.5 * m.size + 1 ? 'press' : Math.random() < 0.55 ? 'hug' : 'throw'; m.at = 0; m.did = 0; m.tired = 0; m.ax = dx / (d || 1); m.az = dz / (d || 1); m.atk = 0.01; sfx('beep'); if (m.act === 'gather') g.sayBoss('이것도, 고쳐 줄게.', '주워담이'); } return;
    }
    m.at += dt;
    if (m.act === 'press') { // 두 팔로 내리누른다
      M.walk(m, dt, m.x, m.z, 0); const cx = m.x + m.ax * 2.4 * m.size, cz = m.z + m.az * 2.4 * m.size, r = 3.4 * m.size + 0.6; for (let i = 0; i < 3; i++) { const a = R(0, 6.28); g.particles.add(cx + Math.cos(a) * r, m.y + 0.15, cz + Math.sin(a) * r, { col: '#ff5a3a', glow: 1, g: 0, life: 0.25, size: 0.16 }); }
      if (m.at > 0.85 && !m.did) { m.did = 1; sfx('boom', d); g.shake = 0.55; g.particles.burst(cx, m.y + 0.3, cz, 34, ['#a8683f', '#6b7177', '#ffd35c'], 7); if (Math.hypot(p.x - cx, p.z - cz) < r && p.y - m.y < 1.5) p.hurt(m.t.dmg, m.ax, m.az, 10); } if (m.at > 1.4) end(mad ? 1 : 1.7);
    } else if (m.act === 'hug') { // 끌어안으려고 달려든다
      if (m.at < 0.75) { M.walk(m, dt, m.x, m.z, 0); m.yaw = turn(m.yaw, Math.atan2(dx, dz), dt * 7); m.ax = dx / (d || 1); m.az = dz / (d || 1); g.particles.steam(m.x, m.y + m.h, m.z, 1.8); }
      else { m.vx = m.ax * 11; m.vz = m.az * 11; m.vy -= 24 * dt; move(w, m, dt, 1.1); if (!m.did && d < m.r + 1.1 && p.y - m.y < 2.4) { m.did = 1; p.hurt(m.t.dmg * 0.85, m.ax, m.az, 4); p.vx *= 0.3; p.vz *= 0.3; g.sayBoss('붙잡았다. 이제 안 떨어져.', '주워담이'); } if (m.at > 1.65 || m.blocked) { if (m.blocked) { g.shake = 0.4; sfx('boom', d); m.stun = 1.3; } end(mad ? 0.9 : 1.6); } }
    } else if (m.act === 'throw') { // 고철을 던진다
      M.walk(m, dt, m.x, m.z, 0); m.yaw = turn(m.yaw, Math.atan2(dx, dz), dt * 7); const n = mad ? 6 : 4; if (m.at > 0.5 + m.did * 0.28 && m.did < n) { m.did++; M.shoot(m.x, m.y + m.h * 0.8, m.z, p.x + p.vx * 0.4 + R(-1.2, 1.2), p.y + 0.9, p.z + p.vz * 0.4 + R(-1.2, 1.2), 14, 12, true); } if (m.at > 0.9 + n * 0.28) end(mad ? 0.8 : 1.4);
    } else { // gather: 흩어진 몸을 다시 붙인다. 충분히 때리거나 집게로 잡으면 끊긴다
      M.walk(m, dt, m.x, m.z, 0); for (let i = 0; i < 2; i++) { const a = R(0, 6.28), r = R(3, 6); g.particles.add(m.x + Math.cos(a) * r, m.y + R(0, 2), m.z + Math.sin(a) * r, { vx: -Math.cos(a) * r * 1.6, vz: -Math.sin(a) * r * 1.6, vy: 1, g: 0, col: i ? '#a8683f' : '#8e979d', size: 0.14, life: 0.55 }); }
      if (m.tired > 22) { m.stun = 1.5; g.toast('다시 붙이던 손을 놓쳤다'); end(1.2); } else if (m.at > 3.2) { m.hp = Math.min(m.max, m.hp + LIMB * 0.8); sfx('machine'); end(1); }
    }
  },
};
