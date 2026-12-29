// 4막 한낮의 인물, 퀘스트, 길잡이 대사. 장면 대본(S22~S29)은 act4.js에 있다.
import { SCENES4 as RAW } from './act4.js';
import { GAPS } from '../world/noon.js';
const part = (id, a, b = 99) => ({ steps: RAW[id].steps.slice(a, b) }), line = (speaker, text) => ({ type: 'line', speaker, text }), act = text => ({ type: 'action', text });
// 끝까지 함께 읽는다: 벽의 이름이 차례로 지나간다. 건너뛸 수 없다
const readAll = { steps: RAW.S25.steps.map(s => s.type === 'choice' ? { ...s, options: s.options.map(o => o.kind === 'silent' ? { ...o, effects: { ...o.effects, names: 1 }, reply: [{ type: 'names' }, ...(o.reply || [])] } : o) } : s) };
export const SCENES_N = {
  ...RAW, S22a: part('S22', 0, 3), S22b: part('S22', 3, 8), S22c: part('S22', 8), S25: readAll, S26a: part('S26', 0, 4), S26b: part('S26', 4), S28a: part('S28', 0, 3), S28b: part('S28', 4),
  T10: { steps: [act('책상 위에 보고서가 펼쳐져 있다. 정시국 보고서 제7호.'), line('보고서', '사슬 연결 개체 300. 가동률 41%.'), line('보고서', '야간에 부품 소음이 규칙적으로 발생함. 원인 조사 불필요.'), line('다른 글씨', '불필요가 아니라 조사하고 싶지 않은 것임.'), act('서명은 없다. 서린이 창밖을 본다. 창밖은 벽이다.')] },
};
const G = 27, past = (g, id) => g.qi > QUESTS_N.at0 + QUESTS_N.findIndex(q => q.id === id), from = (g, id) => g.qi >= QUESTS_N.at0 + QUESTS_N.findIndex(q => q.id === id);
const citizen = (x, z, name, idle, model = 'npc_citizen') => ({ region: 'noon', name, role: '한낮 사람', model, x, z, y0: G, idle }), guard = (x, z, idle) => ({ region: 'noon', name: '초침대원', role: '검문 담당', model: 'npc_guard', x, z, y0: G, idle });
export const NPCS_N = {
  lampman: { region: 'noon', name: '등불이 할아범', role: '골목 등 켜는 사람', model: 'npc_lampman', x: 149.5, z: 95.5, y0: G, idle: ['어서 오게. 아니지, 잘 가게. 아니지, 어서 오게가 맞지?', '등은 위에서부터 닦는 거야. 아래부터 닦으면, 뭐더라, 아무튼 두 번 닦아.', '내가 낮을 본 게 언제더라. 그때는 이 등이 다 필요 없었지. 섭섭했어.'] },
  guard1: guard(159.5, 94.5, ['반입 금지 물품은 없으십니까. 종, 방울, 종소리를 흉내 내는 물건.', '지금은 근무 시간입니다. 늘 근무 시간입니다.']), guard2: guard(159.5, 100.5, ['그 깡통은…… 소리가 납니까? 안 난다고 적겠습니다.', '통과하십시오. 뛰지 마십시오.']),
  eungyeol: { region: 'noon', name: '표은결', role: '정시국장', model: 'npc_eungyeol', x: 76.5, z: 97.5, y0: G, move: g => (from(g, 'names') && !past(g, 'names') ? [121.5, 138.5, G] : [76.5, 97.5, G]), idle: ['계산은 세 번 합니다. 세 번 다 같으면, 한 번 더 합니다.', '버섯차가 식었습니다. 새로 드리겠습니다.', '저는 잠을 잘 못 잡니다. 이 도시에서는 드문 일이 아닙니다.'] },
  seorin: { region: 'noon', name: '서린', role: '초침대장', model: 'npc_seorin', x: 73.5, z: 102.5, y0: G, when: g => !past(g, 'clock'), move: g => [73.5, 102.5, G], idle: ['지금 14시입니다. 믿기지 않으시겠지만, 낮입니다.', '저는 도시에서 제일 정확한 시계입니다. 고장 난 적이 없습니다. 그게 문제입니다.', '뛰지 마십시오. ……저는 원래 달리기가 빠릅니다만.'] },
  haeon: { region: 'noon', name: '해온', role: '해를 그리는 아이', model: 'npc_haeon', x: 107.5, z: 138.5, y0: G, idle: ['해는 노란색이에요? 하얀색이라는 사람도 있어요. 둘 다 그렸어요.', '저 햇볕 등 앞에서 손을 뒤집으면 손등이 따뜻해요. 뒤집으면 손바닥이요!', '나중에 진짜 해가 뜨면요, 제일 먼저 뭐라고 말할지 정해 놨어요. 비밀이에요.'] },
  jeongi: { region: 'noon', name: '유모 정이', role: '병동 지킴이', model: 'npc_jeongi', x: 113.5, z: 136.5, y0: G, shop: true, goods: [['potion', 24], ['mushroom', 4], ['bread', 12], ['glass', 9], ['sunstone', 6], ['sunlamp', 70], ['sail_white', 4]], idle: ['여기가 옛날 고아원이야. 네 침대는 저기 창가였지. 창틀을 하도 고쳐서 창틀만 새것이었어.', '애들 손이 차. 볕을 못 받으면 손부터 차가워지더라.', '많이 컸네. 밥은. 먹었다고 하지 말고, 뭘 먹었는지 말해.'] },
  ration: { region: 'noon', name: '배급소 직원', role: '줄을 세우는 사람', model: 'npc_citizen', x: 101.5, z: 105.4, y0: G, shop: true, goods: [['mushroom', 3], ['bread', 16], ['potion', 30], ['rail', 5], ['iron_plate', 17], ['copper_plate', 14], ['cog', 8], ['sunstone', 6], ['cart', 80], ['navy_brick', 2], ['slate', 1]], idle: ['이번 주 배급은 버섯 가루, 말린 버섯, 버섯입니다.', '노란색 물감이 필요하신 분은 병동으로 가세요. 아이들이 해를 그리느라 다 썼습니다.', '줄은 이쪽입니다. 지금은 아무도 없지만 그래도 이쪽입니다.'] },
  worker: { region: 'noon', name: '정시국 일꾼', role: '수레길 담당', model: 'npc_worker', x: 148.5, z: 109.5, y0: G, shop: true, goods: [['rail', 4], ['signal', 40], ['depot', 55], ['cart', 75], ['sunfire', 90], ['chest', 20], ['sunstone', 6], ['belt', 8]], idle: ['수레는 태엽으로 갑니다. 승강장이 돌고 있으면 떠날 때 알아서 감아 줍니다.', '신호가 없으면 수레 둘이 만납니다. 만나면 인사를 하는데, 인사가 좀 셉니다.', '레일은 누르고 있으면 이어서 깔립니다.'] },
  cit1: citizen(108.5, 103.5, '버섯 장수', ['버섯 사세요. 구우면 버섯, 말리면 버섯, 끓이면 버섯.', '바깥에서 왔어요? 바깥은 지금 몇 시예요?']), cit2: citizen(117.5, 91.5, '줄 서는 아주머니', ['아침 연습은 꼭 나와요. 기지개를 안 켜면 하루가 안 끝나거든.', '커튼은 있어야지. 아침에 열 게 있어야 하잖아요.']),
  kid1: { ...citizen(110.5, 92.5, '연습 반장', ['좋은 아침입니다! 연습이에요. 크게 해야 해요!', '해가 뜨면 눈이 부시대요. 그래서 눈 찡그리는 연습도 해요.'], 'npc_kid'), scale: 0.72 }, kid2: { ...citizen(103.5, 136.5, '동그라미 그리는 아이', ['해온이 언니가 그랬는데요, 동그라미가 제일 어렵대요.', '햇볕 등이 켜지면 다들 이쪽으로 굴러와요. 저도요.'], 'npc_kid'), scale: 0.66 },
};
const ev = (e, k, n, text) => ({ ev: e, k, n, text, ...(e === 'talk' || e === 'reach' ? { at: k } : {}) }), on = (k, n, text) => ({ on: k, n, text });
export const QUESTS_N = [
  { id: 'firstcart', region: 'soe', title: '한낮행 첫 수레', at: 'gate', goals: [ev('travel', 'noon', 1, '길목의 이정표에서 한낮으로 가기')], xp: 200,
    say: [['딸깍', '수레표에는 도착 시각이 적혀 있습니다. 낮 열두 시입니다. 그런데 밤이라고 합니다. 저는 이해하지 못했습니다.'], ['봉출', '한낮? 거긴 밤이야. 가 보면 알아. 버섯은 사 오지 마.']] },
  { id: 'lamps', region: 'noon', title: '9년째 밤', at: 'check', seq: true, goals: [ev('talk', 'lampman', 1, '검문소에서 등불이 할아범과 이야기하기'), { ...ev('light', 'streetlamp', 12, '버섯골목의 거리 등불 켜기'), at: 'lamps' }, ev('reach', 'plaza', 1, '정시광장의 아침 연습 보기'), ev('talk', 'eungyeol', 1, '정시국 청사에서 표은결 만나기')], talk: { lampman: 'S22a', eungyeol: 'S22c' }, scenes: { 2: 'S22b' }, xp: 700, coin: 150, item: { work_pass: 1 }, flag: ['noonin'],
    say: [['딸깍', '별이 움직이지 않습니다. 세어 보니 어제와 같은 자리입니다. 어제 여기 없었지만 그렇게 보입니다.']],
    done: [['표은결', '작업 허가증입니다. 직업 칸은 제가 적었습니다. 먼저 수레길을 부탁드립니다. 도시가 석 달째 굶고 있습니다.']] },
  { id: 'rails', region: 'noon', title: '도착한 빵', at: 'garage', give: { rail: 14, signal: 2, depot: 2, sunfire: 2, chest: 2, cart: 1, sunstone: 24, flour: 40 },
    guide: [...GAPS.map(([x, z]) => ['rail', x, G, z, 0]), ['signal', 118, G, 79, 4], ['signal', 118, G, 123, 5], ['depot', 143, G, 109, 1], ['chest', 144, G, 109, 1], ['sunfire', 143, G, 108, 1], ['depot', 95, G, 107, 1], ['chest', 96, G, 107, 1], ['sunfire', 95, G, 108, 1]],
    goals: [ev('ring', null, 1, '끊긴 세 곳에 레일을 깔아 수레길을 한 바퀴 잇기'), ev('place', 'signal', 2, '수레길 옆에 신호 장치 놓기'), on('depot', 2, '차고와 배급소의 승강장을 볕돌 화덕으로 돌리기'), ev('unload', 'flour', 20, '차고의 밀가루를 수레로 날라 배급소 상자에 내리기')], xp: 900, coin: 250, end: 'S23',
    say: [['정시국 일꾼', '수레길이 세 군데 끊겼습니다. 북쪽, 동쪽, 남쪽 한 군데씩이요. 레일은 드릴게요. 누르고 있으면 죽 깔립니다.'], ['딸깍', '승강장은 레일을 바라보게 놓습니다. 등 뒤에는 상자를 둡니다. 차고 쪽은 싣기, 배급소 쪽은 내리기입니다. 승강장을 누르면 바꿀 수 있습니다.']] },
  { id: 'ward', region: 'noon', title: '해는 어떻게 생겼어요', at: 'ward', give: { sunlamp: 3, glass: 9, copper_plate: 3, sunstone: 30 }, guide: [[104, 131], [104, 142], [108, 131], [108, 142], [112, 142], [116, 142]].map(([x, z]) => ['sunlamp', x, G, z, z < 136 ? 4 : 5]),
    goals: [ev('reach', 'ward', 1, '남쪽 햇볕 병동으로 가기'), ev('craft', 'sunlamp', 3, '햇볕 등 만들기'), on('sunlamp', 6, '햇볕 등 6개 켜기'), ev('talk', 'haeon', 1, '창가의 해온과 이야기하기')], seq: true, talk: { haeon: 'S24' }, xp: 600, item: { sun_drawing: 1 },
    say: [['표은결', '병동에는 아이가 스물넷 있습니다. 볕돌 등이 있으면 덜 아픕니다. 낫지는 않습니다.']], done: [['해온', '이거 가져요! 다음에는 보고 그릴게요. 진짜로요.']] },
  { id: 'names', region: 'noon', title: '벽의 이름', at: 'wall', goals: [ev('talk', 'eungyeol', 1, '병동 동쪽 복도에서 표은결과 이야기하기')], talk: { eungyeol: 'S25' }, xp: 400 },
  { id: 'under', region: 'noon', title: '지하의 삼백', at: 'door', give: { potion: 3 }, goals: [ev('talk', 'seorin', 1, '청사 안쪽의 서린에게 열쇠 부탁하기'), { ...ev('ride', 'cart', 1, '뒷계단 아래에서 짐수레에 타기'), at: 'door' }, ev('reach', 'hall', 1, '순찰 등불을 지나 감개터로 들어가기'), { ...ev('braked', null, 3, '과열된 감개의 제동 바퀴 세 개 잠그기'), at: 'hall' }], seq: true, talk: { seorin: 'S26key' }, scenes: { 2: 'S26a' }, end: 'S26b', flag: ['freed'], xp: 1000, coin: 300,
    say: [['딸깍', '청사 지하에서 소리가 납니다. 막대 소리입니다. 한 번에 삼백 명이 걷는 소리도 납니다.']], done: [['딸깍', '모두 나왔습니다. 세었습니다. 빠진 분은 없습니다. ……저는 왜 세었을까요.']] },
  { id: 'clock', region: 'noon', title: '큰바늘과 작은바늘', at: 'tower', seq: true, give: { potion: 3 }, goals: [ev('talk', 'eungyeol', 1, '청사로 돌아가 표은결에게 묻기'), ev('reach', 'tower', 1, '시계탑 계단을 올라 꼭대기로 가기'), { ...ev('calm', 'hands', 1, '큰바늘과 작은바늘 멈춰 세우기'), at: 'tower' }, ev('reach', 'hill', 1, '북쪽 문으로 뛰어내려 도시 밖 언덕으로 가기')], talk: { eungyeol: 'S27' }, xp: 1500, coin: 350, item: { cracked_bell: 4, precision: 3 }, flag: ['noon'], end: 'S29',
    act: { title: '4막 끝', text: ['한낮의 시계는 여섯 시에서 멈춰 있다. 수레길은 계속 돌고, 배급소 앞의 줄은 조금 짧아졌다.', '딸깍은 이제 아침에 아무 말도 하지 않는다. 대신 문 앞에 서서, 누가 스스로 일어나는지 본다.', '손목의 눈금이 조금 내려갔다. 감개 하나를 멈춘 값이다. 살구색 실은 이제 바다 쪽을 가리킨다.'], next: '5막 볕받이는 준비하고 있습니다. 네 지역을 오가며 자유롭게 지을 수 있습니다. 수레길은 어느 지역에나 깔 수 있습니다.' } },
];
SCENES_N.S26key = { steps: [...SCENES_N.T10.steps, line('이음', '지하 문을 열어 주세요.'), line('서린', '규정상 안 됩니다. ……규정을 만든 사람도, 어긴 사람도 같은 책상에 앉습니다.'), act('서린이 열쇠를 꺼내 책상에 올려놓는다. 그리고 뒤로 돌아선다.'), line('서린', '저는 지금 벽을 보고 있습니다. 순찰 등불은 걷는 사람을 봅니다. 짐수레는 보지 않습니다. 짐이니까요.')] };
export const HINTS_N = {
  firstcart: '쇠못벌 길목의 이정표에서 갑니다. 수레표는 제가 들고 있겠습니다. 제가 구기지 않습니다.', lamps: '등불은 버섯골목 양쪽에 여섯 개씩 있습니다. 가까이 가서 쓰기를 누르면 켜집니다.',
  rails: '빛나는 자리에 레일과 승강장을 놓습니다. 화덕에는 볕돌을, 차고 쪽 상자에는 밀가루를 넣습니다. 배급소 쪽 승강장은 눌러서 내리기로 바꾸십시오. 수레는 레일을 보고 놓으면 됩니다. 태엽은 승강장이 감아 줍니다.',
  ward: '햇볕 등은 유리 셋, 구리판 하나, 볕돌 넷으로 만듭니다. 볕돌이 오래갑니다. 저도 옆에 있으면 따뜻합니다.', names: '표은결 님은 병동 동쪽 복도에 계십니다. 저는 조용히 있겠습니다.',
  under: '걷는 사람은 등불이 알아봅니다. 수레에 타고 앞으로 밀면 지나갈 수 있습니다. 감개가 달아오르면 벽 쪽의 붉은 바퀴 세 개를 여러 번 돌려 잠그십시오.',
  clock: '둘 중 한쪽만 근무합니다. 물러난 쪽은 단단합니다. 둘레의 빗장 셋을 네 번씩 감아 십 초 안에 모두 걸면 시계가 멈춥니다. 때리지 않아도 됩니다.',
};
export const GOALS_N = [
  { id: 'freight', title: '정시 도착', text: '수레로 짐 300개 내리기', ev: 'unload', n: 300, coin: 300 },
  { id: 'sunny', title: '작은 해', text: '햇볕 등 12개 만들기', ev: 'craft', k: 'sunlamp', n: 12, pt: 1 },
];
// 벽에 새겨진 이름 214개. 앞의 넷과 마지막 줄은 대본에 있고 나머지는 같은 규칙으로 짓는다
export function wallNames() {
  const A = ['강', '고', '기', '나', '도', '류', '마', '문', '배', '변', '서', '성', '송', '안', '양', '여', '오', '우', '윤', '장', '정', '조', '주', '차', '채', '표', '하', '한', '허', '홍'], F = ['가람', '나루', '노을', '다솜', '달이', '도담', '마루', '모아', '미르', '바다', '버들', '별이', '보람', '봄이', '빛나', '산이', '새벽', '새봄', '솔이', '슬기', '시내', '아라', '여름', '여울', '온유', '우리', '이든', '이슬', '자람', '잔디', '초롱', '하늘', '하루', '한결', '햇살', '흰샘'], L = ['강단', '강여울', '고은새', '기장이', '기장이의 동생, 이름을 짓기 전'], seen = new Set(L);
  for (let i = 0; L.length < 214; i++) { const n = A[(i * 7 + (i / 30 | 0)) % 30] + F[(i * 11 + 3 + (i / 36 | 0)) % 36]; if (!seen.has(n)) { seen.add(n); L.push(n); } } const rest = L.slice(5).sort((a, b) => a.localeCompare(b, 'ko')); return [...L.slice(0, 5), ...rest];
}
