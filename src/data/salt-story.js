// 5막 볕받이의 인물, 퀘스트, 길잡이 대사. 장면 대본(S30~S34)은 act5.js에 있다.
import { SCENES5 as RAW } from './act5.js';
import { SALT, POT, GAP_MIRROR } from '../world/salt.js';
const part = (id, a, b = 99) => RAW[id].steps.slice(a, b), line = (speaker, text) => ({ type: 'line', speaker, text }), act = text => ({ type: 'action', text }), pick = (id, i, kind) => RAW[id].steps[i].options.find(o => o.kind === kind);
export const SCENES_T = {
  ...RAW, S30a: { steps: part('S30', 0, 3) }, S30b: { steps: part('S30', 3, 4) }, S30wait: { steps: [...pick('S30', 4, 'silent').reply, ...part('S30', 5)] }, S30push: { steps: [...pick('S30', 4, 'push').reply, ...part('S30', 5)] },
  S32: { steps: [...part('S32', 0, 7), { type: 'count' }, ...part('S32', 7)] }, S34a: { steps: part('S34', 0, 2) }, S34b: { steps: part('S34', 3, 4) }, S34c: { steps: part('S34', 4) },
  T13: { steps: [act('기둥에 규칙이 적혀 있다. 그늘 마을의 규칙.'), line('규칙', '도는 소리를 내지 않는다.'), line('규칙', '앉은 이를 일으키지 않는다.'), line('규칙', '몇 시인지 묻지 않는다.'), line('작은 글씨', '심심하면 말한다. 심심한 것은 잘못이 아니다.')] },
};
const G = 27, Y = SALT.yard, at0 = () => QUESTS_T.at0, idx = id => at0() + QUESTS_T.findIndex(q => q.id === id), past = (g, id) => g.qi > idx(id), from = (g, id) => g.qi >= idx(id), RU = SALT.ruin;
const ullim = (i, name, idle) => { const a = i / 9 * 6.283 + 0.5; return { region: 'salt', name, role: '고요회 울림이', model: 'npc_ullim', x: Y.x + 0.5 + Math.cos(a) * 5.2, z: Y.z + 0.5 + Math.sin(a) * 5.2, y0: G, sit: true, face: Math.atan2(-Math.cos(a), -Math.sin(a)), idle }; };
const guest = (name, role, model, x, z, idle) => ({ region: 'salt', name, role, model, x, z, y0: G, idle, when: g => from(g, 'pot') && !past(g, 'ask'), move: g => (from(g, 'ask') ? [RU.x - 8.5 + (x - POT.x) * 0.3, RU.z + 0.5 + (z - POT.z - 5) * 1.2, G] : [x, z, G]) });
export const NPCS_T = {
  mirinae: { region: 'salt', name: '미리내', role: '그늘 마을의 안내인', model: 'npc_mirinae', x: 87.5, z: 95.5, y0: G, shop: true, move: g => (from(g, 'pot') && !past(g, 'pot') ? [POT.x - 5.5, POT.z + 5.5, G] : from(g, 'hold') && !past(g, 'hold') ? [Y.x + 3.5, 112.5, G] : [87.5, 95.5, G]),
    goods: [['potion', 24], ['bread', 12], ['glass', 6], ['zinc_ingot', 9], ['mirror', 24], ['steam_pipe', 8], ['copper_plate', 14], ['iron_plate', 17], ['sail_white', 4], ['shade_cloth', 4], ['sunstone', 6]],
    idle: ['저는 정시국 의사였어요. 누구까지가 사람인지 묻지 말라고 하셔서, 그만두고 물으러 왔어요.', '여기는 도는 소리가 나면 숨는 분들이 계세요. 기계는 마을 밖 멀리서만요.', '심심하면 말하세요. 심심한 건 잘못이 아니에요. 규칙에도 적혀 있어요.'] },
  shwim: { region: 'salt', name: '쉼', role: '고요회의 첫째', model: 'npc_shwim', x: Y.x + 0.5, z: Y.z - 1.5, y0: G, when: g => (from(g, 'quiet') && (past(g, 'quiet') || g.flags.metShwim)) && !past(g, 'ask'), move: g => (from(g, 'ask') ? [RU.x + 1.5, RU.z + 0.5, G] : [Y.x + 0.5, Y.z - 1.5, G]), idle: ['저는 하루에 한 가지만 합니다. 오늘은 앉아 있기입니다.', '쉼이라는 이름은 제가 지었습니다. 처음으로 제가 한 일입니다.', '그 아이는 잘 지냅니까. 아닙니다. 묻지 않은 것으로 하겠습니다.'] },
  ...Object.fromEntries([['느루', ['……앉으십시오. 앉는 데는 까닭이 없어도 됩니다.', '처음 석 달은 앉는 법을 배웠습니다. 무릎이 자꾸 일어났습니다.']], ['다온', ['밀가루 냄새가 나는군요. 저는 밀가루를 나르던 이였습니다.', '제 종에 손을 얹어도 됩니다. 묻고 얹으셨으니까요.']], ['한울', ['구름을 셉니다. 여기는 구름이 없어서 금방 끝납니다.', '금방 끝나는 일을 좋아합니다.']], ['가온', ['12년째 정오입니다. 배고플 때가 점심입니다. 저는 배가 안 고픕니다.']], ['미루', ['미루는 중입니다. 무엇을 미루는지도 미루고 있습니다.', '이 이름은 별명이었는데, 마음에 들어서 가졌습니다.']], ['바론', ['일어날 때 삐걱거리지 않으려고 천을 감습니다. 소리에 놀라는 분이 계셔서요.']], ['소담', ['어제는 이야기를 하나 들었습니다. 오늘은 그 이야기를 생각합니다.', '내일이요? 모릅니다. 몰라도 되는 것이 좋습니다.']], ['여리', ['……그 막대 소리, 아직 꿈에 나옵니다. 꿈이라는 것도 여기 와서 처음 꾸었습니다.']]].map(([n, idle], i) => ['ullim' + i, ullim(i < 5 ? i : i + 1, n, idle)])),
  seorin_s: guest('서린', '전 초침대장', 'npc_seorin', POT.x + 5.5, POT.z + 6.5, ['9년 동안 기다린 해인데, 막상 보니 좀 과합니다.', '모자를 벗으면 규정 위반입니다. 규정이 여기까지는 안 왔습니다만.']), narae_s: guest('나래', '바람턱 연잡이', 'npc_narae', POT.x + 2.5, POT.z + 8.5, ['바람이 하나도 없어. 나 여기서는 그냥 걷는 사람이야.', '모래가 유리가 됐대. 대단한데 신발에 자꾸 박혀.']), mudeon_s: guest('무던', '깨어난 못박이', 'npc_mudeon', POT.x - 2.5, POT.z + 8.5, ['그림자가 발밑에 숨었습니다. 더운가 봅니다.', '조용합니다. 망치질을 안 해도 되는 조용함입니다.']),
};
const ev = (e, k, n, text, o) => ({ ev: e, k, n, text, ...(e === 'talk' || e === 'reach' ? { at: k } : {}), ...o }), on = (k, n, text, o) => ({ on: k, n, text, ...o });
export const QUESTS_T = [
  { id: 'saltroad', region: 'noon', title: '바다 쪽을 가리키는 실', at: 'gate', goals: [ev('travel', 'salt', 1, '길목의 이정표에서 볕받이로 가기')], xp: 200,
    say: [['', '아침이 왔다. 딸깍이 말하지 않는다.'], ['딸깍', '…….'], ['이음', '딸깍.'], ['딸깍', '듣고 있습니다. 오늘은 아침이라고 말하지 않아도 되는지 생각하고 있었습니다.']] },
  { id: 'quiet', region: 'salt', title: '소리 없는 마을', at: 'camp', seq: true, goals: [ev('reach', 'camp', 1, '그림자를 따라 사막을 건너 그늘로 가기'), ev('talk', 'mirinae', 1, '흰 우산을 쓴 사람과 이야기하기'), ev('wrap', null, 3, '째깍거리는 시계 말뚝 셋을 천으로 감싸기', { at: 'tickers' }), ev('waited', null, 1, '듣는 마당에 앉아 기다리기', { at: 'yard' })], talk: { mirinae: 'S30a' }, xp: 800, item: { white_cloth: 1, parasol: 1 },
    say: [['무던', '그림자가 발밑에 숨었습니다. 더운가 봅니다.'], ['딸깍', '볕에 오래 서 있으면 뎁니다. 무너진 살대 밑에 그림자가 있습니다. 세 군데 보입니다.']], done: [['미리내', '이 우산 가져가세요. 저는 하나 더 있어요. 낮이 12년째라, 우산은 다들 두 개씩 있거든요.']] },
  { id: 'pot', region: 'salt', title: '해솥', at: 'glass', give: { zinc_ingot: 8, steam_pipe: 10, copper_plate: 4 },
    guide: [[4, 0, 1], [6, 0, 1], [8, 0, 1], [0, -4, 4], [0, -6, 4], [0, -8, 4], [0, 4, 5], [0, 6, 5]].map(([a, c, d]) => ['mirror', POT.x + a, G, POT.z + c, d]).concat(Array.from({ length: 9 }, (_, i) => ['steam_pipe', POT.x - 1 - i, G, POT.z, 0])),
    goals: [{ have: 'glass', n: 16, text: '유리 들판에서 녹아 굳은 모래 캐기', at: 'glass' }, ev('craft', 'mirror', 8, '거울 만들기', { at: 'glass' }), ev('hot', null, 8, '거울을 해솥 쪽으로 세워 빛 모으기', { at: 'pot' }), on('pump', 1, '증기관을 이어 우물 펌프 돌리기', { at: 'pot' })], xp: 1200, coin: 300, item: { pot_plan: 1 }, end: 'S31',
    say: [['미리내', '남쪽 들판의 모래는 볕에 녹아서 유리가 됐어요. 그 옆에 첫장이가 두고 간 큰 그릇이 있고요. 아무도 못 쓰지만요.'], ['딸깍', '거울은 유리 둘과 아연 하나입니다. 여덟 장이면 물이 끓습니다. 마을에서 멀어서 규칙도 어기지 않습니다.']] },
  { id: 'ask', region: 'salt', title: '하나에게 묻기', at: 'door', give: { mirror: 1, potion: 2 }, guide: [['mirror', GAP_MIRROR[0], G, GAP_MIRROR[1], GAP_MIRROR[2]]], seq: true,
    goals: [ev('reach', 'door', 1, '북쪽 소금 언덕의 문 없는 감개터로 가기'), ev('lit', 'lightlock', 3, '거울을 돌려 빛 자물쇠 셋 풀기', { at: 'lights' }), ev('read', null, 5, '벽감에 새긴 이름 읽기', { at: 'plates' }), ev('talk', 'shwim', 1, '쉼의 이야기를 듣고 질문에 답하기')], talk: { shwim: ['S32', 'S33'] }, xp: 1000, coin: 200, item: { lullaby_roll: 1 }, flag: ['lullaby'],
    say: [['쉼', '물이 찬 것을 보았습니다. 이야기할 것이 있습니다. 북쪽 언덕에서 기다리겠습니다. 우리가 일하던 곳입니다.']], done: [['', '쉼이 떠난 자리에 작은 기록통이 놓여 있다. 네 음짜리 짧은 곡이다.'], ['딸깍', '이 곡을 압니다. 어디서 들었는지는 모릅니다. ……들으면 멈추고 싶어집니다.']] },
  { id: 'hold', region: 'salt', title: '누름', at: 'mouth', give: { potion: 4 }, seq: true, goals: [ev('reach', 'mouth', 1, '그늘 남쪽 어귀로 달려가기'), ev('held', null, 1, '누름을 상대로 버티기', { at: 'mouth' }), ev('braced', null, 3, '버팀대 셋을 돌려 무너지는 덮개 받치기', { at: 'braces' }), ev('reach', 'bridge', 1, '동쪽 다리로 쉼을 뒤쫓기')], xp: 2000, coin: 400, flag: ['salt'],
    say: [['미리내', '하늘에 정시국 비행선이 왔어요! 누름이 마을 어귀를 막고 서 있어요. 아무도 못 지나가게요.'], ['딸깍', '누름은 태엽을 누르던 이입니다. 이길 수 없습니다. 버티는 것은 됩니다.']], done: [['', '다리는 바다 한가운데에서 끊겨 있다. 구름 속에 검은 기둥이 서 있다.'], ['딸깍', '굴대입니다. 쉼은 저기로 갔습니다. ……바닥에서 천천히 쿵, 쿵, 소리가 납니다. 처음부터 나던 소리입니다.']],
    act: { title: '5막 끝', text: ['그늘의 덮개는 버팀대 셋과 커다란 손 하나가 받치고 있다. 우물에는 물이 찼고, 해솥은 아무것도 태우지 않고 돈다.', '누름은 이음의 등을 아주 살살 밀었다. 이음은 세 걸음 넘어졌다.', '살구색 실은 이제 곧장 앞을 가리킨다.'], next: '끊긴 다리 앞의 이정표에서 6막 굴대로 갈 수 있습니다. 가기 전에 종방에 종을 돌려주고, 지나온 감개를 번 힘으로 바꿔 두면 마지막 선택이 달라집니다. 해솥과 거울은 해가 드는 곳이면 어디서나 돌아갑니다.' } },
];
export const HINTS_T = {
  saltroad: '한낮 길목의 이정표에서 갑니다. 저는 말을 조금 줄이는 연습을 하고 있습니다.', quiet: '볕에 데면 그늘에서 식히면 됩니다. 말뚝은 가까이 가서 누르면 천으로 감쌉니다. 기다리는 곳에서는, 저도 말하지 않겠습니다.',
  pot: '거울의 화살표가 해솥을 보게 놓습니다. 뒤에 선 거울의 빛은 앞 거울이 받아 함께 보냅니다. 해솥 서쪽에서 펌프까지는 증기관을 잇습니다.', ask: '거울을 누르면 방향이 돕니다. 빛은 거울이 보는 쪽으로 나갑니다. 셋째 방에는 거울이 하나 모자랍니다. 가방에 있습니다.',
  hold: '붉은 자리에서 비키면 됩니다. 땅을 타고 오는 물결은 뛰어넘습니다. 때리지 않아도 됩니다. 때려도 소용없습니다. 덮개가 기울면 버팀대를 여섯 번씩 돌리십시오.',
};
export const GOALS_T = [
  { id: 'glass', title: '볕이 만든 것', text: '거울 24장 만들기', ev: 'craft', k: 'mirror', n: 24, coin: 250 },
  { id: 'scorpion', title: '그림자만 보고', text: '유리벌레 20마리 쫓아내기', ev: 'kill', k: 'glassbug', n: 20, pt: 1 },
];
// 다섯 벽감의 이름. 이곳에서 일한 울림이는 480명이었다
export const PLATE_TEXT = [['하나', '둘', '셋', '넷'], ['느루. 이 이름은 내가 골랐다.', '다온', '한울'], ['백열두 번째. 이름을 아직 못 정함.', '그 옆에 다른 글씨로: 천천히 정해도 됨.'], ['누름. 손이 커서 글씨도 크다.'], ['사백여든. 여기까지가 우리다.', '맨 아래에 사람 글씨로: 미안합니다.']];
