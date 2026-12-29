// 블록 정의. id는 저장 파일에 남으므로 순서를 바꾸지 말고 뒤에만 추가하세요.
// kind: cube | cross(풀·꽃) | water | entity(기계가 들어 있는 칸)
const list = [];
const add = (key, name, o = {}) => {
  const t = o.tiles ?? key;
  const tiles = typeof t === 'string' ? { top: t, side: t, bottom: t } : t;
  list.push({ id: list.length, key, name, kind: 'cube', opaque: true, solid: true, hard: 1, tool: null, tier: 0, light: 0, drop: key, ...o, tiles });
};
const cross = { kind: 'cross', opaque: false, solid: false, hard: 0.05 };
const wood = { tool: 'axe', hard: 1.6 };
const rock = (hard, tier) => ({ tool: 'pick', hard, tier });

add('air', '공기', { kind: 'air', opaque: false, solid: false, drop: null });
add('grass', '풀밭', { hard: 0.7, drop: 'dirt', tiles: { top: 'grass_top', side: 'grass_side', bottom: 'dirt' } });
add('dirt', '흙', { hard: 0.6 });
add('stone', '돌', { ...rock(2.4, 1), drop: 'cobble' });
add('cobble', '조약돌', rock(2.4, 1));
add('sand', '모래', { hard: 0.6 });
add('water', '물', { kind: 'water', opaque: false, solid: false, drop: null, hard: Infinity });
add('log', '통나무', { ...wood, tiles: { top: 'log_top', side: 'log', bottom: 'log_top' } });
add('leaves', '나뭇잎', { hard: 0.25, drop: null });
add('planks', '나무판자', wood);
add('sunstone_ore', '볕돌 광석', { ...rock(2.8, 1), drop: 'sunstone', light: 4 });
add('copper_ore', '구리 광석', { ...rock(3, 1), drop: 'raw_copper' });
add('iron_ore', '쇠 광석', { ...rock(3.4, 2), drop: 'raw_iron' });
add('zinc_ore', '아연 광석', { ...rock(3.4, 2), drop: 'raw_zinc' });
add('brick', '벽돌', rock(2.4, 1));
add('glass', '유리', { opaque: false, hard: 0.4, kind: 'glass' });
add('snow', '눈', { hard: 0.4 });
add('lamp', '볕돌 등', { hard: 0.6, light: 15 });
add('tallgrass', '긴 풀', { ...cross, drop: null });
add('flower_red', '붉은 꽃', cross);
add('flower_blue', '푸른 꽃', cross);
add('berry_bush', '산딸기 덤불', { ...cross, drop: 'berry', regrow: 'berry_bush' });
add('vein_copper', '구리 광맥', { ...rock(9, 1), drop: 'raw_copper', vein: true });
add('vein_iron', '쇠 광맥', { ...rock(9, 2), drop: 'raw_iron', vein: true });
add('vein_zinc', '아연 광맥', { ...rock(9, 2), drop: 'raw_zinc', vein: true });
add('vein_sunstone', '볕돌 광맥', { ...rock(9, 1), drop: 'sunstone', vein: true, light: 7 });
add('ruin_brick', '감개터 벽돌', rock(4, 2));
add('casing', '놋쇠 외장', rock(2, 1));
add('torch', '횃불', { ...cross, light: 14 });
add('path', '다진 길', { hard: 0.7, drop: 'dirt', tiles: { top: 'path', side: 'dirt', bottom: 'dirt' } });
add('roof', '기와', rock(1.6, 1));
add('bedrock', '바닥돌', { hard: Infinity, drop: null });
add('altar', '감개 받침', { hard: Infinity, drop: null, light: 9, tiles: { top: 'altar_top', side: 'altar', bottom: 'altar' } });
add('entity', '기계', { kind: 'entity', opaque: false, solid: true, drop: null });
add('wheat', '밀', { ...cross, drop: 'wheat', regrow: 'wheat' });
add('sprout', '새싹', { ...cross, drop: null, hard: Infinity });
add('farmland', '밭', { hard: 0.6, drop: 'dirt', tiles: { top: 'farmland', side: 'dirt', bottom: 'dirt' } });

