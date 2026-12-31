// 움직이는 것들을 그린다: 기계(인스턴싱), 벨트 위 물건, 캐릭터, 입자, 하늘
import * as THREE from 'three';
import { MACHINE_MODELS, CHARACTERS, MODEL_FILES, orient } from './models.js';
import { MACHINES, DIR } from '../data/machines.js';
import { cartPos } from '../machines/rails.js';
import { connects, isKinetic } from '../machines/kinetics.js';
import { lit, shared, surface, dress , water } from './materials.js';
import { atlas, CELL, COLS } from './icons.js';

const tmp = new THREE.Matrix4(), tmp2 = new THREE.Matrix4(), v3 = new THREE.Vector3(), q4 = new THREE.Quaternion(), one = new THREE.Vector3(1, 1, 1);
export const lightVec = (world, x, y, z, out) => { const l = world.lightAt(x, y, z); return out.set((l >> 4) / 15, (l & 15) / 15, 1); };

// ---- GLB 교체
const glb = {};
// GLB 재질을 블록 빛을 받는 재질로 바꾼다. 색, 그림, 정점 색은 그대로 쓴다.
const relit = (mode, s, geo) => {
  if (!surface.env) return plainMat(mode, s, geo);
  const d = dress(s.name) || { map: s.map || null, normalMap: s.normalMap || null, roughness: s.roughness ?? 0.8, metalness: s.metalness ?? 0 }; // 자기 그림이 있는 모델(Higgsfield 인물)은 그 그림을 쓴다
  return lit(mode, { ...d, color: s.color?.clone(), vertexColors: !!geo.attributes.color, side: s.side, transparent: s.transparent, opacity: s.opacity, alphaTest: s.alphaTest, emissive: s.emissive?.clone(), emissiveIntensity: s.emissiveIntensity ?? 1, envMap: surface.env, envMapIntensity: 0.55 }, { plain: true, pbr: true });
};
const plainMat = (mode, s, geo) => lit(mode, { color: s.color?.clone().multiplyScalar(s.userData?.boost || 1), map: s.map || null, vertexColors: !!geo.attributes.color, side: s.side, transparent: s.transparent, opacity: s.opacity, alphaTest: s.alphaTest, emissive: s.emissive?.clone(), emissiveMap: s.emissiveMap || null, emissiveIntensity: s.emissiveIntensity ?? 1 }, { plain: true });
// 조각을 자기 자리를 중심으로 돌린다
const pivot = (node, axis, k) => { const c = node.getWorldPosition(new THREE.Vector3()), off = Math.hypot(axis === 'x' ? 0 : c.x, c.y, axis === 'x' ? c.z : 0) > 0.005, back = new THREE.Matrix4(); if (axis === 'x') c.x = 0; else c.z = 0; back.makeTranslation(-c.x, -c.y, -c.z); return (e, t, m) => { axis === 'x' ? m.makeRotationX(e.angle * k) : m.makeRotationZ(e.angle * k); if (off) { m.setPosition(c.x, c.y, c.z); m.multiply(back); } }; };
const wheel = p => { const f = pivot(p, 'x', 1), q = {}; return (e, t, m) => { e.show = (e.show || 0) + ((e.turn || 0) * 1.3 - (e.show || 0)) * 0.12; q.angle = e.show; f(q, t, m); }; }; // 제동 바퀴
// 증기관: 몸통과 여섯 팔로 나누고, 이웃과 이어진 쪽 팔만 보인다
const armsOf = geo => {
  const g = geo.index ? geo.toNonIndexed() : geo, P = g.attributes.position.array, bins = Array.from({ length: 7 }, () => []);
  for (let t = 0; t < P.length / 9; t++) { const c = [0, 1, 2].map(k => (P[t * 9 + k] + P[t * 9 + 3 + k] + P[t * 9 + 6 + k]) / 3), k = [0, 1, 2].reduce((a, b) => Math.abs(c[b]) > Math.abs(c[a]) ? b : a), far = Math.max(...[0, 3, 6].map(i => Math.abs(P[t * 9 + i + k]))); bins[far > 0.27 ? k * 2 + (c[k] < 0 ? 1 : 0) : 6].push(t); }
  return bins.map(b => { if (!b.length) return null; const o = new THREE.BufferGeometry(); for (const n in g.attributes) { const a = g.attributes[n], z = a.itemSize * 3, v = new a.array.constructor(b.length * z); b.forEach((t, i) => v.set(a.array.subarray(t * z, t * z + z), i * z)); o.setAttribute(n, new THREE.BufferAttribute(v, a.itemSize, a.normalized)); } return o; });
};
const armShow = Array.from({ length: 6 }, (_, d) => (e, t, m) => { if (e.arms !== undefined && !(e.arms >> d & 1)) m.makeScale(0, 0, 0); });
const links = (w, e) => { let b = 0; DIR.forEach(([x, y, z], d) => { const n = w.entity(e.x + x, e.y + y, e.z + z); if (n && isKinetic(n.type) && connects(n, d ^ 1)) b |= 1 << d; }); return b || 3; };
export async function loadModels(set = 'hi', progress = () => {}, names = MODEL_FILES, each) {
  const entries = names.map(k => [k, `assets/models/${set}/${k}.glb`]); let done = 0; if (!entries.length) return;
  const { GLTFLoader, cloneSkinned } = await import('../../vendor/gltf.min.js'), L = new GLTFLoader(), bitmap = globalThis.createImageBitmap; globalThis.createImageBitmap = undefined; // blob: 주소를 fetch 하지 못하는 화면에서도 그림을 읽게 한다
  const one = async ([k, url]) => {
    try {
      const f = await L.loadAsync(url); glb[k] = { ...f, clone: () => cloneSkinned(f.scene) };
      if (MACHINE_MODELS[k]) { // 노드 이름: spin_ 은 X축으로 돌고, part숫자_ 는 임시 도형의 같은 번호 조각처럼 움직이고, 나머지는 고정된다
        f.scene.updateMatrixWorld(true); const parts = [], old = MACHINE_MODELS[k], mats = new Map();
        f.scene.traverse(o => { if (!o.isMesh) return; let a = null; for (let p = o; p; p = p.parent) { const n = /^part(\d+)_/.exec(p.name); if (n) { a = k === 'mast' ? pivot(p, 'z', 2) : k === 'brake' ? wheel(p) : old[n[1]]?.a || null; break; } if (/^axle/.test(p.name)) { a = pivot(p, 'z', -1); break; } if (p.name.startsWith('spin_')) { a = pivot(p, 'x', { fan: 6, winch: 3 }[k] || (/B$/.test(p.name) ? -1 : 1)); break; } }
          if (!mats.has(o.material)) mats.set(o.material, { mat: relit('inst', o.material, o.geometry), flat: relit('uni', o.material, o.geometry) }); // flat: 아이콘과 손에 든 모습
          const geo = o.geometry.clone().applyMatrix4(o.matrixWorld), m = mats.get(o.material); if (k === 'steam_pipe') armsOf(geo).forEach((g, d) => { if (g) parts.push({ geo: g, ...m, a: armShow[d] || null, still: true }); }); else parts.push({ geo, ...m, a }); });
        if (parts.length) MACHINE_MODELS[k] = parts;
      }
    } catch (err) { console.warn('모델을 읽지 못해 임시 도형을 씁니다:', k, err); }
    progress(++done / entries.length);
  };
  try { if (each) { const q = entries.slice(), work = async () => { for (let e; (e = q.shift());) { await one(e); each(e[0]); if (!loadModels.hurry) await new Promise(r => setTimeout(r, 60)); } }; loadModels.rush = () => { loadModels.hurry = true; return Promise.all(Array.from({ length: 12 }, work)); }; await Promise.all([work(), work()]); } else await Promise.all(entries.map(one)); } finally { globalThis.createImageBitmap = bitmap; }
}

