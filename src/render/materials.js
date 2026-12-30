// 블록 빛(햇빛·등불)을 받는 재질. 세 종류가 같은 빛 공식을 쓴다.
//  tile: 지형(꼭짓점 aData = 타일,햇빛,등불,그늘. 타일에 128이 더해 있으면 두 칸에 걸쳐 이어지는 그림. aE = 튀어나온 모서리)  inst: 기계(인스턴스 aL)  uni: 캐릭터(재질마다 uL)
import * as THREE from 'three';

export const shared = { uTiles: { value: null }, uRelief: { value: null }, uTime: { value: 0 } };
const LIGHT = `
  reflectedLight.directDiffuse *= smoothstep(0.15, 0.95, vL.x);
  reflectedLight.indirectDiffuse *= (0.04 + 0.96 * vL.x * vL.x) * vL.z;
  reflectedLight.indirectDiffuse += diffuseColor.rgb * (vec3(1.0, 0.74, 0.44) * vL.y * vL.y * 1.15 + 0.018) * vL.z;
`;
const SPEC = `
  reflectedLight.directSpecular *= smoothstep(0.15, 0.95, vL.x);
  reflectedLight.indirectSpecular *= mix(0.45, 1.0, metalnessFactor) * (0.06 + 0.94 * vL.x * vL.x) * vL.z;
  reflectedLight.indirectSpecular += material.specularColor * vec3(1.0, 0.74, 0.44) * vL.y * vL.y * 0.55 * vL.z;
`;
const NOISE = `
  float hs(vec3 p){ p = fract(p * 0.3183 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
  float vn3(vec3 p){ vec3 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(mix(hs(i), hs(i + vec3(1,0,0)), f.x), mix(hs(i + vec3(0,1,0)), hs(i + vec3(1,1,0)), f.x), f.y), mix(mix(hs(i + vec3(0,0,1)), hs(i + vec3(1,0,1)), f.x), mix(hs(i + vec3(0,1,1)), hs(i + vec3(1,1,1)), f.x), f.y), f.z); }\n`;
