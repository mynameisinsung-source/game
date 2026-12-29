// 3막 쇠못벌의 인물, 퀘스트, 길잡이 대사. 장면 대본(S17~S21)은 act3.js에 있다.
import { SCENES3 as RAW } from './act3.js';
const part = (id, a, b = 99) => ({ steps: RAW[id].steps.slice(a, b) }), act = text => ({ type: 'action', text }), line = (speaker, text) => ({ type: 'line', speaker, text });
const with_ = (id, kind, effects) => ({ steps: RAW[id].steps.map(s => s.type === 'choice' ? { ...s, options: s.options.map(o => o.kind === kind ? { ...o, effects: { ...o.effects, ...effects } } : o) } : s) });
export const SCENES_S = {
  ...RAW, S17: with_('S17', 'push', { sellall: 1 }), S18a: part('S18', 0, 3),
  S18c: { steps: [{ type: 'choice', options: [
    { text: '그 팔 값, 제가 낼게요. (동전 60)', effects: { paid: 1 }, reply: [line('고물상', '……셋이 나누면 스물씩이네. 좋아. 우린 아무것도 못 봤어.')] },
    { text: '여기 있는 손, 다 누가 쓰던 거예요. 하나씩 세어 볼래요?', effects: { shamed: 1 }, reply: [act('고물상 하나가 제 손을 내려다본다. 한참 있다가 갈고리를 어깨에 멘다.'), line('고물상', '가자. 오늘은 그냥 가자.')] },
    { text: '(딸깍을 앞에 세운다)', effects: { rung: 1 }, reply: [line('딸깍', '저는 종입니다. 지금부터 크게 울리겠습니다. 귀를 막을 손이 있으시면 좋겠습니다.'), act('고물상들이 귀를 막고 달아난다.')] },
  ] }] },
  S18b: { steps: [act('이음이 집게팔의 볼트를 하나씩 조여 무던의 어깨에 맞춘다. 집게가 천천히 열렸다 닫힌다.'), ...RAW.S18.steps.slice(4)] },
  S19: { steps: [...RAW.S19.steps.slice(0, 7), { type: 'count' }, ...RAW.S19.steps.slice(7)] },
  S20a: part('S20', 0, 2), S20b: part('S20', 2), S21a: part('S21', 0, 2), S21b: part('S21', 2, 5), S21c: part('S21', 5),
};
const G = 27, past = (g, id) => g.qi > QUESTS_S.at0 + QUESTS_S.findIndex(q => q.id === id);
const junker = (x, z, idle) => ({ region: 'soe', name: '고물상', role: '손을 주우러 온 사람', model: 'npc_junker', x, z, idle, when: g => !past(g, 'hands') });
const waker = (x, z, n, name, idle) => ({ region: 'soe', name, role: '깨어난 이', model: 'npc_waker', x, z, y0: 17, idle, when: g => past(g, 'mybell') && (g.stats.back || 0) >= n });
export const NPCS_S = {
  bongchul: { region: 'soe', name: '봉출', role: '저울터 주인', model: 'npc_bongchul', x: 135.5, z: 93.2, shop: true, scale_: true, goods: [['scrap', 3], ['sunstone', 6], ['iron_plate', 17], ['copper_plate', 14], ['big_cog', 10], ['cobble', 1], ['bread', 14], ['potion', 30], ['cracked_bell', 60], ['iron_sword', 80], ['iron_armor', 150]], idle: ['오늘만 이 값이야. 내일도 오늘이고.', '무게가 정직한 거야. 사람 말은 무게가 없잖아.', '모자가 왜 네 개냐고? 머리가 하나라서.'] },
  junker: { ...junker(92.5, 69.5, ['주운 사람이 임자야. 여기선 다 그래.']) }, junker2: junker(94.6, 70.6, ['팔 하나에 동전 서른. 손가락 따로 팔면 마흔.']), junker3: junker(90.8, 71.2, ['나는 그냥 따라온 거야.']),
  mudeon: { region: 'soe', name: '무던', role: '손을 묻는 이', model: 'npc_mudeon', scale: 0.92, x: 91.5, z: 66.5, home: g => (past(g, 'inside') ? [67.5, 108.5, 17] : null), idle: ['오늘은 세 개를 묻었습니다. 왼손 둘, 오른손 하나입니다.', '기름칠은 했습니다. 하루에 한 번입니다.', '문을 조심해서 열었습니다. 문도 저를 조심하는 것 같았습니다.'] },
  batchim: { region: 'soe', name: '받침', role: '종방 지기', model: 'npc_batchim', scale: 0.92, x: 61.5, z: 103.5, y0: 17, bells: true, idle: ['목소리를 조금만 낮춰 주세요. 다들 쉬고 있어요.', '이름표에는 이름 대신 습관을 적어요. 이름은 본인이 정해야 하니까요.', '여기는 늘 열려 있어요.'] },
  waker0: waker(65.5, 101.5, 0, '왼쪽부터 닦던 이', ['앉는 것을 배웠습니다. 생각보다 할 일이 많습니다.', '출근하지 않는 날이 이어지고 있습니다. 아직 떨립니다.']),
  waker1: waker(58.5, 107.5, 4, '문을 두 번 확인하던 이', ['문은 닫혔습니다. 한 번 더 보고 오겠습니다.', '닫혔습니다. 두 번 확인했습니다.']),
  waker2: waker(67.5, 98.5, 8, '숫자를 세던 이', ['여기 선반의 종은 삼백열두 개입니다. 제 것은 이제 빼야 합니다.', '세지 않고 그냥 보는 연습을 하고 있습니다.']),
  waker3: waker(57.5, 100.5, 13, '노래를 반만 부르던 이', ['뒤의 반은 누가 불렀는지 찾고 있습니다.', '……음, 음. 여기까지입니다.']),
  waker4: waker(62.5, 110.5, 20, '늘 먼저 인사하던 이', ['안녕하십니까. 안녕하십니까. 좋은 저녁입니다. 늘 저녁이지만.', '돌려주셔서 고맙습니다. 저를, 저한테.']),
};
const ev = (e, k, n, text) => ({ ev: e, k, n, text }), on = (k, n, text) => ({ on: k, n, text });
export const QUESTS_S = [
  { id: 'dusk', region: 'baram', title: '쇠못벌 가는 길', at: 'gate', goals: [ev('travel', 'soe', 1, '길목의 이정표에서 쇠못벌로 가기')], xp: 150,
    say: [['딸깍', '통행증에 적힌 길은 하나입니다. 한낮에 가려면 쇠못벌을 지나야 합니다.'], ['나래', '나는 여기 좀 있을게. 아빠랑 등 닦기로 했어. ……도착하면 하늘 색 꼭 알려 줘.']] },
  { id: 'scale', region: 'soe', title: '무게로 파는 종', at: 'bongchul', give: { iron_plate: 8, copper_plate: 4, planks: 8, cobble: 14, scrap: 30, sunstone: 12 }, guide: [['sunfire', 134, G, 108, 0], ['crusher', 135, G, 108, 0]], seq: true,
    goals: [ev('talk', 'bongchul', 1, '저울터의 봉출에게 한낮 가는 길 묻기'), ev('craft', 'crusher', 1, '분쇄기 만들기'), ev('crushed', null, 30, '뒷마당에서 분쇄기로 고철 30개 부수기')], talk: { bongchul: 'S17' }, after: { bongchul: g => { if (g.flags.sellall && !g.flags.soldall) { g.flags.soldall = 1; g.sellBells(); } } }, xp: 500, coin: 120,
    say: [['딸깍', '하늘이 반쯤 닫혀 있습니다. 시계로는 한낮인데 해가 지고 있습니다. 해는 아까부터 지고 있습니다.'], ['딸깍', '이곳에는 물도 바람도 넉넉하지 않습니다. 볕돌 화덕이면 어디서든 돌릴 수 있습니다.']],
    done: [['봉출', '제법 하네. 그 분쇄기, 감개터 길 막은 고철도 씹겠는데? 아, 나는 아무 말도 안 했어.']] },
  { id: 'hands', region: 'soe', title: '손을 묻는 이', at: 'grave', give: { iron_plate: 2, cog: 2, copper_plate: 1 }, seq: true, talk: { junker: 'S18c', mudeon: 'S18b' }, needs: { mudeon: ['gripper', '팔 자리가 비어 있습니다. 바람이 드나듭니다.'] }, scenes: { 0: 'S18a' },
    after: { junker: g => { if (g.flags.paid && !g.flags.paidup) { g.flags.paidup = 1; g.player.coin = Math.max(0, g.player.coin - 60); g.emit('coin', {}); } } },
    goals: [ev('reach', 'grave', 1, '규칙적인 망치 소리를 따라 북서쪽 언덕으로 가기'), ev('talk', 'junker', 1, '고물상을 돌려보내기'), ev('craft', 'gripper', 1, '집게팔 만들기'), ev('talk', 'mudeon', 1, '무던의 어깨에 집게팔 달아 주기')], xp: 600, flag: ['mudeon'] },
  { id: 'inside', region: 'soe', title: '이 안에 누가 있습니다', at: 'cellar', seq: true, goals: [ev('reach', 'bells', 1, '무던과 함께 종방으로 내려가기'), ev('talk', 'batchim', 1, '받침이 건네는 종을 손에 올리기')], talk: { batchim: 'S19' }, xp: 300, flag: ['truth'],
    say: [['무던', '남서쪽입니다. 땅에 계단이 있습니다. 제가 먼저 서면 문이 꽉 차니까, 뒤에 서겠습니다.']] },
  { id: 'mybell', region: 'soe', title: '내가 녹인 종', at: 'bells', scene: 'S20a', goals: [ev('tune', null, 1, '종방 구석의 종틀에서 종의 떨림 맞추기')], xp: 700, end: 'S20b', flag: ['echo'],
    done: [['딸깍', '울림을 새로 배웠습니다. 지친 헛돌이 곁에서 울리면, 때리지 않아도 멈춥니다. 자는 것과 비슷합니다.'], ['받침', '종을 돌려주고 싶으실 때는 저에게 말씀하세요. 연장에 녹인 것도, 판 것도요.']] },
  { id: 'pit', region: 'soe', title: '고물 구덩이', at: 'pit', give: { sunfire: 2, crusher: 2, sunstone: 32, potion: 2 }, guide: [['crusher', 75, 14, 142, 0], ['sunfire', 75, 14, 143, 0]], guide2: [['crusher', 91, 7, 142, 0], ['sunfire', 91, 7, 143, 0]], goals: [ev('reach', 'pit', 1, '남서쪽 고물 구덩이의 바닥으로 내려가기'), ev('crunch', null, 70, '분쇄기를 앞에 놓고 막힌 고철 벽 두 곳 뚫기'), ev('reach', 'ruin', 1, '굴 끝의 감개터로 들어가기')], xp: 600, coin: 100,
    say: [['받침', '구덩이 바닥에 정비 담당이 있어요. 부서진 동료를 고치려고 제 몸에 붙이기 시작했는데, 아직도 못 놓고 있어요.'], ['무던', '길은 고철로 막혔습니다. 분쇄기를 벽 앞에 놓으면 씹어서 길을 냅니다. 볕돌 화덕을 옆에 붙이십시오.']] },
  { id: 'heap', region: 'soe', title: '주워담이', at: 'ruin', give: { sunfire: 2, shaft: 8, sunstone: 32, gripper: 1 }, guide: [['sunfire', 121, 7, 141, 0], ['sunfire', 111, 7, 131, 0]], goals: [ev('wake', 'heap', 1, '감개 받침 건드리기'), ev('calm', 'heap', 1, '큰 집게를 돌려 주워담이에게 붙은 몸 떼어 내기'), ev('earned', null, 1, '볕돌 화덕으로 감개 돌리기')], xp: 1200, coin: 300, item: { small_hammer: 1, cart_ticket: 1 }, flag: ['soe'], end: 'S21c',
    say: [['딸깍', '벽에 정비용 큰 집게가 넷 있습니다. 회전만 넣으면 가까이 온 것을 붙잡습니다. 때리는 것보다 떼어 내는 쪽이 빠릅니다.'], ['무던', '살살, 부탁드립니다.']],
    act: { title: '3막 끝', text: ['종방 선반에 빈자리가 열두 개 생겼다. 받침은 그 자리를 비워 두기로 했다.', '눈금이 처음으로 올라갔다. 물도 바람도 아니고, 볕돌로 감은 만큼이었다.', '저울터에서는 한낮으로 가는 첫 수레가 바퀴에 기름을 바르고 있다.'], next: '길목의 이정표에서 4막 한낮으로 갈 수 있습니다. 세 지역은 언제든 오갈 수 있고, 종방에 종을 돌려줄 수 있습니다.' } },
];
export const HINTS_S = {
  dusk: '바람턱 길목의 이정표에서 갑니다. 노란 점입니다.', scale: '분쇄기에는 큰 톱니가 두 개 듭니다. 가방에서 먼저 만드십시오. 뒷마당에 화덕과 분쇄기 놓을 자리를 띄워 두었습니다. 화덕에는 볕돌을, 분쇄기에는 고철을 넣으면 됩니다.',
  hands: '망치 소리는 북서쪽 언덕에서 납니다. 집게팔은 가방에서 만들면 됩니다. 장갑 낀 손보다 조심스러운 손입니다.', inside: '종방은 손무덤 남서쪽, 등이 두 개 켜진 계단 아래입니다.',
  mybell: '종틀은 종방 왼쪽 구석에 있습니다. 두 소리가 겹칠 때까지 빠르기를 맞추면 됩니다. 저는 소리를 내지 않고 있겠습니다.', pit: '널빤지 비탈을 따라 돌면 바닥입니다. 연을 펴고 뛰어내려도 됩니다. 분쇄기는 고철 벽을 보고 놓아야 합니다.',
  heap: '돌아가는 큰 집게 앞으로 데려오면 됩니다. 집게가 팔을 떼면 잠시 비틀거립니다. 끝나면 북쪽 감개 옆에 화덕을 붙이십시오.',
};
export const GOALS_S = [
  { id: 'back', title: '돌려주는 사람', text: '종방에 종 20개 돌려주기', ev: 'back', n: 20, pt: 2 },
  { id: 'crush', title: '씹는 소리', text: '분쇄기로 300번 부수기', ev: 'crushed', n: 300, coin: 250 },
  { id: 'hush', title: '때리지 않고', text: '되울림으로 헛돌이 15명 재우기', ev: 'hush', n: 15, pt: 1 },
];
