// 2막 바람턱의 인물, 퀘스트, 길잡이 대사. 장면 대본(S11~S16)은 act2.js에 있다.
import { SCENES2 as RAW } from './act2.js';
const part = (id, a, b) => ({ steps: RAW[id].steps.slice(a, b) }), pickOf = (id, kind) => RAW[id].steps.find(s => s.type === 'choice').options.find(o => o.kind === kind);
// 돛등과의 싸움 한가운데에서 고르는 말. 고른 뒤의 장면은 싸움이 끝나고 나온다
const midway = { type: 'choice', options: [{ text: pickOf('S15', 'fix').text, effects: { help: 1 } }, { text: pickOf('S15', 'push').text, effects: { hit: 1 } }] };
export const SCENES_B = {
  ...RAW, S11a: part('S11', 0, 2), S11b: part('S11', 2, 99), S15a: part('S15', 0, 2), S15b: { steps: [...RAW.S15.steps.slice(2, 4), midway] },
  S15fix: { steps: pickOf('S15', 'fix').reply }, S15push: { steps: pickOf('S15', 'push').reply },
};
const G = 41;
export const NPCS_B = {
  narae: { region: 'baram', name: '나래', role: '연 기술자', model: 'npc_narae', x: 111.5, z: 98.5, idle: ['바람은 공짜야. 공짜인데 제일 비싸게 굴어.', '밤에는 바람이 딱 멎어. 누가 손으로 막은 것처럼.', '연은 버티는 게 아니라 기대는 거래. 아빠가 그랬어. 옛날에.'] },
  hansol: { region: 'baram', name: '한솔', role: '줄 잡던 사람', model: 'npc_hansol', x: 133.5, z: 92.8, idle: ['바람이…… 아니다.', '풍차는 줄을 맞춰야 해. 하나가 어긋나면 나머지도…….', '저 애가 또 벼랑 끝에 갔나. ……줄은 매고 갔나.'] },
  courier: { region: 'baram', name: '배달꾼', role: '짐 나르는 사람', model: 'npc_courier', x: 122.5, z: 95.2, shop: true, goods: [['bread', 14], ['potion', 30], ['sunstone', 6], ['planks', 3], ['copper_plate', 14], ['iron_plate', 17], ['glass', 10], ['shaft', 3], ['cog', 8], ['belt', 8], ['iron_ingot', 16], ['zinc_ingot', 16], ['iron_armor', 150]], idle: ['십이 년째 저 건너 짐이 창고에 있습니다. 주소가 저 건너라서요.', '무거운 건 내려놓고 고르십시오. 저는 못 그러지만요.'] },
  duri: { region: 'baram', name: '두리', role: '서벼랑의 약초꾼', model: 'npc_duri', x: 72.5, z: 100.8, shop: true, goods: [['potion', 24], ['berry', 3], ['bread', 15], ['flower_red', 2], ['cracked_bell', 40]], idle: ['바람 맛이 시구먼. 비가 오려나.', '염소는 바람을 등지고 자. 사람만 마주 보고 자지.', '첫 금 때 나는 젖먹이였어. 그래도 소리는 기억나.'] },
};
const ev = (e, k, n, text) => ({ ev: e, k, n, text }), on = (k, n, text) => ({ on: k, n, text });
const line = (type, xs, y, z, d) => xs.map(x => [type, x, y, z, d]), lineZ = (type, x, y, zs, d) => zs.map(z => [type, x, y, z, d]);
export const QUESTS_B = [
  { id: 'road', region: 'mul', title: '바람이 부는 쪽', at: 'gate', goals: [ev('travel', 'baram', 1, '마을 남쪽 길목의 이정표에서 바람턱으로 가기')], xp: 100,
    say: [['딸깍', '실이 가리키는 쪽에 이정표가 하나 서 있습니다. 마을 남쪽 길목입니다.'], ['딸깍', '이곳의 기계는 저희가 없는 동안에도 돕니다. 기계는 그런 일을 잘합니다. 저는 잘 못합니다.']] },
  { id: 'edge', region: 'baram', title: '깜빡이는 하늘', at: 'edge', goals: [ev('reach', 'edge', 1, '마을을 지나 벼랑 끝으로 가기')], xp: 60, end: 'S11a' },
  { id: 'fall', region: 'baram', title: '떨어지는 아이', at: 'edge', give: { copper_plate: 3, cog: 2, planks: 6, stick: 4 }, guide: [['fan', 107, G, 97, 2], ['crank', 108, G, 97, 0]], goals: [ev('craft', 'fan', 1, '바람개비 만들기'), ev('running', 'fan', 1, '벼랑 끝에 바람개비를 위로 놓고 돌림대로 돌리기')], xp: 150, end: 'S11b',
    say: [['나래', '바람! 바람이면 돼! 아래에서 위로!'], ['딸깍', '바람개비를 땅을 보고 놓으면 위로 붑니다. 돌림대를 붙이고 몇 번 돌리면 됩니다. 재료는 방금 저분 가방에서 떨어졌습니다.']] },
  { id: 'lights', region: 'baram', title: '밤에도 켜진 등', at: 'mills', give: { planks: 36, copper_plate: 12, iron_plate: 4, cobble: 12, glass: 6, sunstone: 4, shaft: 20, gearbox: 1 },
    guide: [...lineZ('windmill', 126, G + 5, [111, 115, 119, 123], 4), ...lineZ('shaft', 126, G + 5, [112, 113, 114, 116, 117, 118, 120, 121, 122], 4), ['flywheel', 126, G + 5, 110, 4], ['gearbox', 126, G + 5, 109, 4], ['spinlamp', 125, G + 5, 109, 0], ['spinlamp', 127, G + 5, 109, 0], ['spinlamp', 126, G + 5, 108, 0]],
    goals: [ev('talk', 'hansol', 1, '한솔에게 풍차 이야기 듣기'), on('windmill', 4, '풍차대에 풍차 네 대 돌리기'), ev('craft', 'flywheel', 1, '고름바퀴 만들기'), on('spinlamp', 3, '돌림등 세 개 켜기'), ev('steady', null, 1, '바람이 멎은 밤에도 등을 켜 두기')], xp: 400, coin: 120,
    say: [['나래', '우리 마을은 낮에만 살아. 밤이 오면 바람이 멎고, 풍차가 서고, 등이 꺼지고, 그럼 다들 문을 잠가.'], ['한솔', '풍차대가…… 저기 있다. 예전에는 네 대가 한 줄로 돌았어. 고름바퀴 하나만 물려 두면 바람이 멎어도 한참은……. 재료는 창고 것을 써라.'], ['딸깍', '고름바퀴는 도는 동안 힘을 모읍니다. 바람이 멎으면 그 힘을 씁니다. 부러운 재주입니다.']],
    done: [['나래', '밤인데 안 꺼져. 봐, 밤인데! 나 밤에 밖에 나온 거 처음이야.'], ['한솔', '……밝구나.']] },
  { id: 'rope', region: 'baram', title: '두 벼랑', at: 'pier', give: { log: 3, cog: 2, stick: 4, planks: 8, shaft: 3, copper_plate: 2 }, guide: [['mast', 102, G, 104, 1], ['shaft', 102, G, 105, 4], ['windmill', 102, G, 106, 4]], goals: [ev('craft', 'mast', 1, '줄기둥 만들기'), ev('running', 'mast', 1, '연줄나루 끝에 줄기둥을 세우고 풍차로 돌리기'), ev('ride', null, 1, '건너편을 보고 줄기둥을 눌러 줄 타고 건너기'), ev('talk', 'duri', 1, '서벼랑의 노인에게 말 걸기')], xp: 500, coin: 100, end: 'S12', flag: ['kite', 'narae'],
    say: [['나래', '저쪽 부두에 옛날 줄기둥이 하나 남아 있어. 이쪽에도 세우면 돼. 내가 연에 줄을 매서 넘길게. 연은 바람만 있으면 어디든 가.'], ['한솔', '줄은…… 묶는 게 아니야. 돌아올 데를 알려 주는 거지. 단단히 매라.']] },
  { id: 'letters', region: 'baram', title: '빈집의 편지', at: 'dodam', goals: [ev('reach', 'dodam', 1, '서벼랑 남쪽의 빈집 찾기'), ev('unlock', null, 1, '잠긴 상자 열기: 톱니를 작은 것부터 큰 순서로')], xp: 300, item: { drafting_board: 1 }, end: 'S13',
    say: [['나래', '자, 이거. 내 예비 연이야. 공중에서 펴면 천천히 내려가고, 바람을 만나면 떠올라. 떨어지는 건 내가 많이 해 봤으니까 믿어도 돼.'], ['두리', '맞춤쇠 든 사람을 전에도 봤어. 저 아래 빈집에 살던 세입자였지. 말수가 적고, 연장을 꼭 크기 순서로 늘어놓더구먼.']] },
  { id: 'floor', region: 'baram', title: '첫 금의 바닥', at: 'floor', give: { waterwheel: 1, shaft: 2 }, guide: [['waterwheel', 93, 13, 138, 0], ['shaft', 94, 13, 138, 0]], goals: [ev('reach', 'floor', 1, '연을 펴고 골짜기 바닥으로 내려가기'), ev('kill', 'rustbug', 6, '녹벌레 둥지 치우기'), ev('running', 'recorder', 1, '개울 위에 물레를 놓아 옛 기록통 돌리기')], xp: 450, item: { brass_ingot: 30 }, end: 'S14',
    say: [['나래', '저 아래가 첫 금이야. 칠십 년 전에 땅이 갈라진 자리. 아무도 안 내려가. 올라올 때는 골짜기에 부는 바람을 타면 돼. 하얗게 보이는 데.'], ['딸깍', '뛰어내리신 다음 점프를 다시 누르고 계시면 연이 펴집니다. 순서가 중요합니다.']] },
  { id: 'windway', region: 'baram', title: '바람길', at: 'tower', give: { waterwheel: 1, windmill: 2, shaft: 14, flywheel: 1 }, goals: [ev('reach', 'tower', 1, '골짜기 북쪽 끝의 감개터 찾아가기'), on('bigfan', 3, '층마다 있는 옛 바람틀 세 대 돌리기'), ev('reach', 'ruin', 1, '바람을 타고 꼭대기로 올라가기')], xp: 350, coin: 100, item: { potion: 4 },
    guide: [['waterwheel', 96, 13, 34, 0], ...line('shaft', [95, 94], 13, 34, 0), ...line('shaft', [100, 101, 102, 103, 104, 105], 27, 34, 0), ['windmill', 106, 27, 34, 0], ...line('shaft', [92, 91, 90, 89, 88, 87], 39, 34, 0), ['windmill', 86, 39, 34, 0]],
    say: [['나래', '깜빡임이 시작된 데가 저기야. 개울을 거슬러 가면 절벽 속에 뚫린 굴뚝 같은 게 있어. 안에서 바람 소리가 나.'], ['딸깍', '맨 아래 바람틀은 개울 물로, 위의 둘은 창밖에 내다 건 풍차로 돌리면 됩니다. 밤에는 바람이 멎으니 고름바퀴를 하나 챙겼습니다.']],
    done: [['나래', '저기…… 하늘에 구멍이 나 있어.']] },
  { id: 'sail', region: 'baram', title: '돛등', at: 'ruin', goals: [ev('wake', 'sail', 1, '꼭대기의 감개 받침 건드리기'), ev('sky', null, 1, '찢어진 밤덮개를 멈추거나, 고치거나')], xp: 800, coin: 300, item: { great_needle: 1, pass: 1 }, flag: ['baram'], end: g => [g.flags.help ? 'S15fix' : 'S15push', 'S16'],
    act: { title: '2막 끝', text: ['바람턱의 하늘이 고르게 열리고 닫힌다. 이제 이곳의 밤은 제시간에 온다.', '두 벼랑 사이에 줄이 걸렸고, 배달꾼은 십이 년 묵은 짐을 들고 줄을 섰다.'], next: '3막 한낮은 준비하고 있습니다. 두 지역을 오가며 자유롭게 짓고 탐험할 수 있습니다.' } },
];
export const HINTS_B = {
  road: '이정표는 마을 남쪽 길 끝에 있습니다. 노란 점입니다.', edge: '길을 따라 서쪽으로 가면 됩니다. 끝에서는 멈추는 것이 좋습니다.', fall: '돌림대는 여러 번 누르면 오래 돕니다. 저분은 아직 떠 있습니다. 아마도요.',
  lights: '들보 위에 풍차와 축을 한 줄로 놓으면 한꺼번에 돕니다. 놓을 자리에 빛을 띄워 두었습니다. 고름바퀴가 다 차는 데 스물두 셈이 걸립니다.', rope: '줄기둥은 둘 중 하나만 돌아도 줄이 걸립니다. 바람이 멎으면 다음 낮을 기다리면 됩니다.',
  letters: '작은 것부터 큰 것으로 누르면 됩니다. 이음 님이 늘 정리하시던 순서입니다.', floor: '골짜기의 흰 바람 줄기에 들어가면 연이 떠오릅니다. 물레는 개울물 바로 위에 놓습니다.', windway: '바람틀이 돌면 그 위로 떠오릅니다. 구멍을 지나 옆으로 비켜서면 다음 층입니다. 밤에는 풍차가 멎습니다.',
  sail: '내려꽂힌 다음에는 잠시 못 움직입니다. 꿰매기 시작하면…… 어떻게 할지는 이음 님이 정하시면 됩니다.',
};
export const GOALS_B = [
  { id: 'sailor', title: '돛을 접다', text: '돛꾼 25명 멈추기', ev: 'kill', k: 'sailor', n: 25, coin: 200 },
  { id: 'ride', title: '돌아올 데', text: '줄기둥 줄을 20번 타기', ev: 'ride', n: 20, pt: 1 },
];
