// 블록 빛(햇빛·등불)을 받는 재질. 세 종류가 같은 빛 공식을 쓴다.
//  tile: 지형(꼭짓점 aData = 타일,햇빛,등불,그늘)  inst: 기계(인스턴스 aL)  uni: 캐릭터(재질마다 uL)
import * as THREE from 'three';

export const shared = { uTiles: { value: null }, uTime: { value: 0 } };
const LIGHT = `
  reflectedLight.directDiffuse *= smoothstep(0.15, 0.95, vL.x);
  reflectedLight.indirectDiffuse *= (0.04 + 0.96 * vL.x * vL.x) * vL.z;
  reflectedLight.indirectDiffuse += diffuseColor.rgb * (vec3(1.0, 0.74, 0.44) * vL.y * vL.y * 1.15 + 0.018) * vL.z;
`;
export function lit(mode, params = {}, opt = {}) {
  const m = new THREE.MeshLambertMaterial(params), own = { value: new THREE.Vector3(1, 0, 1) }, flash = { value: 0 };
  m.userData = { light: own, flash };
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, shared, { uL: own, uFlash: flash });
    let decl = 'varying vec3 vL; varying vec3 vQ; varying vec3 vQn;\n', body = '';
    if (mode === 'tile') { decl += 'attribute vec4 aData; varying vec3 vTile; uniform float uTime;\n'; body = 'vL = vec3(aData.y, aData.z, aData.w) / vec3(60.0, 60.0, 255.0); vTile = vec3(uv, aData.x);'; if (opt.sway) body += 'if (uv.y < 0.5 && aData.w > 253.5 && aData.w < 254.5) { float w = uTime * 1.7 + position.x * 0.9 + position.z * 0.7; transformed.x += sin(w) * 0.05; transformed.z += cos(w * 0.8) * 0.05; }'; }
    else if (mode === 'inst') { decl += 'attribute vec2 aL;\n'; body = 'vL = vec3(aL, 1.0); vQ = position; vQn = normal;'; }
    else { decl += 'uniform vec3 uL;\n'; body = 'vL = uL; vQ = position; vQn = normal;'; }
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n' + decl).replace('#include <begin_vertex>', '#include <begin_vertex>\n' + body);
    let map = mode === 'tile'
      ? `vec4 tx = texture(uTiles, vec3(vTile.xy, floor(vTile.z + 0.5)));\n${opt.cut ? 'if (tx.a < 0.45) discard;' : ''} diffuseColor.rgb *= mix(vec3(dot(tx.rgb, vec3(0.3, 0.59, 0.11))), tx.rgb, 0.86);`
      : (params.map ? '#include <map_fragment>\n' : '') + (opt.plain ? '' : 'vec3 q = floor((vQ - vQn * 0.015) * 24.0); float qn = fract(sin(dot(q, vec3(12.9898, 78.233, 37.719))) * 43758.5453); diffuseColor.rgb *= 0.88 + 0.22 * qn;');
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', `#include <common>\nvarying vec3 vL; varying vec3 vQ; varying vec3 vQn; uniform float uFlash; ${mode === 'tile' ? 'varying vec3 vTile; uniform sampler2DArray uTiles;' : ''}`)
      .replace('#include <map_fragment>', map)
      .replace('#include <lights_fragment_end>', '#include <lights_fragment_end>\n' + LIGHT)
      .replace('#include <opaque_fragment>', 'outgoingLight = mix(outgoingLight, vec3(1.0, 0.35, 0.25), uFlash);\n#include <opaque_fragment>');
  };
  m.customProgramCacheKey = () => mode + JSON.stringify(opt) + !!params.map;
  return m;
}
export function waterMaterial() {
  const m = lit('tile', { transparent: true, opacity: 0.72, side: THREE.DoubleSide, depthWrite: true }), base = m.onBeforeCompile;
  m.onBeforeCompile = s => {
    base(s);
    s.vertexShader = s.vertexShader.replace('varying vec3 vL;', 'varying vec3 vW; varying vec3 vL;').replace('vL = vec3(aData.y', 'vW = position; if (normal.y > 0.5) transformed.y += -0.14 + sin(uTime * 1.3 + position.x * 0.8 + position.z * 0.5) * 0.035; vL = vec3(aData.y');
    s.fragmentShader = s.fragmentShader.replace('varying vec3 vL;', 'varying vec3 vW; uniform float uTime; varying vec3 vL;')
      .replace(/diffuseColor\.rgb \*= mix\(vec3\(dot\(tx.*?0\.86\);/, `vec2 p = floor(vW.xz * 8.0) / 8.0; float t = floor(uTime * 6.0) / 6.0;
        float a = sin(p.x * 2.1 + t * 0.9 + sin(p.y * 1.7 - t * 0.6) * 1.6) * sin(p.y * 2.6 - t * 0.7 + sin(p.x * 1.3 + t * 0.4) * 1.4);
        diffuseColor.rgb = mix(vec3(0.05, 0.22, 0.36), vec3(0.10, 0.42, 0.52), a * 0.5 + 0.5); if (a > 0.86) { diffuseColor.rgb = vec3(0.62, 0.86, 0.9); diffuseColor.a = 0.85; }`);
  };
  m.customProgramCacheKey = () => 'water';
  return m;
}
