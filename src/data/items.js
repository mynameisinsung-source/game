// 아이템과 손 제작법. 블록·기계는 아래에서 자동으로 아이템이 됩니다.
import { BLOCKS } from './blocks.js';
import { MACHINES } from './machines.js';

export const ITEMS = {};
const add = (key, name, o = {}) => { ITEMS[key] = { key, name, max: 99, price: 1, ...o }; };

const PLACEABLE = ['dirt', 'cobble', 'sand', 'log', 'planks', 'brick', 'glass', 'snow', 'lamp', 'flower_red', 'flower_blue', 'ruin_brick', 'casing', 'torch', 'roof', 'stone', 'chalk', 'chalk_brick', 'sail_red', 'sail_yellow', 'sail_white', 'rust_soil', 'rust_rock', 'nail_iron', 'patina', 'slate', 'navy_brick', 'navy_tile', 'amber_window', 'dark_window', 'white_tile', 'mush_cap', 'mush_stem', 'curtain', 'salt_sand', 'salt_crust', 'salt_rock', 'cover_plate', 'shade_cloth', 'fulgurite'];
for (const k of PLACEABLE) { const b = BLOCKS.find(b => b.key === k); add(k, b.name, { block: b.id }); }
for (const [k, m] of Object.entries(MACHINES)) if (!m.fixed) add(k, m.name, { machine: k, desc: m.desc, price: 10 });

// --- 재료 (art: 아이콘을 그리는 방법)
add('stick', '막대기', { art: ['stick', '#9a6b3c'] });
add('sunstone', '볕돌', { art: ['lump', '#ffb733'], fuel: 8, price: 3, desc: '낮의 볕을 머금은 돌. 화로의 연료가 된다.' });
add('raw_copper', '구리 원석', { art: ['lump', '#d9774a'], price: 2 });
add('raw_iron', '쇠 원석', { art: ['lump', '#c9ad9a'], price: 3 });
add('raw_zinc', '아연 원석', { art: ['lump', '#9fbfae'], price: 3 });
add('crushed_copper', '구리 가루', { art: ['dust', '#e08a5b'], price: 3 });
add('crushed_iron', '쇠 가루', { art: ['dust', '#d3c3b8'], price: 4 });
add('crushed_zinc', '아연 가루', { art: ['dust', '#b4d2c2'], price: 4 });
add('copper_ingot', '구리 주괴', { art: ['ingot', '#e07f4f'], price: 5 });
add('iron_ingot', '쇠 주괴', { art: ['ingot', '#d5d9dc'], price: 7 });
add('zinc_ingot', '아연 주괴', { art: ['ingot', '#a9cdbb'], price: 7 });
add('brass_ingot', '놋쇠 주괴', { art: ['ingot', '#f0c050'], price: 12 });
add('copper_plate', '구리판', { art: ['plate', '#e07f4f'], price: 8 });
add('iron_plate', '쇠판', { art: ['plate', '#d5d9dc'], price: 10 });
add('brass_plate', '놋쇠판', { art: ['plate', '#f0c050'], price: 16 });
add('precision', '태엽 심장', { art: ['gear', '#ffd35c'], price: 60, desc: '정교하게 맞물린 부품. 복잡한 기계의 핵심.' });
add('scrap', '고철', { art: ['scrap', '#a0643c'], price: 2 });
add('cracked_bell', '금 간 종', { art: ['bell', '#d9b25a'], price: 14, desc: '헛돌이의 가슴에서 떨어졌다. 귀를 대면 아직 희미하게 울린다.' });
add('wheat', '밀', { art: ['wheat', '#e6c04a'], price: 1 });
add('flour', '밀가루', { art: ['sack', '#f3ead6'], price: 4 });
add('winding_key', '감개 열쇠', { art: ['key', '#ffd35c'], price: 0, max: 1, desc: '감개터의 받침에 꽂으면 무언가 깨어난다.' });
add('great_spring', '큰 태엽', { art: ['spring', '#8fe0d0'], price: 0, desc: '물레치기를 움직이던 태엽. 아직 온기가 남아 있다.' });

// --- 먹을 것
add('berry', '산딸기', { art: ['berry', '#d43f5e'], food: { hp: 6, st: 10 } });
add('bread', '빵', { art: ['bread', '#d99a4e'], food: { hp: 25, st: 40 }, price: 9 });
add('raw_meat', '날고기', { art: ['meat', '#e0706a'], food: { hp: 6 }, price: 2 });
add('cooked_meat', '구운 고기', { art: ['meat', '#9c5a30'], food: { hp: 32, st: 20 }, price: 6 });
add('potion', '회복 물약', { art: ['potion', '#f0465f'], food: { hp: 60 }, price: 18 });

