// 6막 굴대와 네 결말의 인물, 퀘스트, 길잡이 대사. 장면 대본(S35~S42)은 act6.js에 있다.
import { SCENES6 as RAW } from './act6.js';
import { AXLE, MISSING, CHAIRS } from '../world/axle.js';
const line = (speaker, text) => ({ type: 'line', speaker, text }), act = text => ({ type: 'action', text }), part = (id, a, b = 99) => RAW[id].steps.slice(a, b);
// 장면에 그림을 붙인다: {걸음 번호: 그림 이름}
const art = (id, map, a = 0, b = 99) => ({ steps: RAW[id].steps.map((s, i) => (map[i] ? { ...s, art: map[i] } : s)).slice(a, b) });
export const SCENES_X = {
  ...RAW, S38a: { steps: part('S38', 0, 8) }, S38pick: { steps: part('S38', 8) }, S38b: { steps: [line('딸깍', '아직 정하실 수 있습니다. 어느 쪽이든, 말해 주시면 좋겠습니다.'), ...part('S38', 8)] },
  S39: art('S39', { 0: 'axle', 4: 'cityday', 7: 'march', 9: 'millday', 12: 'black' }), S40: art('S40', { 0: 'axle', 2: 'black', 4: 'soetown', 6: 'saltwalk', 8: 'stillriver', 11: 'black' }),
  S41a: art('S41', { 2: 'bellring', 7: 'axle' }, 0, 19), S41b: art('S41', { 19: 'fiveskies', 20: 'cityday', 21: 'axle', 23: 'bedroom', 25: 'dawn' }, 19), S42a: art('S42', { 0: 'bellring' }, 0, 2), S42b: art('S42', { 2: 'alone', 5: 'fiveskies', 6: 'alone', 9: 'black' }, 2),
};
SCENES_X.S41b.steps.splice(4, 0, { type: 'roster', art: 'axle' });
const at0 = () => QUESTS_X.at0, idx = id => at0() + QUESTS_X.findIndex(q => q.id === id), from = (g, id) => g.qi >= idx(id), past = (g, id) => g.qi > idx(id);
const F1 = 27, F3 = 11, F4 = 3, met = g => from(g, 'awake'), N = (o, k) => ({ region: 'axle', y0: F1, ...o, idle: o.idle || k });
const seat = i => { const [x, z, d] = CHAIRS[i]; return { x: x + 0.5, z: z + 0.5, y0: F4, seat: i, sit: true, face: [1.5708, -1.5708, 0, 0, 0, 3.1416][d], when: g => !!g.flags.shift }; };
export const NPCS_X = {
  narae_x: N({ name: '나래', role: '바람턱 연잡이', model: 'npc_narae', x: 93.5, z: 143.5, when: g => !from(g, 'awake'), idle: ['말 안 하고 있으니까 무섭다. 아무나 헛소리 좀 해 줘.', '저 다리 끝에 우리 마을이 있어. 불빛 하나하나가 다 연이야.'] }),
  mudeon_x: N({ name: '무던', role: '깨어난 못박이', model: 'npc_mudeon', x: 99.5, z: 143.5, when: g => !from(g, 'awake'), idle: ['헛소리.', '쿵, 하고 다음 쿵까지, 열한 걸음입니다. 물레골에서는 여섯 걸음이었습니다.'] }),
  seorin_x: N({ name: '서린', role: '전 초침대장', model: 'npc_seorin', x: 92.5, z: 138.5, shop: true, goods: [['potion', 24], ['bread', 12], ['shaft', 4], ['cog', 6], ['big_cog', 14], ['mirror', 24], ['steam_pipe', 8], ['flywheel', 60], ['copper_plate', 14], ['iron_plate', 17]], idle: ['보급품은 제가 챙겼습니다. 계산은 정확합니다. 값은 안 깎습니다.', '교대표를 짜 본 적이 있습니다. 제 이름은 늘 빠져 있었습니다.'] }),
  dodam: { region: 'axle', name: '도담', role: '스승', model: 'npc_dodam', x: 109.5, z: 98.5, y0: F3, move: g => (met(g) ? [88.5, 91.5, F4] : [109.5, 98.5, F3]), idle: ['거기 턱 높다. 발 조심해라.', '세 번 돌리고, 한 번 쉰다. 안 까먹었구나.', '……장화 새로 샀냐. 됐다. 됐어.'] },
  eungyeol_x: { region: 'axle', name: '표은결', role: '정시국장', model: 'npc_eungyeol', x: 92.5, z: 86.5, y0: F4, when: g => met(g), idle: ['다른 방법이 있다면, 저는 의자에 앉겠습니다. 앉는 법부터 배워야겠지만요.', '해온이에게 해가 뜬다고 약속했습니다. 약속을 숫자로 하지 말 걸 그랬습니다.'] },
  shwim_x: { region: 'axle', name: '쉼', role: '고요회의 첫째', model: 'npc_shwim', x: 103.5, z: 86.5, y0: F4, when: g => met(g), idle: ['듣는 것까지는, 하겠습니다.', '이 방의 의자는, 제가 마지막으로 닦았습니다. 40년 전입니다.'] },
  sit0: { region: 'axle', name: '구월', role: '첫째 자리', model: 'npc_smith', ...seat(0), idle: ['말 시키지 마. 듣고 있잖아.', '우리 어머니 이름이 사월이야. 벽에 있더라고. 숫자 옆에.'] },
  sit1: { region: 'axle', name: '배막동', role: '둘째 자리', model: 'npc_miller', ...seat(1), idle: ['도시락은 끝나고 먹을 거야. 두 개 쌌어.', '손이 간질간질하네. 이게 듣는 거라고?'] },
  sit2: { region: 'axle', name: '한솔', role: '셋째 자리', model: 'npc_hansol', ...seat(2), idle: ['줄 잡는 거랑 똑같아요. 당기지 말고 기다리면 돼요.'] },
  sit3: { region: 'axle', name: '깨어난 이', role: '넷째 자리', model: 'npc_waker', ...seat(3), idle: ['앉아서 하는 일입니다. 앉는 것은 이제 잘합니다.', '이름은 아직 고르는 중입니다. 근무표에는 빈칸으로 적었습니다.'] },
  sit4: { region: 'axle', name: '받침', role: '다섯째 자리', model: 'npc_batchim', ...seat(4), idle: ['안 온 분들은 안부 전해 달래요. 그것도 듣는 일이에요.'] },
  narae_y: { region: 'axle', name: '나래', role: '바람턱 연잡이', model: 'npc_narae', x: 100.5, z: 85.5, y0: F4, when: g => !!g.flags.shift, idle: ['다음 끼는 내 차례야. 벌써 떨려. 아, 이게 그 떨림인가?'] },
  mudeon_y: { region: 'axle', name: '무던', role: '깨어난 못박이', model: 'npc_mudeon', x: 107.5, z: 96.5, y0: F4, when: g => !!g.flags.shift, idle: ['발소리가 줄이 안 맞았습니다. 좋았습니다.'] },
  seorin_y: { region: 'axle', name: '서린', role: '교대표 담당', model: 'npc_seorin', x: 86.5, z: 101.5, y0: F4, when: g => !!g.flags.shift, idle: ['교대표는 제가 짰습니다. 이번에는 제 이름도 넣었습니다.'] },
};
const ev = (e, k, n, text, o) => ({ ev: e, k, n, text, ...(e === 'talk' || e === 'reach' ? { at: k } : {}), ...o });
export const QUESTS_X = [
  { id: 'axleroad', region: 'salt', title: '다섯 다리', at: 'bridge', goals: [ev('travel', 'axle', 1, '끊긴 다리 앞의 이정표에서 굴대로 가기')], xp: 300,
    say: [['미리내', '다리는 끊겼지만, 이정표 옆에 정시국 비행선이 한 척 내려앉아 있어요. 무던 씨가 엔진을 만지고 있고요.'], ['무던', '망치로 두드렸습니다. 이번에는 살살 두드렸습니다. 뜹니다.']] },
  { id: 'shiftwork', region: 'axle', title: '번갈아 감을 것', at: 'fire', seq: true, talk: { dodam: 'S36' }, give: { shaft: 8, big_cog: 1, cog: 1, flywheel: 1, mirror: 2, potion: 5 }, scenes: { 0: 'S35' },
    guide: [['shaft', 81, F1, 88, 0], ['shaft', 82, F1, 88, 0], ['big_cog', 83, F1, 88, 0], ['cog', 83, F1 + 1, 89, 0], ['shaft', 84, F1 + 1, 89, 0], ['shaft', 85, F1 + 1, 89, 0], ['flywheel', 109, 19, 104, 0], ['shaft', 108, 19, 104, 0], ['shaft', 107, 19, 104, 0], ['mirror', 87, F3, 92, 5], ['mirror', 87, F3, 86, 0]],
    goals: [ev('reach', 'fire', 1, '마지막 모닥불에 앉기'), ev('read', 'mold', 1, '도래의 종틀 조사하기', { at: 'mold' }), ev('open1', null, 1, '1층: 톱니로 두 배 빠르게 돌려 문 열기', { at: 'lock1' }), ev('open2', null, 1, '2층: 끊기는 힘을 고르게 만들어 문 열기', { at: 'lock2' }), ev('talk', 'dodam', 1, '큰쐐기를 붙든 사람에게 말 걸기', { at: 'wedge' }), ev('read', 'ledger', 3, '교대 명부 읽기', { at: 'roster' }), ev('open3', null, 1, '3층: 빛을 꺾어 문 열기', { at: 'lock3' })],
    xp: 2000, coin: 500, done: [['도담', '먼저 내려가라. 나는 이거 놓고 천천히 간다. ……놓는 데 시간이 좀 걸린다.']] },
  { id: 'awake', region: 'axle', title: '일어나고 싶으면', at: 'room', seq: true, give: { steam_pipe: 8, flywheel: 1, potion: 2 }, guide: [...MISSING.map(([x, z]) => ['steam_pipe', x, F4, z, 0]), ['flywheel', 83, F4, 96, 0]],
    goals: [ev('decide', null, 1, '감는 방에서 큰태엽을 어떻게 할지 정하기', { at: 'room' }), ev('seats', null, 5, '해솥의 힘을 다섯 의자에 고르게 보내기', { at: 'pipes' }), ev('beat', null, 5, '의자에 앉은 사람마다 떨림 맞추기', { at: 'chairs' })], xp: 3000, coin: 1000, end: 'S41b', flag: ['healed'],
    act: { title: '엔딩 C. 교대', text: ['다섯 지역에 아침과 저녁이 번갈아 온다. 완벽하지는 않다. 가끔 늦는다. 늦으면 다음 사람이 걱정한다.', '큰태엽을 감는 일은 이제 아무의 것도 아니고, 모두의 차례다.'], next: '태엽이 다 풀리기 전에, 끝까지 와 주셔서 고맙습니다. 여섯 지역을 오가며 계속 지을 수 있습니다. 하늘은 이제 어디서나 움직입니다.' } },
];
export const HINTS_X = {
  axleroad: '볕받이 동쪽 다리 앞의 이정표에서 갑니다. 저는 준비가 되었는지 모르겠습니다. 가면서 생각하겠습니다.', shiftwork: '큰 톱니에서 작은 톱니로 이으면 두 배 빨라집니다. 고름바퀴는 끊기는 힘을 채워 줍니다. 거울은 누르면 방향이 돕니다. 배운 것뿐입니다.',
  awake: '정하지 않아도 됩니다. 하지만 정하실 거라면, 말해 주십시오. 저는 옆에 있겠습니다.',
};
export const GOALS_X = [{ id: 'earned', title: '번 힘으로', text: '감개 다섯 곳을 물과 바람 없이 돌리기', count: 'earned', n: 5, pt: 3 }];
export const PLATE_X = [
  { k: 'door', T: [['첫장이의 글씨', '번갈아 감을 것.'], ['아주 작은 글씨', '늦으면 다음 사람한테 꼭 말해 줄 것. 걱정하니까.']] },
  { k: 'mold', T: [['', '바닥에 작은 틀이 파여 있다. 둥근 머리, 짧은 팔. 딸깍의 모양이다. 옆에 얇은 공책이 놓여 있다.'], ['도래의 일지', '하나가 오늘 창밖을 보고 있었다. 일이 끝난 뒤였다. 볼 필요가 없는 것을 보는 기계는 없다. 나는 보고서에 \'눈 조정 불량\'이라고 썼다.'], ['도래의 일지', '도담이 물었다. 엄마, 하나는 뭘 보는 거야? 나는 대답하지 않았다. 그 애가 언젠가 직접 물을 것이다. 나는 그것이 무섭고, 조금 기대된다.'], ['딸깍', '……제가 누웠던 자리입니다. 지금은 조금 작아 보입니다.']] },
  { k: 'ledger', T: [['가장 오래된 장', '가람, 아침 전 한 끼. 보라, 아침 뒤 한 끼. 촌장, 점심 전 한 끼.']] }, { k: 'ledger', T: [['가운데 장', '박 아무개, 하루. 박 아무개, 하루. 박 아무개, 하루. 옆 칸에는 돈을 내고 빠진 이름들이 있다.']] }, { k: 'ledger', T: [['마지막 장', '112. 113. 114. 이름이 없고 숫자만 있다. 114 옆에 누가 손톱으로 새겼다. 사월.']] },
  { k: 'tally', T: [['', '벽에 그은 줄. 천아흔네 개.'], ['서른 번째 옆', '이음 생일.'], ['삼백아흔다섯 번째 옆', '이음 생일.'], ['칠백예순 번째 옆', '이음 생일. 스물하나.']] },
];
// 엔딩 C의 근무표
export const ROSTER = ['배막동, 아침 전 한 끼', '구월, 아침 뒤 한 끼', '한솔, 점심 전 한 끼', '받침, 점심 뒤 한 끼', '깨어난 이 (이름 고르는 중), 저녁 전 한 끼', '표은결, 저녁 뒤 한 끼', '나래, 바람 자는 한 끼', '두리, 구슬 놓고 한 끼', '무던, 살살 한 끼', '봉철, 망치 놓고 한 끼', '서린, 늦지 않게 한 끼', '등불이 할아범, 불 켜고 한 끼', '미리내, 그늘에서 한 끼', '느루, 느루 한 끼', '누름, 두 자리 차지하고 한 끼', '콩이, 장화 신고 반 끼', '해온, 듣기만 한 끼', '도담, 자고 나서 한 끼', '쉼, 이번 주는 쉼', '딸깍, 부르는 일은 그만. 듣는 일 한 끼'];
void AXLE; void act;
