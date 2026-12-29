// 아이템 아이콘: 재료·도구는 16px 도트로, 블록·기계는 실제 모델을 찍어서 만든다.
import * as THREE from 'three';
import { ITEMS } from '../data/items.js';
import { BLOCKS } from '../data/blocks.js';
import { shade, TILE, TILE_CANVAS } from './textures.js';
import { MACHINE_MODELS } from './models.js';
import { MACHINES } from '../data/machines.js';

const N = 16;
function pixel(kind, col) {
  const g = Array.from({ length: N }, () => Array(N).fill(null)), L = shade(col, 0.35), D = shade(col, -0.3), DD = shade(col, -0.5), W = '#9a6b3c', WD = '#6f4a28';
  const p = (x, y, c) => { x |= 0; y |= 0; if (x >= 0 && y >= 0 && x < N && y < N) g[y][x] = c; }, r = (x, y, w, h, c) => { for (let i = 0; i < w; i++) for (let j = 0; j < h; j++) p(x + i, y + j, c); };
  const disc = (cx, cy, R, c) => { for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (Math.hypot(x - cx, y - cy) <= R) p(x, y, c); };
  const handle = (a, b) => { for (let i = a; i <= b; i++) { p(i, 15 - i, W); p(i + 1, 15 - i, WD); } };
  const K = {
    stick: () => handle(3, 12),
    lump: () => { disc(8, 8.5, 5.2, col); disc(6.5, 7, 3, L); r(9, 10, 3, 2, D); r(5, 11, 3, 1, D); p(6, 6, '#ffffff'); p(10, 6, L); },
    dust: () => { for (let y = 0; y < 7; y++) for (let x = 7 - y; x <= 8 + y; x++) p(x, y + 6, (x * 7 + y * 5) % 4 === 0 ? L : (x * 3 + y * 11) % 5 === 0 ? D : col); p(4, 5, L); p(11, 4, col); },
    ingot: () => { for (let y = 0; y < 5; y++) r(3 - (y >> 1) + 1, 7 + y, 10 + (y >> 1), 1, y === 4 ? D : col); r(5, 5, 8, 2, L); r(5, 7, 8, 1, shade(col, 0.15)); r(12, 7, 2, 4, DD); r(6, 5, 3, 1, '#ffffff'); },
    plate: () => { for (let i = 0; i < 9; i++) r(2 + (i >> 1), 11 - i, 9, 1, i > 6 ? L : col); r(2, 12, 9, 1, DD); for (let i = 0; i < 4; i++) p(5 + i, 8 - i + 1, L); },
    gear: () => { for (let a = 0; a < 8; a++) { const t = a / 8 * 6.283; disc(7.5 + Math.cos(t) * 5.6, 7.5 + Math.sin(t) * 5.6, 1.3, D); } disc(7.5, 7.5, 5, col); disc(7.5, 7.5, 3.4, L); disc(7.5, 7.5, 1.8, '#5fd0c0'); p(7, 7, '#e8fffa'); },
    scrap: () => { r(3, 8, 6, 4, col); r(8, 5, 4, 6, D); r(5, 4, 3, 5, L); r(10, 10, 3, 2, col); p(4, 9, DD); p(9, 6, L); },
    bell: () => { r(7, 2, 2, 2, D); r(5, 4, 6, 7, col); r(4, 9, 8, 3, col); r(3, 11, 10, 1, L); r(6, 5, 1, 5, L); r(7, 12, 2, 2, DD); for (const [x, y] of [[9, 5], [8, 6], [9, 7], [10, 8], [9, 9]]) p(x, y, DD); },
    wheat: () => { for (let i = 0; i < 3; i++) { const x = 4 + i * 4; r(x, 7, 1, 7, '#a58a3a'); for (let k = 0; k < 4; k++) { p(x - 1, 2 + k * 2 - (i & 1), col); p(x + 1, 3 + k * 2 - (i & 1), L); p(x, 2 + k * 2 - (i & 1), D); } } },
    sack: () => { r(4, 6, 8, 8, col); r(3, 8, 10, 5, col); r(5, 3, 6, 2, L); r(6, 5, 4, 1, '#a5743f'); r(11, 8, 2, 5, D); r(6, 8, 4, 4, '#d9b45a'); r(7, 9, 2, 2, '#f7e3a0'); },
    key: () => { disc(5, 5, 3.4, col); disc(5, 5, 1.4, null); for (let i = 7; i < 14; i++) { p(i, i, col); p(i, i - 1, L); } r(11, 13, 1, 2, D); r(13, 14, 2, 1, D); r(9, 11, 1, 2, D); },
    spring: () => { for (let i = 0; i < 4; i++) { r(4, 2 + i * 3, 8, 1, i & 1 ? col : L); p(12, 3 + i * 3, D); p(3, 4 + i * 3, D); r(4, 3 + i * 3 + 1, 8, 1, D); } },
    berry: () => { disc(5.5, 10, 2.8, col); disc(10.5, 10.5, 2.6, D); disc(8, 7, 2.5, col); p(5, 9, '#fff'); p(8, 6, '#fff'); r(7, 2, 2, 3, '#3f8036'); r(9, 2, 3, 2, '#5aa049'); },
    bread: () => { r(3, 6, 10, 6, col); r(2, 7, 12, 4, col); r(4, 5, 8, 2, L); for (const x of [5, 8, 11]) r(x, 6, 1, 3, D); r(3, 11, 10, 1, DD); },
    meat: () => { disc(9, 7, 4.4, col); disc(8, 6, 2, L); for (let i = 0; i < 4; i++) p(5 - i, 10 + i, '#f4ead8'); disc(2.5, 13, 1.2, '#fffaf0'); r(10, 9, 2, 2, D); },
    potion: () => { r(6, 1, 4, 2, '#a5743f'); r(6, 3, 4, 2, '#cfe6ea'); disc(7.5, 10, 4.6, '#cfe6ea'); disc(7.5, 10.4, 3.7, col); r(5, 8, 2, 2, L); p(5, 8, '#fff'); r(9, 12, 2, 1, D); },
    pick: () => { handle(2, 9); for (const [x, y] of [[4, 3], [5, 2], [6, 2], [7, 2], [8, 2], [9, 3], [10, 3], [11, 4], [12, 5], [12, 6], [13, 7], [13, 8], [13, 9], [13, 10], [12, 11]]) { p(x, y, col); p(x - 1, y + 1, D); } for (const [x, y] of [[5, 2], [7, 2], [12, 5], [13, 8]]) p(x, y, L); r(10, 4, 2, 2, D); },
    axe: () => { handle(3, 11); r(7, 1, 4, 6, col); r(6, 2, 2, 5, L); r(5, 3, 1, 3, '#ffffff'); r(11, 3, 2, 2, D); },
    sword: () => { for (let i = 0; i < 9; i++) { p(5 + i, 10 - i, L); p(6 + i, 10 - i, col); p(6 + i, 11 - i, D); } for (const [x, y] of [[3, 8], [4, 9], [5, 10], [6, 11], [7, 12], [4, 10], [5, 11]]) p(x, y, '#c9953a'); p(3, 12, W); p(2, 13, WD); p(4, 11, W); r(1, 13, 2, 2, '#e8b84a'); },
    wrench: () => { for (let i = 0; i < 8; i++) { p(4 + i, 11 - i, col); p(5 + i, 11 - i, D); p(4 + i, 10 - i, L); } r(10, 1, 2, 4, col); r(12, 4, 3, 2, col); r(13, 2, 1, 1, null); p(10, 1, L); r(1, 11, 4, 4, col); r(2, 12, 2, 2, '#5fd0c0'); r(1, 11, 3, 1, L); },
    gun: () => { r(2, 5, 11, 3, col); r(2, 5, 11, 1, L); r(12, 4, 2, 5, D); r(4, 8, 5, 2, DD); r(3, 9, 3, 5, W); r(5, 9, 1, 5, WD); disc(7, 4, 1.6, '#5fd0c0'); r(8, 10, 1, 2, D); },
    armor: () => { r(4, 3, 8, 10, col); r(2, 3, 3, 4, D); r(11, 3, 3, 4, D); r(6, 2, 4, 2, null); r(5, 5, 3, 4, L); r(4, 11, 8, 1, DD); r(7, 6, 2, 2, '#5fd0c0'); r(4, 12, 8, 1, col); },
    board: () => { r(2, 3, 12, 9, W); r(3, 4, 10, 7, col); r(4, 5, 4, 1, D); r(4, 7, 6, 1, D); disc(10, 8.5, 1.6, DD); p(10, 8, col); r(3, 13, 2, 2, WD); r(11, 13, 2, 2, WD); },
    needle: () => { for (let i = 0; i < 11; i++) { p(2 + i, 13 - i, col); p(3 + i, 13 - i, D); } r(11, 1, 3, 3, col); p(12, 2, null); for (const [x, y] of [[10, 4], [8, 5], [6, 4], [4, 5], [3, 7]]) p(x, y, '#c4685a'); },
    cart: () => { r(1, 5, 14, 6, col); r(1, 5, 14, 1, L); r(1, 8, 14, 1, D); r(1, 5, 1, 6, '#94672a'); r(14, 5, 1, 6, '#94672a'); for (const x of [4, 11]) { disc(x, 12, 2.1, '#565e65'); p(x, 12, '#c3cbd0'); } r(4, 3, 3, 2, '#f3ead6'); r(8, 2, 4, 3, '#e6c04a'); },
    boots: () => { for (const x of [2, 9]) { r(x, 3, 4, 6, col); r(x, 3, 4, 1, L); r(x, 9, 5, 2, D); r(x, 11, 4, 1, '#c3cbd0'); r(x + 1, 12, 3, 1, '#8e979d'); r(x, 13, 4, 1, '#c3cbd0'); } },
    pack: () => { r(3, 3, 4, 9, col); r(9, 3, 4, 9, col); r(4, 4, 1, 6, L); r(10, 4, 1, 6, L); r(6, 5, 4, 4, W); r(3, 12, 4, 2, DD); r(9, 12, 4, 2, DD); r(4, 14, 2, 1, '#ff9a3c'); r(10, 14, 2, 1, '#ff9a3c'); r(3, 7, 4, 1, D); r(9, 7, 4, 1, D); },
  };
  (K[kind] || K.lump)();
  const out = g.map(r => r.slice());
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (!g[y][x] && [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => g[y + b]?.[x + a])) out[y][x] = '#241a14';
  return out;
}
export const ICON = {}, PIXELS = {}; // 이름 -> dataURL, 이름 -> 도트 배열
export let atlas; export const CELL = {}; export const COLS = 12;