// --- 도구와 장비
const tool = (k, n, kind, col, tier, speed, dmg, price) => add(k, n, { art: [kind, col], tool: kind === 'pick' ? 'pick' : kind === 'axe' ? 'axe' : null, tier, speed, dmg, max: 1, price });
add('wrench', '맞춤쇠', { art: ['wrench', '#e8b84a'], max: 1, bound: true, dmg: 4, price: 0, desc: '떠돌이 수선공의 연장. 기계를 돌려 놓거나 통째로 떼어 낸다.' });
tool('wood_pick', '나무 곡괭이', 'pick', '#a87848', 1, 2.2, 4, 2);
tool('copper_pick', '구리 곡괭이', 'pick', '#e07f4f', 2, 3.6, 5, 15);
tool('iron_pick', '쇠 곡괭이', 'pick', '#d5d9dc', 3, 5.2, 6, 25);
tool('brass_pick', '놋쇠 태엽곡괭이', 'pick', '#f0c050', 4, 9, 8, 60);
tool('copper_axe', '구리 도끼', 'axe', '#e07f4f', 2, 4, 9, 15);
tool('iron_axe', '쇠 도끼', 'axe', '#d5d9dc', 3, 6, 13, 25);
const sword = (k, n, col, dmg, price, o) => add(k, n, { art: ['sword', col], sword: true, dmg, max: 1, price, ...o });
sword('wood_sword', '나무 검', '#a87848', 7, 2);
sword('copper_sword', '구리 검', '#e07f4f', 12, 18);
sword('iron_sword', '쇠 검', '#d5d9dc', 18, 30);
sword('brass_sword', '태엽 대검', '#f0c050', 28, 90, { reach: 4, desc: '휘두를 때마다 톱니가 돌아간다. 사거리가 길다.' });
add('steam_gun', '증기총', { art: ['gun', '#e0a85a'], gun: true, dmg: 16, max: 1, price: 120, desc: '볕돌 1개로 증기탄 여섯 발을 쏜다.' });
const armor = (k, n, col, def, price) => add(k, n, { art: ['armor', col], equip: 'body', def, max: 1, price });
armor('copper_armor', '구리 작업복', '#e07f4f', 0.18, 40);
armor('iron_armor', '쇠 흉갑', '#d5d9dc', 0.32, 60);
armor('brass_armor', '놋쇠 갑주', '#f0c050', 0.45, 140);
add('spring_boots', '태엽 장화', { art: ['boots', '#c98a4a'], equip: 'trinket', trinket: 'boots', max: 1, price: 60, desc: '높이 뛰고 떨어져도 다치지 않는다.' });
add('steam_pack', '증기 배낭', { art: ['pack', '#e0a85a'], equip: 'trinket', trinket: 'pack', max: 1, price: 160, desc: '공중에서 점프를 누르고 있으면 떠오른다. 기력을 쓴다.' });

add('drafting_board', '도담의 제도판', { art: ['board', '#cfe0dc'], equip: 'trinket', trinket: 'board', max: 1, price: 0, desc: '모서리가 닳은 제도판. 지니고 있으면 모든 기계가 15% 빨리 일한다.' });
add('great_needle', '돛등의 바늘', { art: ['needle', '#e9dcc0'], price: 0, desc: '하늘 덮개를 꿰매던 바늘. 끝이 아직 따뜻하다.' });
add('pass', '한낮 통행증', { art: ['plate', '#e9dcc0'], price: 0, max: 1, desc: '정시국의 도장이 찍혀 있다. 쇠못벌을 지나 오라고 적혀 있다.' });

add('cart_ticket', '한낮행 수레표', { art: ['plate', '#f0b860'], price: 0, max: 1, desc: '저울터에서 한낮까지. 뒷면에 누가 작게 적어 두었다. "도착하면 하늘부터 보지 말 것."' });
add('cart', '수레', { art: ['cart', '#b9824e'], max: 8, price: 30, desc: '레일을 보고 누르면 올라간다. 빈손으로 누르면 올라타고, 맞춤쇠로 누르면 다시 거둔다. 짐칸은 여섯 칸이다.' });
add('mushroom', '빛버섯', { art: ['berry', '#7fd0e8'], food: { hp: 8, st: 14 }, price: 2, desc: '한낮에서 나는 유일한 먹거리. 조금 밍밍하고 조금 환하다.' });
add('work_pass', '작업 허가증', { art: ['plate', '#8fb0d8'], price: 0, max: 1, desc: "한낮 정시국 발행. 직업 칸에 '수선공(진짜)'라고 적혀 있다." });
add('sun_drawing', '해온의 그림', { art: ['board', '#ffd84a'], price: 0, max: 1, desc: '노란 동그라미 하나. 뒷면에 "다음에는 보고 그릴게요."라고 적혀 있다.' });
add('white_cloth', '흰 천', { art: ['board', '#f6f3ea'], price: 0, max: 1, desc: '울림이들이 관절에 감는 천. 도는 소리가 작아진다.' });
add('parasol', '흰 우산', { art: ['needle', '#fbf8ee'], price: 0, max: 1, desc: '미리내의 커다란 우산. 지니고 있으면 볕받이의 볕에 데지 않는다.' });
add('pot_plan', '해솥 설계도', { art: ['board', '#f6d98a'], price: 0, max: 1, desc: '첫장이의 그림을 옮겨 그린 것. 구석에 "듣는 이는 번갈아"라고 적혀 있다.' });
add('lullaby_roll', '자장가 기록통', { art: ['ingot', '#cbb58a'], price: 0, max: 1, desc: '네 음짜리 짧은 곡. 울림을 쓰면 헛돌이가 더 오래 멈춘다.' });
add('small_hammer', '정비 담당의 망치', { art: ['axe', '#9fc7bd'], price: 0, max: 1, desc: '아주 작고 아주 오래 쓴 망치. 열두 번 고치고 열두 번 못 고쳤다.' });

