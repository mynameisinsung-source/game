// 5막 볕받이의 규칙: 볕에 데기, 도는 소리를 꺼리는 마을, 기다리기, 빛 자물쇠, 무너지는 덮개. 각 함수는 Game을 받는다.
import { B } from '../data/blocks.js';
import { SALT, WALLS, LIGHTS, TICKERS, BRACES } from '../world/salt.js';
import { PLATE_TEXT } from '../data/salt-story.js';
import { sfx } from '../ui/audio.js';

export const WAIT = 60, HOLD = 120, SAG = 60, TURNS = 6; // 기다리는 초, 버티는 초, 덮개가 무너지기까지의 초, 버팀대를 돌리는 횟수
const is = (g, id) => !g.done && g.quest?.id === id;
const nearest = (g, list) => list.sort((a, b) => Math.hypot(a.x - g.player.x, a.z - g.player.z) - Math.hypot(b.x - g.player.x, b.z - g.player.z))[0], left = (g, type) => [...g.world.entities.values()].filter(e => e.type === type && !e.on && !e.lock).map(e => ({ x: e.x + 0.5, y: e.y, z: e.z + 0.5 }));
// 여럿 가운데 가장 가까운 남은 곳을 가리킨다
export function spot(g, at) { if (at === 'tickers') return Object.assign(nearest(g, left(g, 'ticker')) || { ...SALT.camp }, { name: '시계 말뚝' }); if (at === 'plates') return Object.assign(nearest(g, left(g, 'nameplate')) || { ...SALT.names }, { name: '벽감' }); if (at === 'braces') return Object.assign(nearest(g, left(g, 'brace')) || { ...SALT.mouth }, { name: '버팀대' }); if (at === 'lights') { const L = left(g, 'lightlock').sort((a, b) => a.x - b.x)[0]; return L ? Object.assign(L, { name: '빛 자물쇠' }) : SALT.names; } return null; }
// ---- 기계 쓰기. 처리했으면 true
export function useSalt(g, e, it) {
  const hand = () => { g.swing = 1; };
  if (e.type === 'mirror' && !(it?.machine || it?.block)) { hand(); const c = [0, 4, 1, 5]; e.d = c[(c.indexOf(e.d) + 1) % 4]; g.world.version++; sfx('ring'); g.particles.burst(e.x + 0.5, e.y + 0.8, e.z + 0.5, 6, ['#fff6cc', '#dff2f4'], 2, { glow: 1 }); return true; }
  if (e.type === 'ticker') { if (e.on) { g.toast('천에 싸여 조용하다'); return true; } if (is(g, 'quiet') && g.prog[1] < 1) { g.toast('째깍, 째깍. 정시국의 도장이 찍혀 있다'); return true; } hand(); e.on = true; sfx('place'); g.particles.burst(e.x + 0.5, e.y + 1, e.z + 0.5, 14, ['#f6f3ea', '#e2dccb'], 2.4); g.emit('wrap', {}); return true; }
  if (e.type === 'nameplate') { hand(); const i = [...g.world.entities.values()].filter(q => q.type === 'nameplate').indexOf(e), T = PLATE_TEXT[i % PLATE_TEXT.length], first = !e.on; e.on = true; sfx('click'); g.say(T.map(t => ['새긴 글씨', t]), () => { if (first) g.emit('read', {}); }); return true; }
  if (e.type === 'brace') { if (g.sag === undefined || e.lock) { g.toast(e.lock ? '단단히 받치고 있다' : '덮개를 떠받치는 기둥이다'); return true; } hand(); e.turn = (e.turn || 0) + 1; sfx('machine'); g.particles.burst(e.x + 0.5, e.y + 1.2, e.z + 0.5, 5, ['#ffd35c', '#c3cbd0'], 2.5); if (e.turn >= TURNS) { e.lock = true; g.sag = Math.max(0, g.sag - 0.22); g.shake = 0.35; sfx('boom'); g.emit('braced', {}); g.toast('버팀대가 덮개를 받쳤다', 'done'); } return true; }
  if (e.type === 'lightlock') { g.toast(e.on ? '풀려 있다' : '유리 눈이 빛을 기다리고 있다'); return true; }
  if (e.type === 'skylens') { g.toast('천장에서 볕이 내려온다. 이것은 돌아가지 않는다'); return true; }
  return false;
}
// 빛 자물쇠가 풀리면 그 방의 문이 열린다 (저장을 열 때도 다시 본다)
export function lightGates(g, loud = true) { const w = g.world; LIGHTS.filter(l => l[0] === 'lightlock').forEach(([, x, z], i) => { if (!w.entity(x, 27, z)?.on || w.get(WALLS[i], 28, SALT.ruin.z) !== B.iron_gate) return; for (let y = 27; y < 30; y++) for (let c = -1; c <= 1; c++) w.set(WALLS[i], y, SALT.ruin.z + c, 0); if (loud) { sfx('machine'); sfx('ring'); g.toast('빛이 닿았다. 문이 열린다', 'done'); for (let k = 0; k < 24; k++) g.particles.add(WALLS[i] + 0.5, 27 + Math.random() * 3, SALT.ruin.z - 1 + Math.random() * 3, { col: '#fff6cc', glow: 1, g: -0.5, life: 1.1, size: 0.09 }); } }); }
const waking = (g, why) => { g.waitT = 0; g.flags.metShwim = 1; g.scene_(why, () => g.emit('waited', {})); };
export function saltNoise(g) { // 기다리는 동안 울림을 쓰거나 기계를 돌리면 모두 일어난다
  if (g.region !== 'salt' || !is(g, 'quiet') || g.prog[2] < 3 || g.prog[3] >= 1 || g.talking) return false; const p = g.player; if (Math.hypot(p.x - SALT.yard.x, p.z - SALT.yard.z) > 26) return false; g.shake = 0.2; for (const n of g.mobs.npcs) if (n.sit) g.particles.burst(n.x, n.y + 1.6, n.z, 5, ['#f6f3ea'], 2); waking(g, 'S30push'); return true;
}
export function saltStep(g, dt) {
  const p = g.player, w = g.world; g.still60 = false; if (g.region !== 'salt') { g.scorch = 0; g.sag = g.holdT = undefined; return; }
  // 볕: 머리 위가 트인 곳에 오래 서면 덴다. 우산이 있으면 괜찮다
  const open = w.lightAt(p.x, p.y + 1.8, p.z) >> 4 === 15, shade = !open || p.dead || g.talking || g.inv.count('parasol') > 0; g.scorch = Math.max(0, Math.min(1, (g.scorch || 0) + (shade ? -dt / 3.5 : dt / 10)));
  if (g.scorch >= 1) { if ((g.burnT = (g.burnT || 0) - dt) < 0) { g.burnT = 1; p.hp = Math.max(1, p.hp - p.maxHp * 0.045); p.flash = Math.max(p.flash, 0.5); sfx('hurt'); if (!g.flags.burnTip) { g.flags.burnTip = 1; g.toast('볕에 데고 있다. 그림자로 들어가자', 'bad'); } } }
  if (open && Math.random() < dt * 5) { const a = Math.random() * 6.28, d = 5 + Math.random() * 14; g.particles.add(p.x + Math.cos(a) * d, p.y + 0.2, p.z + Math.sin(a) * d, { vy: 0.7, g: -0.15, col: '#fffaf0', glow: 1, size: 0.05, life: 1.6 }); }
  for (const e of w.entities.values()) { if (e.type === 'ticker' && !e.on) { const d = g.dist(e); if (d < 14 && (e.tk = (e.tk || 0) - dt) < 0) { e.tk = 1; sfx('stick', d + 4); } } else if (e.type === 'sunpot' && e.heat && Math.random() < dt * e.heat * 1.4) g.particles.steam(e.x + 0.5 + (Math.random() - 0.5) * 0.8, e.y + 1.2, e.z + 0.5 + (Math.random() - 0.5) * 0.8, 1.5); }
  // 기다리기: 듣는 마당에서 아무것도 하지 않는다. 화면의 안내도 함께 쉰다
  if (is(g, 'quiet') && g.prog[2] >= 3 && g.prog[3] < 1 && !g.talking && !g.busyTalk) {
    const Y = SALT.yard, inYard = Math.hypot(p.x - Y.x - 0.5, p.z - Y.z - 0.5) < 6.5 && p.y < 30;
    if (inYard && !g.flags.satDown) { g.flags.satDown = 1; g.scene_('S30b'); } else if (inYard) { g.still60 = true; if (!p.moving && !g.mining && g.swing <= 0) { const was = g.waitT || 0; g.waitT = was + dt; if (g.waitT > WAIT) { g.flags.shwim_open = (g.flags.shwim_open || 0) + 1; waking(g, 'S30wait'); } } }
  }
  if ((g.sT = (g.sT || 0) - dt) > 0) { hold(g, dt); return; } g.sT = 0.5; lightGates(g);
  // 도는 소리: 마을 가까이에서 플레이어의 기계가 돌면 울림이들이 불안해한다
  let loud = false; for (const e of w.entities.values()) if (e.rpm && !e.fixed && Math.hypot(e.x - SALT.village.x, e.z - SALT.village.z) < 30) loud = true; if (loud && !saltNoise(g) && g.time - (g.loudT || -99) > 25) { g.loudT = g.time; g.emit('bark', { who: '미리내', t: '기계 꺼 주세요. 다들 몸이 먼저 일어나잖아요.' }); }
  // 펌프가 돌면 우물에 물이 찬다
  if (g.flags.wellfull === undefined) for (const e of w.entities.values()) if (e.type === 'pump' && e.rpm) { g.flags.wellfull = 1; sfx('splash'); }
  if (g.flags.wellfull && w.get(SALT.well.x, 26, SALT.well.z) !== B.water) { const y = [22, 23, 24, 25, 26].find(y => w.get(SALT.well.x, y, SALT.well.z) !== B.water); for (let a = -1; a <= 1; a++) for (let c = -1; c <= 1; c++) if (!w.get(SALT.well.x + a, y, SALT.well.z + c)) w.set(SALT.well.x + a, y, SALT.well.z + c, B.water); }
  if (is(g, 'pot')) { let h = 0; for (const e of w.entities.values()) if (e.type === 'sunpot') h = Math.max(h, e.heat || 0); if (h > g.prog[2]) g.emit('hot', { n: h - g.prog[2] }); }
  if (is(g, 'ask')) { const n = LIGHTS.filter(([t, x, z]) => t === 'lightlock' && w.entity(x, 27, z)?.on).length; if (n > g.prog[1]) g.emit('lit', { k: 'lightlock', n: n - g.prog[1] }); const r = left(g, 'nameplate').length; if (5 - r > g.prog[2] && !g.talking && !g.dialogOpen) g.emit('read', { n: 5 - r - g.prog[2] }); }
}
// ---- 누름: 버티는 싸움, 그리고 함께 받치기
function hold(g, dt) {
  const p = g.player, M = SALT.mouth; if (!is(g, 'hold')) { g.sag = g.holdT = undefined; return; } let m = g.mobs.list.find(q => q.kind === 'nureum' && !q.gone); if (g.talking || g.busyTalk) return;
  if (g.prog[0] >= 1 && g.prog[2] < 3 && !m && !p.dead) { const go = () => { const q = g.mobs.spawnAt('nureum', M.x, M.z + 4, 27); if (q) q.cool = 2; g.emit('wake', { k: 'nureum' }); }; if (g.flags.metNureum) go(); else { g.flags.metNureum = 1; g.scene_('S34a', go); } return; }
  if (g.prog[0] >= 1 && g.prog[1] < 1 && m) { if (p.dead) { g.holdT = Math.max(0, (g.holdT || 0) - 30); m.gone = true; m.p.remove(); return; } const d = Math.hypot(p.x - M.x, p.z - M.z); if (d < 26) g.holdT = (g.holdT || 0) + dt; if (g.holdT >= HOLD) { g.holdT = undefined; g.shake = 1; sfx('boom'); sfx('breaks'); m.act = null; m.calm = true; g.sag = 0.08; net(g); if (!g.flags.hitNureum) g.flags.shwim_open = (g.flags.shwim_open || 0) + 1; g.emit('held', {}); g.scene_('S34b', () => g.toast('덮개가 기운다! 버팀대 셋을 돌려 받치자', 'bad')); } return; }
  if (g.prog[1] >= 1 && g.prog[2] < 3) { if (m) m.calm = true; g.sag = Math.min(1, (g.sag ?? 0.08) + dt / SAG); if (Math.random() < dt * (3 + g.sag * 10)) { const a = Math.random() * 6.28, d = Math.random() * 20, x = SALT.village.x + Math.cos(a) * d, z = SALT.village.z + Math.sin(a) * d; g.particles.add(x, 38, z, { col: Math.random() < 0.5 ? '#33457c' : '#d9a546', g: 12, size: 0.18, life: 1.3 }); } if (Math.random() < dt * 0.5) g.shake = Math.max(g.shake, 0.15 + g.sag * 0.2);
    if (g.sag >= 1) { g.sag = 0.45; g.shake = 1; sfx('boom'); p.hurt(30, 0, 0, 0); g.toast('덮개 한쪽이 주저앉았다! 서두르자', 'bad'); } return; }
  if (g.prog[2] >= 3 && g.sag !== undefined) { g.sag = undefined; g.scene_('S34c', () => { g.shake = 0.2; const q = Math.atan2(172 - p.x, 96 - p.z); p.vx = Math.sin(q) * 7; p.vz = Math.cos(q) * 7; g.toast('누름이 등을 살살 밀었다', 'done'); }); }
}
// 비행선의 그물이 덮개 남쪽을 찢는다
function net(g) { const w = g.world; for (let a = -5; a <= 5; a++) for (let c = 0; c < 9; c++) for (let y = 34; y < 50; y++) { const x = 114 + a, z = 104 + c, b = w.get(x, y, z); if ((b === B.cover_plate || b === B.casing) && Math.abs(a) + c * 0.4 < 5.4 + ((x * 7 + z * 3) % 3)) w.set(x, y, z, 0); } g.particles.burst(114, 40, 108, 60, ['#33457c', '#d9a546', '#3b4f8a'], 9); }
export { TICKERS, BRACES };
