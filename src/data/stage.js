// 대본의 연출 지문을 게임에서 읽히는 말로 바꾸고, 중요한 순간에 그림을 붙인다.
// [원래 지문의 앞부분, 그림 이름(null이면 그림을 걷는다), 바꿀 지문]
const STAGE = [
  ['검은 화면. ', 'black', '느리고 낮은 쿵 소리가 세 번 난다. 이어서 빗소리.'],
  ['화면이 밝아지면 강가', null, '강가의 큰 방앗간이 보인다. 물이 콸콸 흐르는데 물레는 꼼짝도 하지 않는다.'],
  ['맞춤쇠를 로봇의 가슴에', 'botwake'],
  ['1층. 배막동이 로봇을', null, '1층으로 올라오자, 배막동이 로봇을 보고 잠깐 말이 없다. 문틈으로 커다란 장화를 신은 아이가 고개를 내민다.'],
  ['화면이 저녁으로 넘어간다. ', 'feast', '저녁이 되었다. 방앗간 앞에 온 마을이 모였다. 콩이가 갓 구운 빵을 들고 온다.'],
  ['먼지 쌓인 책상. ', 'letters'],
  ['받침이 종 하나를 천에서', undefined, '받침이 종 하나를 천에서 꺼내 이음의 손바닥에 올린다. 모든 소리가 멎는다.'],
  ['화면의 이름이 천천히', undefined, '마지막 이름까지 함께 읽었다. 복도가 조용하다.'],
  ['딸깍이 설계도를 본다. ', 'black', '딸깍이 설계도를 본다. 빈 가슴 창에 바람 소리가 난다. 소리가 밀려온다. 발소리. 수백, 수천의 발소리.'],
  ['기억: 어두운 숙소. ', 'barrack', '어두운 숙소. 종소리. 벽감 480칸에서 눈이 한꺼번에 켜진다. 어떤 이는 아직 앉아 있고 싶어 한다. 몸이 저절로 일어선다.'],
  ['딸깍 소리가 아주 작게', null],
  ['도시의 불빛이 멀리', 'campfire'],
  ['다음 날 아침. 해가 뜬다. ', null],
  ['듣는 마당. 둥글게', undefined, '듣는 마당. 울림이들이 둥글게 앉아 있다. 모든 관절에 흰 천. 아무도 말하지 않는다.'],
  ['60초. ', undefined, '바람도 없다. 이윽고 천이 스치는 소리.'],
  ['누름이 길을 막아선다. ', undefined, '누름이 길을 막아선다. 가슴 창에 금이 가 있다. 누름이 손짓한다.'],
  ['긴 침묵. 이음의 가방이', undefined, '긴 침묵. 이음이 제 가방을 내려다본다.'],
  ['제목 화면으로 돌아간다. ', undefined, '빈 의자 네 개가 나란히 있다. 아직 빈자리가 있다.'],
];
const SWAP = [['화면이 어두워진다', '세상이 어두워진다'], ['화면이 밝아지며 끝난다', '창밖이 환해진다'], ['제목 화면부터 깔려 있던', '처음부터 울리고 있던']];
const one = s => {
  if (s.type === 'choice') return { ...s, options: s.options.map(o => (o.reply ? { ...o, reply: o.reply.map(one) } : o)) };
  if (s.type !== 'action') return s; const r = STAGE.find(([a]) => s.text.startsWith(a)), n = { ...s, text: s.text.replace(/^(전투( 중간)?|떨림 맞추기)\. /, '') }; for (const [a, b] of SWAP) n.text = n.text.replace(a, b); if (!r) return n;
  if (r[2]) n.text = r[2]; if (r[1] !== undefined && s.art === undefined) n.art = r[1]; return n;
};
export const stage = scenes => Object.fromEntries(Object.entries(scenes).map(([k, v]) => [k, v.steps ? { ...v, steps: v.steps.map(one) } : v]));
export const STAGE_HEADS = STAGE.map(r => r[0]), STAGE_ART = STAGE.map(r => r[1]).filter(Boolean);
