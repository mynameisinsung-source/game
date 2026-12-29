// 6막 굴대의 규칙: 층마다의 자물쇠, 마지막 선택과 네 결말, 듣는 의자, 번 힘으로 바꾼 감개 세기. 각 함수는 Game을 받는다.
import { B } from '../data/blocks.js';
import { AXLE, AXLE_FIXED, GATES, MOBS2 } from '../world/axle.js';
import { PLATE_X } from '../data/axle-story.js';
import { sfx } from '../ui/audio.js';

export const EARN = ['mul', 'baram', 'soe', 'noon', 'salt'], BEATS = [0.92, 1.36, 0.74, 1.1, 1.58];
const is = (g, id) => !g.done && g.region === 'axle' && g.quest?.id === id, F4 = 3;
export const earned = g => EARN.filter(k => g.flags['earn_' + k]).length;
// 대본의 조건(if)에 쓰는 값
export const storyVar = (g, k) => (k === 'bells_returned' ? Math.round((g.stats.back || 0) * 4 / 3) : k === 'earned_stations' ? earned(g) : g.flags[k] || 0);
export const holds = (g, any) => !any || any.some(all => all.every(({ var: k, op, value }) => { const v = storyVar(g, k); return op === '<' ? v < value : op === '>=' ? v >= value : v === value; }));
export const ready = g => holds(g, [[['ddalkkak_trust', 6], ['bells_returned', 40], ['earned_stations', 3]].map(([k, v]) => ({ var: k, op: '>=', value: v }))]) && holds(g, [[{ var: 'eungyeol_open', op: '>=', value: 2 }], [{ var: 'shwim_open', op: '>=', value: 2 }]]);
const plates = AXLE_FIXED.filter(f => f[0] === 'nameplate');
export function useAxle(g, e) {
  if (g.region !== 'axle') return false; const hand = () => { g.swing = 1; };
  if (e.type === 'nameplate') { const i = plates.findIndex(f => f[1] === e.x && f[3] === e.z), P = PLATE_X[i]; if (!P) return false; hand(); sfx('click'); g.say(P.T, () => { const first = !e.on || P.k !== 'ledger'; e.on = true; if (first && is(g, 'shiftwork')) { const led = g.prog[5]; g.emit('read', { k: P.k }); if (P.k === 'ledger' && led === 2 && g.prog[5] === 3) g.scene_('S37'); } }); return true; }
  if (e.type === 'springhead') { hand(); if (is(g, 'awake') && g.prog[0] < 1) ask(g); else g.toast(g.flags.healed ? '고르게 돌고 있다. 다음 차례는 내일이다' : is(g, 'awake') ? '이미 정했다. 의자마다 힘을 보내자' : '산만 한 태엽의 머리가 천천히 돈다'); return true; }
  if (e.type === 'listen_chair') { hand(); if (is(g, 'awake') && g.flags.alone && g.prog[1] >= 5) solo(g); else g.toast(e.rpm ? (g.flags.shift ? '앉은 사람에게 말을 걸자' : '의자가 숨 쉬듯 떨린다') : '빈 의자다. 힘이 들어오지 않는다'); return true; }
  if (e.type === 'firstbell') { g.toast('첫종의 틀. 추가 있던 자리가, 맞춤쇠의 손잡이와 크기가 같다'); return true; }
  if (e.type === 'speedlock') { g.toast(e.on ? '풀려 있다' : `지금 ${Math.abs(e.rpm || 0)}rpm. 64rpm으로 돌려야 한다`); return true; }
  if (e.type === 'steadylock') { g.toast(e.on ? '풀려 있다' : '8초 동안 한 번도 멎지 않아야 한다'); return true; }
  if (e.type === 'oldspring' || e.type === 'pulse') { g.toast(e.type === 'pulse' ? '숨이 차 있다. 돌다가 멎고, 돌다가 멎는다' : '32rpm으로 고르게 돈다'); return true; }
  if (e.type === 'lightlock') { g.toast(e.on ? '풀려 있다' : '유리 눈이 빛을 기다리고 있다'); return true; }
  return false;
}
function gate(g, i, loud = true) { const [y0, x, z] = GATES[i], w = g.world; if (w.get(x, y0 + 1, z) !== B.iron_gate) return; for (let y = y0; y < y0 + 3; y++) for (let c = -1; c <= 1; c++) w.set(x, y, z + c, 0); if (loud) { sfx('machine'); sfx('ring'); g.shake = 0.3; g.toast('문이 열렸다. 아래층으로 내려가자', 'done'); g.particles.burst(x + 0.5, y0 + 1.5, z + 0.5, 24, ['#ffd35c', '#c3cbd0'], 4); } }
// ---- 마지막 선택
function ask(g) { const first = !g.flags.metRoom; g.flags.metRoom = 1; g.pick = null; g.scene_(first ? ['S38a', 'S38pick'] : 'S38b', () => decide(g, g.pick)); }
const ENDS = {
  A: { title: '엔딩 A. 제시간', text: ['모든 것이 제시간에 돌아갑니다.', '다섯 지역의 물레가 쉬지 않고 돈다. 울림이들도 쉬지 않는다.'] },
  B: { title: '엔딩 B. 고요', text: ['오늘은 아무도 부르지 않습니다. 내일도.', '아무도 부려지지 않는다. 아무것도 돌지 않는다.'] },
  D: { title: '엔딩 D. 홀로', text: ['세상은 다시 돈다. 의자 하나에 앉은 사람 덕분에.', '아직 빈자리가 있습니다.'] },
};
const back = '이야기는 선택 앞으로 돌아갑니다. 큰태엽의 머리를 다시 누르면 다르게 정할 수 있습니다.';
function missing(g) { const o = []; if (storyVar(g, 'ddalkkak_trust') < 6) o.push('딸깍에게 더 묻고, 더 기다려 줄 수 있었다'); if (storyVar(g, 'bells_returned') < 40) o.push('종방의 선반에는 아직 종이 많이 남아 있다'); if (earned(g) < 3) o.push('감개 몇 곳은 아직 물과 바람으로 돈다'); if (storyVar(g, 'eungyeol_open') < 2 && storyVar(g, 'shwim_open') < 2) o.push('두 사람 가운데 누구의 마음도 얻지 못했다'); return o; }
function close(g, k) { const E = ENDS[k]; g.flags['end' + k] = 1; g.emit('ending', { act: { ...E, next: k === 'D' && missing(g).length ? `${missing(g).join('. ')}. ${back}` : back } }); g.save(); }
function decide(g, k) {
  if (k === 'A') g.scene_('S39', () => close(g, 'A')); else if (k === 'B') { g.quietAxle = true; g.scene_('S40', () => { g.quietAxle = false; close(g, 'B'); }); }
  else if (k) { const C = ready(g); g.scene_(C ? 'S41a' : 'S42a', () => { if (C) { g.flags.shift = 1; delete g.flags.alone; } else g.flags.alone = 1; g.beats = {}; g.emit('decide', {}); g.toast(C ? '다섯 자리에 사람이 앉았다. 의자에 힘을 보내자' : '아무도 오지 않는다. 그래도 의자에 힘을 보내자'); g.save(); }); }
}
// ---- 떨림 맞추기
export function seatTalk(g, n) { // 앉은 사람의 떨림을 맞춘다. 대화 대신 처리했으면 true
  if (n.seat === undefined || !is(g, 'awake') || g.prog[1] < 5) return false; const b = g.flags.beats || 0; if (b >> n.seat & 1) return false;
  g.emit('tuneopen', { title: `${n.name}의 박자`, text: '사람마다 떨림의 빠르기가 다르다. 손잡이를 밀어 큰태엽의 숨과 그 사람의 숨을 겹친다.', stages: [BEATS[n.seat]], then: () => { g.flags.beats = (g.flags.beats || 0) | 1 << n.seat; g.particles.burst(n.x, n.y + 1.6, n.z, 20, ['#ffd35c', '#7fe3d2', '#fff6cc'], 3, { glow: 1, g: -0.5 }); g.emit('beat', {}); } }); return true;
}
function solo(g) { g.emit('tuneopen', { title: '다섯 자리, 한 사람', text: '손잡이 다섯 개를 줄로 묶어 혼자 잡는다. 다섯 박자를 차례로 맞춘다.', stages: BEATS, then: () => g.scene_('S42b', () => { delete g.flags.alone; g.prog = [0, g.prog[1], 0]; g.emit('quest', {}); close(g, 'D'); }) }); }

