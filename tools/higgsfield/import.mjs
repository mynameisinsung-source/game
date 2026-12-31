// Higgsfield(IDOL Max Turbo)에서 받은 GLB를 게임용 캐릭터 두 벌로 바꾼다.
//   방향(+X→+Z)·키·발밑 원점을 맞추고, 뼈 이름을 붙이고, 모자란 동작을 idle 자세 위에 만들어 넣고, 그림과 삼각형을 줄인다.
// 사용법: 게임 밖의 빈 폴더에서
//   npm i @gltf-transform/core@4 @gltf-transform/extensions@4 @gltf-transform/functions@4 meshoptimizer sharp three
//   이 폴더의 파일 셋을 그곳에 복사하고 node import.mjs <받은 폴더> <게임의 assets/models> [이름...]
//   손에 드는 물건(characters.json의 hold)은 <받은 폴더> 옆의 props 폴더에 둔다. 원본은 PR #3의 assets/models/held_*.glb
import { NodeIO, Logger } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { dedup, prune, quantize, resample, weld, simplifyPrimitive, mergeDocuments, unpartition } from '@gltf-transform/functions';
import { MeshoptSimplifier } from 'meshoptimizer';
import { Quaternion as Q, Vector3 as V, Matrix4 as M4, Euler } from 'three';
import sharp from 'sharp';
import fs from 'node:fs';
import path from 'node:path';
import { paintFace } from './face.mjs';

const [src, dst, ...only] = process.argv.slice(2), table = JSON.parse(fs.readFileSync(new URL('./characters.json', import.meta.url)));
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS); await MeshoptSimplifier.ready;
const SETS = { hi: { tris: 18000, tex: 1024, face: 512, lift: 0.82, q: 86 }, lite: { tris: 8000, tex: 512, face: 256, lift: 0.74, q: 80 } };

// 옷 색만 바꾼다: 색상각이 from 안이면 to[색상각, 진하기 배수, 밝기 배수]로
const dye = (d, { from, to }) => { for (let i = 0; i < d.length; i += 3) { const r = d[i], g = d[i + 1], b = d[i + 2], M = Math.max(r, g, b), m = Math.min(r, g, b), c = M - m; if (c < 5) continue; let h = M === r ? ((g - b) / c + 6) % 6 : M === g ? (b - r) / c + 2 : (r - g) / c + 4; h *= 60; const k = Math.min(1, Math.max(0, Math.min(h - from[0], from[1] - h) / 12 + 0.5)) * Math.min(1, (c / M) * 7); if (k <= 0) continue; const V = Math.min(255, M * to[2]), C = Math.min(V, V * (c / M) * to[1]), f = n => { const q = (n + to[0] / 60) % 6; return V - C * Math.max(0, Math.min(q, 4 - q, 1)); }; [f(5), f(3), f(1)].forEach((v, j) => { d[i + j] += (v - d[i + j]) * k; }); } };
// 받은 그림에는 그늘이 이미 그려져 있어 게임의 그늘과 겹치면 어둡다. 어두운 쪽을 밝힌다.
const lift = async (img, g, tint) => { const { data, info } = await sharp(img).removeAlpha().raw().toBuffer({ resolveWithObject: true }), lut = Uint8Array.from({ length: 256 }, (_, i) => Math.round(255 * (i / 255) ** g)); for (let i = 0; i < data.length; i++) data[i] = lut[data[i]]; if (tint) dye(data, tint); return sharp(data, { raw: { width: info.width, height: info.height, channels: 3 } }).png().toBuffer(); };

