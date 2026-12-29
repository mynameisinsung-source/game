// 모든 임시 모델. 상자·원통·톱니를 조립해 만든다.
// GLB로 바꾸기: assets/models/ 에 파일을 넣고 MODEL_FILES에 적으면 된다 (README의 '모델 교체' 참고).
import * as THREE from 'three';
import { MACHINES } from '../data/machines.js';

// 여기 적힌 이름은 assets/models/hi/ (PC)와 assets/models/lite/ (휴대폰)에서 GLB를 읽는다. 지우면 임시 도형을 쓴다.
//   기계: 1칸 크기, 가운데가 원점, 앞은 +X, 회전축은 X.  캐릭터: 발밑이 원점, 앞은 +Z.
export const MODEL_FILES = [
  'shaft', 'cog', 'big_cog', 'gearbox', 'crank', 'waterwheel', 'windmill', 'steam_engine', 'belt', 'chest', 'funnel', 'splitter', 'sorter', 'lift', 'trade_box', 'furnace', 'millstone', 'press', 'drill', 'assembler', 'turret',
  'player', 'npc_miller', 'npc_smith', 'npc_kid', 'ttalkkak', 'hollow', 'rustbug', 'boiler', 'sheep', 'boss',
  'npc_narae', 'npc_hansol', 'npc_duri', 'npc_courier', 'sailor', 'sail',
  'npc_bongchul', 'npc_junker', 'npc_waker', 'npc_mudeon', 'npc_batchim', 'nailer', 'blob', 'heap',
  'crusher', 'gripper', 'sunfire', 'bigclaw', 'winder',
  'fan', 'flywheel', 'spinlamp', 'mast', 'winch', 'recorder', 'lockbox', 'signpost',
];
const V = (...a) => new THREE.Vector3(...a), M = () => new THREE.Matrix4();
export const C = { wood: '#a8784a', woodD: '#7a5230', woodL: '#c89a66', stone: '#8b9093', stoneD: '#666b70', stoneL: '#a9aeb0', brass: '#d9a546', brassL: '#f2cb72', brassD: '#94672a', copper: '#cf7548', copperD: '#8d4a2c', iron: '#8e979d', ironD: '#565e65', ironL: '#c3cbd0', dark: '#2b2d31', teal: '#6fd8c8', glow: '#ffb84a', cloth: '#e9dcc0', red: '#b8433a' };

// 모델 조립기: 색이 칠해진 조각을 하나의 지오메트리로 합친다
export class Build {
  constructor() { this.parts = []; }
  add(g, color, m) { g = g.index ? g.toNonIndexed() : g; if (m) g.applyMatrix4(m); const n = g.attributes.position.count, c = new THREE.Color(color), a = new Float32Array(n * 3); for (let i = 0; i < n; i++) a.set([c.r, c.g, c.b], i * 3); this.parts.push([g.attributes.position.array, g.attributes.normal.array, a]); return this; }
  box(x, y, z, w, h, d, color, rx = 0, ry = 0, rz = 0) { return this.add(new THREE.BoxGeometry(w, h, d), color, M().compose(V(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), V(1, 1, 1))); }
  cyl(x, y, z, r, len, color, axis = 'x', seg = 8, r2 = r) { const g = new THREE.CylinderGeometry(r2, r, len, seg); if (axis === 'x') g.rotateZ(-Math.PI / 2); else if (axis === 'z') g.rotateX(Math.PI / 2); return this.add(g, color, M().makeTranslation(x, y, z)); }
  // x축 둘레로 n번 돌려 가며 붙이기
  ring(n, f, off = 0) { for (let i = 0; i < n; i++) { const b = new Build(); f(b, i); const m = M().makeRotationX((i + off) / n * Math.PI * 2); for (const [p, nn, c] of b.parts) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nn, 3)); g.applyMatrix4(m); this.parts.push([g.attributes.position.array, g.attributes.normal.array, c]); } } return this; }
  geo() { const g = new THREE.BufferGeometry(), cat = k => { const n = this.parts.reduce((s, p) => s + p[k].length, 0), a = new Float32Array(n); let o = 0; for (const p of this.parts) { a.set(p[k], o); o += p[k].length; } return new THREE.BufferAttribute(a, 3); }; g.setAttribute('position', cat(0)); g.setAttribute('normal', cat(1)); g.setAttribute('color', cat(2)); g.computeBoundingSphere(); return g; }
}
const B = () => new Build();
const shaftRod = b => b.box(0, 0, 0, 1, 0.2, 0.2, C.ironL).box(0, 0, 0, 1.002, 0.12, 0.215, C.iron).box(0, 0, 0, 1.002, 0.215, 0.12, C.iron);
const gear = (b, r, teeth, w, col, colD, colL) => {
  b.cyl(0, 0, 0, r * 0.86, w, col, 'x', teeth).cyl(0, 0, 0, r * 0.62, w + 0.04, colD, 'x', teeth).cyl(0, 0, 0, r * 0.3, w + 0.12, colL, 'x', 8);
  b.ring(teeth, q => q.box(0, r * 0.93, 0, w * 0.9, r * 0.3, r * 2.4 / teeth, colL), 0.5);
  b.ring(4, q => q.box(0, r * 0.45, 0, w + 0.08, r * 0.55, r * 0.14, col)); return b;
};
const frame = (b, c, l) => { for (const x of [-0.44, 0.44]) for (const z of [-0.44, 0.44]) b.box(x, 0, z, 0.12, 1, 0.12, c); for (const y of [-0.44, 0.44]) for (const s of [-0.44, 0.44]) b.box(0, y, s, 0.78, 0.12, 0.11, l).box(s, y, 0, 0.11, 0.12, 0.78, l); return b; };
const ports = b => { for (const s of [-1, 1]) b.cyl(s * 0.47, 0, 0, 0.17, 0.08, C.ironD).cyl(0, 0, s * 0.47, 0.17, 0.08, C.ironD, 'z'); return b; };
const arrow = (b, y, c = C.brassL) => b.box(0.16, y, 0, 0.36, 0.03, 0.1, c).box(0.29, y, 0.08, 0.2, 0.03, 0.09, c, 0, 0.78).box(0.29, y, -0.08, 0.2, 0.03, 0.09, c, 0, -0.78);

