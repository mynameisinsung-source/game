// 종 이야기: 모은 종, 녹인 종, 판 종을 세고 종방에 돌려준다. 각 함수는 Game을 받는다.
import { ITEMS } from '../data/items.js';
import { UPGRADE } from '../data/story.js';
import { sfx } from '../ui/audio.js';

const spent = lv => UPGRADE.slice(0, lv).reduce((a, b) => a + b, 0), PRICE = 42;
// 저장을 열 때: 예전 저장에는 녹인 종 기록이 없으므로 강화 단계로 되짚는다
export function bellCount(g) {
  const s = g.stats; if (s.melt === undefined) s.melt = [...g.inv.slots, ...Object.values(g.inv.equip)].reduce((n, i) => n + (i?.lv ? spent(i.lv) : 0), 0) + (g.flags.key ? 3 : 0); s.sellbell ??= 0; s.back ??= 0; know(g);
  return { have: g.inv.count('cracked_bell'), melt: s.melt, sold: s.sellbell, back: s.back };
}
// 종방을 다녀온 뒤에는 금 간 종의 설명이 바뀐다
export function know(g) { const b = ITEMS.cracked_bell; b.desc0 ??= b.desc; b.desc = g.flags.truth ? '누군가의 속종. 아직 떨리고 있다. 종방의 받침에게 돌려줄 수 있다.' : b.desc0; }
export function sellBells(g) { const n = g.inv.count('cracked_bell'); if (!n) return 0; g.inv.remove('cracked_bell', n); g.stats.sellbell += n; g.addCoin(n * PRICE); g.emit('inv', {}); g.toast(`금 간 종 ${n}개를 동전 ${n * PRICE}닢에 팔았다`); return n; }
export function buyBack(g) { const n = Math.min(g.stats.sellbell, Math.floor(g.player.coin / PRICE)); if (!n) { sfx('bad'); return 0; } g.player.coin -= n * PRICE; g.stats.sellbell -= n; g.give('cracked_bell', n); g.emit('coin', {}); return n; }
export function giveBack(g) {
  const n = g.inv.count('cracked_bell'); if (!n) { sfx('bad'); return 0; } g.inv.remove('cracked_bell', n); const was = g.stats.back; g.stats.back += n; g.gainXp(30 * n); sfx('ring'); g.emit('back', { n }); g.emit('inv', {});
  const pt = Math.min(6, Math.floor(g.stats.back / 5)) - Math.min(6, Math.floor(was / 5)); if (pt > 0) { g.player.points += pt; g.toast(`종방이 조금 조용해졌다. 성장 점수 ${pt}`, 'done'); } else g.toast(`종 ${n}개를 선반에 돌려놓았다`, 'done');
  for (const c of [4, 8, 13, 20]) if (was < c && g.stats.back >= c) g.toast('누군가 깨어났다'); return n;
}
// 연장에서 종을 떼어 낸다. 연장은 약해지고 종은 돌아온다
export function unmelt(g) { const s = g.inv.held; if (!s?.lv) return 0; const n = spent(s.lv); s.lv = 0; g.stats.melt = Math.max(0, g.stats.melt - n); g.give('cracked_bell', n); sfx('ring'); g.toast(`${ITEMS[s.k].name}에서 종 ${n}개를 떼어 냈다`); return n; }
// 반쯤 닫힌 덮개: 해가 늘 같은 자리에 걸려 있다
export function dusk(g, dt, at) { g.world.wind = 1; const d = at - g.clock; g.clock += Math.sign(d) * Math.min(Math.abs(d), dt * 0.08); }
// 감개가 번 힘(볕돌, 증기, 손)으로만 도는가
export function earnedWind(g) { for (const e of g.world.entities.values()) if (e.type === 'winder' && e.rpm) { if (!e.net.borrow) return 1; if (!g.flags.borrowTip) { g.flags.borrowTip = 1; g.toast('빌린 힘이 섞여 있다. 물레와 풍차를 떼어야 한다', 'bad'); } } return 0; }