export function buildIcons(renderer, only) { // only: 나중에 받은 모델의 그림만 다시 찍을 이름들
  const S = 64, keys = Object.keys(ITEMS), rows = Math.ceil(keys.length / COLS), big = only ? atlas.image : document.createElement('canvas'); if (!only) { big.width = COLS * S; big.height = rows * S; } const G = big.getContext('2d'); G.imageSmoothingEnabled = false;
  const R = 128, rt = new THREE.WebGLRenderTarget(R, R), buf = new Uint8Array(R * R * 4), scene = new THREE.Scene(), cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 50), root = new THREE.Group();
  scene.add(root, new THREE.HemisphereLight('#ffffff', '#8a7a6a', 2.2)); const sun = new THREE.DirectionalLight('#fff4e0', 2.4); sun.position.set(1, 2.4, 2); scene.add(sun);
  cam.position.set(6, 5.2, 7); cam.lookAt(0, 0, 0);
  const mat = new THREE.MeshLambertMaterial({ vertexColors: true }), m4 = new THREE.Matrix4(), texCache = {};
  const tex = t => texCache[t] ??= Object.assign(new THREE.CanvasTexture(TILE_CANVAS[TILE[t]]), { magFilter: THREE.NearestFilter, colorSpace: THREE.SRGBColorSpace });
  const old = [renderer.getClearColor(new THREE.Color()), renderer.getClearAlpha(), renderer.toneMapping]; renderer.setClearColor(0, 0); renderer.toneMapping = THREE.NoToneMapping;
  const shoot = zoom => {
    cam.left = cam.bottom = -zoom; cam.right = cam.top = zoom; cam.updateProjectionMatrix(); renderer.setRenderTarget(rt); renderer.clear(); renderer.render(scene, cam); renderer.readRenderTargetPixels(rt, 0, 0, R, R, buf); renderer.setRenderTarget(null);
    const cv = document.createElement('canvas'); cv.width = cv.height = R; const g = cv.getContext('2d'), im = g.createImageData(R, R);
    for (let y = 0; y < R; y++) for (let x = 0; x < R; x++) { const i = (x + (R - 1 - y) * R) * 4, j = (x + y * R) * 4; for (let k = 0; k < 3; k++) im.data[j + k] = 255 * Math.pow(buf[i + k] / 255, 1 / 2.2); im.data[j + 3] = buf[i + 3]; }
    g.putImageData(im, 0, 0); return cv;
  };
  keys.forEach((k, i) => {
    if (only && !only.includes(k)) return;
    const it = ITEMS[k], cv = document.createElement('canvas'); cv.width = cv.height = S; const g = cv.getContext('2d'); g.imageSmoothingEnabled = false;
    if (it.art) { const px = PIXELS[k] = pixel(...it.art); px.forEach((r, y) => r.forEach((c, x) => { if (c) { g.fillStyle = c; g.fillRect(x * 4, y * 4, 4, 4); } })); }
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
  atlas = new THREE.CanvasTexture(big); Object.assign(atlas, { colorSpace: THREE.SRGBColorSpace, magFilter: THREE.NearestFilter, minFilter: THREE.LinearFilter, generateMipmaps: false }); atlas.userData = { rows };
}
// 손에 드는 도트 아이템: 도트마다 작은 상자
const cache = {};
export function pixelGeometry(k) {
  if (cache[k]) return cache[k];
  const px = PIXELS[k], pos = [], nor = [], col = [], c = new THREE.Color(), u = 1 / N, z = u / 2;
  const q = (a, b, d, e, n) => { for (const v of [a, b, d, a, d, e]) { pos.push(...v); nor.push(...n); col.push(c.r, c.g, c.b); } };
  px.forEach((r, j) => r.forEach((h, i) => {
    if (!h) return; c.set(h); const x0 = i * u - 0.5, x1 = x0 + u, y1 = 0.5 - j * u, y0 = y1 - u, e = (a, b) => !px[j + b]?.[i + a];
    q([x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z], [0, 0, 1]); q([x1, y0, -z], [x0, y0, -z], [x0, y1, -z], [x1, y1, -z], [0, 0, -1]);
    if (e(1, 0)) q([x1, y0, z], [x1, y0, -z], [x1, y1, -z], [x1, y1, z], [1, 0, 0]); if (e(-1, 0)) q([x0, y0, -z], [x0, y0, z], [x0, y1, z], [x0, y1, -z], [-1, 0, 0]);
    if (e(0, -1)) q([x0, y1, z], [x1, y1, z], [x1, y1, -z], [x0, y1, -z], [0, 1, 0]); if (e(0, 1)) q([x0, y0, -z], [x1, y0, -z], [x1, y0, z], [x0, y0, z], [0, -1, 0]);
  }));
  const g = new THREE.BufferGeometry(); for (const [n, a] of [['position', pos], ['normal', nor], ['color', col]]) g.setAttribute(n, new THREE.Float32BufferAttribute(a, 3));
  return cache[k] = g;
}
// 손에 드는 3D 물건
const heldTex = {};
export function itemMesh(k) {
  const it = ITEMS[k];
  if (it.art) return new THREE.Mesh(pixelGeometry(k), new THREE.MeshLambertMaterial({ vertexColors: true }));
  if (it.block) {
    const b = BLOCKS[it.block], tex = t => heldTex[t] ??= Object.assign(new THREE.CanvasTexture(TILE_CANVAS[TILE[t]]), { magFilter: THREE.NearestFilter, colorSpace: THREE.SRGBColorSpace });
    if (b.kind === 'cross') return new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshLambertMaterial({ map: tex(b.tiles.side), alphaTest: 0.5, side: THREE.DoubleSide }));
    const m = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), ['side', 'side', 'top', 'bottom', 'side', 'side'].map(f => new THREE.MeshLambertMaterial({ map: tex(b.tiles[f]), alphaTest: 0.4 }))); m.userData.block = true; return m;
  }
  const g = new THREE.Group(), mat = new THREE.MeshLambertMaterial({ vertexColors: true });
  for (const p of MACHINE_MODELS[k]) { const m = new THREE.Mesh(p.geo ??= p.g.geo(), p.flat || mat); m.matrixAutoUpdate = false; p.a?.({ angle: 0, rpm: 0, x: 0, y: 0, z: 0, burn: 0, aim: 0 }, 0, m.matrix); g.add(m); }
  g.scale.setScalar({ windmill: 0.25, waterwheel: 0.5, big_cog: 0.6, flywheel: 0.55, mast: 0.45 }[k] || 0.95); const o = new THREE.Group(); o.add(g); o.userData.block = true; return o;
}
