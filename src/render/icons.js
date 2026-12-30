// 아이템 아이콘: 작은 3D 모양(shapes.js), 손 도구, 블록, 기계 모델을 찍어서 만든다.
import * as THREE from 'three';
import { ITEMS } from '../data/items.js';
import { BLOCKS } from '../data/blocks.js';
import { TILE, TILE_CANVAS } from './textures.js';
import { itemShape } from './shapes.js';
import { heldModel } from './view.js';
import { MACHINE_MODELS } from './models.js';
import { MACHINES } from '../data/machines.js';

export const ICON = {}; // 이름 -> dataURL
export let atlas; export const CELL = {}; export const COLS = 12;

export function buildIcons(renderer, only) { // only: 나중에 받은 모델의 그림만 다시 찍을 이름들
  const S = 96, keys = Object.keys(ITEMS), rows = Math.ceil(keys.length / COLS), big = only ? atlas.image : document.createElement('canvas'); if (!only) { big.width = COLS * S; big.height = rows * S; } const G = big.getContext('2d'); G.imageSmoothingQuality = 'high';
  const R = 192, rt = new THREE.WebGLRenderTarget(R, R), buf = new Uint8Array(R * R * 4), scene = new THREE.Scene(), cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 50), root = new THREE.Group();
  scene.add(root, new THREE.HemisphereLight('#ffffff', '#8a7a6a', 1.75)); const sun = new THREE.DirectionalLight('#fff4e0', 2.1); sun.position.set(1, 2.4, 2); scene.add(sun);
  cam.position.set(6, 5.2, 7); cam.lookAt(0, 0, 0);
  const mat = new THREE.MeshLambertMaterial({ vertexColors: true }), m4 = new THREE.Matrix4(), texCache = {};
  const tex = t => texCache[t] ??= Object.assign(new THREE.CanvasTexture(TILE_CANVAS[TILE[t]]), { magFilter: THREE.LinearFilter, colorSpace: THREE.SRGBColorSpace });
  const old = [renderer.getClearColor(new THREE.Color()), renderer.getClearAlpha(), renderer.toneMapping]; renderer.setClearColor(0, 0); renderer.toneMapping = THREE.NoToneMapping;
  const shoot = zoom => {
    cam.left = cam.bottom = -zoom; cam.right = cam.top = zoom; cam.updateProjectionMatrix(); renderer.setRenderTarget(rt); renderer.clear(); renderer.render(scene, cam); renderer.readRenderTargetPixels(rt, 0, 0, R, R, buf); renderer.setRenderTarget(null);
    const cv = document.createElement('canvas'); cv.width = cv.height = R; const g = cv.getContext('2d'), im = g.createImageData(R, R);
    for (let y = 0; y < R; y++) for (let x = 0; x < R; x++) { const i = (x + (R - 1 - y) * R) * 4, j = (x + y * R) * 4; for (let k = 0; k < 3; k++) im.data[j + k] = 255 * Math.pow(buf[i + k] / 255, 1 / 2.2); im.data[j + 3] = buf[i + 3]; }
    g.putImageData(im, 0, 0); return cv;
  };
  // 물건이 그림 칸에 꽉 차게 가운데로 옮기고 크기를 잰다
  const fit = () => {
    root.position.set(0, 0, 0); root.updateMatrixWorld(true); cam.updateMatrixWorld(true); const b = new THREE.Box3(), v = new THREE.Vector3();
    root.traverse(o => { if (!o.isMesh) return; const p = o.geometry.attributes.position; for (let i = 0; i < p.count; i += p.count > 4000 ? 3 : 1) b.expandByPoint(v.fromBufferAttribute(p, i).applyMatrix4(o.matrixWorld).applyMatrix4(cam.matrixWorldInverse)); });
    const c = b.getCenter(new THREE.Vector3()), z = b.getSize(new THREE.Vector3()); c.z = 0; root.position.copy(c.applyQuaternion(cam.quaternion).negate()); return Math.max(z.x, z.y) / 2 * 1.07;
  };
  keys.forEach((k, i) => {
    if (only && !only.includes(k)) return;
    const it = ITEMS[k], cv = document.createElement('canvas'); cv.width = cv.height = S; const g = cv.getContext('2d'); g.imageSmoothingQuality = 'high';
    if (it.art) { // 손 도구는 손에 드는 모델을 그대로 찍는다
      root.clear(); const real = it.tool || it.sword || it.gun || k === 'wrench' ? heldModel(k) : null, o = real || itemShape(...it.art, k); if (real) { o.rotation.set(0, it.gun ? 1.57 : it.sword ? 0.35 : -0.6, 0); const t = new THREE.Group(); t.add(o); if (!it.gun) t.quaternion.copy(cam.quaternion).multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), -0.75)); root.add(t); } else root.add(o);
      g.drawImage(shoot(fit()), 0, 0, S, S); root.position.set(0, 0, 0);
    }
    else {
      root.clear(); let zoom = 0.88;
      if (it.block) {
        const b = BLOCKS[it.block];
        if (b.kind === 'cross') { const s = TILE_CANVAS[TILE[b.tiles.side]]; g.drawImage(s, 0, 0, S, S); }
        else root.add(new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), ['side', 'side', 'top', 'bottom', 'side', 'side'].map(f => new THREE.MeshLambertMaterial({ map: tex(b.tiles[f]), alphaTest: 0.4 }))));
      } else {
        for (const part of MACHINE_MODELS[k]) { const m = new THREE.Mesh(part.geo ??= part.g.geo(), part.flat || mat); m.matrixAutoUpdate = false; part.a?.({ angle: 0, rpm: 0, x: 0, y: 0, z: 0, burn: 1, aim: 0 }, 0, m.matrix); root.add(m); }
        zoom = { waterwheel: 1.5, windmill: 3.6, big_cog: 1.25, flywheel: 1.3, mast: 2.4 }[k] || 0.95;
        root.rotation.y = MACHINES[k].place === 'axis' ? 0.5 : -0.35;
      }
      if (root.children.length) { g.imageSmoothingEnabled = true; g.drawImage(shoot(zoom), 0, 0, S, S); }
      root.rotation.y = 0;
    }
    ICON[k] = cv.toDataURL(); CELL[k] = [i % COLS, (i / COLS) | 0]; if (only) G.clearRect((i % COLS) * S, ((i / COLS) | 0) * S, S, S); G.drawImage(cv, (i % COLS) * S, ((i / COLS) | 0) * S);
  });
  renderer.setClearColor(old[0], old[1]); renderer.toneMapping = old[2]; rt.dispose(); if (only) { atlas.needsUpdate = true; return; }
  atlas = new THREE.CanvasTexture(big); Object.assign(atlas, { colorSpace: THREE.SRGBColorSpace, magFilter: THREE.LinearFilter, minFilter: THREE.LinearFilter, generateMipmaps: false }); atlas.userData = { rows };
}
// 손에 드는 3D 물건
const heldTex = {};
export function itemMesh(k) {
  const it = ITEMS[k];
  if (it.art) return itemShape(...it.art, k);
  if (it.block) {
    const b = BLOCKS[it.block], tex = t => heldTex[t] ??= Object.assign(new THREE.CanvasTexture(TILE_CANVAS[TILE[t]]), { magFilter: THREE.LinearFilter, colorSpace: THREE.SRGBColorSpace });
    if (b.kind === 'cross') return new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshLambertMaterial({ map: tex(b.tiles.side), alphaTest: 0.5, side: THREE.DoubleSide }));
    const m = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), ['side', 'side', 'top', 'bottom', 'side', 'side'].map(f => new THREE.MeshLambertMaterial({ map: tex(b.tiles[f]), alphaTest: 0.4 }))); m.userData.block = true; return m;
  }
  const g = new THREE.Group(), mat = new THREE.MeshLambertMaterial({ vertexColors: true });
  for (const p of MACHINE_MODELS[k]) { const m = new THREE.Mesh(p.geo ??= p.g.geo(), p.flat || mat); m.matrixAutoUpdate = false; p.a?.({ angle: 0, rpm: 0, x: 0, y: 0, z: 0, burn: 0, aim: 0 }, 0, m.matrix); g.add(m); }
  g.scale.setScalar({ windmill: 0.25, waterwheel: 0.5, big_cog: 0.6, flywheel: 0.55, mast: 0.45 }[k] || 0.95); const o = new THREE.Group(); o.add(g); o.userData.block = true; return o;
}
