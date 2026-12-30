// 시작점: 그리기 준비, 시점, 매 프레임 흐름
import * as THREE from 'three';
import { buildTiles, tileColors } from './render/textures.js';
import { shared, loadSurfaces } from './render/materials.js';
import { Terrain } from './render/terrain.js';
import { buildIcons, itemMesh } from './render/icons.js';
import { MachineView, ItemView, Particles, Sky, FootShadows, Puppet, Extras, loadModels, heldModel, freeTextures } from './render/view.js';
import { MACHINE_MODELS, MODEL_FILES, FIRST_MODELS, orient, C as COL, Build } from './render/models.js';
import { Game, readSave, clearSave } from './game/game.js';
import { MACHINES } from './data/machines.js';
import { BLOCKS } from './data/blocks.js';
import { ITEMS } from './data/items.js';
import { UI } from './ui/ui.js';
import { Input } from './ui/input.js';
import { startAudio, setVolume, vol } from './ui/audio.js';
import { hits } from './game/physics.js';

const $ = id => document.getElementById(id), cv = $('view'), input = new Input(cv), mobile = input.touch;
const settings = { view: mobile ? 4 : 6, sens: 1, sfx: 0.7, music: 0.45, shadow: true, third: false, fine: true, look: 1 };
try { const old = JSON.parse(localStorage.getItem('gears.settings') || '{}'); if (mobile && !old.look) { delete old.shadow; delete old.fine; } /* 폰의 예전 기본값(그림자, 정교한 모델 꺼짐)은 버린다 */ Object.assign(settings, old); } catch { /* 기본값 사용 */ }
const keep = () => { try { localStorage.setItem('gears.settings', JSON.stringify(settings)); } catch { /* 무시 */ } };
const progress = r => { $('load').firstElementChild.style.width = `${r * 100}%`; }, tick = () => new Promise(r => setTimeout(r, 0));

let renderer;
try { renderer = new THREE.WebGLRenderer({ canvas: cv, antialias: true, powerPreference: 'high-performance' }); } catch { $('load').outerHTML = '<p>이 브라우저에서는 3D 화면(WebGL)을 켤 수 없습니다. 크롬이나 사파리 최신 버전에서 열어 주세요.</p>'; throw new Error('WebGL을 쓸 수 없음'); }
renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = 1.05; renderer.shadowMap.enabled = settings.shadow; renderer.shadowMap.type = THREE.PCFShadowMap; renderer.autoClear = false; renderer.info.autoReset = false;
const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(75, 1, 0.08, 900), hand = new THREE.Scene(), handCam = new THREE.PerspectiveCamera(60, 1, 0.01, 10);
const hemi2 = new THREE.HemisphereLight('#fff', '#8a7a6a', 2), sun2 = new THREE.DirectionalLight('#fff4e0', 2.2); sun2.position.set(-1, 2, 2); hand.add(hemi2, sun2);
let scale = mobile ? Math.min(1.5, devicePixelRatio) : Math.min(2, devicePixelRatio);
const resize = () => { const w = innerWidth, h = innerHeight; renderer.setPixelRatio(scale); renderer.setSize(w, h, false); camera.aspect = handCam.aspect = w / h; camera.fov = w < h ? 86 : 74;  camera.updateProjectionMatrix(); handCam.updateProjectionMatrix(); }; addEventListener('resize', resize); resize();