// 움직이는 부분의 변환: (기계, 시간, 행렬) => void. e.angle은 누적 회전각
const spin = k => (e, t, m) => m.makeRotationX(e.angle * k);
export const MACHINE_MODELS = {
  shaft: [{ g: shaftRod(B()), a: spin(1) }],
  cog: [{ g: gear(shaftRod(B()), 0.56, 8, 0.24, C.wood, C.woodD, C.woodL), a: (e, t, m) => m.makeRotationX(e.angle + ((e.x + e.y + e.z) & 1 ? Math.PI / 8 : 0)) }],
  big_cog: [{ g: gear(shaftRod(B()), 1.0, 16, 0.26, C.wood, C.woodD, C.woodL), a: (e, t, m) => m.makeRotationX(e.angle + Math.PI / 16) }],
  gearbox: [{ g: frame(ports(B().box(0, 0, 0, 0.86, 0.86, 0.86, C.woodD)), C.brass, C.brassL).cyl(0, 0.47, 0, 0.17, 0.08, C.ironD, 'y').cyl(0, -0.47, 0, 0.17, 0.08, C.ironD, 'y') }],
  crank: [{ g: B().box(0, -0.42, 0, 0.7, 0.16, 0.7, C.stone).box(-0.2, -0.15, 0, 0.16, 0.5, 0.3, C.wood).box(0.2, -0.15, 0, 0.16, 0.5, 0.3, C.wood) }, { g: shaftRod(B()).box(0.34, 0.2, 0, 0.1, 0.5, 0.12, C.brass).box(0.46, 0.42, 0, 0.22, 0.1, 0.1, C.woodD), a: spin(1) }],
  waterwheel: [{ g: (() => { const b = shaftRod(B()); b.cyl(0, 0, 0, 0.3, 0.74, C.woodD, 'x', 8); b.ring(12, q => q.box(0, 0.72, 0, 0.7, 0.86, 0.05, C.wood).box(0, 1.1, 0.1, 0.72, 0.3, 0.06, C.woodL, 0.5)); for (const s of [-0.36, 0.36]) b.ring(12, q => q.box(s, 0.92, 0, 0.07, 0.13, 0.52, C.woodD).box(s, 0.52, 0, 0.06, 0.1, 0.3, C.brassD), 0.5); return b; })(), a: spin(1) }],
  windmill: [{ g: (() => { const b = shaftRod(B()).cyl(0.3, 0, 0, 0.3, 0.4, C.brassD, 'x', 8).cyl(0.55, 0, 0, 0.18, 0.2, C.brassL, 'x', 8, 0.05); b.ring(6, q => q.box(0.3, 1.75, 0, 0.1, 3.2, 0.12, C.woodD).box(0.34, 2.0, 0.42, 0.04, 2.5, 0.75, C.cloth, 0, 0.12).box(0.36, 3.0, 0.42, 0.05, 0.12, 0.78, C.wood).box(0.36, 1.1, 0.42, 0.05, 0.12, 0.78, C.wood).box(0.365, 2.0, 0.42, 0.04, 0.5, 0.76, C.red, 0, 0.12)); return b; })(), a: spin(1) }],
  steam_engine: [{ g: B().box(0, -0.4, 0, 1, 0.2, 1, C.stoneD).cyl(0, 0.02, 0, 0.36, 0.86, C.copper, 'x', 12).cyl(-0.2, 0.02, 0, 0.385, 0.08, C.brass, 'x', 12).cyl(0.22, 0.02, 0, 0.385, 0.08, C.brass, 'x', 12).cyl(-0.24, 0.55, 0, 0.1, 0.5, C.ironD, 'y').cyl(-0.24, 0.82, 0, 0.15, 0.1, C.iron, 'y').box(0, -0.1, 0.4, 0.34, 0.26, 0.1, C.dark).box(0, -0.12, 0.455, 0.24, 0.14, 0.02, C.glow).cyl(0.12, 0.42, 0.1, 0.1, 0.06, C.cloth, 'y') }, { g: shaftRod(B()).ring(8, q => q.box(0.42, 0.3, 0, 0.08, 0.1, 0.26, C.ironD)).ring(4, q => q.box(0.42, 0.16, 0, 0.06, 0.3, 0.07, C.iron)), a: spin(1) }],
  belt: [
    { g: B().box(0, -0.22, 0, 1, 0.12, 0.76, C.dark).box(0, -0.2, 0.42, 1, 0.3, 0.1, C.wood).box(0, -0.2, -0.42, 1, 0.3, 0.1, C.wood).box(0, -0.04, 0.42, 1.0, 0.04, 0.11, C.brass).box(0, -0.04, -0.42, 1, 0.04, 0.11, C.brass).box(-0.4, -0.42, 0.4, 0.1, 0.2, 0.1, C.woodD).box(0.4, -0.42, -0.4, 0.1, 0.2, 0.1, C.woodD).box(-0.4, -0.42, -0.4, 0.1, 0.2, 0.1, C.woodD).box(0.4, -0.42, 0.4, 0.1, 0.2, 0.1, C.woodD).cyl(0, -0.22, 0, 0.09, 1.0, C.iron, 'z') },
    ...[0, 1, 2, 3].map(i => ({ g: B().box(0, -0.15, 0, 0.17, 0.05, 0.72, '#4a4542').box(0.03, -0.122, 0, 0.05, 0.02, 0.36, '#7a7068'), a: (e, t, m) => { const s = Math.abs(e.angle) * 0.6 % 0.25; m.makeTranslation(-0.375 + i * 0.25 + (e.rpm ? s : 0), 0, 0); } }))],
  chest: [{ g: B().box(0, -0.12, 0, 0.88, 0.7, 0.88, C.wood).box(0, 0.32, 0, 0.92, 0.2, 0.92, C.woodD).box(0.46, 0.18, 0, 0.06, 0.2, 0.16, C.brassL).box(0.3, -0.05, 0, 0.09, 0.86, 0.93, C.brassD).box(-0.3, -0.05, 0, 0.09, 0.86, 0.93, C.brassD).box(0, 0.43, 0, 0.7, 0.03, 0.7, C.wood) }],
  funnel: [{ g: arrow(B().box(-0.32, 0.02, 0, 0.36, 0.76, 0.8, C.copper).box(-0.05, -0.06, 0, 0.3, 0.52, 0.56, C.copperD).box(0.2, -0.1, 0, 0.3, 0.32, 0.36, C.copper).box(-0.49, 0.02, 0, 0.04, 0.5, 0.54, C.dark).box(0, -0.42, 0, 0.6, 0.16, 0.5, C.woodD), 0.42) }],
  splitter: [{ g: frame(B().box(0, -0.05, 0, 0.84, 0.5, 0.84, C.woodD), C.copper, C.brass).box(0.44, -0.05, 0, 0.06, 0.34, 0.4, C.dark).box(0, -0.05, 0.44, 0.4, 0.34, 0.06, C.dark).box(0, -0.05, -0.44, 0.4, 0.34, 0.06, C.dark) }, { g: B().cyl(0, 0.24, 0, 0.3, 0.1, C.brass, 'y', 10).box(0.12, 0.32, 0, 0.4, 0.08, 0.1, C.brassL), a: (e, t, m) => m.makeRotationY(-(e.turn || 0) * 2.09) }],
  sorter: [{ g: arrow(frame(B().box(0, -0.05, 0, 0.84, 0.6, 0.84, '#3f6f6a'), C.brass, C.brassL).box(0.44, -0.05, 0, 0.06, 0.34, 0.4, C.teal).box(0, -0.05, 0.44, 0.4, 0.34, 0.06, C.dark).box(0, -0.05, -0.44, 0.4, 0.34, 0.06, C.dark), 0.3) }],
  lift: [{ g: B().box(0, 0, 0.42, 0.7, 1, 0.12, C.wood).box(0, 0, -0.42, 0.7, 1, 0.12, C.wood).box(-0.36, 0, 0, 0.1, 1, 0.76, C.woodD).box(0.34, 0, 0.42, 0.06, 1.0, 0.14, C.brass).box(0.34, 0, -0.42, 0.06, 1, 0.14, C.brass).cyl(0, 0, 0.47, 0.15, 0.08, C.ironD, 'z').cyl(0, 0, -0.47, 0.15, 0.08, C.ironD, 'z') },
    ...[0, 1].map(i => ({ g: B().box(0.02, 0, 0, 0.6, 0.06, 0.7, '#4a4542').box(0.3, 0.04, 0, 0.05, 0.06, 0.7, C.copper), a: (e, t, m) => m.makeTranslation(0, -0.5 + i * 0.5 + (e.rpm ? Math.abs(e.angle) * 0.6 % 0.5 : 0.1), 0) }))],
  trade_box: [{ g: frame(B().box(0, -0.08, 0, 0.86, 0.76, 0.86, C.red), C.woodD, C.brass).box(0, 0.34, 0, 0.5, 0.06, 0.5, C.dark).cyl(0.46, 0, 0, 0.18, 0.08, C.brassL, 'x', 10).cyl(-0.46, 0, 0, 0.18, 0.08, C.brassL, 'x', 10) }],
  furnace: [{ g: B().box(0, 0, 0, 0.96, 1, 0.96, C.stoneD).box(0, 0.44, 0, 1.02, 0.14, 1.02, C.stone).box(0, -0.44, 0, 1.02, 0.14, 1.02, C.stone).box(0.48, -0.1, 0, 0.06, 0.4, 0.5, C.dark).box(0.5, 0.15, 0, 0.08, 0.1, 0.62, C.stoneL).box(-0.48, 0, 0, 0.06, 0.44, 0.44, C.dark).box(-0.2, 0.62, 0, 0.34, 0.3, 0.34, C.stoneD).box(-0.2, 0.78, 0, 0.4, 0.08, 0.4, C.stone) }, { g: B().box(0.5, -0.14, 0, 0.04, 0.26, 0.4, C.glow).box(0.515, -0.18, 0.05, 0.04, 0.16, 0.2, '#fff0a8'), a: (e, t, m) => { const s = e.burn > 0 ? 1 + Math.sin(t * 13 + e.x) * 0.06 : 0.0001; m.makeScale(s, s, s); } }],
  millstone: [{ g: ports(B().box(0, -0.36, 0, 0.98, 0.28, 0.98, C.wood).box(0, -0.18, 0, 0.9, 0.1, 0.9, C.woodD).cyl(0, -0.06, 0, 0.44, 0.2, C.stoneD, 'y', 14)) }, { g: B().cyl(0, 0.17, 0, 0.42, 0.24, C.stoneL, 'y', 14).cyl(0, 0.3, 0, 0.14, 0.04, C.dark, 'y', 8).box(0.24, 0.3, 0, 0.3, 0.03, 0.06, C.stoneD).box(-0.24, 0.3, 0, 0.3, 0.03, 0.06, C.stoneD).box(0, 0.3, 0.24, 0.06, 0.03, 0.3, C.stoneD).box(0, 0.3, -0.24, 0.06, 0.03, 0.3, C.stoneD).cyl(0.34, 0.36, 0, 0.05, 0.16, C.wood, 'y', 6), a: (e, t, m) => m.makeRotationY(e.angle) }],
  press: [{ g: ports(B().box(0, -0.38, 0, 1, 0.24, 1, C.stoneD).box(0, -0.23, 0, 0.6, 0.08, 0.6, C.iron).box(0, 0.42, 0, 1, 0.16, 0.7, C.copper).box(0, 0.12, 0.42, 0.24, 0.8, 0.12, C.copperD).box(0, 0.12, -0.42, 0.24, 0.8, 0.12, C.copperD)) }, { g: B().box(0, 0.3, 0, 0.16, 0.4, 0.16, C.ironL).box(0, 0.1, 0, 0.5, 0.14, 0.5, C.iron).box(0, 0.02, 0, 0.42, 0.04, 0.42, C.ironD), a: (e, t, m) => { const p = e.busy ? e.prog : 0; m.makeTranslation(0, -(p < 0.7 ? 0 : Math.sin((p - 0.7) / 0.3 * Math.PI)) * 0.2, 0); } }],
  drill: [{ g: frame(B().box(-0.1, 0, 0, 0.74, 0.8, 0.8, C.copperD), C.brass, C.copper).box(-0.48, 0, 0, 0.05, 0.36, 0.4, C.dark).cyl(0, 0, 0.46, 0.17, 0.08, C.ironD, 'z').cyl(0, 0, -0.46, 0.17, 0.08, C.ironD, 'z') }, { g: B().cyl(0.42, 0, 0, 0.3, 0.16, C.iron, 'x', 8, 0.26).cyl(0.6, 0, 0, 0.24, 0.24, C.ironL, 'x', 8, 0.12).cyl(0.76, 0, 0, 0.12, 0.12, C.iron, 'x', 8, 0.01).ring(3, q => q.box(0.52, 0.22, 0, 0.3, 0.1, 0.1, C.ironD, 0.3, 0, -0.5)), a: spin(4) }],
  assembler: [{ g: ports(frame(B().box(0, -0.3, 0, 0.94, 0.36, 0.94, C.woodD).box(0, -0.1, 0, 0.7, 0.06, 0.7, C.iron), C.brassD, C.brass)) }, { g: B().box(0, 0.36, 0, 0.8, 0.08, 0.1, C.ironL).box(0, 0.2, 0, 0.1, 0.3, 0.1, C.brass).box(0.07, 0.04, 0, 0.05, 0.12, 0.08, C.ironD).box(-0.07, 0.04, 0, 0.05, 0.12, 0.08, C.ironD), a: (e, t, m) => m.makeRotationY(e.busy ? Math.sin(e.prog * 12.56) * 1.2 : 0).setPosition(0, e.busy ? -Math.abs(Math.sin(e.prog * 12.56)) * 0.08 : 0, 0) }, { g: gear(B(), 0.2, 6, 0.08, C.brass, C.brassD, C.brassL), a: (e, t, m) => m.makeRotationX(e.angle).setPosition(-0.3, 0.05, 0.3) }],
  fan: [{ g: frame(B().box(-0.32, 0, 0, 0.3, 0.8, 0.8, C.copperD), C.brass, C.copper).cyl(-0.05, 0, 0, 0.1, 0.4, C.ironD).box(0.47, 0, 0, 0.03, 0.05, 0.84, C.iron).box(0.47, 0, 0, 0.03, 0.84, 0.05, C.iron) }, { g: B().cyl(0.22, 0, 0, 0.12, 0.16, C.brassL).ring(5, q => q.box(0.2, 0.25, 0, 0.05, 0.34, 0.2, C.cloth, 0, 0.6)), a: spin(6) }],
  bigfan: [{ g: B().box(-0.4, 0, 0, 0.2, 1, 1, C.stoneD).ring(12, q => q.box(-0.2, 1.9, 0, 0.5, 0.2, 1.05, C.brassD)).ring(4, q => q.box(-0.36, 1.0, 0, 0.16, 1.8, 0.2, C.ironD)) }, { g: B().cyl(0, 0, 0, 0.34, 0.4, C.brassL).ring(7, q => q.box(0.02, 1.0, 0, 0.07, 1.5, 0.6, C.copper, 0, 0.55).box(0.02, 1.7, 0, 0.08, 0.1, 0.62, C.brass, 0, 0.55)), a: spin(3) }],
  flywheel: [{ g: (() => { const b = shaftRod(B()).cyl(0, 0, 0, 0.24, 0.5, C.brassD, 'x', 10); b.ring(20, q => q.box(0, 0.92, 0, 0.46, 0.3, 0.31, C.ironD).box(0, 1.03, 0, 0.5, 0.06, 0.34, C.iron)); b.ring(5, q => q.box(0, 0.5, 0, 0.16, 0.62, 0.14, C.brass)); b.ring(10, q => q.cyl(0.24, 0.92, 0, 0.06, 0.04, C.brassL, 'x', 6).cyl(-0.24, 0.92, 0, 0.06, 0.04, C.brassL, 'x', 6)); return b; })(), a: spin(1) }],
  spinlamp: [{ g: B().box(0, -0.42, 0, 0.6, 0.16, 0.6, C.brassD).box(0, 0.42, 0, 0.6, 0.16, 0.6, C.brassD).cyl(0, 0.53, 0, 0.1, 0.08, C.brassL, 'y').box(0.26, 0, 0.26, 0.06, 0.7, 0.06, C.brass).box(-0.26, 0, 0.26, 0.06, 0.7, 0.06, C.brass).box(0.26, 0, -0.26, 0.06, 0.7, 0.06, C.brass).box(-0.26, 0, -0.26, 0.06, 0.7, 0.06, C.brass).cyl(0, 0, 0, 0.09, 1, C.ironD) }, { g: B().cyl(0, 0, 0, 0.2, 0.62, '#fff3c0', 'y', 10).cyl(0, 0, 0, 0.23, 0.2, '#ffd76a', 'y', 10), a: (e, t, m) => { const k = e.rpm ? 1 : 0.55; m.makeScale(k, 1, k); } }, { g: B().cyl(0, 0, 0, 0.17, 0.6, '#6d6a5c', 'y', 10), a: (e, t, m) => { const k = e.rpm ? 0.01 : 1; m.makeScale(k, k, k); } }],
  mast: [{ g: ports(B().box(0, -0.4, 0, 0.9, 0.2, 0.9, C.stone).box(0, 0.6, 0, 0.26, 2.2, 0.26, C.wood).box(0, -0.1, 0, 0.5, 0.4, 0.5, C.woodD).box(0, 0.4, 0, 0.32, 0.08, 0.32, C.brass).box(0, 1.2, 0, 0.32, 0.08, 0.32, C.brass).box(0, 1.76, 0, 0.7, 0.12, 0.2, C.woodD).box(0, 2.06, 0, 0.1, 0.5, 0.34, C.brassD)) }, { g: B().cyl(0, 0, 0, 0.26, 0.1, C.brassL, 'z', 12).cyl(0, 0, 0, 0.12, 0.2, C.ironD, 'z', 8).box(0, 0.16, 0, 0.05, 0.14, 0.14, C.brassD), a: (e, t, m) => m.makeRotationZ(e.angle * 2).setPosition(0, 1.9, 0) }],
  signpost: [{ g: B().box(0, -0.42, 0, 0.7, 0.16, 0.7, C.stone).box(0, 0.5, 0, 0.18, 2, 0.18, C.wood).box(0.1, 1.2, 0.2, 0.06, 0.3, 1.0, C.woodL).box(0.1, 1.2, 0.76, 0.06, 0.2, 0.16, C.woodL).box(0.1, 0.78, -0.2, 0.06, 0.3, 1.0, C.cloth).box(0.1, 0.78, -0.76, 0.06, 0.2, 0.16, C.cloth).box(0.14, 1.2, 0.2, 0.02, 0.06, 0.7, C.woodD).box(0.14, 0.78, -0.2, 0.02, 0.06, 0.7, C.red).cyl(0, 1.6, 0, 0.16, 0.12, C.brassL, 'y', 8, 0.03) }],
  recorder: [{ g: ports(B().box(0, -0.36, 0, 1, 0.28, 0.9, C.stoneD).box(-0.42, 0, 0, 0.12, 0.6, 0.6, C.ironD).box(0.42, 0, 0, 0.12, 0.6, 0.6, C.ironD).cyl(0.2, 0.42, 0.3, 0.05, 0.4, C.brassD, 'z').cyl(0.2, 0.52, 0.62, 0.08, 0.4, C.brass, 'z', 10, 0.28)) }, { g: (() => { const b = B().cyl(0, 0.08, 0, 0.3, 0.74, C.brass, 'x', 14); for (let i = 0; i < 6; i++) b.cyl(-0.3 + i * 0.12, 0.08, 0, 0.31, 0.03, C.brassD, 'x', 14); return b; })(), a: (e, t, m) => m.makeTranslation(0, 0.08, 0).multiply(M().makeRotationX(e.angle)).multiply(M().makeTranslation(0, -0.08, 0)) }],
  lockbox: [{ g: B().box(0, -0.15, 0, 0.7, 0.66, 0.94, C.woodD).box(0, 0.24, 0, 0.74, 0.14, 0.98, C.wood).box(0, -0.1, 0.34, 0.76, 0.6, 0.08, C.brassD).box(0, -0.1, -0.34, 0.76, 0.6, 0.08, C.brassD).cyl(0.37, 0, 0, 0.2, 0.05, C.brass, 'x', 12).cyl(0.39, 0.16, 0.18, 0.09, 0.04, C.brassL, 'x', 8).cyl(0.39, -0.16, -0.14, 0.12, 0.04, C.copper, 'x', 8) }],
  sunfire: [{ g: B().box(0, -0.4, 0, 1, 0.2, 1, C.stoneD).box(0, 0.02, 0, 0.8, 0.66, 0.8, '#a2513d').box(0, 0.4, 0, 0.94, 0.14, 0.94, C.copperD).box(0.41, -0.06, 0, 0.04, 0.36, 0.42, C.dark).cyl(0, 0.53, 0, 0.2, 0.14, C.brass, 'y', 10) }, { g: B().box(0.43, -0.12, 0, 0.03, 0.22, 0.34, C.glow).box(0.44, -0.16, 0.04, 0.03, 0.13, 0.16, '#fff0a8'), a: (e, t, m) => { const s = e.burn > 0 ? 1 + Math.sin(t * 13 + e.x) * 0.06 : 0.0001; m.makeScale(s, s, s); } }, { g: shaftRod(B()), a: spin(1) }],
  crusher: [{ g: B().box(0, -0.38, 0, 1, 0.24, 1, C.ironD).box(-0.05, 0.1, 0.44, 0.9, 0.74, 0.12, C.copperD).box(-0.05, 0.1, -0.44, 0.9, 0.74, 0.12, C.copperD).box(-0.44, 0.1, 0, 0.12, 0.7, 0.8, C.iron) }, ...[1, -1].map(s => ({ g: gear(B(), 0.26, 8, 0.7, C.iron, C.ironD, C.ironL), a: (e, t, m) => m.makeRotationX(e.angle * s).setPosition(0.1, 0.12, s * 0.21) }))],
  gripper: [{ g: B().box(0, -0.4, 0, 0.9, 0.2, 0.9, C.ironD).cyl(0, -0.2, 0, 0.22, 0.24, C.brassD, 'y', 10) }, { g: B().box(0, 0.1, 0, 0.2, 0.5, 0.2, C.copper).box(0.36, 0.34, 0, 0.8, 0.14, 0.16, C.copper).box(0.76, 0.14, 0.1, 0.08, 0.34, 0.06, C.ironL).box(0.76, 0.14, -0.1, 0.08, 0.34, 0.06, C.ironL), a: (e, t, m) => m.makeRotationY(e.held || e.prog > 0 ? Math.PI * (1 - Math.min(1, e.prog || 0)) : Math.PI) }],
  bigclaw: [{ g: B().box(0, -0.3, 0, 1, 0.4, 1, C.stoneD).box(0, 2, 0, 0.5, 4.6, 0.5, C.ironD).box(0, 4.3, 0, 0.7, 0.3, 0.7, C.brass) }, { g: B().box(0.6, 4.0, 0, 1.6, 0.3, 0.3, C.copper).box(1.3, 3.3, 0.3, 0.16, 1.2, 0.12, C.ironL).box(1.3, 3.3, -0.3, 0.16, 1.2, 0.12, C.ironL), a: (e, t, m) => m.makeRotationY(e.rpm ? ((e.wait || 0) > 5.5 ? (e.wait - 5.5) * 1.8 : Math.sin(t * 1.4 + e.x) * 0.45) : 0) }],
  winder: [{ g: B().box(0, -0.4, 0, 1, 0.2, 1, C.stoneD).box(0, 0.5, 0.42, 0.7, 1.7, 0.14, C.ironD).box(0, 0.5, -0.42, 0.7, 1.7, 0.14, C.ironD) }, { g: B().cyl(0, 0, 0, 0.42, 0.66, C.brass, 'x', 14).cyl(0, 0, 0, 0.46, 0.08, C.brassL, 'x', 14).box(0, 0.42, 0, 0.6, 0.08, 0.1, C.teal), a: (e, t, m) => m.makeRotationX(e.angle).setPosition(0, 0.55, 0) }],
  bellframe: [{ g: B().box(0, -0.42, 0, 0.8, 0.16, 1, C.woodD).box(0, 0.36, 0.42, 0.14, 1.5, 0.14, C.wood).box(0, 0.36, -0.42, 0.14, 1.5, 0.14, C.wood).box(0, 1.08, 0, 0.18, 0.14, 1.1, C.woodL).cyl(0, 0.98, 0, 0.04, 0.12, C.iron, 'y') }, { g: B().cyl(0, -0.12, 0, 0.08, 0.1, C.brassD, 'y').cyl(0, -0.3, 0, 0.17, 0.3, C.brass, 'y', 12, 0.1).cyl(0, -0.47, 0, 0.23, 0.08, C.brassL, 'y', 12).cyl(0, -0.55, 0, 0.05, 0.1, C.ironD, 'y'), a: (e, t, m) => m.makeRotationX(Math.sin(t * 2.2) * 0.1).setPosition(0, 0.95, 0) }],
  winch: [{ g: B().box(0, -0.4, 0, 0.9, 0.2, 0.9, C.stone).box(0, 0.0, 0.36, 0.3, 0.9, 0.12, C.woodD).box(0, 0.0, -0.36, 0.3, 0.9, 0.12, C.woodD) }, { g: B().cyl(0, 0, 0, 0.22, 0.6, C.cloth, 'z', 10).cyl(0, 0, 0, 0.07, 1.1, C.iron, 'z').cyl(0, 0, 0.3, 0.3, 0.04, C.brass, 'z', 12).cyl(0, 0, -0.3, 0.3, 0.04, C.brass, 'z', 12).box(0.18, 0, 0.56, 0.46, 0.09, 0.07, C.brassL).cyl(0.38, 0, 0.66, 0.06, 0.2, C.woodD, 'z'), a: (e, t, m) => m.makeRotationZ(-e.angle * 3).setPosition(0, 0.25, 0) }],
  turret: [{ g: ports(B().box(0, -0.36, 0, 0.9, 0.28, 0.9, C.ironD).cyl(0, -0.12, 0, 0.26, 0.24, C.brassD, 'y', 10)) }, { g: B().box(0, 0.16, 0, 0.5, 0.34, 0.44, C.iron).cyl(0.42, 0.18, 0.1, 0.07, 0.5, C.brass, 'x').cyl(0.42, 0.18, -0.1, 0.07, 0.5, C.brass, 'x').box(0.02, 0.36, 0, 0.3, 0.08, 0.2, C.red).box(-0.28, 0.16, 0, 0.1, 0.22, 0.3, C.brassL), a: (e, t, m) => m.makeRotationY(e.aim === undefined ? t * 0.5 : e.aim) }],
};
// 놓인 방향으로 돌리는 행렬. 모델의 +X가 앞(또는 회전축)이다.
export function orient(e, m) {
  const d = MACHINES[e.type].place === 'axis' ? e.axis * 2 : e.d;
  if (d === 0) m.identity(); else if (d === 1) m.makeRotationY(Math.PI); else if (d === 2) m.makeRotationZ(Math.PI / 2); else if (d === 3) m.makeRotationZ(-Math.PI / 2); else if (d === 4) m.makeRotationY(-Math.PI / 2); else m.makeRotationY(Math.PI / 2);
  return m.setPosition(e.x + 0.5, e.y + 0.5, e.z + 0.5);
}

