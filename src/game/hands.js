// 4막 보스 큰바늘과 작은바늘: 시계가 한 바퀴 돌 때마다 자리를 바꿔 근무를 선다. 빗장 셋을 한꺼번에 걸면 둘 다 멈춘다.
import { move } from './physics.js';
import { sfx } from '../ui/audio.js';

const R = (a, b) => a + Math.random() * (b - a), turn = (a, b, k) => a + Math.atan2(Math.sin(b - a), Math.cos(b - a)) * Math.min(1, k), NAME = { bighand: '큰바늘', smallhand: '작은바늘' };
const other = (M, m) => M.list.find(q => q.t.duo && q !== m && !q.gone), out = m => m.down || m.calm, ROUND = 20;
export const pair = list => list.filter(m => m.t.duo && !m.gone);
function finish(M, how) { // 둘 다 멈춰 섰다
  const g = M.game, L = pair(M.list); for (const m of L) { m.calm = true; m.act = null; m.stun = 0; m.atk = 0; } for (const m of M.list) if (m.kind === 'guard' && !m.dead) { m.dead = 0.01; }
  g.shake = 0.6; sfx('ring'); g.sayBoss(how ? '정각……입니까?' : '교대, 없음. 근무, 끝.', '큰바늘'); if (how) { g.flags.stopclock = 1; g.toast('시곗바늘이 멈췄다. 둘이 나란히 멈춰 선다', 'done'); }
  setTimeout(() => { if (g.region === 'noon') g.scene_('S28b', () => { g.openTower(); g.emit('calm', { k: 'hands' }); g.toast('북쪽 문이 열렸다. 뛰어내려 접는 연을 펴자', 'done'); }); }, 1800);
}
export const hands = {
  hit(M, m, dmg, back) {
    const g = M.game, H = g.hands, on = !H || H.on === m.kind || out(other(M, m) || { down: 1 }); if (out(m)) return; if (!on) { dmg *= 0.12; if (!g.flags.dutyTip) { g.flags.dutyTip = 1; g.toast('물러난 쪽은 방패를 세우고 있다. 근무 중인 쪽을 노리자'); } } else if (back) dmg *= 1.4; if (m.stun > 0) dmg *= 1.3;
    m.hp -= dmg; m.flash = 0.6; g.emit('damage', { x: m.x, y: m.y + m.h, z: m.z, n: Math.max(1, Math.round(dmg)), crit: back && on }); sfx(on ? 'hit' : 'click', g.dist(m)); g.particles.burst(m.x, m.y + m.h * 0.6, m.z, 6, on ? ['#ffd35c', '#8fa6e8'] : ['#c3cbd0'], 4, { glow: 1 });
    if (m.hp <= 0) { m.hp = 0; m.down = true; m.act = null; m.kneel = true; sfx('boom'); g.shake = 0.5; const o = other(M, m); g.particles.burst(m.x, m.y + 1.5, m.z, 50, ['#ffd35c', '#8fa6e8', '#8e979d'], 7); if (!o || out(o)) finish(M, false); else { g.sayBoss('교대. ……교대?', NAME[o.kind]); H.on = o.kind; } }
  },
  clock(M, dt) { // 한 바퀴마다 자리를 바꾼다. 빗장도 이때 튕겨 나온다
    const g = M.game, H = g.hands ||= { t: ROUND, on: 'bighand' }, L = pair(M.list); if (!L.length || L[0].calm) return; const pins = [...g.world.entities.values()].filter(e => e.type === 'pin'); let n = 0; for (const e of pins) { if (e.wait > 0 && (e.wait -= dt) <= 0) sfx('click', g.dist(e)); if (e.wait > 0) n++; }
    if (n >= 3) { finish(M, true); return; } H.t -= dt; if (H.t < 3 && Math.floor(H.t * 2) !== H.k) { H.k = Math.floor(H.t * 2); sfx('stick'); } if (H.t > 0) return; H.t = ROUND; sfx('ring'); g.shake = 0.35;
    const [a, b] = L; if (!b || out(a) || out(b)) return; for (const m of L) g.particles.burst(m.x, m.y + 1.4, m.z, 26, ['#ffd35c', '#8fa6e8', '#fff2c4'], 5, { glow: 1 }); [a.x, b.x] = [b.x, a.x]; [a.z, b.z] = [b.z, a.z]; a.act = b.act = null; a.cool = b.cool = 0.8; H.on = H.on === 'bighand' ? 'smallhand' : 'bighand'; g.sayBoss(H.on === 'bighand' ? '교대. 큰바늘, 근무.' : '교대. 작은바늘, 근무.', NAME[H.on]);
  },
  step(M, m, dt, d, dx, dz) {
    const g = M.game, p = g.player, A = g.places.tower, H = g.hands || {}, big = m.kind === 'bighand', o = other(M, m), duty = H.on === m.kind || !o || out(o), mad = !o || out(o) || m.hp < m.max * 0.45; m.y < A.y - 3 && Object.assign(m, { x: A.x, y: A.y, z: A.z, vy: 0 });
    if (m.calm || m.down) { M.walk(m, dt, m.x, m.z, 0); m.kneel = m.down || !g.flags.stopclock; return; }
    if (p.dead || d > 26 || p.y < A.y - 4) { m.act = null; M.walk(m, dt, A.x + (big ? -5 : 5), A.z - 5, Math.hypot(A.x + (big ? -5 : 5) - m.x, A.z - 5 - m.z) > 1 ? 2.5 : 0); m.hp = Math.min(m.max, m.hp + dt * (p.dead ? 60 : 12)); if (d > 44 || p.dead > 1.5) { m.gone = true; m.p.remove(); } return; }
    if (!duty) { m.act = null; const s = big ? -1 : 1, tx = A.x + s * 6.5, tz = A.z - 6; M.walk(m, dt, tx, tz, Math.hypot(tx - m.x, tz - m.z) > 1 ? 3.4 : 0); m.yaw = turn(m.yaw, Math.atan2(dx, dz), dt * 5); return; }
    m.act ??= null; const end = c => { m.act = null; m.cool = c; m.did = 0; }, face = k => { m.yaw = turn(m.yaw, Math.atan2(dx, dz), dt * k); };
    if (!m.act) {
      M.walk(m, dt, p.x, p.z, d > (big ? 3.6 : 1.9) ? (big ? 2.9 : 5) * (mad ? 1.25 : 1) : 0); face(6);
      if (m.cool <= 0 && d < 13) { m.act = big ? (d < 4.2 && Math.random() < 0.6 ? 'sweep' : 'thrust') : d < 4 && Math.random() < 0.4 ? 'spin' : 'dash'; m.at = 0; m.did = 0; m.ax = dx / (d || 1); m.az = dz / (d || 1); sfx('beep'); } return;
    }
    m.at += dt; const mark = (x, z) => g.particles.add(x, m.y + 0.12, z, { col: '#ff5a3a', glow: 1, g: 0, life: 0.22, size: 0.15 });
    if (m.act === 'thrust') { // 긴 창으로 앞을 꿰뚫는다
      M.walk(m, dt, m.x, m.z, 0); const T = mad ? 0.6 : 0.8, L = 8; if (m.at < T * 0.7) { m.ax += (dx / (d || 1) - m.ax) * dt * 6; m.az += (dz / (d || 1) - m.az) * dt * 6; } m.yaw = turn(m.yaw, Math.atan2(m.ax, m.az), dt * 12); for (let i = 0; i < 3; i++) { const l = R(1, L), s = R(-0.8, 0.8); mark(m.x + m.ax * l - m.az * s, m.z + m.az * l + m.ax * s); }
      if (m.at > T && !m.did) { m.did = 1; m.atk = 0.01; sfx('swing'); sfx('boom', d + 6); g.shake = 0.3; const f = dx * m.ax + dz * m.az, s = Math.abs(dx * -m.az + dz * m.ax); for (let i = 0; i < 18; i++) { const l = R(1, L); g.particles.add(m.x + m.ax * l, m.y + 1.3, m.z + m.az * l, { col: '#dfe8ff', glow: 1, g: 0, vx: m.ax * 6, vz: m.az * 6, life: 0.25, size: 0.12 }); } if (f > 0 && f < L && s < 1.1 && p.y - m.y < 2.2) p.hurt(m.t.dmg, m.ax, m.az, 11); } if (m.at > T + 0.55) end(mad ? 0.8 : 1.4);
    } else if (m.act === 'sweep' || m.act === 'spin') { // 둘레를 휩쓴다
      const r = big ? 4.6 : 3, T = big ? 0.8 : 0.5; M.walk(m, dt, m.x, m.z, 0); for (let i = 0; i < 3; i++) { const a = R(0, 6.28); mark(m.x + Math.cos(a) * r, m.z + Math.sin(a) * r); } if (m.at > T && !m.did) { m.did = 1; m.atk = 0.01; sfx('swing'); g.shake = 0.25; for (let i = 0; i < 26; i++) { const a = i / 26 * 6.28; g.particles.add(m.x + Math.cos(a) * r * 0.8, m.y + 1, m.z + Math.sin(a) * r * 0.8, { vx: Math.cos(a + 1.5) * 7, vz: Math.sin(a + 1.5) * 7, g: 0, col: '#dfe8ff', glow: 1, life: 0.3, size: 0.11 }); } if (d < r + 0.2 && p.y - m.y < 1.4) p.hurt(m.t.dmg * 0.9, dx / (d || 1), dz / (d || 1), 10); } if (m.at > T + 0.5) end(mad ? 0.7 : 1.2);
    } else { // dash: 짧은 칼로 파고든다 (두 번, 급하면 세 번)
      const k = m.at % 0.85, n = Math.floor(m.at / 0.85), max = mad ? 3 : 2; if (n >= max) { end(mad ? 0.7 : 1.3); return; } if (k < 0.45) { M.walk(m, dt, m.x, m.z, 0); face(12); m.ax = dx / (d || 1); m.az = dz / (d || 1); m.did = n; for (let i = 0; i < 2; i++) { const l = R(1, 6); mark(m.x + m.ax * l, m.z + m.az * l); } }
      else { if (!m.cut || m.cut < 1) { m.cut = 1; m.atk = 0.01; sfx('swing'); } m.vx = m.ax * 16; m.vz = m.az * 16; m.vy -= 24 * dt; move(g.world, m, dt, 0.6); if (m.did === n && d < 1.7 && p.y - m.y < 1.8) { m.did = n + 0.5; p.hurt(m.t.dmg * 0.8, m.ax, m.az, 7); } } if (k < 0.1) m.cut = 0;
    }
  },
};