// ---- 준비
progress(0.05); await tick();
const relief = settings.fine ? (mobile ? 'bump' : 'full') : false; { const t = await buildTiles(Math.min(mobile ? 1 : 8, renderer.capabilities.getMaxAnisotropy()), relief, !settings.fine); shared.uTiles.value = t.color; shared.uRelief.value = t.relief; } if (settings.fine) await loadSurfaces(renderer); const kept = readSave(), set = settings.fine ? 'hi' : 'lite', early = !kept || (kept.region || 'mul') === 'mul'; await loadModels(set, r => progress(0.05 + r * 0.12), early ? FIRST_MODELS : MODEL_FILES); progress(0.17); await tick(); buildIcons(renderer); progress(0.25); await tick();
const sky = new Sky(scene, settings.shadow, mobile), feet = new FootShadows(scene), particles = new Particles(scene), save = kept, game = new Game({ scene, sky, particles }); game.settings = settings;
const pal = {}; game.palette = b => pal[b.key] ??= tileColors(b.tiles.side);
game.start(save, r => progress(0.25 + r * 0.3)); progress(0.6); await tick();
const terrain = new Terrain(scene, game.world, { relief, lush: !settings.fine ? 0.3 : mobile ? 0.45 : 1 }), machines = new MachineView(scene, game.world), items = new ItemView(scene), body = new Puppet(scene, 'player'), extras = new Extras(scene); terrain.radius = settings.view;
for (let left = 1, i = 0; left > 0 && i < 60; i++) { left = terrain.update(game.player.x, game.player.z, 40); progress(Math.min(0.99, 0.62 + i * 0.02)); await tick(); }

// 뒤 막의 모델은 노는 동안 하나씩 받는다. 다른 지역으로 떠나기 전에는 다 받을 때까지 기다린다
let lateDone = 1; const late = early ? (lateDone = 0, loadModels(set, r => { lateDone = r; }, MODEL_FILES.filter(k => !FIRST_MODELS.includes(k)), k => { if (MACHINE_MODELS[k]) { machines.renew(k); if (ITEMS[k]) buildIcons(renderer, [k]); } }).then(() => game.emit('inv', {}))).catch(e => console.warn(e)) : null;
// ---- 화면 상태
let playing = false, busy = false;
const ui = new UI({
  settings, go: (to, name) => go(to, name), input: () => input, touch: () => input.touch, select: i => { game.inv.sel = i; game.rot = 0; game.emit('inv', {}); }, action: a => act(a),
  busy: b => { busy = b; document.body.classList.toggle('busy', b); input.active = playing && !b; if (b) document.exitPointerLock?.(); else if (playing) input.lock(); },
}); ui.attach(game); setVol();
// 다른 지역으로 가기: 화면을 가리고 새 땅을 만든다
const fill = async bar => { for (let left = 1, i = 0; left > 0 && i < 60; i++) { left = terrain.update(game.player.x, game.player.z, 40); bar(0.6 + Math.min(0.4, i * 0.03)); await tick(); } };
let going = false;
async function go(to, name) {
  if (going) return; going = true; ui.close(); playing = false; input.active = false; const el = $('trip'), bar = r => { el.querySelector('i').style.width = `${r * 100}%`; }; el.querySelector('b').textContent = name; el.hidden = false; bar(0.05); await new Promise(r => setTimeout(r, 60));
  try { if (lateDone < 1) { const t = setInterval(() => bar(0.04 + lateDone * 0.4), 200); await loadModels.rush?.(); await late; clearInterval(t); } game.travel(to, r => bar(0.05 + r * 0.5)); terrain.swap(game.world); machines.swap(game.world); freeTextures(); ui.drawMapBase(); smoothY = game.player.y; await fill(bar); } finally { el.hidden = true; going = false; playing = true; input.active = !busy; if (!busy) input.lock(); }
}
function setVol() { vol.sfx = settings.sfx; vol.music = settings.music; setVolume(); input.sens = settings.sens; }
$('panel').addEventListener('input', e => { const k = e.target.dataset.set; if (!k) return; settings[k] = e.target.type === 'checkbox' ? e.target.checked : +e.target.value; keep(); setVol(); terrain.radius = settings.view; if (k === 'shadow') { renderer.shadowMap.enabled = settings.shadow; sky.setShadows(settings.shadow); scene.traverse(o => { if (o.material) o.material.needsUpdate = true; }); } });
function act(a, x) {
  if (a === 'wake') { startAudio(); return; } if (a === 'touchmode') { $('touch').hidden = !playing; return; } if (!playing) return;
  if (a === 'next') { if (ui.dlg) { input.keys.Space = false; ui.advance(); } return; } if (a === 'nolock') { ui.toast('마우스를 잠글 수 없는 화면이라, 움직이는 대로 둘러봅니다'); return; }
  if (a === 'unlock') { if (!ui.busy && !document.hidden) ui.show('menu'); return; }
  if (a === 'esc') { if (ui.dlg) return; if (ui.open) ui.close(); else if (!input.locked) ui.show('menu'); return; } if (ui.dlg) return;
  const tab = { bag: 'craft', stats: 'stats', journal: 'journal' }[a]; if (tab) { if (ui.open === 'bag' && (a === 'bag' || ui.tab === tab)) ui.close(); else if (!ui.open || ui.open === 'bag') { ui.tab = tab; ui.show('bag'); } else ui.close(); return; }
  if (a === 'menu') { ui.open === 'menu' ? ui.close() : ui.show('menu'); return; } if (ui.busy) return;
  if (a === 'cam') { settings.third = !settings.third; keep(); game.bark('3인칭전환', 600); } else if (a === 'dash') game.player.roll(input); else if (a === 'rot') { game.rot = (game.rot + 1) % 12; } else if (a === 'drop') game.dropHeld(); else if (a === 'ring') game.ring(); else if (a === 'slot' || a === 'wheel') { game.inv.sel = a === 'slot' ? x : (game.inv.sel + x + 9) % 9; game.rot = 0; game.emit('inv', {}); }
}
input.on = act;