const TILEFRAG = `varying float vBig; varying vec3 vTile; varying vec4 vE; varying vec3 vP; varying vec3 vT; varying vec3 vB; varying vec2 vFace; uniform highp sampler2DArray uTiles; uniform highp sampler2DArray uRelief;`;
// opt.pbr: 금속 반사와 요철이 있는 재질 (PC의 '고운 그림')
export function lit(mode, params = {}, opt = {}) {
  const m = opt.pbr ? new THREE.MeshStandardMaterial(params) : new THREE.MeshLambertMaterial(params), own = { value: new THREE.Vector3(1, 0, 1) }, flash = { value: 0 };
  m.userData = { light: own, flash };
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, shared, { uL: own, uFlash: flash });
    let decl = 'varying vec3 vL; varying vec3 vQ; varying vec3 vQn;\n', body = '';
    if (mode === 'tile') {
      decl += 'attribute vec4 aData; attribute vec4 aE; varying vec3 vTile; varying vec4 vE; varying vec3 vP; varying vec3 vT; varying vec3 vB; varying vec2 vFace; uniform float uTime;\n';
      // 면이 향한 축(af)으로 그림을 편다. 둥글린 땅도 옆 칸과 이어진다
      body = `vL = vec3(aData.y, aData.z, aData.w) / vec3(60.0, 60.0, 255.0); vP = position; vE = aE; vFace = uv; float id = aData.x; vec2 st = uv;
        vec3 af = abs(normal.y) > max(abs(normal.x), abs(normal.z)) ? vec3(0.0, sign(normal.y), 0.0) : abs(normal.x) > abs(normal.z) ? vec3(sign(normal.x), 0.0, 0.0) : vec3(0.0, 0.0, sign(normal.z));
        ${opt.cut ? '' : 'af = aFace.y == 0.0 && aFace.x == 0.0 && aFace.z == 0.0 ? af : aFace.xyz;'}
        vec3 tt = af.y != 0.0 ? vec3(1.0, 0.0, 0.0) : vec3(af.z, 0.0, -af.x), bb = -cross(af, tt);
        if (id > 127.5) { id -= 128.0; st = vec2(dot(position, tt), dot(position, bb)) * 0.5; }
        vTile = vec3(st, id); vT = normalMatrix * tt; vB = normalMatrix * bb;`;
      if (!opt.cut) { decl += 'attribute vec3 aFace; varying float vBig;\n' + NOISE; body += 'vBig = vn3(position * 0.11) * 0.6 + vn3(position * 0.37 + 7.0) * 0.4;'; }
      if (opt.sway) body += 'if (uv.y < 0.5 && aData.w > 253.5 && aData.w < 254.5) { float w = uTime * 1.7 + position.x * 0.9 + position.z * 0.7; transformed.x += sin(w) * 0.05; transformed.z += cos(w * 0.8) * 0.05; }';
    }
    else if (mode === 'inst') { decl += 'attribute vec2 aL;\n'; body = 'vL = vec3(aL, 1.0); vQ = position; vQn = normal;'; }
    else { decl += 'uniform vec3 uL;\n'; body = 'vL = uL; vQ = position; vQn = normal;'; }
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n' + decl).replace('#include <begin_vertex>', '#include <begin_vertex>\n' + body);
    let map = mode === 'tile'
      ? (opt.cut
        ? `vec2 du = fwidth(vTile.xy) * 256.0; float ed = min(max(1.0, max(du.x, du.y)) * 0.75 / 256.0, 0.2); vec4 tx = texture(uTiles, vec3(clamp(vTile.xy, ed, 1.0 - ed), floor(vTile.z + 0.5))); float al = tx.a * (1.0 + max(0.0, log2(max(du.x, du.y))) * 0.22);
          al = clamp((al - 0.45) / max(fwidth(al), 0.02) + 0.5, 0.0, 1.0); if (al < 0.08) discard; diffuseColor.rgb *= tx.rgb; diffuseColor.a = al;`
        : `vec4 tx = texture(uTiles, vec3(vTile.xy, floor(vTile.z + 0.5))); diffuseColor.rgb *= tx.rgb;
          // 넓은 땅이 한 가지 색으로 보이지 않게 크게 얼룩진 밝기를 얹는다
          diffuseColor.rgb *= 0.86 + 0.28 * vBig;`)
      : (params.map ? '#include <map_fragment>\n' : '') + (opt.plain ? '' : 'vec3 q = floor((vQ - vQn * 0.015) * 24.0); float qn = fract(sin(dot(q, vec3(12.9898, 78.233, 37.719))) * 43758.5453); diffuseColor.rgb *= 0.88 + 0.22 * qn;');
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', `#include <common>\nvarying vec3 vL; varying vec3 vQ; varying vec3 vQn; uniform float uFlash; ${mode === 'tile' ? TILEFRAG : ''}`)
      .replace('#include <map_fragment>', map)
      .replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>' + (opt.cut ? '\nnormal = normalize(vNormal);' : '')) // 풀잎은 뒷면도 하늘을 본다
      .replace('#include <normal_fragment_maps>', mode === 'tile' && !opt.cut ? `#include <normal_fragment_maps>\n${opt.relief ? 'vec3 rl = texture(uRelief, vec3(vTile.xy, floor(vTile.z + 0.5))).xyz;' : 'vec3 rl = vec3(0.5, 0.5, 0.9);'} vec2 tn = (rl.xy * 2.0 - 1.0) * 1.25;
        // 벽돌과 상자는 모서리를 살짝 깎은 것처럼 빛을 굴린다
        vec4 eg = vE * smoothstep(vec4(0.075), vec4(0.0), vec4(vFace.x, 1.0 - vFace.x, vFace.y, 1.0 - vFace.y)); tn += vec2(eg.y - eg.x, eg.w - eg.z) * 0.9;
        normal = normalize(normal + normalize(vT) * tn.x + normalize(vB) * tn.y); diffuseColor.rgb *= 1.0 + 0.16 * max(max(eg.x, eg.y), max(eg.z, eg.w));` : '#include <normal_fragment_maps>')
      .replace('#include <roughnessmap_fragment>', opt.relief === 'full' ? 'vec3 rq = texture(uRelief, vec3(vTile.xy, floor(vTile.z + 0.5))).xyz; float roughnessFactor = rq.z > 0.5 ? rq.z * 2.0 - 1.0 : 1.0 - rq.z * 2.0; roughnessFactor = max(roughnessFactor, 0.2);' : '#include <roughnessmap_fragment>')
      .replace('#include <metalnessmap_fragment>', opt.relief === 'full' ? 'float metalnessFactor = 1.0 - smoothstep(0.44, 0.5, rq.z);' : '#include <metalnessmap_fragment>')
      .replace('#include <lights_fragment_end>', '#include <lights_fragment_end>\n' + LIGHT + (opt.pbr ? SPEC : ''))
      .replace('#include <opaque_fragment>', 'outgoingLight = mix(outgoingLight, vec3(1.0, 0.35, 0.25), uFlash);\n#include <opaque_fragment>');
  };
  m.customProgramCacheKey = () => mode + JSON.stringify(opt) + !!params.map + !!params.normalMap;
  return m;
}
export const water = { top: { value: new THREE.Color() }, hor: { value: new THREE.Color() }, sunDir: { value: new THREE.Vector3(0, 1, 0) }, sunCol: { value: new THREE.Color() } }; // 하늘(Sky)이 채운다
export function waterMaterial() {
  const m = lit('tile', { transparent: true, opacity: 0.8, side: THREE.DoubleSide, depthWrite: true }, { cut: true }), base = m.onBeforeCompile;
  m.onBeforeCompile = s => {
    base(s); Object.assign(s.uniforms, { wTop: water.top, wHor: water.hor, wSun: water.sunDir, wCol: water.sunCol });
    s.vertexShader = s.vertexShader.replace('varying vec3 vL;', 'varying vec3 vWn; varying vec3 vL;').replace('vL = vec3(aData.y', 'vWn = normal; if (normal.y > 0.5) transformed.y += -0.14 + sin(uTime * 1.3 + position.x * 0.8 + position.z * 0.5) * 0.035; vL = vec3(aData.y');
    s.fragmentShader = s.fragmentShader.replace('varying vec3 vL;', `varying vec3 vWn; uniform float uTime; uniform vec3 wTop, wHor, wSun, wCol; varying vec3 vL;
        float wh(vec2 p){ float t = uTime; return sin(p.x * 1.7 + t * 1.1 + sin(p.y * 1.1 - t * 0.5) * 1.3) * 0.5 + sin(p.y * 2.3 - t * 0.9 + sin(p.x * 1.6 + t * 0.4) * 1.2) * 0.4 + sin((p.x + p.y) * 4.1 + t * 1.6 + sin(p.x * 2.7 - t) * 0.8) * 0.16 + sin((p.x * 0.8 - p.y) * 6.3 - t * 2.1) * 0.08; }`)
      .replace(/vec2 du = fwidth[\s\S]*?diffuseColor\.a = al;/, `float w0 = wh(vP.xz), e1 = 0.06; vec2 gr = vec2(wh(vP.xz + vec2(e1, 0.0)) - w0, wh(vP.xz + vec2(0.0, e1)) - w0) / e1; diffuseColor.rgb = mix(vec3(0.018, 0.13, 0.20), vec3(0.05, 0.30, 0.36), w0 * 0.42 + 0.5);`)
      .replace('#include <opaque_fragment>', `if (vWn.y > 0.5) { vec3 Vd = normalize(cameraPosition - vP); float dist = length(cameraPosition - vP); vec3 wn = normalize(vec3(-gr.x, 1.0 / (0.075 / (1.0 + dist * 0.03)), -gr.y)); wn = Vd.y < 0.0 ? -wn : wn; float fr = 0.03 + 0.97 * pow(1.0 - max(dot(wn, Vd), 0.0), 5.0); vec3 rd = reflect(-Vd, wn); vec3 sk = mix(wHor, wTop, pow(clamp(abs(rd.y), 0.0, 1.0), 0.5)); float lit0 = smoothstep(0.1, 0.9, vL.x);
          outgoingLight = mix(outgoingLight, sk, fr * 0.85 * lit0); float gl = pow(max(dot(rd, wSun), 0.0), 380.0); outgoingLight += wCol * gl * 2.6 * lit0; diffuseColor.a = clamp(diffuseColor.a + fr * 0.4 + gl, 0.0, 0.97); }
        #include <opaque_fragment>`);
  };
  m.customProgramCacheKey = () => 'water2';
  return m;
}

