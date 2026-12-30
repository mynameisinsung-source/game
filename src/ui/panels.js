// 3막 창: 종틀 떨림 맞추기, 종방 지기와 저울터의 종 거래, 감김 눈금
import { bellCount } from '../game/bells.js';
import { ITEMS } from '../data/items.js';
import { sfx, note } from './audio.js';
import { wallNames } from '../data/noon-story.js';
import { ROSTER } from '../data/axle-story.js';
import { HOLD } from '../game/salt.js';
import { pair } from '../game/hands.js';

const $ = id => document.getElementById(id), STAGE = [0.86, 1.52, 1.17], TOL = 0.045;
// ---- 종틀: 숨은 빠르기와 내 빠르기를 맞춘다. 가까워지면 두 고리가 저절로 겹친다
export const tune = {
  open(ui, o) { ui.tn = { title: '종의 떨림', text: '종이 저마다의 빠르기로 떨린다. 손잡이를 밀어 두 고리가 같이 숨 쉬게 맞춘다.', stages: STAGE, then: () => ui.g.emit('tune', {}), ...o, i: 0, v: 1, pa: 0, pb: 0.5, hold: 0 }; ui.show('tune'); },
  html(ui) { const T = ui.tn; return `<div class="win small">${ui.head(T.title)}<p>${T.text}</p><div class="tune"><i id="tA"></i><i id="tB"></i><b id="tN">${T.i + 1} / ${T.stages.length}</b></div><input type="range" data-tune min="0.6" max="1.8" step="0.01" value="${T.v}" aria-label="떨림의 빠르기"><div class="tunetip"><span>느리게</span><span id="tS"></span><span>빠르게</span></div><div class="gauge"><i id="tH"></i></div></div>`; },
  frame(ui, dt) {
    const T = ui.tn, el = document.querySelector('[data-tune]'); if (!el || !$('tA')) return; T.v = +el.value; const goal = T.stages[T.i], off = T.v - goal, near = Math.abs(off) < TOL, a0 = T.pa, b0 = T.pb;
    T.pa += dt * goal; T.pb += dt * T.v; if (near) { const d = ((T.pa - T.pb) % 1 + 1.5) % 1 - 0.5; T.pb += d * Math.min(1, dt * 5); }
    if ((T.pa | 0) !== (a0 | 0)) note(0, 0.16); if ((T.pb | 0) !== (b0 | 0)) note(near ? 0 : 1, 0.12);
    const s = p => 1 + Math.exp(-(((p % 1) + 1) % 1) * 5) * 0.34; $('tA').style.transform = `scale(${s(T.pa)})`; $('tB').style.transform = `scale(${s(T.pb) * 0.74})`; $('tB').classList.toggle('near', near);
    T.hold = near ? T.hold + dt : Math.max(0, T.hold - dt * 2); $('tH').style.width = `${Math.min(1, T.hold / 2.4) * 100}%`; const say = near ? '겹친다. 그대로.' : Math.abs(off) < 0.16 ? '거의 겹친다' : off > 0 ? '내 쪽이 급하다' : '내 쪽이 늦다'; if ($('tS').textContent !== say) $('tS').textContent = say;
    if (T.hold >= 2.4) { T.i++; T.hold = 0; sfx('ring'); if (T.i >= T.stages.length) { ui.close(); T.then(); } else $('tN').textContent = `${T.i + 1} / ${T.stages.length}`; }
  },
};
// ---- 종을 다루는 사람들
export function bellPanel(ui, n) {
  const g = ui.g, c = bellCount(g); let b = '';
  if (n.scale_) b += `<div class="bells"><h3>종 저울</h3><p class="need">무게로 쳐서 한 개에 동전 42닢. 가진 종 ${c.have}개, 여기 판 종 ${c.sold}개.</p><div class="row"><button data-x="sellbells" data-key="xs" ${c.have ? '' : 'disabled'}>종 모두 팔기</button>${g.flags.truth ? `<button data-x="buyback" data-key="xb" ${c.sold && g.player.coin >= 42 ? '' : 'disabled'}>판 종 되사기</button>` : ''}</div></div>`;
  if (n.bells && g.flags.truth) {
    const s = g.inv.held, lv = s?.lv || 0;
    b += `<div class="bells"><div class="tally"><span><b>${c.have}</b>가진 종</span><span><b>${c.melt}</b>녹인 종</span><span><b>${c.sold}</b>판 종</span><span class="go"><b>${c.back}</b>돌려준 종</span></div><p class="need">돌려준 종 다섯 개마다 성장 점수 1. 여섯 번까지.</p><div class="row"><button class="go" data-x="giveback" data-key="xg" ${c.have ? '' : 'disabled'}>종 ${c.have}개 돌려주기</button><button data-x="unmelt" data-key="xu" ${lv ? '' : 'disabled'}>${lv ? `${ITEMS[s.k].name}에서 종 떼어 내기` : '강화한 연장을 손에 들면 떼어 낼 수 있음'}</button></div></div>`;
  }
  return b;
}
export function countHTML(g) { const c = bellCount(g); return `<div class="tally big"><span><b>${c.have}</b>모은 종</span><span><b>${c.melt}</b>녹인 종</span><span><b>${c.sold}</b>판 종</span></div>`; }
// ---- 감김 눈금: 1막이 끝나면 손목에 나타난다. 뜻은 종방에서 알게 된다
export function gauge(g, el) { const on = g.wound < 12, k = `${on}${g.wound}${g.flags.truth}`; if (el._k === k) return; el._k = k; el.hidden = !on; el.innerHTML = `<i style="--w:${g.wound / 12 * 100}%"></i><b>${g.flags.truth ? '감김' : '손목의 눈금'} ${Math.round(g.wound * 100) / 100}</b>`; }
// ---- 벽의 이름: 214명이 차례로 지나간다
export const NAMES_SEC = 21, ROSTER_SEC = 34;
export const rosterHTML = () => `<div class="names roster" style="--s:${ROSTER_SEC}s"><div><b>근무표</b>${ROSTER.map(n => `<span>${n}</span>`).join('')}<b>이음, 내일 점심 전 한 끼</b></div></div><div class="next wait" style="--s:${ROSTER_SEC}s">눌러서 계속</div>`;
export const namesHTML = () => `<div class="names" style="--s:${NAMES_SEC}s"><div>${wallNames().map(n => `<span>${n}</span>`).join('')}</div></div><div class="next wait" style="--s:${NAMES_SEC}s">눌러서 계속</div>`;
// ---- 두 보스의 남은 힘과 근무표, 과열된 감개
export function duoBar(g, el, boss) {
  const set = (t, k, calm) => { el.hidden = false; const l = el.firstElementChild; if (l.textContent !== t) l.textContent = t; el.classList.toggle('calm', !!calm); el.querySelector('i').style.transform = `scaleX(${Math.max(0, Math.min(1, k))})`; return true; };
  if (g.heat !== undefined && g.region === 'noon') return set(`감개의 열 · 잠근 바퀴 ${g.prog[3] || 0}/3`, g.heat);
  if (g.region === 'salt') { if (g.sag !== undefined) return set(`덮개가 기운다 · 버팀대 ${g.prog[2] || 0}/3`, g.sag); if (boss?.kind === 'nureum') { const s = Math.max(0, HOLD - (g.holdT || 0)); return set(`누름 · 버티기 ${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`, s / HOLD, true); } if (g.scorch > 0.08 && !boss) return set(g.scorch >= 1 ? '볕에 데고 있다' : '볕', g.scorch); }
  if (!boss?.t.duo) return false; const L = pair(g.mobs.list), n = L.filter(m => !m.down); return set(`${n.length > 1 ? `근무 중: ${g.hands?.on === 'smallhand' ? '작은바늘' : '큰바늘'} · 교대까지 ${Math.ceil(g.hands?.t ?? 20)}` : n[0]?.t.name || ''}`, L.reduce((s, m) => s + m.hp, 0) / L.reduce((s, m) => s + m.max, 0));
}
export const depotHTML = e => `<h3>이 승강장이 하는 일</h3><div class="row"><button data-mode="in" data-key="mi" class="${e.mode === 'in' ? 'go' : ''}">싣기</button><button data-mode="out" data-key="mo" class="${e.mode === 'out' ? 'go' : ''}">내리기</button></div><p class="need">${e.mode === 'in' ? '등 뒤 상자의 물건을 수레에 싣는다.' : '수레의 짐을 등 뒤 상자에 내린다.'} ${e.rpm ? '떠날 때 수레의 태엽을 감아 준다.' : '회전이 들어오지 않아 수레의 태엽을 감지 못한다.'}</p>`;