// --- 손 제작법: [결과, 개수, 재료, 분류]
export const RECIPES = [
  ['planks', 4, { log: 1 }, '기본'], ['stick', 4, { planks: 2 }, '기본'], ['torch', 4, { stick: 1, sunstone: 1 }, '기본'],
  ['lamp', 1, { glass: 2, sunstone: 2 }, '기본'], ['brick', 4, { cobble: 4 }, '기본'], ['roof', 4, { brick: 2, dirt: 2 }, '기본'],
  ['casing', 2, { planks: 2, brass_plate: 1 }, '기본'], ['bread', 1, { flour: 3 }, '기본'], ['potion', 1, { berry: 4, glass: 1 }, '기본'],
  ['wood_pick', 1, { planks: 3, stick: 2 }, '도구'], ['copper_pick', 1, { copper_ingot: 3, stick: 2 }, '도구'], ['iron_pick', 1, { iron_ingot: 3, stick: 2 }, '도구'],
  ['brass_pick', 1, { brass_plate: 3, precision: 1, stick: 2 }, '도구'], ['copper_axe', 1, { copper_ingot: 2, stick: 2 }, '도구'], ['iron_axe', 1, { iron_ingot: 2, stick: 2 }, '도구'],
  ['wood_sword', 1, { planks: 2, stick: 1 }, '장비'], ['copper_sword', 1, { copper_ingot: 2, stick: 1 }, '장비'], ['iron_sword', 1, { iron_ingot: 3, stick: 1 }, '장비'],
  ['brass_sword', 1, { brass_plate: 4, precision: 1, cog: 2 }, '장비'], ['steam_gun', 1, { iron_plate: 3, copper_plate: 4, precision: 1 }, '장비'],
  ['copper_armor', 1, { copper_plate: 6 }, '장비'], ['iron_armor', 1, { iron_plate: 8 }, '장비'], ['brass_armor', 1, { brass_plate: 8, precision: 2 }, '장비'],
  ['spring_boots', 1, { iron_plate: 2, cracked_bell: 2, copper_plate: 2 }, '장비'], ['steam_pack', 1, { copper_plate: 6, precision: 2, cracked_bell: 3 }, '장비'],
  ['winding_key', 1, { precision: 1, brass_plate: 2, cracked_bell: 3 }, '장비'],
  ['shaft', 4, { planks: 1, cobble: 1 }, '동력'], ['cog', 2, { planks: 2, cobble: 1 }, '동력'], ['big_cog', 1, { planks: 4, cobble: 2 }, '동력'],
  ['gearbox', 1, { cog: 4, planks: 2 }, '동력'], ['crank', 1, { planks: 2, stick: 2 }, '동력'], ['waterwheel', 1, { planks: 8, shaft: 1 }, '동력'],
  ['windmill', 1, { planks: 8, shaft: 2, copper_plate: 2 }, '동력'], ['steam_engine', 1, { iron_plate: 6, copper_plate: 6, precision: 1 }, '동력'],
  ['belt', 4, { planks: 2, shaft: 1 }, '물류'], ['chest', 1, { planks: 8 }, '물류'], ['funnel', 1, { copper_ingot: 1, planks: 1 }, '물류'],
  ['sorter', 1, { copper_plate: 1, cog: 1, planks: 2 }, '물류'], ['lift', 2, { copper_plate: 1, belt: 2 }, '물류'],
  ['splitter', 1, { copper_ingot: 2, cog: 1, planks: 2 }, '물류'], ['trade_box', 1, { planks: 6, copper_plate: 2 }, '물류'],
  ['fan', 1, { copper_plate: 3, cog: 2, planks: 2 }, '동력'], ['flywheel', 1, { iron_plate: 4, cobble: 8, shaft: 1 }, '동력'], ['spinlamp', 1, { glass: 2, copper_plate: 1, sunstone: 1 }, '동력'],
  ['mast', 1, { log: 3, cog: 2, stick: 4 }, '동력'], ['chalk_brick', 4, { chalk: 4 }, '기본'], ['sail_white', 2, { wheat: 4 }, '기본'], ['sail_red', 2, { sail_white: 2, flower_red: 1 }, '기본'], ['sail_yellow', 2, { sail_white: 2, sunstone: 1 }, '기본'],
  ['sunfire', 1, { iron_plate: 2, copper_plate: 2, cobble: 6 }, '동력'], ['crusher', 1, { iron_plate: 6, big_cog: 2, copper_plate: 2 }, '기계'], ['gripper', 1, { iron_plate: 2, cog: 2, copper_plate: 1 }, '물류'], ['patina', 4, { copper_plate: 1, cobble: 4 }, '기본'],
  ['rail', 8, { iron_ingot: 2, planks: 1 }, '물류'], ['cart', 1, { iron_plate: 2, planks: 6, cog: 2 }, '물류'], ['depot', 1, { iron_plate: 2, cog: 2, planks: 4 }, '물류'], ['signal', 1, { copper_plate: 1, glass: 1, sunstone: 1 }, '물류'],
  ['sunlamp', 1, { glass: 3, copper_plate: 1, sunstone: 4 }, '기계'], ['slate', 4, { stone: 4 }, '기본'], ['navy_brick', 4, { brick: 4, flower_blue: 1 }, '기본'], ['navy_tile', 4, { roof: 4, flower_blue: 1 }, '기본'], ['white_tile', 4, { chalk_brick: 4 }, '기본'], ['curtain', 2, { sail_white: 2, flower_blue: 1 }, '기본'],
  ['mirror', 1, { glass: 2, zinc_ingot: 1 }, '기계'], ['sunpot', 1, { copper_plate: 8, iron_plate: 6, precision: 2 }, '동력'], ['steam_pipe', 4, { copper_plate: 1, iron_plate: 1 }, '동력'], ['shade_cloth', 2, { sail_white: 2, flower_blue: 1 }, '기본'], ['salt_crust', 4, { salt_sand: 4 }, '기본'],
  ['furnace', 1, { cobble: 8 }, '기계'], ['millstone', 1, { cobble: 6, cog: 1 }, '기계'], ['press', 1, { cobble: 4, cog: 2, copper_ingot: 3 }, '기계'],
  ['drill', 1, { copper_plate: 3, cog: 2, planks: 2 }, '기계'], ['assembler', 1, { iron_plate: 4, cog: 4, copper_plate: 2 }, '기계'], ['turret', 1, { iron_plate: 3, cog: 2, copper_plate: 2 }, '기계'],
].map(([out, n, need, cat]) => ({ out, n, need, cat }));