// ---- 동작. 각도(도)는 idle 자세에 더한다. x: -는 팔다리를 앞으로, +는 몸을 숙임. y: +는 왼쪽을 봄. z: 왼팔 +는 벌림.
const S = (t, k = 1, p = 0) => Math.sin(2 * Math.PI * (k * t + p)), ease = t => { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); };
const keys = (t, ks) => { if (t <= ks[0][0]) return ks[0][1]; for (let i = 1; i < ks.length; i++) if (t <= ks[i][0]) { const [a, x] = ks[i - 1], [b, y] = ks[i]; return x + (y - x) * ease((t - a) / (b - a)); } return ks.at(-1)[1]; };
const sit = (k, H, G) => ({ hips: [0, 0, 0, 0, -G.thigh * 0.92 * k, -0.04 * H * k], 'thigh.L': [-84 * k, 6 * k, 0], 'thigh.R': [-84 * k, -6 * k, 0], 'shin.L': [82 * k, 0, 0], 'shin.R': [82 * k, 0, 0] });
const CLIPS = {
  // 오른팔을 들어 내려친다
  attack: [0.6, t => { const a = keys(t, [[0, 0], [0.35, -150], [0.52, -45], [0.7, -30], [1, 0]]), w = keys(t, [[0, 0], [0.35, -1], [0.52, 1], [0.7, 0.7], [1, 0]]); return { chest: [w * 13, w * 20, 0], head: [-w * 8, -w * 12, 0], 'upper_arm.R': [a, 0, keys(t, [[0, 0], [0.35, -10], [0.52, 8], [1, 0]])], 'fore_arm.R': [keys(t, [[0, 0], [0.35, -45], [0.52, -5], [1, 0]]), 0, 0], 'upper_arm.L': [w * 18, 0, 0], 'thigh.L': [-14 * Math.max(0, w), 0, 0], 'shin.L': [14 * Math.max(0, w), 0, 0] }; }],
  hit: [0.45, t => { const k = keys(t, [[0, 0], [0.2, 1], [1, 0]]); return { chest: [-16 * k, 8 * k, 0], head: [-10 * k, -8 * k, 0], 'upper_arm.L': [-18 * k, 0, 14 * k], 'upper_arm.R': [-18 * k, 0, -14 * k], 'fore_arm.L': [-25 * k, 0, 0], 'fore_arm.R': [-25 * k, 0, 0] }; }],
  talk: [3, t => ({ chest: [1.5 * S(t), 3 * S(t), 0], head: [3 * S(t, 2), 6 * S(t, 1, 0.1), 2 * S(t, 1, 0.3)], 'upper_arm.R': [-22 + 6 * S(t, 2), 0, -3], 'fore_arm.R': [-58 + 14 * S(t, 3), -8, 0], 'upper_arm.L': [-4 + 3 * S(t, 1, 0.4), 0, 0], 'fore_arm.L': [-14 + 6 * S(t, 2, 0.3), 0, 0] })],
  work: [1.1, t => { const a = keys(t, [[0, -70], [0.45, -105], [0.65, -48], [1, -70]]), w = keys(t, [[0, 0], [0.45, -0.5], [0.65, 1], [1, 0]]); return { chest: [12 + 7 * w, 4 * w, 0], head: [6, 0, 0], 'upper_arm.R': [a, 0, 4], 'fore_arm.R': [-32 + 14 * w, 0, 0], 'upper_arm.L': [-38, 0, -6], 'fore_arm.L': [-42, 0, 0] }; }],
  sit: [3, (t, H, G) => { const b = S(t); return { ...sit(1, H, G), chest: [4 + 1.2 * b, 0, 0], head: [2 - b, 5 * S(t, 1, 0.2), 0], 'upper_arm.L': [-24, 0, 2], 'upper_arm.R': [-24, 0, -2], 'fore_arm.L': [-38, 0, 0], 'fore_arm.R': [-38, 0, 0] }; }],
  // 쓰러지지 않고 고개를 숙이며 주저앉는다
  wind_down: [1.6, (t, H, G) => { const k = ease(t * 1.25), j = S(t, 9) * (1 - k), o = {}; for (const l of ['L', 'R']) { o['thigh.' + l] = [-22 * k, 0, 0]; o['shin.' + l] = [108 * k, 0, 0]; o['foot.' + l] = [30 * k, 0, 0]; } return { ...o, hips: [0, 0, 0, 0, -(G.hip - G.thigh * 0.93 - 0.05 * H) * k, 0], chest: [22 * k + 1.5 * j, 0, 0], head: [24 * k, 1.5 * j, 0], 'upper_arm.L': [-20 * k, 0, 0], 'upper_arm.R': [-20 * k, 0, 0], 'fore_arm.L': [-14 * k, 0, 0], 'fore_arm.R': [-14 * k, 0, 0] }; }],
};