add('rubble', '무너진 돌', { hard: 0.9, drop: 'cobble', tiles: 'cobble' });

// 2막 바람턱
add('chalk', '흰 바위', { ...rock(2.2, 1) });
add('chalk_brick', '흰 돌벽돌', rock(2.4, 1));
add('sail_red', '붉은 돛천', { hard: 0.4, tool: null });
add('sail_yellow', '노란 돛천', { hard: 0.4 });
add('sail_white', '흰 돛천', { hard: 0.4 });
add('heath', '바람 풀밭', { hard: 0.7, drop: 'dirt', tiles: { top: 'heath_top', side: 'heath_side', bottom: 'dirt' } });

// 3막 쇠못벌
add('rust_soil', '붉은 흙', { hard: 0.6, tiles: { top: 'rust_top', side: 'rust_soil', bottom: 'rust_soil' } });
add('rust_rock', '녹슨 바위', rock(2.6, 1));
add('nail_iron', '못쇠', { ...rock(5, 3), tiles: { top: 'nail_top', side: 'nail_iron', bottom: 'nail_top' } });
add('patina', '구리 녹판', rock(2.2, 1));
add('junk', '엉킨 고철', { ...rock(40, 3), drop: 'scrap' }); // 분쇄기는 한입에 부순다
add('bell_shelf', '종 선반', { hard: Infinity, drop: null, tiles: { top: 'planks', side: 'bell_shelf', bottom: 'planks' } });
add('rustgrass', '마른 풀', { ...cross, drop: null });

// 4막 한낮
add('night_grass', '밤 풀밭', { hard: 0.7, drop: 'dirt', tiles: { top: 'night_top', side: 'night_side', bottom: 'dirt' } });
add('slate', '검은 포석', rock(2.2, 1));
add('navy_brick', '남색 벽돌', rock(2.4, 1));
add('navy_tile', '남색 기와', rock(1.8, 1));
add('amber_window', '불 켜진 창', { ...rock(1.2, 1), light: 9 });
add('dark_window', '불 꺼진 창', rock(1.2, 1));
add('white_tile', '흰 타일', rock(2.4, 1));
add('mush_cap', '빛버섯 갓', { hard: 0.4, light: 8 });
add('mush_stem', '빛버섯 대', { hard: 0.5 });
add('glowshroom', '작은 빛버섯', { ...cross, light: 6, regrow: 'glowshroom', drop: 'mushroom' });
add('curtain', '남색 커튼', { hard: 0.5 });
add('name_wall', '이름이 새겨진 벽', { hard: Infinity, drop: null, tiles: { top: 'white_tile', side: 'name_wall', bottom: 'white_tile' } });
add('iron_gate', '잠긴 철문', { hard: Infinity, drop: null });
add('slogan', "표어 '오늘도 안전하게.'", { hard: Infinity, drop: null, tiles: { top: 'white_tile', side: 'slogan', bottom: 'white_tile' } });

// 5막 볕받이
add('salt_sand', '소금 모래', { hard: 0.6 });
add('salt_crust', '소금 껍질', { hard: 0.7, drop: 'salt_sand' });
add('salt_rock', '소금 바위', rock(2, 1));
add('melted_sand', '녹아 굳은 모래', { hard: 0.7, drop: 'glass' });
add('fulgurite', '유리 가지', { hard: 0.5, opaque: false, kind: 'glass', drop: 'glass' });
add('salt_crystal', '소금 꽃', { ...cross, drop: 'salt_sand' });
add('cover_plate', '밤덮개 조각', { ...rock(6, 2) });
add('shade_cloth', '쪽빛 그늘천', { hard: 0.4 });
add('carved_names', '손으로 새긴 이름', { hard: Infinity, drop: null, tiles: { top: 'chalk_brick', side: 'carved_names', bottom: 'chalk_brick' } });

export const BLOCKS = list;
export const B = Object.fromEntries(list.map(b => [b.key, b.id]));
