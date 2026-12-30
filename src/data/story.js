// 인물 배치, 퀘스트, 길잡이 대사. 장면 대본(S01~S10)은 act1.js에 있다.
import { SCENES as RAW } from './act1.js';
import { SCENES_B, NPCS_B, QUESTS_B, HINTS_B, GOALS_B } from './baram-story.js';
import { SCENES_S, NPCS_S, QUESTS_S, HINTS_S, GOALS_S } from './soe-story.js';
import { SCENES_N, NPCS_N, QUESTS_N, HINTS_N, GOALS_N } from './noon-story.js';
import { SCENES_T, NPCS_T, QUESTS_T, HINTS_T, GOALS_T } from './salt-story.js';
import { stage } from './stage.js';
import { SCENES_X, NPCS_X, QUESTS_X, HINTS_X, GOALS_X } from './axle-story.js';
// 전투 앞뒤로 나뉘는 장면은 반으로 쪼갠다
const cut = (id, a, b) => ({ steps: RAW[id].steps.slice(a, b).map(s => s.text ? { ...s, text: s.text.replace(/^전투\. /, '') } : s) });
export const SCENES = stage({ ...RAW, S06a: cut('S06', 0, 3), S06b: cut('S06', 3), S09a: cut('S09', 0, 3), S09b: cut('S09', 4), ...SCENES_B, ...SCENES_S, ...SCENES_N, ...SCENES_T, ...SCENES_X });
export const TITLE = '태엽이 다 풀리기 전에';
export const WORLD_NAME = '가락지';
export const NPCS = {
  miller: { name: '배막동', role: '방앗간 주인', model: 'npc_miller', x: 107.5, z: 98.5, idle: ['물소리만 들으면 배가 고파. 물레 소리까지 들려야 배가 부르지.', '밀밭은 마을 남서쪽이야. 베어도 금방 또 자라. 고마운 녀석들이지.', '내가 보면 다 멀쩡해 보인다니까. 그래서 자네를 부른 거고.'] },
  smith: { name: '구월', role: '대장장이', model: 'npc_smith', x: 100.5, z: 90.5, shop: true, idle: ['볼일 있으면 말로 해. 쳐다보지 말고.', '쇠는 거짓말을 안 해. 사람이 하지.', '금 간 종 있으면 가져와. 연장에 섞어 줄 테니.'] },
  kongi: { name: '콩이', role: '장화 신은 아이', model: 'npc_kid', x: 92.5, z: 100.5, scale: 0.72, board: true, idle: ['이 장화 우리 할아버지 거야. 그래서 발이 세 개 들어가!', '딸깍은 잠 안 자? 나도 안 졸려.', '마을 사람들이 부탁할 거 있대!'] },
  ...NPCS_B, ...NPCS_S, ...NPCS_N, ...NPCS_T, ...NPCS_X,
};
export const SHOP = [['bread', 14], ['potion', 30], ['torch', 4], ['sunstone', 6], ['zinc_ingot', 16], ['iron_ingot', 16], ['belt', 8], ['cog', 8], ['cracked_bell', 45], ['copper_armor', 90], ['iron_sword', 80]];
export const UPGRADE = [1, 2, 3, 5, 8]; // 강화 단계마다 드는 금 간 종
const ev = (e, k, n, text) => ({ ev: e, k, n, text }), have = (k, n, text) => ({ have: k, n, text });
// scene: 시작할 때 나오는 대본, end: 끝날 때 나오는 대본. say/done: 짧은 대사 [인물, 말]
export const QUESTS = [
  { id: 'arrive', title: '멈춘 방앗간', at: 'miller', goals: [ev('talk', 'miller', 1, '방앗간 앞의 배막동과 이야기하기')], xp: 20, end: 'S01' },
  { id: 'find', title: '말하는 누름돌', at: 'mill', goals: [ev('broke', 'rubble', 3, '방앗간 추 구덩이의 돌 세 개 치우기'), ev('find', 'pal', 1, '목소리의 주인에게 맞춤쇠 대기')], xp: 40, end: ['S02', 'S03'] },
  { id: 'wood', title: '빈손으로는 못 고친다', goals: [have('log', 8, '나무를 캐서 통나무 모으기'), ev('craft', 'wood_pick', 1, '나무 곡괭이 만들기'), have('cobble', 10, '돌을 캐서 조약돌 모으기')], xp: 40, give: { berry: 5 },
    say: [['딸깍', '통나무로 판자를, 판자로 막대기를, 둘을 합쳐 곡괭이를 만듭니다. 가방의 제작 칸에 적혀 있습니다. 읽어 두었습니다.']] },
  { id: 'wheel', title: '첫 빵', at: 'mill', guide: [['waterwheel', 118, 22, 94, 0], ['shaft', 117, 22, 94, 0], ['shaft', 116, 22, 94, 0], ['shaft', 115, 22, 94, 0]], goals: [ev('powered', 'waterwheel', 1, '물레를 만들어 방앗간 옆 강물 위에 놓기'), ev('running', 'millstone', 1, '축으로 물레와 맷돌 잇기'), have('wheat', 6, '밀밭에서 밀 베기'), ev('made', 'flour', 6, '맷돌로 밀가루 빻기')], xp: 100, coin: 30, item: { bread: 5, copper_ingot: 2 }, end: 'S04',
    say: [['배막동', '남은 맷돌은 멀쩡해! 물레만 새로 걸고, 축으로 이어 주면 돌 거야.'], ['딸깍', '물레는 물 바로 위에 놓습니다. 축은 세 칸이면 맷돌에 닿습니다. 세어 보았습니다. 놓을 자리에 빛을 띄워 두겠습니다.']] },
  { id: 'belt', title: '손이 모자라', at: 'mill', guide: [['belt', 113, 22, 94, 1], ['belt', 112, 22, 94, 1], ['chest', 111, 22, 94, 1]], goals: [ev('craft', 'belt', 4, '벨트 만들기'), ev('stored', 'flour', 20, '맷돌 앞에 벨트와 상자를 놓아 밀가루 자동으로 모으기')], xp: 150, coin: 40, end: 'S05',
    say: [['구월', '그걸 손으로 하나하나 나르고 앉았냐. 벨트를 깔아, 벨트를.'], ['딸깍', '벨트는 도는 기계에 붙어 있거나, 옆구리에 축을 대면 움직입니다. 맷돌 앞에 바로 놓아도 됩니다.'], ['딸깍', '밀을 들고 벨트를 누르면 벨트가 받아 줍니다. 벨트는 거절을 잘 못합니다.']] },
  { id: 'copper', title: '불과 구리', at: 'vein_copper', goals: [ev('place', 'furnace', 1, '화로 만들어 놓기'), ev('made', 'copper_ingot', 6, '구리 주괴 녹이기'), ev('craft', 'copper_sword', 1, '구리 검 만들기')], xp: 110,
    say: [['구월', '밤이 이르게 온다. 맨손으로 서 있을 참이냐? 남쪽 구리 광맥에 가서 구리라도 캐 와.'], ['구월', '불은 볕돌이 제일 잘 붙어. 남서쪽 광맥에 있다. 급하면 나무라도 때고.']], done: [['구월', '첫 칼치고는 봐 줄 만하네. ……칭찬이다.']] },
  { id: 'night', title: '버들둑의 밤', at: 'village', dusk: true, goals: [ev('kill', 'hollow', 6, '기계를 향해 오는 헛돌이 막기')], xp: 200, coin: 100, item: { potion: 3, cracked_bell: 1 }, scene: 'S06a', end: 'S06b',
    say: [['딸깍', '저에게서 종소리 비슷한 것이 납니다. 울림이라고 부르겠습니다. 울리면 저분들이 잠깐 멈춥니다.']] },
  { id: 'bugs', title: '쇠를 갉는 것들', at: 'vein_iron', goals: [ev('kill', 'rustbug', 5, '녹벌레 쫓아내기')], xp: 130, coin: 50, item: { potion: 2 },
    say: [['구월', '강 건너 쇠 광맥에 녹벌레가 끓는다. 쇠라면 뭐든 갉아먹는 놈들이야. 염병할.']], done: [['딸깍', '다섯입니다. 저를 보는 눈빛이 좋지 않았습니다. 저도 쇠라서 그런 것 같습니다.']] },
  { id: 'press', title: '납작하게', goals: [ev('craft', 'copper_pick', 1, '구리 곡괭이 만들기'), ev('place', 'press', 1, '누름틀 놓기'), ev('made', 'copper_plate', 6, '구리판 누르기')], xp: 130,
    say: [['딸깍', '판이 있으면 굴착기를 만들 수 있습니다. 누름틀은 맷돌보다 힘을 많이 씁니다. 물레를 하나 더 부탁드려도 됩니다.']], done: [['딸깍', '납작합니다. 아까는 납작하지 않았습니다.']] },
  { id: 'drill', title: '마르지 않는 돌', at: 'vein_copper', goals: [ev('craft', 'drill', 1, '굴착기 만들기'), ev('drilled', null, 15, '굴착기로 자동 채굴하기')], xp: 160, coin: 60,
    say: [['딸깍', '광맥은 줄지 않습니다. 굴착기의 뾰족한 쪽을 광맥에 대고, 뒤쪽에 벨트를 놓습니다.'], ['딸깍', '강이 멀면 풍차가 있습니다. 높을수록 빨리 돕니다. 저는 높은 곳을 좋아하지 않습니다.']], done: [['구월', '곡괭이질을 안 하는데 돌이 나온다고. 세상 참.']] },
  { id: 'brass', title: '놋쇠의 빛', at: 'vein_zinc', goals: [ev('place', 'assembler', 1, '조립기 놓기'), ev('made', 'brass_ingot', 6, '조립기로 놋쇠 주괴 만들기')], xp: 200,
    say: [['구월', '구리에 아연을 섞으면 놋쇠가 돼. 네 옆에 그 녀석 몸도 놋쇠다.'], ['딸깍', '구리 둘에 아연 하나입니다. 저도 그런 비율인지 궁금합니다.']], done: [['배막동', '노오란 게 꼭 갓 구운 빵 같구먼. 배고파지네.']] },
  { id: 'key', title: '폭포 뒤의 문', at: 'smith', goals: [ev('talk', 'smith', 1, '구월에게 감개터 이야기 듣기'), ev('made', 'precision', 1, '조립기로 태엽 심장 만들기'), ev('craft', 'winding_key', 1, '감개 열쇠 만들기'), ev('reach', 'ruin', 1, '북서쪽 숲의 감개터 찾아가기')], xp: 250, end: 'S08', talk: { smith: 'S07' },
    say: [['배막동', '밤이 자꾸 길어져. 구월이가 뭘 아는 눈치인데, 나한테는 말을 안 해.']] },
  { id: 'boss', title: '물레치기', at: 'ruin', goals: [ev('wake', 'boss', 1, '감개 받침에 열쇠 꽂기'), ev('kill', 'boss', 1, '물레치기의 등 톱니 세 개 멈추기')], xp: 600, coin: 300, end: ['S09b', 'S10'],
    say: [['딸깍', '빵과 물약을 세어 보시겠습니까. 많을수록 좋습니다.']],
    act: { title: '1막 끝', text: ['물레골의 하늘 덮개가 다시 열렸다. 눈금은 열하나 하고 반. 살구색 실은 바람턱 쪽을 가리킨다.'], next: '길목의 이정표에서 2막 바람턱으로 갈 수 있습니다. 물레골에는 언제든 돌아올 수 있고, 감개 받침을 다시 건드리면 물레치기와 또 겨룰 수 있습니다.' } },
  ...QUESTS_B, ...QUESTS_S, ...QUESTS_N, ...QUESTS_T, ...QUESTS_X,
];
QUESTS_X.at0 = QUESTS.length - QUESTS_X.length; QUESTS_T.at0 = QUESTS_X.at0 - QUESTS_T.length; QUESTS_N.at0 = QUESTS_T.at0 - QUESTS_N.length; QUESTS_S.at0 = QUESTS_N.at0 - QUESTS_S.length;
export const HINTS = {
  arrive: '배막동 님은 강가 방앗간 앞에 계십니다.', wood: '나무는 맨손으로도 캘 수 있습니다. 돌은 곡괭이가 있어야 합니다.', wheel: '물레 재료는 판자 여덟, 축 하나입니다. 축은 판자와 조약돌로 만듭니다. 강물 바로 위에 놓습니다.',
  belt: '맷돌 앞은 화살표 쪽입니다. 벨트 끝에 상자를 두면 알아서 들어갑니다.', copper: '볕돌 광맥은 마을 남서쪽, 구리 광맥은 남쪽입니다. 지도에 표시해 두었습니다.', night: '해가 지면 옵니다. 도는 기계 쪽으로만 걷습니다. 왜 그런지는 모릅니다.', press: '힘이 모자라면 붉은 글씨가 뜹니다. 물레를 하나 더 이으면 됩니다.',
  drill: '굴착기를 놓을 때 광맥을 바라보고 놓으면 됩니다.', brass: '조립기를 누르면 만들 물건을 고를 수 있습니다. 쇠와 아연은 구리 곡괭이가 필요합니다.', bugs: '녹벌레는 구리 광맥과 쇠 광맥 둘레에 있습니다. 낮에도 있습니다.', key: '태엽 심장은 놋쇠판, 쇠판, 톱니 둘입니다.', boss: '돌진한 뒤 벽에 부딪히면 비틀거립니다. 등 쪽이 약합니다. 말하고 나니 조금 미안합니다.', ...HINTS_B, ...HINTS_S, ...HINTS_N, ...HINTS_T, ...HINTS_X,
};
// 수리 수첩: 언제나 쌓이는 장기 목표. k가 없으면 종류를 가리지 않는다. pt는 성장 점수
export const GOALS = [
  { id: 'sell1', title: '첫 장사', text: '교역 상자로 물건 50개 팔기', ev: 'sold', n: 50, coin: 80 },
  { id: 'flour', title: '빵집 사장', text: '밀가루 200개 빻기', ev: 'made', k: 'flour', n: 200, coin: 120 },
  { id: 'dig', title: '마르지 않는 산', text: '굴착기로 300번 캐기', ev: 'drilled', n: 300, coin: 150 },
  { id: 'plant', title: '공장장', text: '도는 기계 25대를 한꺼번에 굴리기', count: 'running', n: 25, pt: 1 },
  { id: 'near', title: '간발의 차', text: '공격을 아슬아슬하게 10번 피하기', ev: 'near', n: 10, coin: 100 },
  { id: 'order', title: '물레골의 해결사', text: '마을 부탁 10번 들어주기', ev: 'order', n: 10, pt: 1 },
  { id: 'tower', title: '탑을 찾는 사람', text: '낡은 탑 8곳 찾기', ev: 'tower', n: 8, coin: 250 },
  { id: 'hollow', title: '종지기', text: '헛돌이 40명 멈추기', ev: 'kill', k: 'hollow', n: 40, pt: 1 },
  { id: 'bug', title: '녹 청소', text: '녹벌레 40마리 쫓아내기', ev: 'kill', k: 'rustbug', n: 40, coin: 150 },
  { id: 'turret', title: '밤을 맡기다', text: '돌아가는 자동 포탑 4대 갖추기', count: 'turret', n: 4, coin: 150 },
  { id: 'steam', title: '물 없는 물레', text: '증기 기관 놓기', ev: 'place', k: 'steam_engine', n: 1, pt: 1 },
  { id: 'brass', title: '노란 산', text: '놋쇠 주괴 150개 만들기', ev: 'made', k: 'brass_ingot', n: 150, coin: 400 },
  { id: 'heart', title: '심장을 만드는 손', text: '태엽 심장 20개 만들기', ev: 'made', k: 'precision', n: 20, pt: 2 },
  { id: 'mass', title: '쉬지 않는 공장', text: '기계로 물건 3000개 만들기', ev: 'made', n: 3000, pt: 2 },
  { id: 'sell2', title: '섬의 큰손', text: '교역 상자로 물건 1000개 팔기', ev: 'sold', n: 1000, coin: 1000 },
  ...GOALS_B, ...GOALS_S, ...GOALS_N, ...GOALS_T, ...GOALS_X,
];