// ---- 손에 든 물건
const armGeo = new Build().box(0, 0, 0, 0.12, 0.6, 0.12, '#3f7f7c').box(0, 0.35, 0, 0.115, 0.13, 0.115, '#8a5a34').geo(), armMat = new THREE.MeshLambertMaterial({ vertexColors: true }), arm = new THREE.Mesh(armGeo, armMat), view = new THREE.Group(), grip = new THREE.Group(); hand.add(view); view.add(arm, grip); arm.position.set(0.06, -0.3, 0.12); arm.rotation.set(-0.9, 0, 0.15); let heldKey, sway = { x: 0, y: 0 };
const fist = heldModel('hand'); if (fist) { view.remove(arm); fist.rotation.set(0.42, 0.42, 0); fist.scale.setScalar(1.15); fist.visible = false; view.add(fist); }
const heldMats = () => { const l = []; view.traverse(o => { if (o.isMesh && o.material.envMapIntensity !== undefined) l.push(o.material); }); return l; };
// 칼자국: 휘두른 길을 따라 밝아졌다 사라지는 초승달. [손목 비틀기 x, y, z, 손이 가는 쪽 x, y, 칼자국 기울기]
const SLASH = [[-0.55, 0.95, 0.75, -0.42, 0.02, -0.5], [-0.5, -0.35, -0.95, -0.5, 0.1, 0.42], [-1.3, 0.1, 0.12, -0.2, -0.06, 1.35]], trail = new THREE.Mesh(new THREE.RingGeometry(0.5, 0.92, 40, 1, -1.25, 2.5), new THREE.ShaderMaterial({ transparent: true, depthTest: false, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { t: { value: 0 }, col: { value: new THREE.Color('#ffe6b0') }, k: { value: 1 } }, vertexShader: 'varying vec2 p; void main(){ p = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }', fragmentShader: 'uniform float t, k; uniform vec3 col; varying vec2 p; void main(){ float r = (length(p) - 0.5) / 0.42, a = (atan(p.y, p.x) + 1.25) / 2.5, d = t * 1.6 - a; float v = smoothstep(0.0, 0.1, d) * smoothstep(0.7, 0.05, d) * smoothstep(0.35 + d * 0.8, 0.95, r) * smoothstep(1.0, 0.95, r); v *= smoothstep(0.0, 0.2, a) * smoothstep(1.0, 0.75, a) * (1.0 - smoothstep(0.6, 1.0, t)); gl_FragColor = vec4(col * v * k, v); }' })); trail.visible = false; hand.add(trail);
const bodyGrip = new THREE.Group(); bodyGrip.position.set(0, -0.55, 0.08); const handR = body.model?.getObjectByName('handR'); if (handR) { bodyGrip.position.set(0, 0.06, 0); bodyGrip.rotation.set(Math.PI / 2, 0, 0); handR.add(bodyGrip); } else body.parts.armR?.add(bodyGrip);
function hold(k) {
  if (k === heldKey) return; heldKey = k; grip.clear(); bodyGrip.clear(); if (fist) fist.visible = false; if (!k) return; const it = ITEMS[k], real = heldModel(k);
  if (real) { const b = heldModel(k), t = it.gun ? [0, 1.45, 0] : it.key === 'wrench' ? [-0.35, 0.35, 0.12] : it.sword ? [-0.5, 0.5, 0.32] : [-0.3, 0.7, 0.12]; real.rotation.set(...t); real.scale.setScalar(it.tool ? 0.85 : 1.15); grip.add(real); bodyGrip.add(b); if (it.gun) b.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(new THREE.Vector3(0, 1, 0), new THREE.Vector3(0, 0, -1), new THREE.Vector3(-1, 0, 0))); else b.rotation.set(-0.75, -Math.PI / 2, 0); if (fist) fist.visible = true; return; }
  const a = itemMesh(k), b = itemMesh(k); grip.add(a); bodyGrip.add(b); if (fist) { fist.visible = true; }
  if (a.userData.block) { a.scale.multiplyScalar(0.16); a.position.set(-0.03, 0.09, -0.08); a.rotation.set(0.1, 0.7, 0); b.scale.multiplyScalar(0.3); b.position.set(0, 0, 0.2); }
  else { const tool = it.tool || it.sword || it.key === 'wrench'; a.scale.setScalar(tool ? 0.44 : 0.28); if (tool) { a.position.set(0, 0.12, -0.12); a.rotation.set(-0.15, -1.15, 0.25); } else if (it.gun) { a.scale.setScalar(0.5); a.position.set(-0.02, 0.1, -0.2); a.rotation.set(0, 1.45, 0); } else { if (fist) a.scale.setScalar(0.2); a.position.set(-0.03, 0.09, -0.06); a.rotation.set(-0.12, -0.45, 0.06); } b.scale.setScalar(tool ? 0.95 : it.gun ? 0.7 : 0.4); b.rotation.set(it.gun ? 0 : 0.9, -Math.PI / 2, 0); b.position.set(0, it.gun ? 0 : 0.05, tool ? 0.35 : 0.15); }
}
// ---- 놓을 자리 미리보기
const wire = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(1.004, 1.004, 1.004)), new THREE.LineBasicMaterial({ color: '#10201f', transparent: true, opacity: 0.75 })), ghost = new THREE.Group(), gMat = new THREE.MeshBasicMaterial({ transparent: true, opacity: 0.42, depthWrite: false }), arrow = new THREE.Mesh(new Build().box(0.25, 0, 0, 0.9, 0.06, 0.12, '#fff').box(0.62, 0, 0.12, 0.42, 0.06, 0.12, '#fff', 0, 0.78).box(0.62, 0, -0.12, 0.42, 0.06, 0.12, '#fff', 0, -0.78).geo(), new THREE.MeshBasicMaterial({ color: '#ffe14a', depthTest: false, transparent: true })); arrow.renderOrder = 20; scene.add(wire, ghost, arrow); let gk;
function preview() {
  const { hit, who } = game.target(5), it = game.inv.item; wire.visible = !!hit && !who; if (hit) { const cross = BLOCKS[hit.id].kind === 'cross'; wire.position.set(hit.x + 0.5, hit.y + 0.5, hit.z + 0.5); wire.scale.setScalar(cross ? 0.85 : 1); } ghost.visible = arrow.visible = false; if (!hit || who || !it?.machine) return; const s = game.plan(hit, it); if (!s) return;
  if (gk !== it.machine) { gk = it.machine; ghost.clear(); for (const p of MACHINE_MODELS[gk]) { const m = new THREE.Mesh(p.geo ??= p.g.geo(), gMat); m.matrixAutoUpdate = false; p.a?.({ angle: 0, rpm: 0, x: 0, y: 0, z: 0, burn: 0, aim: 0 }, 0, m.matrix); ghost.add(m); } }
  const e = { type: gk, x: s.x, y: s.y, z: s.z, d: s.d, axis: s.d >> 1 }; ghost.matrixAutoUpdate = false; orient(e, ghost.matrix); gMat.color.set(s.ok ? '#9ff0dc' : '#ff6a5a'); ghost.visible = true; if (MACHINES[gk].place === 'face' && !MACHINES[gk].flat) { arrow.visible = true; arrow.matrixAutoUpdate = false; orient(e, arrow.matrix); arrow.matrix.elements[13] += 0.65; }
}