// 지역을 떠날 때 그래픽 메모리에서 모델 그림을 내린다. 다시 그릴 때 저절로 올라간다
export function freeTextures() { for (const k in glb) glb[k].scene?.traverse(o => { const m = o.material; if (m) for (const n of ['map', 'normalMap', 'roughnessMap', 'emissiveMap']) m[n]?.dispose(); }); }

// 손에 드는 모델. 없으면 null (그때는 shapes.js의 모양을 쓴다)
export function heldModel(k) { const f = glb['held_' + k]; if (!f) return null; const g = f.clone(); g.traverse(o => { if (o.isMesh) { o.material = relit('uni', o.material, o.geometry); o.castShadow = true; } }); return g; }

class Pool { // 늘어나는 InstancedMesh
  constructor(scene, geo, mat, cast = true) { this.scene = scene; this.src = geo; this.mat = mat; this.cast = cast; this.cap = 0; this.n = 0; }
  grow(n) {
    this.cap = Math.max(16, n * 2 | 0); const old = this.mesh, g = this.src.clone(); g.setAttribute('aL', this.aL = new THREE.InstancedBufferAttribute(new Float32Array(this.cap * 2), 2));
    this.mesh = new THREE.InstancedMesh(g, this.mat, this.cap); this.mesh.castShadow = this.cast; this.mesh.receiveShadow = true; this.mesh.frustumCulled = false;
    if (old) { this.scene.remove(old); old.geometry.dispose(); old.dispose(); } this.scene.add(this.mesh);
  }
}
export class MachineView {
  constructor(scene, world) { this.scene = scene; this.world = world; this.pools = {}; this.version = -1; this.t = 0; this.mat = lit('inst', { vertexColors: true }); }
  update(dt, time, px, pz, range) {
    const w = this.world, by = this.by ||= {};
    this.t -= dt; const relight = this.t <= 0; if (relight) this.t = 0.4;
    if (w.version !== this.version || relight) {
      this.version = w.version; for (const k in by) by[k].length = 0;
      for (const e of w.entities.values()) { if (Math.abs(e.x - px) > range || Math.abs(e.z - pz) > range) continue; (by[e.type] ||= []).push(e); let s = 0, b = 0; for (const [a, c, d] of [[0, 1, 0], [1, 0, 0], [-1, 0, 0], [0, 0, 1], [0, 0, -1], [0, 0, 0]]) { const l = w.lightAt(e.x + a, e.y + c, e.z + d); s = Math.max(s, l >> 4); b = Math.max(b, l & 15); } e.light = [s / 15, b / 15]; e.mat ||= new THREE.Matrix4(); orient(e, e.mat); if (e.type === 'steam_pipe') { e.arms = links(w, e); e.mat.makeTranslation(e.x + 0.5, e.y + 0.5, e.z + 0.5); } }
      this.fresh = true;
    }
    const carts = by.cart ||= []; carts.length = 0; for (const e of by.rail || []) if (e.cart) carts.push(e.cart); by.cargo = carts; for (const e of by.rail || []) if (e.cart) this.seat(e, e.cart, dt);
    for (const k in by) {
      const list = by[k], live = k === 'cart' || k === 'cargo', parts = MACHINE_MODELS[k];
      const pools = this.pools[k] ||= parts.map(p => new Pool(this.scene, p.geo ??= p.g.geo(), p.mat || this.mat));
      parts.forEach((p, i) => {
        const pool = pools[i]; if (list.length > pool.cap) { pool.grow(list.length); this.fresh = true; } if (!pool.mesh) return;
        pool.mesh.count = list.length; if ((!p.a || p.still) && !live && !this.fresh) return;
        list.forEach((e, j) => { if (p.a) { tmp.identity(); p.a(e, time, tmp); tmp2.multiplyMatrices(e.mat, tmp); pool.mesh.setMatrixAt(j, tmp2); } else pool.mesh.setMatrixAt(j, e.mat); if (this.fresh || live) pool.aL.setXY(j, ...e.light); });
        pool.mesh.instanceMatrix.needsUpdate = true; if (this.fresh || live) pool.aL.needsUpdate = true;
      });
    }
    this.fresh = false;
  }
  // 레일 위 수레의 자리와 기울기. 바퀴는 달린 만큼 돈다
  seat(e, c, dt) { if (c.X === undefined) { const q = cartPos(e, c); Object.assign(c, { X: q.x, Y: q.y, Z: q.z, yaw: q.yaw, tilt: q.tilt }); } const y = c.Y + 0.52 + (c.tilt ? 0.1 : 0); c.mat ||= new THREE.Matrix4(); c.mat.makeRotationY(c.yaw - Math.PI / 2).multiply(tmp.makeRotationZ(c.tilt * Math.PI / 4)); c.mat.setPosition(c.X, y, c.Z); c.angle = ((c.angle || 0) + c.v * dt * 5) % 6.2832; c.light = e.light; c.load = c.slots.some(Boolean); }
  swap(world) { this.world = world; this.version = -1; this.t = 0; }
  // 모델을 나중에 받았을 때: 임시 도형으로 만든 것을 버리고 다시 만든다
  renew(k) { for (const p of this.pools[k] || []) if (p.mesh) { this.scene.remove(p.mesh); p.mesh.geometry.dispose(); p.mesh.dispose(); } delete this.pools[k]; this.version = -1; }
}
// 줄기둥 사이에 걸린 줄, 하늘의 찢어진 밤덮개, 접는 연
export class Extras {
  constructor(scene) {
    const bg = new THREE.BoxGeometry(1, 1, 1); bg.translate(0, 0, 0.5); this.beam = new THREE.InstancedMesh(bg, new THREE.MeshBasicMaterial({ color: '#ffd45e', transparent: true, opacity: 0.4, depthWrite: false }), 600); this.beam.count = 0; this.beam.frustumCulled = false; this.beam.visible = false; scene.add(this.beam);
    this.rope = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 0.05, 0.05), new THREE.MeshLambertMaterial({ color: '#e9dcc0' }), 1200); this.rope.count = 0; this.rope.frustumCulled = false; scene.add(this.rope); this.key = '';
    const tone = ['#2c3a63', '#33436f', '#3a4b7a'], g = new THREE.PlaneGeometry(1, 1, 24, 14).toNonIndexed(), n = g.attributes.position.count, c = new Float32Array(n * 3), k = new THREE.Color(); for (let i = 0; i < n; i++) { if (i % 6 === 0) k.set(tone[(i / 6 * 7) % 3 | 0]); c.set([k.r, k.g, k.b], i * 3); } g.setAttribute('color', new THREE.BufferAttribute(c, 3)); this.src = g.attributes.position.array.slice(); this.side = Array.from({ length: n }, (_, i) => { const t = i - i % 3; return Math.sign(this.src[t * 3] + this.src[t * 3 + 3] + this.src[t * 3 + 6]); });
    this.cover = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide, emissive: '#1a2340', fog: false })); this.cover.visible = false; this.cover.frustumCulled = false; scene.add(this.cover);
    const w = new THREE.BufferGeometry(), v = [], q = []; const tri = (a, b, d, h) => { k.set(h); for (const p of [a, b, d]) { v.push(...p); q.push(k.r, k.g, k.b); } }; for (const s of [-1, 1]) { tri([0, 0.18, 0.5], [s * 1.25, 0, -0.1], [0, 0.18, -0.45], s > 0 ? '#c4685a' : '#deb96c'); tri([s * 1.25, 0, -0.1], [s * 0.8, 0.02, -0.55], [0, 0.18, -0.45], '#e4dcc6'); } w.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); w.setAttribute('color', new THREE.Float32BufferAttribute(q, 3)); w.computeVertexNormals();
    this.kite = new THREE.Mesh(w, new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide, emissive: '#333', emissiveIntensity: 0.5 })); this.kite.visible = false; scene.add(this.kite); this.o = new THREE.Object3D(); this.open = 0;
  }
  // 거울이 보내는 빛줄기: 속심과 옅은 겉빛 두 겹. 받은 빛이 많을수록 굵다
  beams(game, time) {
    const L = game.world.beams || [], m = this.beam; m.visible = L.length > 0; if (!m.visible) { this.lastBeams = null; return; } m.material.opacity = 0.4 + Math.sin(time * 3) * 0.04; if (L === this.lastBeams) return; this.lastBeams = L; const o = this.o; let n = 0; const add = (x, y, z, rx, ry, w, l) => { if (n >= 600) return; o.position.set(x, y, z); o.rotation.set(rx, ry, 0, 'YXZ'); o.scale.set(w, w, l); o.updateMatrix(); m.setMatrixAt(n++, o.matrix); };
    for (const { e, n: k, len } of L) { const a = [1.5708, -1.5708, 0, 0, 0, 3.1416][e.d], x = e.x + 0.5, y = e.y + 0.62, z = e.z + 0.5, w = 0.09 + Math.min(8, k) * 0.03; add(x, y, z, 0, a, w, len); add(x, y, z, 0, a, w * 2.6, len); if (e.type === 'skylens') { add(x, y, z, -1.5708, 0, 0.2, 7); add(x, y, z, -1.5708, 0, 0.6, 7); } }
    m.count = n; m.instanceMatrix.needsUpdate = true; o.rotation.set(0, 0, 0, 'XYZ'); o.scale.set(1, 1, 1);
  }
  // 굴대: 구름까지 이어지는 기둥, 층마다 도는 큰 톱니바퀴, 3층 창의 태엽 옆면, 4층의 큰태엽
  axle(game, time) {
    const on = game.region === 'axle'; if (!on) { if (this.ax) this.ax.visible = false; return; }
    if (!this.ax) {
      const A = this.ax = new THREE.Group(), lam = (c, e = '#000') => new THREE.MeshLambertMaterial({ color: c, emissive: e }), add = (g, m, x, y, z) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); A.add(o); return o; }, iron = lam('#3a3d44', '#101114'), gold = lam('#8f6a34', '#2a1c0a'), inside = (c, tex, o = {}) => { const d = surface.env ? { ...(tex && dress(tex) || { roughness: 0.38, metalness: 0.85 }), envMap: surface.env, envMapIntensity: 0.6 } : {}, m = lit('one', { color: d.map ? '#ffffff' : c, ...d, ...o }, { plain: true, pbr: !!surface.env }); m.userData.light.value.set(0, 0.86, 1); return m; }, red = inside('#e0673a', 'copper', { emissive: '#1c0702' }), dim = inside('#9a4428', 'rust', { emissive: '#0c0301' }), brass = inside('#c08d3e', 'brass'); // 안쪽 톱니와 태엽은 등불 빛을 받는다
      add(new THREE.CylinderGeometry(20, 24.2, 150, 30, 1, true), iron, 96.5, 137, 96.5); for (let y = 74; y < 210; y += 22) add(new THREE.TorusGeometry(24.4 - (y - 62) * 0.028, 0.7, 5, 30), gold, 96.5, y, 96.5).rotation.x = Math.PI / 2;
      const teeth = (r, n, h) => { const s = new THREE.Shape(); for (let i = 0; i < n * 4; i++) { const t = i / (n * 4) * 6.2832, q = i % 4 < 2 ? r : r * 0.88; s[i ? 'lineTo' : 'moveTo'](Math.cos(t) * q, Math.sin(t) * q); } const c = new THREE.Path(); c.absarc(0, 0, r * 0.62, 0, 6.2832, true); if (r > 20) s.holes.push(c); else { const m = 6; for (let i = 0; i < m; i++) { const a = i / m * 6.2832 + 0.12, b = (i + 1) / m * 6.2832 - 0.12, w = new THREE.Path(); w.absarc(0, 0, r * 0.72, a, b, false); w.absarc(0, 0, r * 0.62, b, a, true); s.holes.push(w); } const x = new THREE.Path(); x.absarc(0, 0, 3.3, 0, 6.2832, true); s.holes.push(x); } return new THREE.ExtrudeGeometry(s, { depth: h, bevelEnabled: r < 20, bevelSize: 0.09, bevelThickness: 0.09, bevelSegments: 1, curveSegments: 20 }); };
      this.cogs = [[33.4, 7, 22, 0.1], [36, 5.4, 16, -0.14], [23.6, 6.6, 20, -0.09], [15.6, 6.2, 18, 0.08], [68, 30, 40, 0.03]].map(([y, r, n, v]) => { const o = add(teeth(r, n, 0.7), y > 60 ? gold : brass, 96.5, y, 96.5); o.rotation.x = Math.PI / 2; o.userData.v = v; return o; });
      // 태엽: 폭이 있는 얇은 쇠 띠를 나선으로 감는다. 바깥으로 갈수록 간격이 벌어진다
      const coil = (r, turns, w, m, z0 = -w * 2, z1 = w * 2) => { const v = [], nn = [], uv = [], ix = [], cc = [], N = turns * 48, at = i => { const t = i / N, a = i / 48 * 6.2832, q = r * (0.14 + 0.86 * (0.55 * t + 0.45 * t * t)); return [Math.cos(a), Math.sin(a), q, a]; }; for (const [k, z, dz] of [[0, 0, -1], [1, 0, 1], [2, -1, 0], [3, 1, 0]]) for (let i = 0; i < N; i++) { const b = v.length / 3; for (const n of [i, i + 1]) { const [c, d, q, a] = at(n), h = w / 2; for (const e of [0, 1]) { const rr = k < 2 ? q + (e ? h : -h) : q + z * h, zz = k < 2 ? (dz < 0 ? z0 : z1) : (e ? z1 : z0); v.push(c * rr, d * rr, zz); nn.push(...(k < 2 ? [c * (e ? 0.35 : -0.35), d * (e ? 0.35 : -0.35), dz] : [c * z, d * z, 0])); const b0 = k === 0 ? (e ? 1.1 : 0.8) : k === 1 ? 0.35 : (e ? 0.1 : 0.42) * (k === 2 ? 0.8 : 1); cc.push(b0, b0, b0); uv.push(a * q * 0.35, (k < 2 ? e * w : e * (z1 - z0)) * 0.6); } } ix.push(...(k === 1 || k === 2 ? [b, b + 2, b + 1, b + 1, b + 2, b + 3] : [b, b + 1, b + 2, b + 1, b + 3, b + 2])); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nn, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(cc, 3)); m.vertexColors = true; g.setIndex(ix); m.side = THREE.DoubleSide; return new THREE.Mesh(g, m); };
      const face = this.face = new THREE.Group(); face.position.set(117.5, 13.5, 96.5); face.rotation.y = Math.PI / 2; const f = coil(8, 7, 0.26, red, 0, 1.6); face.add(f); this.faceIn = f; A.add(face);
      const top = this.top = new THREE.Group(); top.position.set(96.5, 5, 96.5); top.rotation.set(Math.PI / 2 - 0.42, 0, 0); const c = coil(3.9, 6, 0.14, red, -0.35, 0.2); top.add(c); const d = coil(3.7, 6, 0.1, dim, -0.2, 0.15); d.position.z = 0.1; d.rotation.z = 0.5; top.add(d); this.topIn = [c, d]; A.add(top); this.scene_ = null; this.beam.parent.add(A);
    }
    this.ax.visible = true; const stop = game.quietAxle ? 0 : 1, beat = Math.max(0, 1 - ((4 - (game.kung ?? 4)) * 1.6)) * stop, sp = game.flags.healed ? 2 : 1; for (const o of this.cogs) o.rotation.z = time * o.userData.v * sp * stop; this.faceIn.rotation.z = -time * 0.05 * sp * stop - beat * 0.05; for (const o of this.topIn) o.rotation.z = -time * 0.12 * sp * stop - beat * 0.08; this.top.scale.setScalar(1 + beat * 0.03);
  }
  update(game, time, third, dt) { this.beams(game, time); this.axle(game, time);
    const p = game.player, key = game.ropes.map(([a, b]) => [a.x, a.y, a.z, b.x, b.y, b.z]).join('|'); if (key !== this.key) { this.key = key; let n = 0; for (const [a, b, l] of game.ropes) { const S = Math.min(60, Math.ceil(l)), at = i => { const k = i / S; return new THREE.Vector3(a.x + (b.x - a.x) * k + 0.5, a.y + (b.y - a.y) * k + 2.4 - Math.sin(k * Math.PI) * Math.min(3, l * 0.06), a.z + (b.z - a.z) * k + 0.5); }; for (let i = 0; i < S && n < 1200; i++) { const u = at(i), v = at(i + 1), d = v.clone().sub(u); this.o.position.copy(u).add(v).multiplyScalar(0.5); this.o.quaternion.setFromUnitVectors(new THREE.Vector3(1, 0, 0), d.clone().normalize()); this.o.scale.set(d.length() * 1.02, 1, 1); this.o.updateMatrix(); this.rope.setMatrixAt(n++, this.o.matrix); } } this.rope.count = n; this.rope.instanceMatrix.needsUpdate = true; }
    const near = game.region === 'baram' && !game.flags.baram; this.cover.visible = near; if (near) { // 감개터 북쪽 하늘에 늘어진 덮개. 꿰맬수록 구멍이 닫힌다
      const A = game.places.ruin, a = this.cover.geometry.attributes.position, tear = 1 - (game.mend || 0); for (let i = 0; i < a.count; i++) { const x = this.src[i * 3], y = this.src[i * 3 + 1], open = Math.max(0, 1 - Math.abs(x) / 0.2) * tear * (y < 0.32 ? 1 : 0), px = x * 46 + this.side[i] * open * 4.5, py = y * 26 + Math.sin(time * 1.6 + x * 9) * 0.25; a.setXYZ(i, px, py, Math.sin(time * 1.3 + x * 11 + y * 5) * (0.5 + open) + Math.abs(x) * 9 - (y + 0.5) ** 2 * 6); } a.needsUpdate = true; if (!((this.n = (this.n || 0) + 1) % 12)) this.cover.geometry.computeVertexNormals(); this.cover.position.set(A.x, A.y + 14, A.z - 13); }
    this.open += ((p.glide ? 1 : 0) - this.open) * Math.min(1, dt * 10); this.kite.visible = this.open > 0.05; if (this.kite.visible) { const f = third ? 0.05 : 0.75; this.kite.position.set(p.x + Math.sin(p.yaw) * f, p.y + (third ? 2.15 : 2.35), p.z + Math.cos(p.yaw) * f); this.kite.rotation.set(-0.12 + Math.sin(time * 5) * 0.03, p.yaw, Math.sin(time * 2.2) * 0.07, 'YXZ'); this.kite.scale.set(this.open * 1.25, 1.2, 1.2); }
  }
}
// 벨트 위 물건과 바닥에 떨어진 물건: 카메라를 보는 아이콘
export class ItemView {
  constructor(scene) {
    const g = new THREE.PlaneGeometry(1, 1); this.cap = 1500; this.uv = new THREE.InstancedBufferAttribute(new Float32Array(this.cap * 2), 2); this.aL = new THREE.InstancedBufferAttribute(new Float32Array(this.cap * 2), 2); g.setAttribute('aCell', this.uv); g.setAttribute('aL', this.aL);
    const m = new THREE.ShaderMaterial({
      uniforms: THREE.UniformsUtils.merge([THREE.UniformsLib.fog, { map: { value: null }, uDay: { value: 1 } }]), fog: true, side: THREE.DoubleSide,
      vertexShader: `attribute vec2 aCell, aL; varying vec2 vU, vL; varying float vS;\n#include <fog_pars_vertex>\nvoid main(){ vU = (vec2(uv.x, 1.0 - uv.y) + aCell) / vec2(${COLS}.0, ${atlas.userData.rows}.0); vL = aL; vec4 mvPosition = modelViewMatrix * instanceMatrix * vec4(position, 1.0); gl_Position = projectionMatrix * mvPosition;\n#include <fog_vertex>\n}`,
      fragmentShader: `uniform sampler2D map; uniform float uDay; varying vec2 vU, vL;\n#include <fog_pars_fragment>\nvoid main(){ vec4 t = texture2D(map, vec2(vU.x, 1.0 - vU.y)); if (t.a < 0.5) discard; gl_FragColor = vec4(t.rgb * (0.12 + max(vL.x * uDay, vL.y * 0.95) * 0.95), 1.0);\n#include <colorspace_fragment>\n#include <fog_fragment>\n}`,
    });
    m.uniforms.map.value = atlas; this.mat = m; this.mesh = new THREE.InstancedMesh(g, m, this.cap); this.mesh.frustumCulled = false; scene.add(this.mesh);
  }
  update(world, drops, cam, time, day, range) {
    let n = 0; const yaw = Math.atan2(cam.matrixWorld.elements[8], cam.matrixWorld.elements[10]); q4.setFromAxisAngle(v3.set(0, 1, 0), yaw); const q = q4.clone(), s = new THREE.Vector3();
    const put = (k, x, y, z, size, l0, l1) => { if (n >= this.cap || !CELL[k]) return; tmp.compose(v3.set(x, y, z), q, s.setScalar(size)); this.mesh.setMatrixAt(n, tmp); this.uv.setXY(n, ...CELL[k]); this.aL.setXY(n, l0, l1); n++; };
    const p = cam.position;
    for (const e of world.entities.values()) {
      if (Math.abs(e.x - p.x) > range || Math.abs(e.z - p.z) > range || !e.light) continue;
      if (e.type === 'lift') { for (const i of e.items) put(i.k, e.x + 0.5, e.y + i.p + 0.1, e.z + 0.5, 0.42, ...e.light); }
      else if (e.items) { const [dx, , dz] = DIR[e.d]; for (const i of e.items) { const a = i.p - 0.5; put(i.k, e.x + 0.5 + dx * a + -dz * i.s * 0.5, e.y + 0.58, e.z + 0.5 + dz * a + dx * i.s * 0.5, 0.42, ...e.light); } }
      else if (e.type === 'press' && e.busy) { const k = Object.keys(e.inp)[0]; if (k) put(k, e.x + 0.5, e.y + 0.42, e.z + 0.5, 0.36, ...e.light); }
      else if (e.type === 'assembler' && (e.busy)) { let j = 0; for (const k in e.inp) put(k, e.x + 0.3 + j * 0.2, e.y + 0.62, e.z + 0.4 + j++ * 0.12, 0.28, ...e.light); }
      else if ((e.type === 'funnel' || e.type === 'splitter' || e.type === 'sorter') && e.held) put(e.held, e.x + 0.5, e.y + 1.05, e.z + 0.5, 0.3, ...e.light);
    }
    for (const d of drops) { const l = world.lightAt(d.x, d.y + 0.2, d.z); put(d.k, d.x, d.y + 0.28 + Math.sin(time * 2.5 + d.id) * 0.06, d.z, 0.42, (l >> 4) / 15, (l & 15) / 15); }
    this.mesh.count = n; this.mesh.instanceMatrix.needsUpdate = this.uv.needsUpdate = this.aL.needsUpdate = true; this.mat.uniforms.uDay.value = day;
  }
}
// ---- 캐릭터 인형
export class Puppet {
  constructor(scene, kind, scale = 1) {
    this.kind = kind; this.root = new THREE.Group(); this.root.scale.setScalar(scale); scene.add(this.root); this.scene = scene; this.walk = 0; this.swing = 0; this.flies = kind === 'sailor' || kind === 'sail'; this.h = CHARACTERS[kind].h * scale;
    if (glb[kind]) { this.model = glb[kind].clone(); this.root.add(this.model); this.mixer = new THREE.AnimationMixer(this.model); this.clips = Object.fromEntries(glb[kind].animations.map(c => [c.name.toLowerCase(), this.mixer.clipAction(c)])); this.mats = []; this.model.traverse(o => { if (!o.isMesh) return; o.castShadow = true; if (o.isSkinnedMesh) o.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, CHARACTERS[kind].h / 2, 0), CHARACTERS[kind].h * 1.3); o.material = relit('uni', o.material, o.geometry); this.mats.push(o.material); }); this.carry = this.model.getObjectByName('held'); const M = this.mats; this.mat = { userData: { light: { value: new THREE.Vector3(1, 0, 1) }, flash: { value: 0 } }, dispose: () => M.forEach(m => m.dispose()) }; for (const m of M) m.userData.light.value = this.mat.userData.light.value; for (const n of ['attack', 'swing', 'gnaw', 'slam', 'sweep', 'hit', 'wind_down', 'scatter', 'click', 'jump']) if (this.clips[n]) { this.clips[n].setLoop(THREE.LoopOnce); this.clips[n].clampWhenFinished = true; } this.parts = {}; this.gear = [0, 1, 2].map(i => this.model.getObjectByName('gear' + i)).filter(Boolean).map(b => ({ b, q: null })); this.hold = 0; return; }
    this.mat = lit('uni', { vertexColors: true }); this.parts = {};
    for (const [n, p] of Object.entries(CHARACTERS[kind].parts)) { p.geo ??= p.g.geo(); const m = new THREE.Mesh(p.geo, this.mat); m.position.set(p.x, p.y, p.z); m.castShadow = true; this.root.add(m); this.parts[n] = m; }
  }
  pose(dt, world, { x, y, z, yaw, speed = 0, attack = 0, flash = 0, pitch = 0, dead = 0, air = false, gears = 0, kneel = false, act = null }) {
    this.root.position.set(x, y, z); this.root.rotation.set(0, yaw, 0); lightVec(world, x, y + this.h * 0.5, z, this.mat.userData.light.value); this.mat.userData.flash.value = flash;
    if (this.mats) for (const m of this.mats) m.userData.flash.value = flash;
    if (dead && !this.clips?.wind_down && !this.clips?.scatter) { this.root.rotation.x = -Math.min(1, dead * 2.5) * 1.5; this.root.position.y += 0.1; }
    if (this.mixer) {
      const has = (...n) => n.find(k => this.clips[k]); if (attack > 0) this.hold = 0.42; else this.hold -= dt; const again = attack > 0 && attack < (this.wasA || 0) - 0.2; this.wasA = attack;
      const want = ((dead || kneel) && has('wind_down', 'scatter')) || (this.kind === 'sail' && act === 'dive' && has('dive')) || (this.kind === 'blob' && speed > 0.4 && !(attack > 0) && has('roll')) || (this.flies && !(this.hold > 0) && !(flash > 0.3) && has('fly')) || has({ slam: 'slam', volley: 'sweep', charge: speed > 6 ? 'walk' : 'crank' }[act]) || (this.hold > 0 && has('swing', 'attack', 'gnaw')) || (flash > 0.3 && has('hit')) || (air && has('jump')) || (speed > 5.4 && has('run')) || (speed > 0.3 && has('walk')) || has(act) || has('idle') || Object.keys(this.clips)[0], c = this.clips[want];
      if (c && (c !== this.cur || again)) { if (c !== this.cur) this.cur?.fadeOut(0.12); c.reset().fadeIn(0.12).play(); this.cur = c; }
      if (c) { const D = c.getClip().duration; c.timeScale = want === 'walk' ? Math.max(0.6, speed / (this.h * 0.9)) : want === 'run' ? speed / 5 : /swing|attack|gnaw/.test(want) ? Math.max(1, D / 0.6) : want === 'slam' ? D / 1.2 : want === 'press' && this.kind === 'nureum' ? D / 1.7 : /wind_down|scatter/.test(want) && dead ? D / 0.9 : 1; }
      if (this.carry) this.carry.visible = act !== 'sit' && !dead;
      this.mixer.update(dt); if (act === 'sit' && !this.clips.sit) this.seat(); this.gear.forEach((g, i) => { if (i < (gears || 0)) { g.q ? g.b.quaternion.copy(g.q) : (g.q = g.b.quaternion.clone()); } }); return; // 멈춘 등 톱니는 그 자세로 굳는다
    }
    const p = this.parts, T = performance.now() / 1000; this.walk += dt * speed * (this.kind === 'boss' ? 0.9 : 2.6); const amp = Math.min(1, speed / 3) * 0.75, s = Math.sin(this.walk) * amp, idle = Math.sin(T * 2 + this.h) * 0.03;
    if (this.kind === 'rustbug' || this.kind === 'blob') { const w = Math.sin(this.walk * 3) * 0.3 * amp; p.legL.rotation.z = w; p.legR.rotation.z = w; p.body.position.y = 0.28 + Math.abs(w) * 0.1; p.head.rotation.x = attack > 0 ? -Math.sin(attack * 3.14) * 0.8 : idle; return; }
    if (p.legL) { p.legL.rotation.x = air ? 0.5 : s; p.legR.rotation.x = air ? -0.3 : -s; }
    if (p.armL) { p.armL.rotation.x = -s * 0.9; p.armR.rotation.x = this.kind === 'sheep' ? s : s * 0.9; if (this.kind === 'sheep') p.armL.rotation.x = -s; else { p.armL.rotation.z = 0.06 + idle; p.armR.rotation.z = -0.06 - idle; if (attack > 0) { const a = Math.sin(attack * Math.PI); p.armR.rotation.x = -2.4 * a; if (this.kind === 'boss' || this.kind === 'hollow') p.armL.rotation.x = -2.4 * a; p.body.rotation.y = a * 0.25; } else p.body.rotation.y = 0; } }
    if (act === 'sit' && p.legL && p.armL) { this.root.position.y -= this.h * 0.3; p.legL.rotation.x = p.legR.rotation.x = -1.45; p.legL.rotation.y = 0.22; p.legR.rotation.y = -0.22; p.armL.rotation.x = p.armR.rotation.x = -0.75; }
    if (p.head) p.head.rotation.x = -pitch * 0.7 + idle; if (p.key) p.key.rotation.z = T * 3;
    if (this.kind === 'boss') { for (let i = 0; i < 3; i++) if (i >= (gears ?? 0)) p['gear' + i].rotation.z += dt * (2 + speed) * (i ? -1 : 1); const row = Math.sin(T * 1.6 + 0.3) * 0.3 + (attack > 0 ? Math.sin(attack * 3.14) * 0.9 : 0); for (const n of ['oarA', 'oarB', 'oarC', 'oarD']) p[n].rotation.y = row * (n < 'oarC' ? 1 : -1); if (kneel) { this.root.position.y -= 0.9; p.body.rotation.x = 0.25; } else p.body.rotation.x = 0; }
  }
  // 앉는 동작이 없는 모델은 뼈를 직접 접어 앉힌다
  seat() { const b = this.bones ||= Object.fromEntries(['thighL', 'thighR', 'shinL', 'shinR', 'upper_armL', 'upper_armR'].map(k => [k, this.model?.getObjectByName(k)])); if (!b.thighL) return; b.thighL.rotation.set(-1.5, 0.12, 0); b.thighR.rotation.set(-1.5, -0.12, 0); b.shinL.rotation.set(1.45, 0, 0); b.shinR.rotation.set(1.45, 0, 0); for (const k of ['upper_armL', 'upper_armR']) b[k]?.rotation.set(-0.7, 0, 0); }
  remove() { this.scene.remove(this.root); this.mat.dispose(); this.model?.traverse(o => o.skeleton?.dispose()); }
}
// ---- 입자
export class Particles {
  constructor(scene) { this.cap = 500; this.a = []; this.mesh = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshBasicMaterial(), this.cap); this.mesh.frustumCulled = false; this.mesh.setColorAt(0, new THREE.Color()); scene.add(this.mesh); this.c = new THREE.Color(); this.day = 1;
    // 커지며 사라지는 것(김, 연기, 먼지)은 카메라를 보는 부드러운 뭉치로 그린다
    const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]); this.pA = new THREE.InstancedBufferAttribute(new Float32Array(this.cap * 4), 4); this.pB = new THREE.InstancedBufferAttribute(new Float32Array(this.cap * 4), 4); g.setAttribute('aP', this.pA); g.setAttribute('aC', this.pB); g.instanceCount = 0;
    this.puff = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, vertexShader: `attribute vec4 aP, aC; varying vec2 vU; varying vec4 vC; void main(){ vU = position.xy; vC = aC; float a = fract(aP.x * 7.3 + aP.z * 3.1) * 6.28; vec2 q = mat2(cos(a), sin(a), -sin(a), cos(a)) * position.xy; vec4 m = viewMatrix * vec4(aP.xyz, 1.0); m.xy += q * aP.w; gl_Position = projectionMatrix * m; }`, fragmentShader: `varying vec2 vU; varying vec4 vC; void main(){ float d = length(vU) + 0.13 * sin(atan(vU.y, vU.x) * 5.0 + vC.a * 4.0) * length(vU); float a = smoothstep(1.0, 0.15, d) * vC.a; if (a < 0.01) discard; gl_FragColor = vec4(vC.rgb * (0.88 + 0.12 * vU.y), a);\n#include <colorspace_fragment>\n}` })); this.puff.frustumCulled = false; this.puff.renderOrder = 5; scene.add(this.puff); }
  add(x, y, z, o) { if (this.a.length >= this.cap) this.a.shift(); this.a.push({ x, y, z, vx: 0, vy: 0, vz: 0, g: 9, life: 0.7, size: 0.1, grow: 0, col: '#fff', t: 0, ...o }); }
  burst(x, y, z, n, cols, sp = 2.5, o = {}) { for (let i = 0; i < n; i++) this.add(x + (Math.random() - 0.5) * 0.5, y + (Math.random() - 0.5) * 0.5, z + (Math.random() - 0.5) * 0.5, { vx: (Math.random() - 0.5) * sp, vy: Math.random() * sp, vz: (Math.random() - 0.5) * sp, col: cols[(Math.random() * cols.length) | 0], size: 0.05 + Math.random() * 0.08, life: 0.4 + Math.random() * 0.5, ...o }); }
  steam(x, y, z, k = 1) { this.add(x + (Math.random() - 0.5) * 0.15, y, z + (Math.random() - 0.5) * 0.15, { vx: (Math.random() - 0.5) * 0.3, vy: 0.8 + Math.random() * 0.5, vz: (Math.random() - 0.5) * 0.3, g: -0.3, size: 0.09 * k, grow: 0.28 * k, life: 1.3, col: '#f1efe9' }); }
  update(dt, eye) {
    let n = 0, u = 0; this.a = this.a.filter(p => (p.t += dt) < p.life);
    for (const p of this.a) { p.vy -= p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; const k = p.t / p.life, near = eye ? Math.min(1, Math.max(0, Math.hypot(p.x - eye.x, p.y - eye.y, p.z - eye.z) - 0.5)) : 1, s = (p.size + p.grow * k) * (k > 0.6 ? (1 - k) / 0.4 : 1) * near; // 눈앞의 입자는 화면을 가리지 않게 줄인다
      if (p.grow > 0) { const z = (p.size + p.grow * k) * 1.25 * near; this.c.set(p.col); if (!p.glow) this.c.multiplyScalar(0.25 + 0.75 * this.day); this.pA.setXYZW(u, p.x, p.y, p.z, z); this.pB.setXYZW(u++, this.c.r, this.c.g, this.c.b, Math.min(1, p.t * 12) * (1 - k) * 0.7); continue; }
      tmp.makeScale(s, s, s).setPosition(p.x, p.y, p.z); this.mesh.setMatrixAt(n, tmp); this.c.set(p.col); if (!p.glow) this.c.multiplyScalar(0.25 + 0.75 * this.day); this.mesh.setColorAt(n++, this.c); }
    this.puff.geometry.instanceCount = u; this.puff.visible = u > 0; this.pA.needsUpdate = this.pB.needsUpdate = true;
    this.mesh.count = n; this.mesh.instanceMatrix.needsUpdate = true; this.mesh.instanceColor.needsUpdate = true;
  }
}
// ---- 하늘, 해와 달, 낮과 밤
const col = (...a) => a.map(h => new THREE.Color(h));
const KEY = [ // [시각, 하늘 위, 지평선, 햇빛 색, 햇빛 세기, 주변광]
  [0, ...col('#0a1230', '#1a2850', '#8fa6e8'), 0.45, 0.5], [0.21, ...col('#141c40', '#38406e', '#8fa6e8'), 0.4, 0.55], [0.26, ...col('#4a7ab8', '#f2b184', '#ffb27a'), 1.6, 1.3], [0.34, ...col('#4c96dc', '#bfe0ee', '#fff6e6'), 2.5, 1.9],
  [0.5, ...col('#3f8ede', '#c8e8f4', '#fffaf0'), 2.8, 2.0], [0.68, ...col('#4c90d6', '#d6e4e6', '#fff3dc'), 2.5, 1.9], [0.76, ...col('#44609e', '#f49a6a', '#ff9a5c'), 1.5, 1.2], [0.81, ...col('#181f48', '#4a3f70', '#8fa6e8'), 0.4, 0.6], [1, ...col('#0a1230', '#1a2850', '#8fa6e8'), 0.45, 0.5],
];
const SHADE = { sun: 0.12, sky: 0.68 };
export class Sky {
  constructor(scene, shadows, small) { this.small = small;
    this.scene = scene; scene.fog = new THREE.Fog('#c8e8f4', 40, 90);
    this.hemi = new THREE.HemisphereLight('#dcefff', '#a39a8c', 2); this.sun = new THREE.DirectionalLight('#fff', 3); scene.add(this.hemi, this.sun, this.sun.target); this.setShadows(shadows);
    this.uni = { top: water.top, hor: water.hor, sunDir: water.sunDir, night: { value: 0 }, uTime: shared.uTime };
    this.dome = new THREE.Mesh(new THREE.SphereGeometry(400, 24, 16), new THREE.ShaderMaterial({
      uniforms: this.uni, side: THREE.BackSide, depthWrite: false, fog: false,
      vertexShader: 'varying vec3 vP; void main(){ vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: `uniform vec3 top, hor, sunDir; uniform float night, uTime; varying vec3 vP;
        float h1(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
        float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f); return mix(mix(h1(i), h1(i+vec2(1,0)), f.x), mix(h1(i+vec2(0,1)), h1(i+vec2(1,1)), f.x), f.y); }
        float fb(vec2 p){ return vn(p) * 0.5 + vn(p * 2.03 + 1.7) * 0.25 + vn(p * 4.1 + 5.2) * 0.125 + vn(p * 8.3 + 2.9) * 0.0625 + 0.03; }
        void main(){ vec3 d = normalize(vP); float y = max(d.y, 0.0); vec3 c = mix(hor, top, pow(y, 0.55));
          vec3 up = abs(sunDir.y) > 0.99 ? vec3(1,0,0) : vec3(0,0,1), sx = normalize(cross(up, sunDir)), sy = cross(sunDir, sx);
          vec2 s = vec2(dot(d, sx), dot(d, sy)); float side = dot(d, sunDir);
          float ang = acos(clamp(side, -1.0, 1.0)); c += vec3(1.0, 0.75, 0.45) * exp(-ang * 5.0) * 0.45 * (1.0 - night);
          if (side > 0.0) { c += vec3(1.0, 0.86, 0.6) * exp(-ang * 16.0) * 0.55 * (1.0 - night); c = mix(c, vec3(1.0, 0.97, 0.84) * 1.4, smoothstep(0.052, 0.046, length(s))); }
          if (side < 0.0) { float r = length(s); if (r < 0.05) { vec2 m = s / 0.045; float cr = smoothstep(0.35, 0.7, vn(m * 2.2 + 4.0) * 0.65 + vn(m * 5.0) * 0.35); vec3 mo = mix(vec3(0.93, 0.95, 1.0), vec3(0.66, 0.72, 0.86), cr) * (0.72 + 0.28 * sqrt(max(0.0, 1.0 - dot(m, m)))); c = mix(c, mo, smoothstep(0.045, 0.041, r)); } c += vec3(0.5, 0.6, 0.9) * exp(-length(s) * 14.0) * 0.18 * night; }
          if (d.y > 0.0) { vec3 q = d * 90.0, g = floor(q); float st = h1(g.xy + g.z * 7.1); vec3 o = fract(q) - 0.5; c += step(0.9965, st) * smoothstep(0.42, 0.05, length(o)) * night * vec3(0.9, 0.95, 1.0) * (0.7 + 0.5 * sin(uTime * 2.0 + st * 900.0)); }
          if (d.y > 0.02) { vec2 p = d.xz / (d.y + 0.08) * 1.15 + vec2(uTime * 0.008, 0.0); vec2 w = vec2(vn(p * 1.3 + 3.0), vn(p * 1.3 + 9.0)) * 0.7; float n = fb(p + w), n2 = n; if (n > 0.46) n2 = vn(p + w + sunDir.xz * 0.16 + 0.03) * 0.5 + vn((p + w + sunDir.xz * 0.16 + 0.03) * 2.03 + 1.7) * 0.25 + 0.125; float a = smoothstep(0.47, 0.68, n) * smoothstep(0.02, 0.2, d.y);
            float sh = clamp((n - n2) * 3.2 + 0.62, 0.0, 1.0); vec3 day = mix(mix(hor, top, 0.45) * 0.86, vec3(1.0) * mix(vec3(1.0), hor + 0.25, 0.35), sh), cl = mix(day, mix(hor, top, 0.5) * 1.35 + 0.02, night); c = mix(c, cl, a * 0.92); }
          gl_FragColor = vec4(c, 1.0);
          #include <colorspace_fragment>
        }` })); this.dome.renderOrder = -10; this.dome.frustumCulled = false; scene.add(this.dome); this.day = 1;
  }
  setShadows(on) { const s = this.sun; s.castShadow = on; if (on) { const n = this.small ? 1024 : 2048, w = this.small ? 24 : 38; s.shadow.mapSize.set(n, n); const c = s.shadow.camera; c.left = c.bottom = -w; c.right = c.top = w; c.near = 1; c.far = 160; c.updateProjectionMatrix(); s.shadow.bias = -0.0006; s.shadow.normalBias = 0.04; } }
  update(t, p, far, under) {
    let i = 0; while (KEY[i + 1][0] < t) i++; const a = KEY[i], b = KEY[i + 1], k = (t - a[0]) / (b[0] - a[0]), mix = (n, c) => c.copy(a[n]).lerp(b[n], k), num = n => a[n] + (b[n] - a[n]) * k;
    mix(1, this.uni.top.value); mix(2, this.uni.hor.value); mix(3, this.sun.color); 
    const ang = (t - 0.25) * Math.PI * 2, sd = this.uni.sunDir.value.set(Math.cos(ang) * 0.95, Math.sin(ang), 0.32).normalize(), up = sd.y > -0.05, dir = up ? sd : v3.copy(sd).negate();
    this.night = this.uni.night.value = 1 - Math.min(1, Math.max(0, (num(5) - 0.5) / 1.2)); this.day = 0.22 + 0.78 * (1 - this.night);
    // 그림자를 켠 낮에는 하늘빛을 줄이고 햇빛을 올려야 그림자가 눈에 보인다. 밤과 그림자를 끈 화면은 그대로 둔다
    const deep = this.sun.castShadow ? 1 - this.night : 0; this.sun.intensity = num(4) * (1 + SHADE.sun * deep); this.hemi.intensity = num(5) * (1.28 - SHADE.sky * deep);
    const px = Math.round(p.x / 2) * 2, py = Math.round(p.y / 2) * 2, pz = Math.round(p.z / 2) * 2; this.sun.target.position.set(px, py, pz); this.sun.position.set(px, py, pz).addScaledVector(dir, 70); this.dome.position.copy(p);
    water.sunCol.value.copy(this.sun.color).multiplyScalar(up ? 1 - this.night * 0.6 : 0.35);
    const f = this.scene.fog; if (under) { f.color.set('#14506e').multiplyScalar(this.day); f.near = 1; f.far = 22; } else { f.color.copy(this.uni.hor.value); f.near = far * 0.55; f.far = far; }
    this.hemi.color.copy(this.uni.top.value).lerp(new THREE.Color('#fff'), 0.8);
  }
}
export function dispose(o) { o.parent?.remove(o); o.geometry?.dispose(); }

// 그림자를 끈 화면에서 사람과 적이 떠 보이지 않게 발밑에 까는 둥근 그림자
export class FootShadows {
  constructor(scene, max = 48) {
    const c = document.createElement('canvas'); c.width = c.height = 32; const x = c.getContext('2d'), g = x.createRadialGradient(16, 16, 2, 16, 16, 16); g.addColorStop(0, 'rgba(0,0,0,.6)'); g.addColorStop(0.55, 'rgba(0,0,0,.4)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(0, 0, 32, 32);
    this.mesh = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }), max); this.mesh.frustumCulled = false; this.mesh.visible = false; this.max = max; scene.add(this.mesh);
  }
  update(g, on, day, third) {
    this.mesh.visible = on; if (!on) return; const p = g.player, M = g.mobs, m = this.m ||= new THREE.Matrix4(); let n = 0; this.mesh.material.opacity = 0.35 + 0.65 * day;
    const add = (q, r) => { if (!q || n >= this.max || Math.hypot(q.x - p.x, q.z - p.z) > 28) return; const hit = g.world.raycast({ x: q.x, y: q.y + 0.3, z: q.z }, { x: 0, y: -1, z: 0 }, 3.3); if (!hit) return; const y = q.y + 0.3 - hit.t; const s = r * (1 - 0.2 * Math.max(0, q.y - y)); if (s > 0) this.mesh.setMatrixAt(n++, m.makeScale(s, 1, s).setPosition(q.x, y + 0.02, q.z)); };
    if (third && !p.dead) add(p, 1.1); add(M.pal, 0.9); for (const q of M.npcs) if (!q.sit) add(q, 1.1); for (const q of M.list) if (!q.gone) add(q, Math.max(0.8, (q.t?.w || q.w || 0.6) * 1.7));
    this.mesh.count = n; this.mesh.instanceMatrix.needsUpdate = true;
  }
}
