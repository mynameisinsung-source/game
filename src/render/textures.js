// 블록 재질 그림을 읽어 배열 텍스처로 만든다. 그림은 tools/tiles/paint.py가 그린다.
//  color: 색과 투명도, relief: 요철(빨강·초록)과 거칠기·쇠(파랑)
import * as THREE from 'three';
import { BLOCKS } from '../data/blocks.js';
import { TILE_AVG, TILE_COLS, TILE_SIZE } from '../data/tiles.js';

const hex = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
export const shade = (h, k) => { const c = hex(h).map(v => Math.max(0, Math.min(255, Math.round(k < 0 ? v * (1 + k) : v + (255 - v) * k)))); return '#' + c.map(v => v.toString(16).padStart(2, '0')).join(''); };

export const TILE = {}, TILE_CANVAS = [];
for (const b of BLOCKS) if (b.kind !== 'air' && b.kind !== 'entity') for (const t of Object.values(b.tiles)) if (!(t in TILE)) TILE[t] = Object.keys(TILE).length;
for (const t of ['tuft_grass', 'tuft_heath', 'tuft_night', 'tuft_leaf']) TILE[t] = Object.keys(TILE).length; // 땅과 나무에 덧붙이는 잎
// 두 칸에 걸쳐 이어지는 그림. 칸마다 같은 무늬가 되풀이되지 않는다
export const WIDE = new Set(['grass_top', 'heath_top', 'night_top', 'dirt', 'stone', 'cobble', 'sand', 'leaves', 'snow', 'path', 'bedrock', 'chalk', 'rust_soil', 'rust_top', 'rust_rock', 'salt_sand', 'salt_crust', 'salt_rock', 'melted_sand']);
const CUT = new Set(['glass', 'fulgurite', ...Object.keys(TILE).filter(t => t.startsWith('tuft_')), ...BLOCKS.filter(b => b.kind === 'cross').map(b => b.tiles.side)]);

const load = async k => { try { const im = new Image(); im.src = `assets/textures/tiles_${k}.webp`; await im.decode(); return im; } catch { console.warn('블록 그림을 못 읽음:', k); return null; } };
// 큰 그림 한 장에서 칸을 잘라 size 크기로 줄여 쌓는다
function stack(im, size, fallback, keep) {
  const names = Object.keys(TILE), order = Object.keys(TILE_AVG), data = new Uint8Array(names.length * size * size * 4), cv = document.createElement('canvas'); cv.width = cv.height = size; const g = cv.getContext('2d', { willReadFrequently: true }); g.imageSmoothingQuality = 'high';
  for (const n of names) {
    const i = order.indexOf(n); g.fillStyle = fallback(n); g.fillRect(0, 0, size, size);
    if (im && i >= 0) g.drawImage(im, (i % TILE_COLS) * TILE_SIZE, ((i / TILE_COLS) | 0) * TILE_SIZE, TILE_SIZE, TILE_SIZE, 0, 0, size, size);
    const px = g.getImageData(0, 0, size, size); data.set(px.data, TILE[n] * size * size * 4); keep?.(n, px);
  }
  return data;
}
const array = (data, size, o) => Object.assign(new THREE.DataArrayTexture(data, size, size, data.length / size / size / 4), { magFilter: THREE.LinearFilter, minFilter: THREE.LinearMipmapLinearFilter, generateMipmaps: true, wrapS: THREE.RepeatWrapping, wrapT: THREE.RepeatWrapping, flipY: false, needsUpdate: true, ...o });
export async function buildTiles(aniso = 4, relief = true, small = false) {
  const [color, alpha, bump] = await Promise.all([load('color'), load('alpha'), relief ? load('relief') : null]), size = small ? 128 : TILE_SIZE, masks = {};
  if (alpha) stack(alpha, size, () => '#fff', (n, px) => { if (CUT.has(n)) masks[n] = px.data; });
  const data = stack(color, size, n => TILE_AVG[n] || '#f0f', (n, px) => {
    const m = masks[n]; if (m) for (let i = 0; i < m.length; i += 4) px.data[i + 3] = m[i];
    const cv = document.createElement('canvas'); cv.width = cv.height = size; cv.getContext('2d').putImageData(px, 0, 0); TILE_CANVAS[TILE[n]] = cv;
  });
  for (const n in masks) { const m = masks[n], o = TILE[n] * size * size * 4; for (let i = 0; i < m.length; i += 4) data[o + i + 3] = m[i]; }
  const half = small ? 64 : 128;
  return { color: array(data, size, { colorSpace: THREE.SRGBColorSpace, anisotropy: aniso }), relief: bump ? array(stack(bump, relief === 'full' ? size : half, () => '#8080ff'), relief === 'full' ? size : half, { anisotropy: aniso }) : null };
}
// 부서지는 조각의 색
export function tileColors(name) { const c = TILE_AVG[name] || '#888888'; return [-0.3, -0.15, 0, 0.12, 0.25].map(k => shade(c, k)); }