// ---- 퀘스트가 권하는 자리: 빛나는 윤곽
const guide = new THREE.Group(), guideMat = new THREE.MeshBasicMaterial({ color: '#ffe14a', transparent: true, opacity: 0.3, depthWrite: false }); scene.add(guide); let guideKey = '';
function guides(t) {
  const list = game.guides, key = list.join('|'); guideMat.opacity = 0.24 + Math.sin(t * 4) * 0.1; if (key === guideKey) return; guideKey = key; guide.clear();
  for (const [type, x, y, z, d] of list) { const o = new THREE.Group(); o.matrixAutoUpdate = false; orient({ type, x, y, z, d, axis: d >> 1 }, o.matrix); for (const p of MACHINE_MODELS[type]) { const m = new THREE.Mesh(p.geo ??= p.g.geo(), guideMat); m.matrixAutoUpdate = false; p.a?.({ angle: 0, rpm: 0, x, y, z, burn: 0, aim: 0 }, 0, m.matrix); o.add(m); } guide.add(o); }
}
// ---- 시점
const head = new THREE.Vector3(), dir = new THREE.Vector3(), right = new THREE.Vector3(), v3 = new THREE.Vector3(); let smoothY = game.player.y;
function placeCamera(dt) {
  const p = game.player, cp = Math.cos(p.pitch); dir.set(Math.sin(p.yaw) * cp, Math.sin(p.pitch), Math.cos(p.yaw) * cp); right.set(-Math.cos(p.yaw), 0, Math.sin(p.yaw)); smoothY += (p.y - smoothY) * (Math.abs(p.y - smoothY) > 1.4 ? 1 : Math.min(1, dt * 16)); head.set(p.x, smoothY + (input.sneak ? 1.42 : p.eye), p.z); let back = 0;
  if (settings.third) { head.addScaledVector(right, hits(game.world, p.x + right.x * 0.5, p.y + 1.2, p.z + right.z * 0.5, 0.12, 0.3) ? 0 : 0.45); back = 4; const h = game.world.raycast(head, { x: -dir.x || 1e-6, y: -dir.y || 1e-6, z: -dir.z || 1e-6 }, 4.3, id => id && BLOCKS[id].solid); if (h) back = Math.max(0.3, h.t - 0.3); camera.position.copy(head).addScaledVector(dir, -back); if (game.world.raycast(camera.position, dir, 0.01, id => BLOCKS[id].solid)) camera.position.y += 0.2; }
  else { const w = p.ground ? Math.sin(p.bob * 3) * 0.035 * Math.min(1, Math.hypot(p.vx, p.vz) / 4) : 0; camera.position.copy(head); camera.position.y += w; }
  if (p.dead) camera.position.y -= Math.min(1.1, p.dead * 1.4); if (game.shake > 0) camera.position.add(v3.set(Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5).multiplyScalar(game.shake * 0.25)); camera.lookAt(v3.copy(camera.position).add(dir)); game.ray = { o: { x: head.x, y: head.y, z: head.z }, v: { x: dir.x, y: dir.y, z: dir.z } };
}
const demo = { a: 2.2 };
function frame(dt) {
  if (playing && game.stop > 0) { game.stop -= dt; dt *= 0.06; } else if (playing && game.slow > 0) { game.slow -= dt; dt *= 0.35; }
  shared.uTime.value += dt; const p = game.player; input.poll();
  if (playing) {
    if (input.active && !p.dead) { const s = 0.0022 * input.sens; p.yaw -= input.dx * s; p.pitch = Math.max(-1.55, Math.min(1.55, p.pitch - input.dy * s)); }
    if (!busy || ui.open === 'machine' || p.dead) { placeCamera(0); game.update(dt, input); } input.clear(); placeCamera(dt); hold(game.inv.held?.k);
    preview(); guides(shared.uTime.value); body.root.visible = settings.third || p.dead > 0; if (body.root.visible) body.pose(dt, game.world, { x: p.x, y: smoothY, z: p.z, yaw: p.yaw, speed: Math.hypot(p.vx, p.vz), attack: game.swing > 0 ? 1 - game.swing : 0, pitch: p.pitch, dead: p.dead, air: !p.ground, flash: p.flash * 0.5 });
  } else { demo.a += dt * 0.03; game.factory.update(dt); const mul = game.region === 'mul', V = game.places.village, cx = mul || game.region === 'baram' ? 112 : V.x, cz = mul ? 96 : game.region === 'baram' ? 98 : V.z, cy = mul ? 25 : V.y + 3; camera.position.set(cx + Math.sin(demo.a) * 26, cy + 11, cz + Math.cos(demo.a) * 26); camera.lookAt(cx - 3, cy, cz); body.root.visible = false; wire.visible = ghost.visible = arrow.visible = false; for (const n of [...game.mobs.npcs, game.mobs.pal]) n.p.pose(dt, game.world, { ...n, speed: 0 }); }
  extras.update(game, shared.uTime.value, settings.third, dt);
  const c = camera.position, far = terrain.radius * 16; terrain.update(c.x, c.z, mobile ? 5 : 7); machines.update(dt, shared.uTime.value, c.x, c.z, far); items.update(game.world, game.drops, camera, shared.uTime.value, sky.day, 40); feet.update(game, !renderer.shadowMap.enabled, sky.day, settings.third); particles.day = sky.day; particles.update(dt, c);
  const under = BLOCKS[game.world.get(Math.floor(c.x), Math.floor(c.y + 0.12), Math.floor(c.z))].kind === 'water'; sky.update(game.clock, c, far, under);
  renderer.clear(); renderer.info.reset(); renderer.render(scene, camera);
  if (playing && !settings.third && !p.dead) {
    const l = game.world.lightAt(p.x, p.y + 1.4, p.z), li = Math.max((l >> 4) / 15 * sky.day, (l & 15) / 15 * 0.9, 0.08); hemi2.intensity = 2.1 * li; sun2.intensity = 2.2 * li; for (const m of heldMats()) m.envMapIntensity = 0.55 * li; const s = game.swing > 0 ? Math.sin((1 - game.swing) * Math.PI) : 0, b = Math.sin(p.bob * 3) * 0.012, tall = innerWidth < innerHeight, x = tall ? 0.13 : 0.42, up = tall && input.touch ? 0.13 : 0; view.scale.setScalar(tall ? 0.72 : 1); sway.x += (-input.dx * 0.0004 - sway.x) * 0.1; const sword = game.inv.item?.sword, W = sword ? SLASH[game.combo % 3] : null, q = tall ? 0.42 : 1; if (W) { view.position.set(x + W[3] * s * q, -0.36 + up + Math.abs(b) + W[4] * s, -0.72 - s * 0.14); view.rotation.set(W[0] * s, W[1] * s, W[2] * s); } else { view.position.set(x - s * 0.16, -0.36 + up + Math.abs(b) - s * 0.02, -0.72 - s * 0.12); view.rotation.set(-s * 0.95, s * 0.35, 0); }
    trail.visible = !!W && game.swing > 0; if (trail.visible) { const big = game.combo === 2, m = trail.material.uniforms; const c = game.combo % 3; trail.position.set(big ? (tall ? -0.24 : -0.38) : 0.04, -0.46 + up + (big ? 0.36 : 0), -1.05); trail.scale.set(big ? 0.5 : 1, big ? -0.78 : c ? -0.62 : 0.62, 1).multiplyScalar(tall ? 0.6 : 1); trail.rotation.set(0, 0, big ? 0.12 : c ? 1.25 : 1.9); m.t.value = 1 - game.swing; m.k.value = (big ? 1.2 : 0.85) * Math.max(0.35, li); m.col.value.set(p.edge > 0 || big ? '#ffc46a' : '#e8f0ff'); } renderer.clearDepth(); renderer.render(hand, handCam);
  }
  if (playing) ui.frame(dt, camera, v3);
}
// 느리면 그림자, 해상도, 보이는 거리 순서로 스스로 낮춘다 (저장된 설정은 그대로 둔다)
// 폰은 해상도를 먼저 조금 낮추고 그림자를 지킨다. 그림자가 꺼지면 발밑의 둥근 그림자(FootShadows)가 대신한다
function lighter() {
  if (mobile && scale > 1.05) { scale = Math.max(1, scale * 0.85); resize(); fps = 45; return; }
  if (renderer.shadowMap.enabled) { renderer.shadowMap.enabled = false; sky.setShadows(false); scene.traverse(o => { if (o.material) o.material.needsUpdate = true; }); }
  else if (scale > 0.8) { scale = Math.max(0.75, scale * 0.8); resize(); } else if (terrain.radius > 3) terrain.radius--; else return; fps = 45;
}
let last = performance.now(), slow = 0, fps = 60; const loop = now => { requestAnimationFrame(loop); const raw = (now - last) / 1000; last = now; const dt = Math.min(0.05, raw); if (document.hidden) return; fps += (1 / Math.max(raw, 0.001) - fps) * 0.05; if (playing && raw < 0.3 && fps < 36) { slow += raw; if (slow > 3) { slow = 0; lighter(); } } else slow = 0; frame(dt); }; requestAnimationFrame(loop);
// 폰의 그래픽 메모리가 모자라 화면이 꺼지면 가벼운 모델로 바꿔 다시 연다
cv.addEventListener('webglcontextlost', e => { if (!mobile || !settings.fine || document.hidden) return; e.preventDefault(); settings.fine = false; keep(); if (playing) game.save(); location.reload(); });
addEventListener('visibilitychange', () => { if (document.hidden && playing) game.save(); }); addEventListener('pagehide', () => { if (playing) game.save(); });