function build(d, key, o, mode) {
  const R = d.getRoot(), skin = R.listSkins()[0], B = R.listBuffers()[0], H = o.h; if (!skin) throw new Error(key + ': 뼈대가 없음');
  // 키와 방향
  const pos = R.listMeshes().flatMap(m => m.listPrimitives()).map(p => p.getAttribute('POSITION')), lo = Math.min(...pos.map(a => a.getMin([])[1])), top = Math.max(...pos.map(a => a.getMax([])[1]));
  const s = H / (top - lo), rot = new Q().setFromAxisAngle(new V(0, 1, 0), -Math.PI / 2), inv = rot.clone().invert(), off = new V(0, -lo * s, 0);
  const joints = skin.listJoints(), root = joints.find(j => !joints.includes(j.getParentNode()));
  const turnQ = a => { const q = new Q(...a); return rot.clone().multiply(q).multiply(inv).toArray(); }, turnV = (a, k = s) => new V(...a).applyQuaternion(rot).multiplyScalar(k);
  { const p = root.getWorldTranslation(), top = root.getParentNode(); if (top) { top.removeChild(root); } root.setTranslation(p); }
  const rw = turnV(root.getTranslation()), cx = turnV(joints.map(j => j.getWorldTranslation()).reduce((a, b) => a[1] < b[1] ? a : b)); off.x = -rw.x; off.z = -((rw.z + cx.z) / 2 - 0.03 * H);
  for (const j of joints) { j.setTranslation(turnV(j.getTranslation()).toArray()); j.setRotation(turnQ(j.getRotation())); }
  root.setTranslation(new V(...root.getTranslation()).add(off).toArray());
  for (const m of R.listMeshes()) for (const p of m.listPrimitives()) {
    p.setAttribute('TANGENT', null);
    for (const [n, k, add] of [['POSITION', s, off], ['NORMAL', 1, new V()]]) { const a = p.getAttribute(n), e = []; for (let i = 0; i < a.getCount(); i++) { a.getElement(i, e); a.setElement(i, turnV(e, k).add(add).toArray()); } }
  }
  for (const a of R.listAnimations()) for (const c of a.listChannels()) { const out = c.getSampler().getOutput(), e = [], isR = c.getTargetPath() === 'rotation', isRoot = c.getTargetNode() === root; if (c.getTargetPath() === 'scale') { c.dispose(); continue; } if (out.done_) throw new Error('같은 값을 두 번 씀'); out.done_ = true; for (let i = 0; i < out.getCount(); i++) { out.getElement(i, e); out.setElement(i, isR ? turnQ(e) : turnV(e).add(isRoot ? off : new V()).toArray()); } }
  const ibm = new Float32Array(joints.length * 16), rest = new Map(); joints.forEach((j, i) => { const w = new M4().fromArray(j.getWorldMatrix()); rest.set(j, w); w.clone().invert().toArray(ibm, i * 16); }); skin.setInverseBindMatrices(d.createAccessor().setType('MAT4').setArray(ibm).setBuffer(B)); skin.setSkeleton(root);
  // 뼈 이름: 모양으로 찾는다
  const at = n => new V().setFromMatrixPosition(rest.get(n)), name = {}, kids = n => n.listChildren().filter(c => joints.includes(c)), set = (n, k) => { n.setName(k); name[k] = n; };
  joints.forEach((j, i) => j.setName('b' + i)); set(root, 'hips');
  const deep = n => 1 + Math.max(0, ...kids(n).map(deep)), high = n => Math.max(at(n).y, ...kids(n).map(high)), byX = l => l.sort((a, b) => at(b).x - at(a).x), upper = kids(root).reduce((a, b) => (high(a) > high(b) ? a : b)); // 머리 쪽 가지
  let legs = kids(root).filter(n => n !== upper); while (legs.length === 1) legs = kids(legs[0]); legs = byX(legs.filter(n => deep(n) >= 3)); // 골반 뼈가 더 있는 뼈대도 있다
  let c = upper; const chain = [c]; while (kids(c).filter(n => deep(n) >= 2).length === 1) chain.push(c = kids(c).find(n => deep(n) >= 2)); set(c, 'chest'); chain.slice(0, -1).forEach((n, i) => set(n, 'spine' + (i || '')));
  const up = kids(c).filter(n => deep(n) >= 2), neck = up.reduce((a, b) => (high(a) > high(b) ? a : b)), arms = byX(up.filter(n => n !== neck)); set(neck, 'neck'); set(kids(neck)[0], 'head');
  if (legs.length !== 2 || arms.length !== 2) throw new Error(`${key}: 뼈대 모양이 다름 (다리 ${legs.length}, 팔 ${arms.length})`);
  [['L', 0], ['R', 1]].forEach(([k, i]) => { let n = legs[i]; for (const p of ['thigh', 'shin', 'foot', 'toe']) { if (n) set(n, p + '.' + k); n = n && kids(n)[0]; } n = arms[i]; const len = m => (kids(m).length ? 1 + len(kids(m)[0]) : 1); for (const p of len(n) > 3 ? ['shoulder', 'upper_arm', 'fore_arm', 'wrist'] : ['upper_arm', 'fore_arm', 'wrist']) { if (n) set(n, p + '.' + k); n = n && kids(n)[0]; } });
  // 우산이나 칼처럼 휘면 안 되는 물건: 선분 a-b에서 r 안쪽의 점을 뼈 하나에 통째로 붙인다 (tilt: 아래쪽 b를 축으로 앞으로 세우는 각도)
  for (const f of o.stiff || []) { const a = new V(...f.a), b = new V(...f.b), ab = b.clone().sub(a), L = ab.lengthSq(), bi = joints.indexOf(name[f.bone]), v = new V(), nn = new V(), X = new V(1, 0, 0), g = (f.tilt || 0) * Math.PI / 180;
    for (const m of R.listMeshes()) for (const p of m.listPrimitives()) { const P = p.getAttribute('POSITION'), N = p.getAttribute('NORMAL'), J = p.getAttribute('JOINTS_0'), W = p.getAttribute('WEIGHTS_0'); for (let i = 0; i < P.getCount(); i++) { v.fromArray(P.getElement(i, [])); const t = Math.max(0, Math.min(1, v.clone().sub(a).dot(ab) / L)); if (v.distanceTo(a.clone().addScaledVector(ab, t)) > f.r) continue; J.setElement(i, [bi, 0, 0, 0]); W.setElement(i, [1, 0, 0, 0]); if (g) { P.setElement(i, v.sub(b).applyAxisAngle(X, g).add(b).toArray()); N.setElement(i, nn.fromArray(N.getElement(i, [])).applyAxisAngle(X, g).toArray()); } } } }
  // 만든 동작의 바탕 자세 = idle 첫 순간
  const clip = Object.fromEntries(R.listAnimations().map(a => [a.getName().toLowerCase(), a])); for (const k in clip) clip[k].setName(k);
  const base = new Map(joints.map(j => [j, { t: new V(...j.getTranslation()), q: new Q(...j.getRotation()) }])); for (const ch of clip.idle.listChannels()) { const e = ch.getSampler().getOutput().getElement(0, []), b = base.get(ch.getTargetNode()); ch.getTargetPath() === 'rotation' ? b.q.fromArray(e) : b.t.fromArray(e); }
  const order = []; (function walk(n) { order.push(n); kids(n).forEach(walk); })(root); const wq = new Map(); for (const n of order) wq.set(n, (wq.get(n.getParentNode()) || new Q()).clone().multiply(base.get(n).q)); // idle 자세의 세계 회전
  const G = { hip: at(name['thigh.L']).y, thigh: at(name['thigh.L']).y - at(name['shin.L']).y };
  for (const k of o.drop || []) if (clip[k]) { clip[k].listChannels().forEach(c => c.dispose()); clip[k].listSamplers().forEach(c => c.dispose()); clip[k].dispose(); }
  const DEG = Math.PI / 180, used = ['attack', 'hit', 'talk', 'work', 'sit', 'wind_down'].filter(k => !o.drop?.includes(k));
  for (const k of used) {
    const [dur, f] = CLIPS[k], N = Math.round(dur * 24) + 1, times = d.createAccessor().setType('SCALAR').setArray(Float32Array.from({ length: N }, (_, i) => i / (N - 1) * dur)).setBuffer(B), an = d.createAnimation(k), rows = new Map(order.map(n => [n, new Float32Array(N * 4)])), tr = new Float32Array(N * 3);
    for (let i = 0; i < N; i++) { const pose = f(i / (N - 1), H, G), D = new Map(); for (const n of order) { const p = pose[n.getName()], pd = D.get(n.getParentNode()) || new Q(), own = p ? new Q().setFromEuler(new Euler(p[0] * DEG, (p[1] || 0) * DEG, (p[2] || 0) * DEG)) : new Q(), dn = pd.clone().multiply(own), pw = pd.clone().multiply(wq.get(n.getParentNode()) || new Q()); D.set(n, dn); pw.invert().multiply(dn).multiply(wq.get(n)).toArray(rows.get(n), i * 4); } const h = pose.hips || [], b = base.get(root).t; tr.set([b.x + (h[3] || 0), b.y + (h[4] || 0), b.z + (h[5] || 0)], i * 3); }
    const put = (n, pathName, type, arr) => { const sm = d.createAnimationSampler().setInput(times).setOutput(d.createAccessor().setType(type).setArray(arr).setBuffer(B)).setInterpolation('LINEAR'); an.addSampler(sm).addChannel(d.createAnimationChannel().setTargetNode(n).setTargetPath(pathName).setSampler(sm)); };
    for (const [n, a] of rows) put(n, 'rotation', 'VEC4', a); put(root, 'translation', 'VEC3', tr);
  }
  // 받은 동작에 빠진 뼈는 idle 자세로 채운다 (동작이 섞일 때 튀지 않게)
  // 물건을 쥐는 자리: 팔을 내렸을 때 게임의 옛 handR 뼈와 같은 방향
  const wr = name['wrist.R'], el = name['fore_arm.R'], dirW = at(wr).sub(at(el)).normalize(), grip = d.createNode('handR').setTranslation(dirW.multiplyScalar(0.05 * H).toArray()).setRotation(wq.get(wr).clone().invert().toArray()); wr.addChild(grip);
  for (const m of R.listMaterials()) { if (mode === 'lite') m.setNormalTexture(null); m.setMetallicRoughnessTexture(null).setOcclusionTexture(null).setMetallicFactor(0).setRoughnessFactor(0.85); if (o.boost) m.setExtras({ boost: o.boost }); }
  const sc = R.listScenes()[0]; if (!sc.listChildren().includes(root)) sc.addChild(root); for (const n of sc.listChildren()) if (n !== root && !n.getMesh()) n.dispose();
}

