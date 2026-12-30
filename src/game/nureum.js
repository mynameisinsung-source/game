// 5막의 누름: 이길 수 없는 상대. 땅을 누르고, 물결을 보내고, 손바닥으로 민다. 때려도 줄지 않는다.
import { move } from './physics.js';
import { sfx } from '../ui/audio.js';
const R = (a, b) => a + Math.random() * (b - a), turn = (a, b, k) => a + Math.atan2(Math.sin(b - a), Math.cos(b - a)) * Math.min(1, k);
export const nureum = {
  hit(M, m) { const g = M.game; m.flash = 0.25; sfx('click', g.dist(m)); g.particles.burst(m.x, m.y + 2, m.z, 4, ['#f6f3ea', '#c3cbd0'], 3); g.flags.hitNureum = (g.flags.hitNureum || 0) + 1; if (g.flags.hitNureum === 1) g.toast('꿈쩍도 하지 않는다. 누름이 고개를 젓는다'); },
  step(M, m, dt, d, dx, dz) {
    const g = M.game, p = g.player, A = g.places.mouth;
    if (m.calm) { const at = g.prog[2] >= 3 || g.quest?.id !== 'hold' ? [106.5, 119] : [106.5, 118.5], l = Math.hypot(at[0] - m.x, at[1] - m.z); M.walk(m, dt, ...at, l > 0.6 ? 3 : 0); if (l < 1) { m.act = 'press'; m.yaw = turn(m.yaw, Math.PI, dt * 4); } return; }
    if (p.dead || d > 30) { m.act = null; M.walk(m, dt, A.x, A.z + 4, Math.hypot(A.x - m.x, A.z + 4 - m.z) > 1.5 ? 2.5 : 0); return; }
    const mad = (g.holdT || 0) > 60, end = c => { m.act = null; m.cool = c; }, mark = (x, z, c = '#ff5a3a') => g.particles.add(x, m.y + 0.14, z, { col: c, glow: 1, g: 0, life: 0.24, size: 0.16 });
    // 땅을 타고 퍼지는 물결: 뛰어넘는다
    if (m.wave) { const v = m.wave; v.r += dt * 9; for (let i = 0; i < 16; i++) { const a = R(0, 6.283); g.particles.add(v.x + Math.cos(a) * v.r, m.y + 0.2, v.z + Math.sin(a) * v.r, { col: '#f1eee6', g: 3, vy: 2.4, size: 0.15, life: 0.3 }); } const q = Math.hypot(p.x - v.x, p.z - v.z); if (!v.did && Math.abs(q - v.r) < 0.6 && p.y - m.y < 0.55) { v.did = 1; p.hurt(m.t.dmg * 0.7, (p.x - v.x) / (q || 1), (p.z - v.z) / (q || 1), 7); } if (v.r > 13) m.wave = null; }
    if (!m.act) { M.walk(m, dt, p.x, p.z, d > 4 ? (mad ? 3.4 : 2.6) : 0); m.yaw = turn(m.yaw, Math.atan2(dx, dz), dt * 5); if (m.cool <= 0 && d < 15) { m.act = d > 7 ? (Math.random() < 0.55 ? 'shove' : 'clap') : Math.random() < 0.6 ? 'press' : 'clap'; m.at = 0; m.did = 0; m.tx = p.x; m.tz = p.z; sfx('beep'); if ((m.talked = (m.talked || 0) + 1) % 4 === 1) g.sayBoss(['(돌아가.)', '(다친다. 돌아가.)', '(나는 누르는 일만 안다.)', '(여기는 안 된다. 다들 앉아 있다.)'][(m.talked >> 2) % 4], '누름'); } return; }
    m.at += dt;
    if (m.act === 'press') { // 손바닥으로 땅을 누른다
      const T = mad ? 0.85 : 1.1; M.walk(m, dt, m.x, m.z, 0); if (m.at < T * 0.6) { m.tx += (p.x - m.tx) * dt * 4; m.tz += (p.z - m.tz) * dt * 4; const l = Math.hypot(m.tx - m.x, m.tz - m.z); if (l > 5) { m.tx = m.x + (m.tx - m.x) / l * 5; m.tz = m.z + (m.tz - m.z) / l * 5; } } m.yaw = turn(m.yaw, Math.atan2(m.tx - m.x, m.tz - m.z), dt * 7); for (let i = 0; i < 4; i++) { const a = R(0, 6.28); mark(m.tx + Math.cos(a) * 3, m.tz + Math.sin(a) * 3); }
      if (m.at > T && !m.did) { m.did = 1; sfx('boom', d); g.shake = 0.6; g.particles.burst(m.tx, m.y + 0.3, m.tz, 36, ['#f6f1e5', '#dcd3bf', '#ffffff'], 7); if (Math.hypot(p.x - m.tx, p.z - m.tz) < 3.1 && p.y - m.y < 1.8) p.hurt(m.t.dmg, dx / (d || 1), dz / (d || 1), 9); } if (m.at > T + 0.7) end(mad ? 0.7 : 1.3);
    } else if (m.act === 'clap') { // 물결
      M.walk(m, dt, m.x, m.z, 0); for (let i = 0; i < 3; i++) { const a = R(0, 6.28); mark(m.x + Math.cos(a) * 1.8, m.z + Math.sin(a) * 1.8, '#ffd35c'); } if (m.at > 0.9 && !m.did) { m.did = 1; m.wave = { x: m.x, z: m.z, r: 1, did: 0 }; sfx('boom', d); g.shake = 0.45; } if (m.at > (mad ? 1.5 : 2)) end(mad ? 0.6 : 1.2);
    } else { // 두 손바닥으로 밀며 걸어온다
      if (m.at < 0.8) { M.walk(m, dt, m.x, m.z, 0); m.yaw = turn(m.yaw, Math.atan2(dx, dz), dt * 8); m.ax = dx / (d || 1); m.az = dz / (d || 1); for (let i = 0; i < 4; i++) { const l = R(1, 11), s = R(-1.6, 1.6); mark(m.x + m.ax * l - m.az * s, m.z + m.az * l + m.ax * s); } }
      else { m.vx = m.ax * 12; m.vz = m.az * 12; m.vy -= 24 * dt; move(g.world, m, dt, 1.1); if (!m.did && d < 2.8 && p.y - m.y < 3) { m.did = 1; p.hurt(m.t.dmg * 0.8, m.ax, m.az, 15); g.shake = 0.4; sfx('boom', d); } if (m.at > 1.8 || m.blocked) end(mad ? 0.8 : 1.5); }
    }
  },
};