// --- 기계 처리법
export const MILL = {
  wheat: ['flour', 1], raw_copper: ['crushed_copper', 2], raw_iron: ['crushed_iron', 2], raw_zinc: ['crushed_zinc', 2],
  cobble: ['sand', 1], chalk: ['sand', 1], scrap: ['raw_iron', 1],
};
export const CRUSH = {
  scrap: ['raw_iron', 2], raw_copper: ['crushed_copper', 3], raw_iron: ['crushed_iron', 3], raw_zinc: ['crushed_zinc', 3],
  salt_rock: ['salt_sand', 2], cobble: ['sand', 2], rust_rock: ['scrap', 1], chalk: ['sand', 2], casing: ['brass_ingot', 1], brick: ['sand', 1],
};
export const SMELT = {
  raw_copper: ['copper_ingot', 1], raw_iron: ['iron_ingot', 1], raw_zinc: ['zinc_ingot', 1],
  crushed_copper: ['copper_ingot', 1], crushed_iron: ['iron_ingot', 1], crushed_zinc: ['zinc_ingot', 1],
  sand: ['glass', 1], salt_sand: ['glass', 1], raw_meat: ['cooked_meat', 1], cobble: ['stone', 1],
};
export const PRESS = { copper_ingot: ['copper_plate', 1], iron_ingot: ['iron_plate', 1], brass_ingot: ['brass_plate', 1] };
export const FUEL = { sunstone: 8, log: 2, planks: 1, stick: 0.5 };
export const ASSEMBLE = [
  { out: 'brass_ingot', n: 3, need: { copper_ingot: 2, zinc_ingot: 1 } },
  { out: 'precision', n: 1, need: { brass_plate: 1, iron_plate: 1, cog: 2 } },
  { out: 'cog', n: 4, need: { planks: 2, cobble: 1 } },
  { out: 'belt', n: 6, need: { planks: 2, shaft: 1 } },
  { out: 'bread', n: 1, need: { flour: 2 } },
];