// ---- 캐릭터: 관절이 있는 상자 인형. 발밑이 원점, 앞은 +Z
const limb = (x, y, z, f) => ({ x, y, z, g: f(B()) });
const human = o => ({
  h: 1.75, parts: {
    body: limb(0, 0.72, 0, b => { b.box(0, 0.32, 0, 0.46, 0.62, 0.26, o.shirt).box(0, 0.06, 0, 0.48, 0.12, 0.28, o.belt).box(0, 0.06, 0.145, 0.1, 0.09, 0.02, C.brassL); o.body?.(b); return b; }),
    head: limb(0, 1.36, 0, b => { b.box(0, 0.22, 0, 0.42, 0.42, 0.4, o.skin).box(0, 0.4, -0.02, 0.46, 0.12, 0.44, o.hair).box(0, 0.24, -0.2, 0.45, 0.34, 0.08, o.hair); for (const s of [-1, 1]) b.box(s * 0.1, 0.2, 0.2, 0.07, 0.08, 0.02, '#ffffff').box(s * 0.09, 0.2, 0.207, 0.04, 0.08, 0.02, '#2a2320').box(s * 0.22, 0.26, 0, 0.03, 0.26, 0.24, o.hair); b.box(0, 0.12, 0.205, 0.05, 0.05, 0.03, o.skin); o.head?.(b); return b; }),
    armL: limb(0.31, 1.28, 0, b => b.box(0, -0.14, 0, 0.16, 0.34, 0.2, o.shirt).box(0, -0.4, 0, 0.14, 0.22, 0.17, o.skin).box(0, -0.52, 0, 0.16, 0.12, 0.19, o.glove || o.skin)),
    armR: limb(-0.31, 1.28, 0, b => b.box(0, -0.14, 0, 0.16, 0.34, 0.2, o.shirt).box(0, -0.4, 0, 0.14, 0.22, 0.17, o.skin).box(0, -0.52, 0, 0.16, 0.12, 0.19, o.glove || o.skin)),
    legL: limb(0.12, 0.74, 0, b => b.box(0, -0.26, 0, 0.2, 0.54, 0.22, o.pants).box(0, -0.63, 0.03, 0.22, 0.22, 0.3, o.boots)),
    legR: limb(-0.12, 0.74, 0, b => b.box(0, -0.26, 0, 0.2, 0.54, 0.22, o.pants).box(0, -0.63, 0.03, 0.22, 0.22, 0.3, o.boots)),
  },
});
const goggles = b => { b.box(0, 0.36, 0, 0.47, 0.08, 0.45, C.woodD); for (const s of [-1, 1]) b.cyl(s * 0.11, 0.37, 0.24, 0.09, 0.06, C.brassL, 'z', 8).cyl(s * 0.11, 0.37, 0.265, 0.06, 0.03, C.teal, 'z', 8); };
export const CHARACTERS = {
  player: human({ shirt: '#3f7f7c', belt: '#5b3b22', skin: '#eec39a', hair: '#4a2f22', pants: '#6a5136', boots: '#3c2a1c', glove: '#8a5a34', head: goggles, body: b => b.box(0, 0.3, 0.14, 0.34, 0.5, 0.03, '#9a6a3e').box(0.1, 0.18, 0.165, 0.12, 0.12, 0.03, '#7d5230').box(0, 0.36, -0.2, 0.34, 0.4, 0.14, '#7a4e2c').box(0, 0.5, -0.2, 0.36, 0.1, 0.17, '#5c3a20') }),
  npc_miller: human({ shirt: '#e6dcc6', belt: '#7a5230', skin: '#e2b48a', hair: '#c9c4ba', pants: '#7a6a58', boots: '#4a3526', body: b => b.box(0, 0.2, 0.14, 0.4, 0.56, 0.03, '#f7f2e6'), head: b => b.box(0, 0.5, 0, 0.5, 0.14, 0.48, '#f7f2e6').box(0, 0.08, 0.21, 0.26, 0.12, 0.05, '#c9c4ba') }),
  npc_smith: human({ shirt: '#8a3f34', belt: '#3a2a1e', skin: '#b87f58', hair: '#2a2220', pants: '#4a4a52', boots: '#2b2522', glove: '#4a3a2e', body: b => b.box(0, 0.16, 0.145, 0.42, 0.66, 0.03, '#5a4330'), head: goggles }),
  npc_kid: human({ shirt: '#e8b04a', belt: '#7a5230', skin: '#f2caa4', hair: '#5a3524', pants: '#5b7f9a', boots: '#b8433a', body: b => b.box(0, 0.5, 0, 0.5, 0.12, 0.3, '#b8433a'), head: b => b.box(0, 0.5, 0, 0.2, 0.14, 0.2, '#5a3524') }),
  npc_narae: human({ shirt: '#c4685a', belt: '#7a5230', skin: '#eec39a', hair: '#3a2a22', pants: '#8a7a5e', boots: '#5a4030', head: goggles, body: b => b.box(0, 0.46, -0.2, 0.9, 0.3, 0.05, '#deb96c') }),
  npc_hansol: human({ shirt: '#6f7f8a', belt: '#4a3a2e', skin: '#dba97e', hair: '#4a4038', pants: '#5a5248', boots: '#3a2e24', body: b => b.box(0, 0.4, 0.14, 0.44, 0.1, 0.03, '#c9b58a').box(-0.36, -0.2, 0.2, 0.06, 1.05, 0.06, '#7a5230').box(-0.36, 0.34, 0.2, 0.08, 0.06, 0.2, '#7a5230') }),
  npc_duri: human({ shirt: '#7f8f6a', belt: '#8a6a44', skin: '#e0b48c', hair: '#dedad0', pants: '#6a5a48', boots: '#54402e', head: b => b.box(0, 0.44, 0, 0.52, 0.1, 0.5, '#c4685a').box(0, 0.28, -0.25, 0.24, 0.24, 0.12, '#dedad0'), body: b => b.box(0, 0.06, 0, 0.56, 0.5, 0.34, '#a88f66').box(0.26, 0.2, 0.12, 0.16, 0.2, 0.16, '#8fae5a') }),
  npc_courier: human({ shirt: '#d4aa58', belt: '#5b3b22', skin: '#c98f64', hair: '#2f2620', pants: '#4f5f6a', boots: '#3c2a1c', body: b => b.box(0, 0.42, -0.34, 0.56, 0.8, 0.36, '#a8784a').box(0, 0.42, -0.34, 0.58, 0.1, 0.38, '#7a5230'), head: b => b.box(0, 0.46, 0.05, 0.48, 0.1, 0.56, '#4f5f6a') }),
  sailor: { h: 1.7, parts: {
    body: limb(0, 0.7, 0, b => b.box(0, 0.3, 0, 0.46, 0.6, 0.32, C.copperD).cyl(0, 0.32, 0.18, 0.12, 0.04, C.brass, 'z', 8)), head: limb(0, 1.36, 0, b => b.box(0, 0.16, 0, 0.36, 0.3, 0.34, C.copper).cyl(-0.09, 0.18, 0.18, 0.05, 0.03, '#ffd977', 'z', 6).cyl(0.09, 0.18, 0.18, 0.05, 0.03, '#ffd977', 'z', 6)),
    armL: limb(0.3, 1.2, 0, b => b.box(0.45, 0.1, -0.05, 0.9, 0.7, 0.04, '#b8564a').box(0.45, 0.46, -0.05, 0.95, 0.06, 0.07, C.wood)), armR: limb(-0.3, 1.2, 0, b => b.box(-0.45, 0.1, -0.05, 0.9, 0.7, 0.04, '#deb96c').box(-0.45, 0.46, -0.05, 0.95, 0.06, 0.07, C.wood)),
    legL: limb(0.12, 0.7, 0, b => b.box(0, -0.3, 0, 0.12, 0.6, 0.14, C.iron)), legR: limb(-0.12, 0.7, 0, b => b.box(0, -0.3, 0, 0.12, 0.6, 0.14, C.iron)) } },
  sail: { h: 2.9, parts: {
    body: limb(0, 1.0, 0, b => b.box(0, 0.5, 0, 0.8, 1.2, 0.5, C.copperD).cyl(0, 0.6, 0.28, 0.24, 0.08, '#ff5a3a', 'z', 10)), head: limb(0, 2.2, 0, b => b.box(0, 0.24, 0, 0.5, 0.44, 0.46, C.cloth).box(0, 0.24, 0.24, 0.34, 0.1, 0.03, '#ff5a3a')),
    armL: limb(0.5, 2.0, 0, b => b.box(0.6, 0.3, -0.1, 1.2, 1.4, 0.05, '#e4dcc6').box(0.6, 1.0, -0.1, 1.3, 0.08, 0.1, C.wood)), armR: limb(-0.5, 2.0, 0, b => b.box(-0.6, 0.3, -0.1, 1.2, 1.4, 0.05, '#b8564a').box(-0.6, 1.0, -0.1, 1.3, 0.08, 0.1, C.wood)),
    legL: limb(0.2, 1.0, 0, b => b.box(0, -0.5, 0, 0.12, 1.0, 0.12, C.ironL)), legR: limb(-0.2, 1.0, 0, b => b.box(0, -0.5, 0, 0.12, 1.0, 0.12, C.ironL)) } },
  // 헛돌이: 멈출 줄 모르는 태엽 일꾼
  hollow: { h: 1.9, parts: {
    body: limb(0, 0.8, 0, b => b.box(0, 0.34, 0, 0.56, 0.66, 0.36, C.copperD).box(0, 0.34, 0.19, 0.4, 0.46, 0.03, C.ironD).cyl(0, 0.36, 0.21, 0.13, 0.04, C.brass, 'z', 8).box(0, 0.0, 0, 0.34, 0.12, 0.26, C.ironD).box(-0.2, 0.6, 0.19, 0.12, 0.08, 0.03, C.teal).box(0.22, 0.12, 0.19, 0.1, 0.14, 0.03, '#6b8f76')),
    key: limb(0, 1.16, -0.2, b => b.box(0, 0, -0.1, 0.06, 0.06, 0.2, C.brass).box(-0.12, 0, -0.24, 0.16, 0.18, 0.05, C.brassL).box(0.12, 0, -0.24, 0.16, 0.18, 0.05, C.brassL)),
    head: limb(0, 1.5, 0, b => b.cyl(0, 0.02, 0, 0.09, 0.12, C.ironD, 'y').box(0, 0.24, 0, 0.4, 0.34, 0.38, C.copper).box(0, 0.43, 0, 0.3, 0.08, 0.28, C.copperD).cyl(-0.1, 0.26, 0.2, 0.09, 0.04, C.dark, 'z', 8).cyl(0.1, 0.26, 0.2, 0.09, 0.04, C.dark, 'z', 8).cyl(-0.1, 0.26, 0.22, 0.05, 0.03, '#ffd977', 'z', 6).cyl(0.1, 0.26, 0.22, 0.05, 0.03, '#ffd977', 'z', 6).box(0, 0.12, 0.195, 0.22, 0.03, 0.02, C.dark)),
    armL: limb(0.38, 1.38, 0, b => b.cyl(0, 0, 0, 0.12, 0.2, C.brass, 'x').box(0, -0.26, 0, 0.12, 0.42, 0.14, C.iron).cyl(0, -0.48, 0, 0.09, 0.14, C.brassD, 'x').box(0, -0.72, 0.04, 0.13, 0.42, 0.15, C.copperD).box(0.05, -0.98, 0.06, 0.05, 0.16, 0.1, C.ironD).box(-0.05, -0.98, 0.06, 0.05, 0.16, 0.1, C.ironD)),
    armR: limb(-0.38, 1.38, 0, b => b.cyl(0, 0, 0, 0.12, 0.2, C.brass, 'x').box(0, -0.26, 0, 0.12, 0.42, 0.14, C.iron).cyl(0, -0.48, 0, 0.09, 0.14, C.brassD, 'x').box(0, -0.72, 0.04, 0.13, 0.42, 0.15, C.copperD).box(0, -1.0, 0.1, 0.12, 0.14, 0.42, C.ironL)),
    legL: limb(0.15, 0.8, 0, b => b.box(0, -0.2, 0, 0.13, 0.38, 0.15, C.iron).cyl(0, -0.4, 0, 0.09, 0.16, C.brassD, 'x').box(0, -0.6, 0, 0.15, 0.32, 0.17, C.copperD).box(0, -0.75, 0.05, 0.2, 0.1, 0.32, C.ironD)),
    legR: limb(-0.15, 0.8, 0, b => b.box(0, -0.2, 0, 0.13, 0.38, 0.15, C.iron).cyl(0, -0.4, 0, 0.09, 0.16, C.brassD, 'x').box(0, -0.6, 0, 0.15, 0.32, 0.17, C.copperD).box(0, -0.75, 0.05, 0.2, 0.1, 0.32, C.ironD)),
  } },
  // 녹벌레: 쇠를 갉는 작은 벌레
  rustbug: { h: 0.6, parts: {
    body: limb(0, 0.28, 0, b => b.box(0, 0.04, -0.12, 0.5, 0.3, 0.52, '#a4532c').box(0, 0.2, -0.12, 0.36, 0.08, 0.4, '#c8713c').box(0, 0.06, -0.12, 0.06, 0.34, 0.5, '#6e3218').box(0.14, 0.2, -0.24, 0.1, 0.1, 0.1, '#e09a5a').box(-0.12, 0.2, 0, 0.12, 0.09, 0.1, '#7d8f6a')),
    head: limb(0, 0.28, 0.16, b => b.box(0, 0, 0.12, 0.34, 0.24, 0.24, '#6e3218').box(0.1, 0.05, 0.245, 0.08, 0.08, 0.02, '#b8ff7a').box(-0.1, 0.05, 0.245, 0.08, 0.08, 0.02, '#b8ff7a').box(0.1, -0.08, 0.3, 0.06, 0.06, 0.16, C.ironL, 0, -0.4).box(-0.1, -0.08, 0.3, 0.06, 0.06, 0.16, C.ironL, 0, 0.4)),
    legL: limb(0.24, 0.24, 0, b => { for (const z of [-0.28, -0.08, 0.12]) b.box(0.1, 0.02, z, 0.24, 0.05, 0.06, '#4a2414', 0, 0, 0.3).box(0.22, -0.1, z, 0.05, 0.26, 0.05, '#4a2414'); return b; }),
    legR: limb(-0.24, 0.24, 0, b => { for (const z of [-0.28, -0.08, 0.12]) b.box(-0.1, 0.02, z, 0.24, 0.05, 0.06, '#4a2414', 0, 0, -0.3).box(-0.22, -0.1, z, 0.05, 0.26, 0.05, '#4a2414'); return b; }),
  } },
  // 증기 헛돌이: 멀리서 증기탄을 던진다
  boiler: { h: 1.7, parts: {
    body: limb(0, 0.5, 0, b => b.cyl(0, 0.45, 0, 0.42, 0.9, C.copper, 'y', 10).cyl(0, 0.2, 0, 0.45, 0.1, C.brass, 'y', 10).cyl(0, 0.7, 0, 0.45, 0.1, C.brass, 'y', 10).cyl(0, 0.98, 0, 0.3, 0.2, C.copperD, 'y', 10, 0.14).cyl(-0.18, 1.1, -0.1, 0.08, 0.4, C.ironD, 'y').box(0, 0.46, 0.4, 0.34, 0.24, 0.06, C.dark).box(0, 0.44, 0.435, 0.26, 0.14, 0.02, '#ff8a3a')),
    head: limb(0, 1.0, 0.1, b => b.cyl(0, 0.05, 0.34, 0.11, 0.4, C.iron, 'z', 8).cyl(0, 0.05, 0.54, 0.14, 0.08, C.brassL, 'z', 8)),
    legL: limb(0.24, 0.5, 0, b => b.box(0, -0.22, 0, 0.16, 0.46, 0.18, C.ironD).box(0, -0.45, 0.04, 0.24, 0.1, 0.32, C.iron)), legR: limb(-0.24, 0.5, 0, b => b.box(0, -0.22, 0, 0.16, 0.46, 0.18, C.ironD).box(0, -0.45, 0.04, 0.24, 0.1, 0.32, C.iron)),
  } },
  // 뭉실양
  sheep: { h: 1, parts: {
    body: limb(0, 0.44, 0, b => b.box(0, 0.2, 0, 0.56, 0.48, 0.84, '#f3ecdf').box(0, 0.24, 0, 0.66, 0.34, 0.7, '#fbf6ea').box(0, 0.42, -0.04, 0.44, 0.14, 0.6, '#fffaf0')),
    head: limb(0, 0.74, 0.4, b => b.box(0, 0.06, 0.12, 0.28, 0.3, 0.3, '#5a4a44').box(0, 0.22, 0.06, 0.32, 0.12, 0.26, '#fbf6ea').box(0.15, 0.1, 0.18, 0.02, 0.06, 0.05, '#ffffff').box(-0.15, 0.1, 0.18, 0.02, 0.06, 0.05, '#ffffff').box(0.2, 0.1, 0.02, 0.14, 0.06, 0.1, '#5a4a44').box(-0.2, 0.1, 0.02, 0.14, 0.06, 0.1, '#5a4a44')),
    legL: limb(0.18, 0.44, 0, b => b.box(0, -0.2, 0.26, 0.13, 0.46, 0.13, '#5a4a44')), legR: limb(-0.18, 0.44, 0, b => b.box(0, -0.2, 0.26, 0.13, 0.46, 0.13, '#5a4a44')),
    armL: limb(0.18, 0.44, 0, b => b.box(0, -0.2, -0.26, 0.13, 0.46, 0.13, '#5a4a44')), armR: limb(-0.18, 0.44, 0, b => b.box(0, -0.2, -0.26, 0.13, 0.46, 0.13, '#5a4a44')),
  } },
  // 딸깍: 뒤집힌 종처럼 생긴 놋쇠 로봇. 한쪽이 밀가루로 하얗다
  ttalkkak: { h: 0.8, parts: {
    body: limb(0, 0.2, 0, b => b.cyl(0, 0.05, 0, 0.13, 0.1, C.brassD, 'y', 12, 0.2).cyl(0, 0.2, 0, 0.2, 0.22, C.brass, 'y', 12, 0.25).cyl(0, 0.38, 0, 0.25, 0.16, C.brass, 'y', 12, 0.31).cyl(0, 0.485, 0, 0.34, 0.07, C.brassL, 'y', 12).cyl(0, 0.2, 0.215, 0.085, 0.03, C.brassD, 'z', 10).cyl(0, 0.2, 0.225, 0.06, 0.03, C.dark, 'z', 10).box(0.2, 0.32, 0.08, 0.14, 0.2, 0.2, '#f6f0e2').box(0.27, 0.42, -0.02, 0.08, 0.12, 0.22, '#f6f0e2')),
    head: limb(0, 0.7, 0, b => b.cyl(0, 0.07, 0, 0.25, 0.16, C.brassL, 'y', 12, 0.2).cyl(0, 0.17, 0, 0.18, 0.06, C.brass, 'y', 12, 0.1).cyl(0, 0.22, 0, 0.04, 0.06, C.brassD, 'y', 8).cyl(0.09, 0.07, 0.22, 0.07, 0.05, C.dark, 'z', 10).cyl(-0.09, 0.07, 0.22, 0.07, 0.05, C.dark, 'z', 10).cyl(0.09, 0.07, 0.24, 0.048, 0.04, '#ffc04a', 'z', 8).cyl(-0.09, 0.07, 0.24, 0.048, 0.04, '#ffc04a', 'z', 8)),
    armL: limb(0.32, 0.6, 0, b => b.box(0, -0.12, 0, 0.06, 0.24, 0.06, C.brassD).box(0, -0.25, 0, 0.09, 0.07, 0.09, C.brassL)), armR: limb(-0.32, 0.6, 0, b => b.box(0, -0.12, 0, 0.06, 0.24, 0.06, C.brassD).box(0, -0.25, 0, 0.09, 0.07, 0.09, C.brassL)),
    legL: limb(0.09, 0.24, 0, b => b.box(0, -0.13, 0, 0.07, 0.2, 0.07, C.ironD).box(0, -0.21, 0.03, 0.12, 0.06, 0.17, C.brassD)), legR: limb(-0.09, 0.24, 0, b => b.box(0, -0.13, 0, 0.07, 0.2, 0.07, C.ironD).box(0, -0.21, 0.03, 0.12, 0.06, 0.17, C.brassD)),
  } },
  // 물레치기: 놋쇠 팔 둘, 노와 널빤지로 만든 팔 넷, 등에 톱니 셋
  boss: { h: 5, parts: {
    body: limb(0, 2.1, 0, b => b.box(0, 0.8, 0, 1.9, 1.7, 1.2, '#5a4030').box(0.96, 0.6, 0, 0.06, 1.0, 1.0, '#4c6b4a').box(-0.5, 1.5, 0.62, 0.3, 0.5, 0.06, '#4c6b4a').box(0, 0.9, 0.62, 1.4, 1.1, 0.1, C.ironD).cyl(0, 0.9, 0.7, 0.42, 0.12, C.brass, 'z', 12).cyl(0, 0.9, 0.78, 0.26, 0.08, '#ff5a3a', 'z', 8).box(0, -0.1, 0, 1.2, 0.36, 0.8, C.iron).box(-0.7, 1.7, 0, 0.7, 0.24, 1.0, C.brass).box(0.7, 1.7, 0, 0.7, 0.24, 1.0, C.brass).cyl(0.6, 2.0, -0.4, 0.14, 0.9, C.ironD, 'y').cyl(-0.6, 2.0, -0.4, 0.14, 0.7, C.ironD, 'y')),
    ...Object.fromEntries([0, 1, 2].map(i => ['gear' + i, limb([0, 0.55, -0.55][i], [3.5, 2.6, 2.6][i], -0.78, b => { const g = gear(B(), 0.5, 10, 0.2, C.brass, C.brassD, C.brassL).geo().rotateY(Math.PI / 2); b.parts.push([g.attributes.position.array, g.attributes.normal.array, g.attributes.color.array]); return b; })])),
    ...Object.fromEntries([[1, 3.1, 'oarA'], [-1, 3.1, 'oarB'], [1, 2.5, 'oarC'], [-1, 2.5, 'oarD']].map(([s, y, n]) => [n, limb(s * 0.95, y, -0.3, b => b.box(s * 0.9, 0.2, 0, 1.9, 0.12, 0.12, C.wood, 0, 0, s * 0.35).box(s * 2.0, 0.6, 0, 0.9, 0.34, 0.07, C.woodL, 0, 0, s * 0.35).box(s * 0.7, 0.12, 0, 0.12, 0.2, 0.2, C.cloth, 0, 0, s * 0.35))])),
    head: limb(0, 3.9, 0.2, b => b.box(0, 0.36, 0, 0.8, 0.66, 0.74, C.copper).box(0, 0.74, 0, 0.6, 0.16, 0.56, C.brass).box(0, 0.4, 0.39, 0.62, 0.2, 0.04, C.dark).box(0, 0.4, 0.42, 0.16, 0.14, 0.02, '#ff5a3a').box(0, 0.14, 0.38, 0.5, 0.1, 0.06, C.ironD)),
    armL: limb(1.25, 3.5, 0, b => b.cyl(0, 0, 0, 0.36, 0.5, C.brass, 'x', 10).box(0, -0.8, 0, 0.36, 1.2, 0.4, C.iron).cyl(0, -1.4, 0, 0.26, 0.44, C.brassD, 'x', 8).box(0, -2.1, 0.1, 0.5, 1.2, 0.56, C.copperD).box(0, -2.8, 0.14, 0.76, 0.5, 0.76, C.ironD)),
    armR: limb(-1.25, 3.5, 0, b => b.cyl(0, 0, 0, 0.36, 0.5, C.brass, 'x', 10).box(0, -0.8, 0, 0.36, 1.2, 0.4, C.iron).cyl(0, -1.4, 0, 0.26, 0.44, C.brassD, 'x', 8).box(0, -2.1, 0.1, 0.5, 1.2, 0.56, C.copperD).box(0, -2.7, 0.5, 0.5, 0.5, 1.5, C.ironL)),
    legL: limb(0.5, 2.0, 0, b => b.box(0, -0.6, 0, 0.42, 1.1, 0.46, C.iron).box(0, -1.4, 0, 0.56, 0.8, 0.6, C.copperD).box(0, -1.86, 0.14, 0.74, 0.28, 1.0, C.ironD)),
    legR: limb(-0.5, 2.0, 0, b => b.box(0, -0.6, 0, 0.42, 1.1, 0.46, C.iron).box(0, -1.4, 0, 0.56, 0.8, 0.6, C.copperD).box(0, -1.86, 0.14, 0.74, 0.28, 1.0, C.ironD)),
  } },
};
// 3막 인물과 적의 임시 도형
Object.assign(CHARACTERS, {
  npc_bongchul: human({ shirt: '#7a4a58', belt: '#3a2a1e', skin: '#d8a67c', hair: '#5a4a40', pants: '#5a5248', boots: '#2b2522', head: b => { for (let i = 0; i < 4; i++) b.box(0, 0.5 + i * 0.12, 0, 0.5 - i * 0.04, 0.1, 0.5 - i * 0.04, ['#7a4a58', '#5c9a8c', '#c79a48', '#4a4a52'][i]); } }),
  npc_junker: human({ shirt: '#8a6a44', belt: '#3a2a1e', skin: '#c08a60', hair: '#3a2e24', pants: '#5a4a3a', boots: '#2b2522', glove: '#4a3a2e', body: b => b.box(0, 0.36, -0.28, 0.5, 0.6, 0.3, '#6b7177') }),
  npc_waker: { ...CHARACTERS.hollow }, npc_mudeon: { ...CHARACTERS.hollow, h: 2.18 }, npc_batchim: { ...CHARACTERS.hollow, h: 2 }, nailer: { ...CHARACTERS.hollow }, blob: { ...CHARACTERS.rustbug, h: 1.2 }, heap: { ...CHARACTERS.boss, h: 4.6 },
});
