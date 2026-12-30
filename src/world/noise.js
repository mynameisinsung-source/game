// 시드 고정 난수와 그래디언트 노이즈
export function rng(seed) {
  let a = seed >>> 0;
  return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
export function makeNoise(seed) {
  const r = rng(seed), p = new Uint8Array(512), base = [...Array(256).keys()];
  for (let i = 255; i > 0; i--) { const j = (r() * (i + 1)) | 0;[base[i], base[j]] = [base[j], base[i]]; }
  for (let i = 0; i < 512; i++) p[i] = base[i & 255];
  const f = t => t * t * t * (t * (t * 6 - 15) + 10);
  const g = (h, x, y, z) => { h &= 15; const u = h < 8 ? x : y, v = h < 4 ? y : h === 12 || h === 14 ? x : z; return ((h & 1) ? -u : u) + ((h & 2) ? -v : v); };
  const n3 = (x, y, z) => {
    const X0 = Math.floor(x), Y0 = Math.floor(y), Z0 = Math.floor(z), X = X0 & 255, Y = Y0 & 255, Z = Z0 & 255;
    x -= X0; y -= Y0; z -= Z0;
    const u = f(x), v = f(y), w = f(z), A = p[X] + Y, AA = p[A] + Z, AB = p[A + 1] + Z, C = p[X + 1] + Y, CA = p[C] + Z, CB = p[C + 1] + Z;
    const l = (t, a, b) => a + t * (b - a);
    return l(w, l(v, l(u, g(p[AA], x, y, z), g(p[CA], x - 1, y, z)), l(u, g(p[AB], x, y - 1, z), g(p[CB], x - 1, y - 1, z))),
      l(v, l(u, g(p[AA + 1], x, y, z - 1), g(p[CA + 1], x - 1, y, z - 1)), l(u, g(p[AB + 1], x, y - 1, z - 1), g(p[CB + 1], x - 1, y - 1, z - 1))));
  };
  const fbm = (x, z, oct = 4) => { let s = 0, a = 1, t = 0; for (let i = 0; i < oct; i++) { s += a * n3(x, i * 7.3, z); t += a; a *= 0.5; x *= 2; z *= 2; } return s / t; };
  return { n3, fbm };
}