export function axleStep(g, dt) {
  // 번 힘으로 돌아가는 감개 세기: 종방에서 빌린 힘의 뜻을 안 뒤부터
  if ((g.eT = (g.eT || 0) - dt) < 0) { g.eT = 1; if (g.flags.soe && !g.flags.earn_soe) g.flags.earn_soe = 1; if (g.flags.truth && !g.flags['earn_' + g.region]) for (const e of g.world.entities.values()) if (e.type === 'winder' && e.rpm && e.net && !e.net.borrow && EARN.includes(g.region)) { g.flags['earn_' + g.region] = 1; sfx('quest'); g.gainXp(1000); g.toast(`이곳의 감개가 번 힘으로 돈다. 바꾼 감개 ${earned(g)}곳`, 'done'); g.particles.burst(e.x + 0.5, e.y + 1.6, e.z + 0.5, 30, ['#ffd35c', '#7fe3d2'], 4, { glow: 1 }); } }
  if (g.region !== 'axle') return; const p = g.player, w = g.world;
  // 큰태엽의 숨: 넉 초에 한 번. 손을 뗀 결말에서만 멎는다
  if (!g.quietAxle && (g.kung = (g.kung ?? 2) - dt) < 0) { g.kung = 4; sfx('boom', 9 + Math.max(0, p.y - 3) * 0.5 + Math.max(0, Math.hypot(p.x - 96, p.z - 96) - 20) * 0.2); if (p.y < 24) g.shake = Math.max(g.shake, 0.1); }
  if ((g.fT = (g.fT || 0) - dt) < 0) { g.fT = 0.12; if (Math.hypot(p.x - 96, p.z - 139) < 40) g.particles.add(96.5 + (Math.random() - 0.5) * 0.5, 28.1, 139.5 + (Math.random() - 0.5) * 0.5, { vy: 1.2, g: -0.5, col: Math.random() < 0.5 ? '#ffd35c' : '#ff8a3c', glow: 1, size: 0.09, life: 0.9 }); }
  for (const e of w.entities.values()) {
    if (e.type === 'pulse') { e.pt = (e.pt || 0) - dt; if (e.pt <= 0) { e.on = !e.on; e.pt = e.on ? 2.4 : 1.7; } }
    else if (e.type === 'speedlock' && !e.on) { const ok = Math.abs(e.rpm || 0) >= 63; e.hold = ok ? (e.hold || 0) + dt : 0; if (e.hold > 2) { e.on = true; g.emit('open1', {}); } else if (e.rpm && !ok && !g.flags.slowTip) { g.flags.slowTip = 1; g.toast('돌기는 하는데 느리다. 큰 톱니에서 작은 톱니로 이으면 두 배 빨라진다'); } }
    else if (e.type === 'steadylock' && !e.on) { const was = e.hold || 0; e.hold = e.rpm ? was + dt : 0; if (was > 1 && !e.rpm && !g.flags.steadyTip) { g.flags.steadyTip = 1; g.toast('자물쇠가 되돌아갔다. 고름바퀴를 사이에 넣어 보자', 'bad'); } if (e.hold > 8) { e.on = true; g.emit('open2', {}); } }
  }
  if ((g.aT = (g.aT || 0) - dt) > 0) return; g.aT = 0.5; const find = t => [...w.entities.values()].find(e => e.type === t);
  if (find('speedlock')?.on) gate(g, 0); if (find('steadylock')?.on) gate(g, 1); if (find('lightlock')?.on && (g.prog[5] >= 3 || !is(g, 'shiftwork'))) { gate(g, 2); if (is(g, 'shiftwork') && g.prog[6] < 1) g.emit('open3', {}); }
  if (is(g, 'shiftwork')) { if (find('speedlock')?.on && g.prog[2] < 1) g.emit('open1', {}); if (find('steadylock')?.on && g.prog[3] < 1) g.emit('open2', {}); }
  if (is(g, 'awake') && !g.talking && !g.busyTalk) {
    const R = AXLE.room; if (g.prog[0] < 1 && !g.flags.metRoom && Math.hypot(p.x - R.x, p.z - R.z) < R.near && p.y < 8) ask(g);
    if (g.prog[0] >= 1 && g.prog[1] < 5) { let n = 0; for (const e of w.entities.values()) if (e.type === 'listen_chair' && e.rpm && e.net.wheels) n++; if (n > g.prog[1]) g.emit('seats', { n: n - g.prog[1] }); }
  }
}
// 2층에는 떠나지 못한 헛돌이가 남아 있다
export function axleSpawn(M) { const g = M.game, p = g.player; if (p.y > 25 || p.y < 17 || g.time - (g.spawnT ?? -999) < 150 || M.list.some(m => !m.dead) || g.flags.healed) return; g.spawnT = g.time; MOBS2.forEach(([x, z], i) => { if (Math.hypot(x - p.x, z - p.z) > 6) M.spawnAt(i % 3 === 1 ? 'nailer' : i % 3 === 2 ? 'boiler' : 'hollow', x + 0.5, z + 0.5, 19); }); }
void F4;
