// 기계 정의. place: 'axis'(축 방향으로 놓임) | 'face'(바라보는 방향으로 놓임)
// load: 16rpm 기준 부하, cap: 동력원이 버티는 부하, rpm: 동력원 기본 회전수
export const MACHINES = {
  shaft: { name: '축', place: 'axis', load: 0, desc: '회전을 곧게 전달한다.' },
  cog: { name: '톱니', place: 'axis', load: 0, desc: '옆 톱니와 맞물려 회전을 반대로 전달한다.' },
  big_cog: { name: '큰 톱니', place: 'axis', load: 0, desc: '대각선의 작은 톱니를 두 배 빠르게 돌린다.' },
  gearbox: { name: '기어 상자', place: 'face', load: 0, desc: '여섯 방향으로 회전을 나눈다.' },
  crank: { name: '손잡이 돌림대', place: 'axis', source: true, earned: true, rpm: 16, cap: 60, load: 0, desc: '사용하면 잠시 동안 돌아간다.' },
  waterwheel: { name: '물레', place: 'axis', source: true, rpm: 16, cap: 180, load: 0, desc: '바로 옆이나 아래에 물이 있으면 스스로 돈다.' },
  windmill: { name: '풍차', place: 'axis', source: true, rpm: 16, cap: 300, load: 0, desc: '높은 곳일수록 빠르게 돈다.' },
  steam_engine: { name: '증기 기관', place: 'face', source: true, earned: true, rpm: 32, cap: 1200, load: 0, desc: '볕돌을 태워 큰 힘을 낸다. 벨트로 연료를 넣을 수 있다.' },
  belt: { name: '벨트', place: 'face', load: 2, desc: '도는 기계에 붙거나 옆에서 축을 받으면 물건을 화살표 쪽으로 나른다.' },
  chest: { name: '상자', place: 'face', desc: '물건을 보관한다. 벨트로 넣을 수 있다.' },
  funnel: { name: '투입구', place: 'face', desc: '뒤쪽 상자에서 물건을 꺼내 앞으로 보낸다. 동력이 필요 없다.' },
  splitter: { name: '분배기', place: 'face', desc: '들어온 물건을 앞·왼쪽·오른쪽으로 번갈아 보낸다.' },
  sorter: { name: '거름 상자', place: 'face', desc: '고른 물건은 앞으로, 나머지는 양옆으로 보낸다. 물건을 넣어 고른다.' },
  lift: { name: '승강 벨트', place: 'face', load: 3, desc: '위로 쌓으면 물건을 들어 올린다. 맨 위에서 화살표 쪽으로 내보낸다.' },
  trade_box: { name: '교역 상자', place: 'face', desc: '넣은 물건이 팔려 동전과 경험치가 된다.' },
  furnace: { name: '화로', place: 'face', desc: '연료를 태워 광석을 주괴로 녹인다.' },
  millstone: { name: '맷돌', place: 'face', load: 40, desc: '밀은 밀가루로, 원석은 두 배의 가루로 간다.' },
  press: { name: '누름틀', place: 'face', load: 48, desc: '주괴를 눌러 판으로 만든다.' },
  drill: { name: '굴착기', place: 'face', load: 40, desc: '앞의 블록을 캐서 뒤로 내보낸다. 광맥은 마르지 않는다.' },
  assembler: { name: '조립기', place: 'face', load: 56, desc: '고른 물건을 자동으로 조립한다.' },
  turret: { name: '태엽 포탑', place: 'face', load: 32, desc: '회전하는 동안 가까운 적을 쏜다.' },
  // 2막 바람턱
  fan: { name: '바람개비', place: 'face', load: 24, desc: '바라보는 쪽으로 바람을 분다. 위로 불면 사람도 떠오른다. 빠를수록 멀리 닿는다.' },
  flywheel: { name: '고름바퀴', place: 'axis', load: 2, desc: '도는 동안 힘을 모았다가, 바람이 멎으면 그 힘으로 계속 돌린다.' },
  spinlamp: { name: '돌림등', place: 'face', load: 6, desc: '회전하는 동안 환하게 빛난다. 둘레에는 적이 나타나지 않는다.' },
  mast: { name: '줄기둥', place: 'face', load: 20, desc: '두 개를 마주 세우고 하나를 돌리면 줄이 걸린다. 건너편을 보고 누르면 타고 간다.' },
  // 3막 쇠못벌
  sunfire: { name: '볕돌 화덕', place: 'face', source: true, earned: true, rpm: 16, cap: 420, load: 0, desc: '볕돌을 천천히 태워 돌린다. 물도 바람도 없는 곳에서 쓴다. 벨트로 볕돌을 넣을 수 있다.' },
  crusher: { name: '분쇄기', place: 'face', load: 90, desc: '원석은 세 배의 가루로, 고철은 쇠 원석 둘로 부순다. 앞에 엉킨 고철이 있으면 길을 뚫는다.' },
  gripper: { name: '집게팔', place: 'face', load: 24, desc: '뒤에서 물건을 집어 앞에 놓는다. 한 칸 건너까지 닿고, 땅에 떨어진 것도 줍는다.' },
  // 4막 한낮
  rail: { name: '레일', place: 'face', flat: true, desc: '수레가 달리는 길. 이어 놓으면 저절로 굽고, 한 칸 높이는 비탈로 오른다.' },
  depot: { name: '수레 승강장', place: 'face', load: 16, desc: '앞 레일에 온 수레를 세워 등 뒤의 상자와 짐을 주고받는다. 회전이 들어오면 수레의 태엽을 감아 보낸다.' },
  signal: { name: '신호 장치', place: 'face', desc: '앞 레일의 수레를, 다음 신호까지 길이 빌 때까지 세워 둔다.' },
  sunlamp: { name: '햇볕 등', place: 'face', desc: '볕돌을 아주 천천히 태우는 따뜻한 등. 곁에 있으면 체력이 돌아온다.' },
  streetlamp: { name: '거리 등불', place: 'face', fixed: true, desc: '심지가 다 탄 등. 손으로 켠다.' },
  brake: { name: '제동 바퀴', place: 'face', fixed: true, desc: '감개를 멈추는 손바퀴. 여러 번 돌려야 잠긴다.' },
  pin: { name: '시계 빗장', place: 'face', fixed: true, desc: '큰 시계의 톱니에 거는 빗장. 네 번 감으면 걸리고, 십 초 뒤면 도로 튕겨 나온다.' },
  chained: { name: '사슬에 묶인 헛돌이', place: 'face', fixed: true, desc: '나무 막대 소리에 맞춰 손잡이를 밀고 있다.' },
  // 지역에 붙박인 것 (물건으로 얻을 수 없다)
  bigfan: { name: '옛 바람틀', place: 'face', load: 60, fixed: true, desc: '감개터의 바람길을 여는 큰 바람틀.' },
  signpost: { name: '길목 이정표', place: 'face', fixed: true, desc: '다른 지역으로 가는 길.' },
  recorder: { name: '옛 기록통', place: 'face', load: 20, fixed: true, desc: '회전이 들어오면 새겨진 목소리가 나온다.' },
  lockbox: { name: '태엽 자물쇠 상자', place: 'face', fixed: true, desc: '톱니를 순서대로 눌러야 열린다.' },
  bigclaw: { name: '정비용 큰 집게', place: 'face', load: 60, fixed: true, desc: '감개터의 일꾼을 들어 고치던 집게. 돌아가는 동안 가까이 온 것을 붙잡는다.' },
  winder: { name: '감개', place: 'face', load: 120, fixed: true, desc: '세상의 태엽을 감는 축과 이어져 있다.' },
  bellframe: { name: '종틀', place: 'face', fixed: true, desc: '금 간 종을 걸어 떨림을 듣는 틀.' },
  winch: { name: '덮개 줄 감개', place: 'face', fixed: true, desc: '돌리면 하늘 덮개를 당겨 준다.' },
};
// 방향 번호: 0:+x 1:-x 2:+y 3:-y 4:+z 5:-z (d^1 = 반대, d>>1 = 축)
export const DIR = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]];