// ---- 첫 화면
progress(1); $('load').hidden = true; $('starts').hidden = false; $('starts').innerHTML = `${save ? '<button class="go" data-s="go">이어하기</button><button data-s="new">새로 시작</button>' : '<button class="go" data-s="go">시작하기</button>'}<p>${input.touch ? '가로 화면이 더 편합니다. 이어폰을 권합니다.' : '키보드와 마우스로 합니다. 이어폰을 권합니다.'}</p>${save?.flags?.endD && !save.flags.healed ? '<p class="vacant">아직 빈자리가 있습니다.</p>' : ''}`;
$('starts').addEventListener('click', e => { const s = e.target.dataset.s; if (!s) return; if (s === 'new') { clearSave(); location.reload(); return; } startAudio(); playing = true; $('title').hidden = true; $('hud').hidden = false; $('touch').hidden = !input.touch; input.active = true; input.lock(); if (!save) game.say([['', '세상의 하늘에는 덮개가 있다. 거대한 태엽이 덮개를 열면 낮, 닫으면 밤이 된다.', 'skylid'], ['', '그 태엽이, 풀리고 있다.', 'unwind'], ['', '떠돌이 수선공 이음. 스승이 남긴 맞춤쇠 하나를 들고, 편지 한 통에 불려 강가 마을 물레골에 닿았다.', 'arrive']]); });
window.__g = { game, machines, go, ui, input, settings, camera, terrain, renderer, scene, THREE, frame, get fps() { return fps; } };
