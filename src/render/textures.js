// 32px 블록 그림을 코드로 그린다. 파일로 바꾸고 싶으면 TILE_IMAGES에 경로를 적으면 된다.
import * as THREE from 'three';
import { BLOCKS } from '../data/blocks.js';
import { rng } from '../world/noise.js';

export const TILE_IMAGES = { /* grass_top: 'assets/textures/grass_top.png' */ };
const S = 32;
const hex = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
export const shade = (h, k) => { const c = hex(h).map(v => Math.max(0, Math.min(255, Math.round(k < 0 ? v * (1 + k) : v + (255 - v) * k)))); return '#' + c.map(v => v.toString(16).padStart(2, '0')).join(''); };

function painter(name) {
  const cv = document.createElement('canvas'); cv.width = cv.height = S; const g = cv.getContext('2d', { willReadFrequently: true });
  let s = 7; for (const c of name) s = Math.imul(s, 31) + c.charCodeAt(0); const r = rng(s);
  const P = {
    cv, g, r,
    px(x, y, c, w = 1, h = 1) { g.fillStyle = c; g.fillRect(x, y, w, h); return P; },
    fill(c) { return P.px(0, 0, c, S, S); },
    // 얼룩: 이음매 없이 번지는 큰 무늬 + 잔무늬
    mottle(cols, size = 4) {
      const n = S / size, a = Array.from({ length: n * n }, () => r());
      for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
        const u = x / size, v = y / size, i = u | 0, j = v | 0, fu = u - i, fv = v - j, q = (p, w) => a[(p % n) + (w % n) * n];
        const t = (q(i, j) * (1 - fu) + q(i + 1, j) * fu) * (1 - fv) + (q(i, j + 1) * (1 - fu) + q(i + 1, j + 1) * fu) * fv;
        P.px(x, y, cols[Math.min(cols.length - 1, Math.max(0, ((t * 0.75 + r() * 0.35 - 0.05) * cols.length) | 0))]);
      } return P;
    },
    speck(n, cols, w = 1, h = 1) { for (let i = 0; i < n; i++) P.px((r() * S) | 0, (r() * S) | 0, cols[(r() * cols.length) | 0], w, h); return P; },
    bricks(bw, bh, mortar, light, dark) {
      for (let y = 0; y < S; y += bh) { const o = ((y / bh) & 1) * (bw >> 1); P.px(0, y + bh - 1, mortar, S, 1); for (let x = -bw; x < S + bw; x += bw) { P.px(x + o + bw - 1, y, mortar, 1, bh); g.globalAlpha = 0.55; P.px(x + o, y, light, bw - 1, 1).px(x + o, y, light, 1, bh - 1).px(x + o, y + bh - 2, dark, bw - 1, 1); g.globalAlpha = r() * 0.25; P.px(x + o, y, r() < 0.5 ? dark : light, bw - 1, bh - 1); g.globalAlpha = 1; } } return P;
    },
    frame(l, d, w = 2) { P.px(0, 0, l, S, w).px(0, 0, l, w, S).px(0, S - w, d, S, w).px(S - w, 0, d, w, S); return P; },
    rivet(x, y, l, d) { return P.px(x, y, d, 3, 3).px(x, y, l, 2, 2); },
    ore(cols) { for (let i = 0; i < 6; i++) { const x = 3 + ((r() * 22) | 0), y = 3 + ((r() * 22) | 0), w = 3 + ((r() * 4) | 0), h = 3 + ((r() * 3) | 0); P.px(x - 1, y, cols[0], w + 2, h).px(x, y - 1, cols[0], w, h + 2).px(x, y, cols[1], w, h).px(x, y, cols[2], w - 1, h - 1).px(x, y, cols[3], 2, 1); } return P; },
  };
  return P;
}
const STONE = ['#6c7075', '#787c80', '#858a8d', '#8f9496', '#7e8386'], DIRT = ['#6b4a32', '#7a563a', '#8a6444', '#93704f'], GRASS = ['#4c8a3a', '#589a40', '#66a94a', '#78b855'];
const orePal = { sunstone: ['#8a5410', '#e08a1c', '#ffc23d', '#fff2a8'], copper: ['#6e3a26', '#b85f3a', '#e58a5c', '#ffc7a0'], iron: ['#6b5548', '#b5937c', '#dcc0aa', '#fff0e2'], zinc: ['#46655a', '#7ea894', '#a9d3be', '#e2fff2'] };
const planks = P => { P.mottle(['#a37342', '#ad7c49', '#b88652', '#c0905b'], 8); for (let y = 0; y < 4; y++) { P.px(0, y * 8 + 7, '#6d4826', S, 1).px(0, y * 8, '#cfa06a', S, 1).px((y * 13 + 5) % S, y * 8, '#6d4826', 1, 8); for (let i = 0; i < 5; i++) P.px((P.r() * S) | 0, y * 8 + 2 + ((P.r() * 4) | 0), '#94663a', 3 + P.r() * 7, 1); P.px((y * 13 + 7) % S, y * 8 + 3, '#4b4038', 1, 2); } };
const flower = (c, d) => P => { for (let y = 14; y < S; y++) P.px(15 + Math.round(Math.sin(y / 5)), y, '#3f7d34', 2, 1); P.px(10, 22, '#4f9540', 5, 2).px(18, 25, '#4f9540', 5, 2); P.px(12, 6, c, 8, 8).px(10, 8, c, 12, 4).px(14, 4, c, 4, 12).px(12, 11, d, 8, 2).px(14, 8, '#ffe27a', 4, 4); };
const blades = (P, cols, n, lo, hi) => { for (let i = 0; i < n; i++) { let x = 2 + P.r() * 28, dx = (P.r() - 0.5) * 0.5; const h = lo + P.r() * (hi - lo); for (let y = 0; y < h; y++) { P.px(x | 0, S - 1 - y, cols[Math.min(cols.length - 1, (y / hi * cols.length) | 0)], y < h * 0.6 ? 2 : 1, 1); x += dx; } } };
const sail = (P, cols, seam) => { P.mottle(cols, 8); for (let x = 0; x < S; x += 2) for (let y = (x >> 1) & 1; y < S; y += 2) if (P.r() < 0.35) P.px(x, y, cols[0]); for (const y of [0, 16]) for (let x = 0; x < S; x += 4) P.px(x, y, seam, 2, 1); P.px(0, 1, cols[2], S, 1); };
const PAINT = {
  grass_top: P => P.mottle(GRASS, 4).speck(46, ['#86c662', '#437c33'], 1, 2),
  dirt: P => P.mottle(DIRT, 4).speck(16, ['#a5825f', '#5a3d29'], 2, 1),
  grass_side: P => { PAINT.dirt(P); for (let x = 0; x < S; x++) { const h = 6 + ((Math.sin(x * 0.9) + P.r() * 2.4) * 1.6 | 0); for (let y = 0; y < h; y++) P.px(x, y, GRASS[Math.max(0, 3 - ((y / h * 4) | 0))]); P.px(x, h, '#4a3322'); } },
  stone: P => P.mottle(STONE, 8).speck(12, ['#5f6367'], 5, 1).speck(10, ['#9ea3a4'], 3, 1),
  cobble: P => { P.fill('#55595d'); for (const [x, y, w, h] of [[0, 1, 9, 8], [11, 0, 10, 7], [23, 1, 8, 9], [1, 11, 12, 8], [15, 9, 7, 9], [24, 12, 8, 8], [0, 21, 8, 9], [10, 20, 11, 6], [10, 28, 10, 4], [23, 22, 8, 9]]) { const c = STONE[(P.r() * 5) | 0]; P.px(x + 1, y, c, w - 2, h).px(x, y + 1, c, w, h - 2).px(x + 1, y, shade(c, 0.25), w - 2, 1).px(x, y + 1, shade(c, 0.15), 1, h - 2).px(x + 1, y + h - 1, shade(c, -0.25), w - 2, 1); } },
  sand: P => P.mottle(['#dcc48c', '#e4cf9a', '#ebd9a8', '#e0ca92'], 8).speck(30, ['#c9ae74', '#f5e8c0'], 1, 1),
  log: P => { for (let x = 0; x < S; x++) { const c = ['#5e4229', '#6e4f32', '#7b5a3a', '#523821'][((Math.sin(x * 1.3) + 1) * 1.4 + P.r() * 1.2) | 0]; P.px(x, 0, c, 1, S); } P.speck(26, ['#46301c'], 1, 6).speck(14, ['#8f6c48'], 1, 4); },
  log_top: P => { P.fill('#6e4f32'); for (let i = 3; i < 16; i++) P.px(i, i, i % 3 ? '#c39a66' : '#a37a4a', S - i * 2, S - i * 2); },
  leaves: P => { P.mottle(['#2f6b2c', '#3b7d34', '#498e3d', '#5aa049'], 4).speck(40, ['#214f22'], 2, 2).speck(34, ['#74b85a'], 2, 1); },
  planks, water: P => P.fill('#3f86c4'),
  sunstone_ore: P => { PAINT.stone(P); P.ore(orePal.sunstone); }, copper_ore: P => { PAINT.stone(P); P.ore(orePal.copper); },
  iron_ore: P => { PAINT.stone(P); P.ore(orePal.iron); }, zinc_ore: P => { PAINT.stone(P); P.ore(orePal.zinc); },
  brick: P => P.mottle(['#a2513d', '#ad5a44', '#b8654c'], 8).bricks(16, 8, '#c9b8a4', '#d98a6c', '#7c3929'),
  glass: P => { P.frame('#d8f0f2', '#9cc4ca', 2); P.g.globalAlpha = 0.6; for (let i = 0; i < 8; i++) P.px(6 + i, 14 - i, '#ffffff', 2, 1).px(16 + i, 24 - i, '#ffffff', 1, 1); P.g.globalAlpha = 1; },
  snow: P => P.mottle(['#e6eef5', '#f0f6fa', '#fafdff'], 8).speck(12, ['#d3e0ec'], 2, 1),
  lamp: P => { P.mottle(['#ffc64a', '#ffd970', '#ffeaa0'], 8).frame('#d9a24a', '#8a5a24', 3); P.px(14, 3, '#a8712f', 4, 26).px(3, 14, '#a8712f', 26, 4); for (const a of [1, 28]) for (const b of [1, 28]) P.rivet(a, b, '#ffe6a6', '#6b431a'); },
  tallgrass: P => blades(P, ['#3f7a31', '#57983f', '#79b852'], 16, 12, 26),
  flower_red: flower('#e4483f', '#a82c2a'), flower_blue: flower('#5f7fe8', '#3c55b4'),
  berry_bush: P => { for (let i = 0; i < 90; i++) { const a = P.r() * 6.3, d = P.r() * 12; P.px(15 + Math.cos(a) * d, 19 + Math.sin(a) * d * 0.95, ['#2f6b2c', '#3f8036', '#549a45'][(P.r() * 3) | 0], 4, 3); } for (let i = 0; i < 9; i++) { const x = 5 + P.r() * 21, y = 10 + P.r() * 17; P.px(x, y, '#c42f4e', 3, 3).px(x, y, '#ff8aa0', 1, 1); } },
  ruin_brick: P => P.mottle(['#4d5a5c', '#566567', '#5f6f70', '#4a6260'], 8).bricks(16, 16, '#2c3638', '#7e9090', '#38464a').speck(10, ['#5f8a68', '#4b7a58'], 4, 2),
  casing: P => { P.mottle(['#b8863a', '#c49242', '#cf9e4c'], 8).frame('#f0cd7c', '#7a5220', 3); P.px(8, 8, '#8f6428', 16, 16).px(9, 9, '#d9a955', 14, 14).px(9, 22, '#a87930', 14, 1); for (const a of [4, 25]) for (const b of [4, 25]) P.rivet(a, b, '#ffe9ae', '#6b461a'); },
  torch: P => P.px(14, 12, '#7b5a3a', 4, 20).px(14, 12, '#9a7650', 1, 20).px(13, 7, '#ff9a2e', 6, 6).px(14, 4, '#ffc94d', 4, 7).px(15, 6, '#fff6c8', 2, 5),
  path: P => P.mottle(['#a88a5e', '#b39568', '#bfa275'], 4).speck(22, ['#8d7049', '#cdb58a'], 3, 2),
  roof: P => { P.fill('#24504f'); for (let y = 0; y < 4; y++) for (let x = -1; x < 5; x++) { const X = x * 8 + (y & 1) * 4, c = ['#2f6a67', '#37766f', '#2b615f'][(P.r() * 3) | 0]; P.px(X, y * 8, c, 7, 7).px(X, y * 8, shade(c, 0.22), 7, 1).px(X + 1, y * 8 + 7, shade(c, -0.1), 5, 1); } },
  bedrock: P => P.mottle(['#26282c', '#34373c', '#44474d', '#1c1d20'], 4),
  altar: P => { PAINT.ruin_brick(P); P.px(6, 8, '#2c3638', 20, 18).px(8, 10, '#7fe3d2', 16, 2).px(8, 22, '#7fe3d2', 16, 2).px(15, 10, '#c9fff4', 2, 14); },
  altar_top: P => { PAINT.casing(P); P.px(13, 7, '#10201f', 6, 9).px(14, 14, '#10201f', 4, 10).px(15, 9, '#7fe3d2', 2, 12); },
  wheat: P => { blades(P, ['#8a8a34', '#b59a3a', '#d9b548'], 9, 20, 27); for (let i = 0; i < 8; i++) { const x = 2 + i * 3.6, y = 2 + P.r() * 5; for (let k = 0; k < 5; k++) P.px(x, y + k * 2, k & 1 ? '#f2d26c' : '#d9a93a', 3, 2); } },
  sprout: P => blades(P, ['#4c8a3a', '#7dbb52'], 7, 5, 11),
  farmland: P => { P.mottle(['#4f3422', '#5b3d29', '#674731'], 4); for (let y = 2; y < S; y += 8) P.px(0, y, '#3c2718', S, 3).px(0, y + 3, '#7b5a40', S, 1); },
  chalk: P => { P.mottle(['#cfccc2', '#d9d6cc', '#e3e0d6', '#ebe8df'], 8); for (let y = 5; y < S; y += 9) P.px(0, y, '#bdb9ad', S, 1).px((P.r() * 20) | 0, y + 1, '#f4f2ea', 12, 1); P.speck(10, ['#b3aea1'], 4, 1); },
  chalk_brick: P => P.mottle(['#d6d0c0', '#ded9ca', '#e8e3d5'], 8).bricks(16, 8, '#a9a290', '#f7f4ea', '#c0b9a6'),
  sail_red: P => sail(P, ['#a8473c', '#b8564a', '#c4685a'], '#7f332c'), sail_yellow: P => sail(P, ['#c79a48', '#d4aa58', '#deb96c'], '#99722e'), sail_white: P => sail(P, ['#d8cfb8', '#e4dcc6', '#eee7d4'], '#b3a98f'),
  heath_top: P => P.mottle(['#8f9a4e', '#9da657', '#adb466', '#bcbf78'], 4).speck(40, ['#d0cd8c', '#7a8742'], 1, 2),
  heath_side: P => { PAINT.dirt(P); for (let x = 0; x < S; x++) { const h = 6 + ((Math.sin(x * 0.9) + P.r() * 2.4) * 1.6 | 0); for (let y = 0; y < h; y++) P.px(x, y, ['#8f9a4e', '#9da657', '#adb466', '#bcbf78'][Math.max(0, 3 - ((y / h * 4) | 0))]); P.px(x, h, '#4a3322'); } },
  rust_soil: P => P.mottle(['#7d4431', '#8c4e38', '#99583f', '#a66449'], 4).speck(18, ['#5f3226', '#b97a58'], 2, 1),
  rust_top: P => P.mottle(['#97523a', '#a45c40', '#b06847', '#bb7450'], 4).speck(30, ['#7d4431', '#cf8d63'], 1, 1).speck(8, ['#6fa596'], 2, 1),
  rust_rock: P => { P.mottle(['#6b4a45', '#785249', '#855b4e', '#926655'], 8); for (let y = 6; y < S; y += 11) P.px(0, y, '#553832', S, 1).px((P.r() * 18) | 0, y + 1, '#a3745f', 11, 1); P.speck(9, ['#c07a4a'], 4, 1); },
  nail_iron: P => { P.mottle(['#4c4f55', '#565a60', '#60656b'], 8); for (let x = 3; x < S; x += 8) P.px(x, 0, '#3e4146', 1, S).px(x + 1, 0, '#737980', 1, S); P.speck(12, ['#9c5a3a', '#b46f47'], 3, 5).speck(10, ['#7a4430'], 2, 7); },
  nail_top: P => { P.mottle(['#565a60', '#646970', '#70767d'], 8).frame('#858c93', '#3e4146', 2).speck(12, ['#9c5a3a', '#b46f47'], 4, 2); },
  patina: P => { P.mottle(['#4f8c80', '#5c9a8c', '#6aa898', '#79b5a4'], 8).frame('#94cbbb', '#37665d', 2); P.px(15, 2, '#37665d', 1, 28).px(16, 2, '#94cbbb', 1, 28).speck(8, ['#a8683f', '#8f5533'], 4, 3); for (const a of [4, 26]) for (const b of [4, 26]) P.rivet(a, b, '#c9ead9', '#2d544d'); },
  junk: P => { P.fill('#3a2a26'); for (let i = 0; i < 46; i++) { const c = ['#8f5533', '#a8683f', '#6b7177', '#565a60', '#5c9a8c', '#c08a4a', '#754433'][(P.r() * 7) | 0], x = P.r() * 30, y = P.r() * 30, h = P.r() < 0.5, l = 4 + P.r() * 9; P.px(x, y, shade(c, -0.35), h ? l : 3, h ? 3 : l).px(x, y, c, h ? l : 2, h ? 2 : l).px(x, y, shade(c, 0.3), h ? l * 0.5 : 1, h ? 1 : l * 0.5); } for (const [x, y] of [[7, 9], [21, 20]]) { P.px(x - 3, y - 3, '#c08a4a', 7, 7).px(x - 1, y - 1, '#3a2a26', 3, 3); for (const [a, b] of [[-5, -1], [4, -1], [-1, -5], [-1, 4]]) P.px(x + a, y + b, '#c08a4a', 3, 3); } },
  bell_shelf: P => { P.fill('#2b1d14'); for (const y of [0, 16]) { P.px(0, y, '#8a6238', S, 3).px(0, y, '#ad7c49', S, 1); for (let i = 0; i < 3; i++) { const x = 2 + i * 10, wrap = P.r() < 0.55, c = wrap ? ['#cfc3a8', '#b9ac90', '#a88f8a'][(P.r() * 3) | 0] : '#c99a45'; P.px(x + 2, y + 5, shade(c, 0.2), 4, 2).px(x + 1, y + 7, c, 6, 4).px(x, y + 11, shade(c, -0.12), 8, 3).px(x + 3, y + 6, shade(c, 0.35), 1, 5); if (wrap) P.px(x + 1, y + 9, shade(c, -0.35), 6, 1); else P.px(x + 4, y + 8, '#5e4420', 1, 5); P.px(x + 2, y + 14, '#e9dcc0', 4, 2); } } P.px(0, 0, '#6d4826', 1, S).px(31, 0, '#6d4826', 1, S); },
  night_top: P => P.mottle(['#2f5a4a', '#376652', '#40725a', '#4a7d62'], 4).speck(36, ['#5a9272', '#28503f'], 1, 2).speck(5, ['#8fd8c8'], 1, 1),
  night_side: P => { PAINT.dirt(P); for (let x = 0; x < S; x++) { const h = 6 + ((Math.sin(x * 0.9) + P.r() * 2.4) * 1.6 | 0); for (let y = 0; y < h; y++) P.px(x, y, ['#2f5a4a', '#376652', '#40725a', '#4a7d62'][Math.max(0, 3 - ((y / h * 4) | 0))]); P.px(x, h, '#3a2a22'); } },
  slate: P => { P.fill('#2f333c'); for (const [x, y, w, h] of [[0, 0, 15, 10], [16, 0, 16, 10], [0, 11, 9, 10], [10, 11, 14, 10], [25, 11, 7, 10], [0, 22, 17, 10], [18, 22, 14, 10]]) { const c = ['#4a505c', '#525865', '#5a606d', '#474c57'][(P.r() * 4) | 0]; P.px(x, y, c, w, h).px(x, y, shade(c, 0.16), w, 1).px(x, y + h - 1, shade(c, -0.15), w, 1); } P.speck(8, ['#6a7180'], 4, 1); },
  navy_brick: P => P.mottle(['#394669', '#415077', '#4a5a84'], 8).bricks(16, 8, '#222a42', '#6577a4', '#2c3754'),
  navy_tile: P => { P.fill('#161c30'); for (let y = 0; y < 4; y++) for (let x = -1; x < 5; x++) { const X = x * 8 + (y & 1) * 4, c = ['#27304e', '#2e385a', '#232b46'][(P.r() * 3) | 0]; P.px(X, y * 8, c, 7, 7).px(X, y * 8, shade(c, 0.25), 7, 1).px(X + 1, y * 8 + 7, shade(c, -0.1), 5, 1); } },
  amber_window: P => { P.fill('#3a2c22'); for (const x of [3, 17]) for (const y of [3, 17]) { P.px(x, y, '#ffbf5a', 12, 12).px(x + 1, y + 1, '#ffd98a', 10, 7).px(x, y + 9, '#f0a040', 12, 3).px(x + 2, y + 2, '#fff2c4', 3, 3); } P.px(0, 0, '#5a4532', S, 2).px(0, 0, '#5a4532', 2, S); },
  dark_window: P => { P.fill('#2a2630'); for (const x of [3, 17]) for (const y of [3, 17]) P.px(x, y, '#28344e', 12, 12).px(x + 1, y + 1, '#354464', 5, 3).px(x + 7, y + 6, '#1e283e', 4, 5); P.px(0, 0, '#463e46', S, 2).px(0, 0, '#463e46', 2, S); },
  white_tile: P => { P.mottle(['#dfe2e2', '#e8eaea', '#eff1f0'], 16); for (const q of [0, 16]) P.px(0, q, '#b9bebf', S, 1).px(q, 0, '#b9bebf', 1, S).px(0, q + 1, '#fbfcfb', S, 1); },
  mush_cap: P => { P.mottle(['#4fa8c4', '#5cb8d2', '#6cc8de'], 8); for (let i = 0; i < 9; i++) { const x = P.r() * 28, y = P.r() * 28; P.px(x, y, '#c8f6ff', 4, 3).px(x + 1, y - 1, '#c8f6ff', 2, 5); } },
  mush_stem: P => { for (let x = 0; x < S; x++) P.px(x, 0, ['#c9d4d0', '#d6e0dc', '#bcc8c4'][(P.r() * 3) | 0], 1, S); P.speck(12, ['#a3b2ae'], 1, 5); },
  glowshroom: P => { for (const [x, y, c] of [[9, 18, '#6cc8de'], [18, 13, '#8adcf0'], [23, 22, '#5cb8d2']]) { P.px(x, y, '#d6e0dc', 2, S - y); P.px(x - 3, y - 2, c, 8, 3).px(x - 2, y - 4, c, 6, 2).px(x - 1, y - 3, '#eaffff', 2, 1); } },
  curtain: P => { for (let x = 0; x < S; x++) { const k = Math.sin(x * 0.8) * 0.5 + 0.5; P.px(x, 0, ['#26315a', '#2f3c6c', '#3a4a80', '#465892'][(k * 3.9) | 0], 1, S); } P.px(0, 0, '#d9a546', S, 2).px(0, 30, '#1c2444', S, 2); },
  name_wall: P => { PAINT.white_tile(P); for (let y = 3; y < S; y += 5) { let x = 2; while (x < 28) { const w = 2 + ((P.r() * 4) | 0); P.px(x, y, '#5a6470', w, 2); x += w + 1 + (P.r() < 0.3 ? 2 : 0); } } },
  slogan: P => { PAINT.white_tile(P); P.px(0, 9, '#3a4a80', S, 14).px(0, 10, '#e8eaea', S, 1).px(0, 21, '#e8eaea', S, 1); for (let x = 3; x < 28; x += 6) P.px(x, 13, '#f4f0dc', 4, 1).px(x, 13, '#f4f0dc', 1, 6).px(x + 2, 15, '#f4f0dc', 2, 1).px(x, 18, '#f4f0dc', 4, 1); },
  iron_gate: P => { P.mottle(['#3e4148', '#474b53', '#50555e'], 8).frame('#6b717b', '#2a2c31', 3); P.px(15, 0, '#2a2c31', 2, S); for (const a of [6, 24]) for (const b of [5, 15, 25]) P.rivet(a, b, '#9aa1ab', '#2a2c31'); },
  salt_sand: P => { P.mottle(['#e9e2d2', '#f0eadc', '#f6f1e5', '#fbf8ef'], 8).speck(26, ['#dcd3bf', '#ffffff'], 2, 1); for (let i = 0; i < 4; i++) { const y = 3 + i * 8; for (let x = 0; x < S; x++) P.px(x, y + Math.round(Math.sin((x + i * 9) / S * 6.283) * 1.4), '#ddd4c0'); } },
  salt_crust: P => { P.mottle(['#f1eee6', '#f8f6f0', '#ffffff'], 8); let x = 0; for (const [a, b, c, d] of [[0, 9, 12, 14], [12, 14, 20, 6], [20, 6, 32, 9], [12, 14, 16, 27], [16, 27, 32, 24], [0, 24, 16, 27], [16, 27, 14, 32], [14, 0, 20, 6]]) for (let k = 0; k <= 20; k++) P.px(a + (c - a) * k / 20, b + (d - b) * k / 20, '#cfc8b8', 1, 1).px(a + (c - a) * k / 20, b + (d - b) * k / 20 + 1, '#ffffff', 1, 1); void x; },
  salt_rock: P => { P.mottle(['#d5ccba', '#e0d8c8', '#e9e3d5', '#cbbfa9'], 8); for (let i = 0; i < 6; i++) { const y = P.r() * 30, x = P.r() * 20; P.px(x, y, '#bdb09a', 8 + P.r() * 8, 1).px(x, y + 1, '#f4efe4', 7, 1); } },
  melted_sand: P => { P.mottle(['#c3dcb4', '#cfe6c0', '#dcf0cf', '#b4d2a6'], 8); for (let i = 0; i < 9; i++) { const x = P.r() * 26, y = P.r() * 28; P.px(x, y, '#f4ffe9', 5, 1).px(x, y + 1, '#f4ffe9', 1, 3).px(x + 5, y + 2, '#9fc08f', 1, 2); } },
  fulgurite: P => { P.mottle(['#bfe0ae', '#d2efc2', '#e6fbd8'], 8).frame('#9cc48c', '#f8fff0', 2); P.px(8, 5, '#ffffff', 2, 14).px(20, 12, '#ffffff', 2, 12); },
  salt_crystal: P => { for (const [x, h, c] of [[8, 12, '#f4f0e6'], [14, 20, '#ffffff'], [20, 15, '#ece6d8'], [25, 8, '#ffffff']]) for (let k = 0; k < h; k++) P.px(x + (k > h - 3 ? 1 : 0), S - 1 - k, k % 5 === 0 ? '#cfc6b4' : c, k > h - 3 ? 2 : 4, 1); },
  cover_plate: P => { P.mottle(['#2c3c6e', '#33457c', '#3b4f8a'], 16); for (const [x, y, w, h] of [[0, 0, 16, 16], [16, 0, 16, 16], [0, 16, 16, 16], [16, 16, 16, 16]]) P.px(x, y, '#5870ae', w, 1).px(x, y, '#5870ae', 1, h).px(x, y + h - 1, '#1c284e', w, 1).px(x + w - 1, y, '#1c284e', 1, h); for (const [x, y] of [[3, 3], [27, 3], [3, 27], [27, 27], [13, 13], [18, 18]]) P.px(x, y, '#d9a546', 2, 2); P.speck(5, ['#e8ecff'], 1, 1); },
  shade_cloth: P => { for (let x = 0; x < S; x++) for (let y = 0; y < S; y++) P.px(x, y, ['#4a68a0', '#5474ae', '#5e80ba', '#4462a0'][(x + (y >> 1)) & 3]); P.px(0, 0, '#e9e2d2', S, 2).px(0, 29, '#e9e2d2', S, 1); },
  carved_names: P => { PAINT.chalk_brick(P); for (let y = 2; y < S; y += 6) { let x = 1; while (x < 28) { const w = 3 + ((P.r() * 3) | 0); P.px(x, y, '#8a7d68', w, 1).px(x + 1, y + 1, '#8a7d68', 1, 2).px(x, y + 3, '#a4977f', w - 1, 1); x += w + 2; } } },
  rustgrass: P => blades(P, ['#7a5a34', '#a07b46', '#c39f62'], 11, 7, 18),
};
for (const k in orePal) PAINT['vein_' + k] = P => { const c = orePal[k]; P.mottle([c[0], c[1], shade(c[1], 0.1), c[2]], 8).speck(16, [c[3]], 2, 2).speck(12, [shade(c[0], -0.35)], 6, 2).speck(8, [c[3]], 4, 1); };