// 긴 막대는 팔이 어떻게 움직여도 곧게 서 있게, 동작마다 손의 회전을 되돌리는 키를 넣는다. 손이 낮아지면 끝이 바닥에 닿게 밀어 올린다.
const upright = (d, hand, box, low, y) => {
  const line = []; for (let n = hand; n; n = n.getParentNode()) line.unshift(n); const buf = d.getRoot().listBuffers()[0];
  for (const an of d.getRoot().listAnimations()) {
    const ch = {}; let end = 0; for (const c of an.listChannels()) { const i = line.indexOf(c.getTargetNode()); if (i < 0) continue; const s = c.getSampler(), t = s.getInput(); ch[i + c.getTargetPath()] = s; end = Math.max(end, t.getElement(t.getCount() - 1, [])[0]); }
    const val = (i, p, t, base) => { const s = ch[i + p]; if (!s) return base; const I = s.getInput(), O = s.getOutput(), n = I.getCount(); let k = 0; while (k < n - 2 && I.getScalar(k + 1) <= t) k++; const a = O.getElement(k, []), b = O.getElement(Math.min(n - 1, k + 1), []), t0 = I.getScalar(k), t1 = I.getScalar(Math.min(n - 1, k + 1)), f = t1 > t0 ? Math.min(1, Math.max(0, (t - t0) / (t1 - t0))) : 0; return p === 'rotation' ? new Q(...a).slerp(new Q(...b), f).toArray() : a.map((v, j) => v + (b[j] - v) * f); };
    const N = Math.max(2, Math.ceil(end * 24) + 1), T = [], RO = [], TR = [];
    for (let j = 0; j < N; j++) { const t = end * j / (N - 1), m = new M4(); line.forEach((n, i) => m.multiply(new M4().compose(new V(...val(i, 'translation', t, n.getTranslation())), new Q(...val(i, 'rotation', t, n.getRotation())), new V(...n.getScale())))); const pos = new V(), q = new Q(), sc = new V(); m.decompose(pos, q, sc); q.invert(); T.push(t); RO.push(...q.toArray()); TR.push(...new V(0, Math.max(y, -low - pos.y), 0).applyQuaternion(q).toArray()); }
    const acc = (type, a) => d.createAccessor().setType(type).setArray(new Float32Array(a)).setBuffer(buf), I = acc('SCALAR', T); for (const [p, type, a] of [['rotation', 'VEC4', RO], ['translation', 'VEC3', TR]]) { const s = d.createAnimationSampler().setInput(I).setOutput(acc(type, a)).setInterpolation('LINEAR'); an.addSampler(s).addChannel(d.createAnimationChannel().setTargetNode(box).setTargetPath(p).setSampler(s)); }
  }
};
// 물건 GLB(원점이 쥐는 자리, 위가 +Y)를 오른손에 붙인다. rest면 끝이 바닥에 닿게 위아래로 옮긴다. 물건 재질은 이름만 남겨 게임이 같은 이름의 그림을 붙인다.
const hold = async (d, o, mode) => {
  const R = d.getRoot(), sc = R.listScenes()[0], had = new Set(R.listScenes()), p = await io.read(path.join(src, '..', 'props', o.hold.file + '.glb')); for (const m of p.getRoot().listMaterials()) { const t = m.getBaseColorTexture(); if (t && mode === 'lite') { const { channels: c } = await sharp(t.getImage()).stats(), f = m.getBaseColorFactor(); m.setBaseColorFactor([...[0, 1, 2].map(i => f[i] * (c[i].mean / 255) ** 2.2), 1]); } m.setBaseColorTexture(null).setNormalTexture(null).setMetallicRoughnessTexture(null).setOcclusionTexture(null).setEmissiveTexture(null); }
  mergeDocuments(d, p); const extra = R.listScenes().find(x => !had.has(x)), hand = R.listNodes().find(n => n.getName() === 'handR'), box = d.createNode('held').setRotation(new Q().setFromEuler(new Euler(...(o.hold.turn || [0, 0, 0]).map(v => v * Math.PI / 180))).toArray()); let low = 0;
  for (const n of extra.listChildren()) { extra.removeChild(n); box.addChild(n); n.traverse(x => { for (const q of x.getMesh()?.listPrimitives() || []) { low = Math.min(low, q.getAttribute('POSITION').getMin([])[1] + x.getTranslation()[1]); if (mode === 'lite' && q.getIndices()) simplifyPrimitive(q, { simplifier: MeshoptSimplifier, ratio: 0.4, error: 0.01 }); } }); } extra.dispose();
  const y = o.hold.rest ? -low - hand.getWorldTranslation()[1] : 0; box.setTranslation([0, y, 0]); console.log('  든 것', o.hold.file, '손 높이', hand.getWorldTranslation()[1].toFixed(2), '옮김', y.toFixed(2)); hand.addChild(box); if (o.hold.rest) upright(d, hand, box, low, y); R.setDefaultScene(sc); await d.transform(unpartition());
};