// 재질 그림은 모델마다 넣지 않고 이름으로 함께 쓴다: assets/textures/<재질>_{color,normal,orm}.webp
export const TEXTURED = ['brass', 'canvas', 'copper', 'driftwood', 'floured', 'iron', 'leather', 'linen', 'millstone', 'moss', 'navy', 'navycloth', 'oak', 'pine', 'redsail', 'rust', 'steel', 'stone', 'whitecloth'];
const maps = {}; export const surface = { env: null };
export async function loadSurfaces(renderer) {
  const L = new THREE.TextureLoader(), aniso = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  await Promise.all(TEXTURED.flatMap(n => ['color', 'normal', 'orm'].map(async k => { try { const t = await L.loadAsync(`assets/textures/${n}_${k}.webp`); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.flipY = false; t.anisotropy = aniso; if (k === 'color') t.colorSpace = THREE.SRGBColorSpace; (maps[n] ||= {})[k] = t; } catch { /* 그림이 없으면 정점 색만 쓴다 */ } })));
  // 반사에 비칠 하늘과 땅
  const s = new THREE.Scene(), g = new THREE.SphereGeometry(10, 32, 16); s.add(new THREE.Mesh(g, new THREE.ShaderMaterial({ side: THREE.BackSide, vertexShader: 'varying vec3 p; void main(){ p = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: 'varying vec3 p; void main(){ vec3 d = normalize(p); vec3 c = d.y > 0.0 ? mix(vec3(1.25, 1.2, 1.1), vec3(0.42, 0.68, 1.1), pow(d.y, 0.5)) : mix(vec3(0.55, 0.47, 0.36), vec3(0.16, 0.13, 0.10), pow(-d.y, 0.5)); c += vec3(5.0, 4.3, 3.2) * smoothstep(0.93, 0.99, dot(d, normalize(vec3(0.5, 0.7, 0.45)))); c += vec3(0.8, 0.9, 1.1) * smoothstep(0.8, 0.95, dot(d, normalize(vec3(-0.8, 0.35, -0.4)))); gl_FragColor = vec4(c, 1.0); }' })));
  const pm = new THREE.PMREMGenerator(renderer); surface.env = pm.fromScene(s, 0.02).texture; pm.dispose();
}
export function dress(name) { const t = maps[name.replace(/\.\d+$/, '')]; return t ? { map: t.color, normalMap: t.normal, roughnessMap: t.orm, metalnessMap: t.orm, roughness: 1, metalness: 1 } : null; }