export const TILE = {}, TILE_CANVAS = [];
for (const b of BLOCKS) if (b.kind !== 'air' && b.kind !== 'entity') for (const t of Object.values(b.tiles)) if (!(t in TILE)) TILE[t] = Object.keys(TILE).length;

export async function buildTiles() {
  const names = Object.keys(TILE), data = new Uint8Array(names.length * S * S * 4);
  for (const n of names) {
    const P = painter(n); (PAINT[n] || (P => P.fill('#f0f')))(P);
    if (TILE_IMAGES[n]) try { const im = new Image(); im.src = TILE_IMAGES[n]; await im.decode(); P.g.clearRect(0, 0, S, S); P.g.imageSmoothingEnabled = false; P.g.drawImage(im, 0, 0, S, S); } catch { console.warn('그림을 못 읽음:', n); }
    const im = P.g.getImageData(0, 0, S, S).data;
    if (n === 'leaves') for (let i = 3; i < im.length; i += 4) im[i] = 255;
    data.set(im, TILE[n] * S * S * 4); TILE_CANVAS[TILE[n]] = P.cv;
  }
  const t = new THREE.DataArrayTexture(data, S, S, names.length);
  Object.assign(t, { colorSpace: THREE.SRGBColorSpace, magFilter: THREE.NearestFilter, minFilter: THREE.NearestMipmapLinearFilter, generateMipmaps: true, wrapS: THREE.RepeatWrapping, wrapT: THREE.RepeatWrapping, flipY: false, needsUpdate: true });
  return t;
}