await Promise.all((only.length ? only : Object.keys(table)).flatMap(key => Object.keys(SETS).map(async mode => {
  const o = table[key], f = path.join(src, (o.base || key) + '.glb'); if (!fs.existsSync(f)) { if (mode === 'hi') console.log('없음', key); return; }
  const d = await io.read(f), q = SETS[mode]; d.setLogger(new Logger(Logger.Verbosity.SILENT)); build(d, key, o, mode);
  const art = path.join(src, (o.base || key) + '.png'); if (o.face !== false && fs.existsSync(art)) { const hd = d.getRoot().listNodes().find(n => n.getName() === 'head').getWorldTranslation()[1], r = await paintFace(d, art, hd, o.h, { size: Math.max(0.3, (o.h - hd) / o.h * 1.35), below: 0.02, half: Math.max(0.12, (o.h - hd) / o.h * 0.55), ...o.face }); if (mode === 'hi') { console.log('  얼굴', r.corr, r.scale, r.tris); if (process.env.DEBUG_FACE) fs.writeFileSync(path.join(process.env.DEBUG_FACE, key + '_face.png'), r.png); } }
  const count = () => d.getRoot().listMeshes().flatMap(m => m.listPrimitives()).reduce((a, p) => a + p.getIndices().getCount() / 3, 0), before = count();
  await d.transform(prune({ keepLeaves: true, keepExtras: true })); for (const t of d.getRoot().listTextures()) { const w = t.getName() === 'face' ? q.face : q.tex, nm = d.getRoot().listMaterials().some(m => m.getNormalTexture() === t); t.setImage(new Uint8Array(await sharp(nm ? t.getImage() : await lift(t.getImage(), o.lift ?? q.lift, o.tint)).resize(w, w, { fit: 'inside', withoutEnlargement: true }).jpeg({ quality: q.q, mozjpeg: true }).toBuffer())).setMimeType('image/jpeg'); }
  await d.transform(dedup(), resample(), weld());
  for (const m of d.getRoot().listMeshes()) for (const p of m.listPrimitives()) { const n = p.getIndices().getCount() / 3, f = p.getMaterial().getName() === 'face', nf = f ? n : m.listPrimitives().reduce((a, x) => a + (x.getMaterial().getName() === 'face' ? x.getIndices().getCount() / 3 : 0), 0); if (!f) simplifyPrimitive(p, { simplifier: MeshoptSimplifier, ratio: Math.min(1, (q.tris - nf) / n), error: mode === 'hi' ? 0.004 : 0.012, lockBorder: true }); }
  if (o.hold) await hold(d, o, mode); // 손에 든 물건
  await d.transform( quantize({ pattern: /^(NORMAL|TEXCOORD|JOINTS|WEIGHTS)/, quantizeNormal: 8, quantizeTexcoord: 12, quantizeWeight: 8 }), prune({ keepLeaves: true, keepExtras: true }));
  const out = path.join(dst, mode, key + '.glb'); fs.mkdirSync(path.dirname(out), { recursive: true }); await io.write(out, d); console.log(mode, key, before, '→', count(), (fs.statSync(out).size / 1024 | 0) + 'KB');
})));
