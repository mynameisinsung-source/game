// 원본 GLB를 게임용 두 벌로 가볍게 만든다.
//   hi  : PC용. 삼각형만 줄이고 그림은 뺀다. 게임이 재질 이름으로 assets/textures/의 그림을 붙인다
//   lite: 휴대폰용. 그림 색을 정점 색에 구워 재질 하나로 합친다
// 사용법: 게임 밖의 빈 폴더에서
//   npm i @gltf-transform/core@4 @gltf-transform/extensions@4 @gltf-transform/functions@4 meshoptimizer sharp
//   이 파일을 그 폴더에 복사하고 node pack-models.mjs <원본 폴더> <게임의 assets/models>
import { NodeIO, Logger } from '@gltf-transform/core';
import { ALL_EXTENSIONS, KHRMaterialsEmissiveStrength } from '@gltf-transform/extensions';
import { dedup, resample, weld, simplifyPrimitive, joinPrimitives, quantize, prune } from '@gltf-transform/functions';
import { MeshoptSimplifier } from 'meshoptimizer';
import sharp from 'sharp';
import fs from 'node:fs';
import path from 'node:path';

const [src, dst] = process.argv.slice(2), io = new NodeIO().registerExtensions(ALL_EXTENSIONS); await MeshoptSimplifier.ready;
const lin = c => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
const tris = d => d.getRoot().listMeshes().reduce((s, m) => s + m.listPrimitives().reduce((a, p) => a + (p.getIndices()?.getCount() ?? p.getAttribute('POSITION').getCount()) / 3, 0), 0);
// 게임에는 반사가 없어서 쇠붙이가 어둡게 보인다. 그만큼 밝힌다.
const metal = m => (/brass|gold/i.test(m.getName()) ? 1.75 : /copper|iron|steel|metal/i.test(m.getName()) ? 1.5 : 1);
const GOAL = { hi: { machine: 9000, char: 42000, boss: 60000 }, lite: { machine: 1300, char: 9000, boss: 14000 } }, MANY = /^(steam_pipe|shaft|cog|big_cog|belt|gearbox|mirror)$/, ERR = { hi: 0.0015, lite: 0.02, char: 0.0025 };

for (const mode of ['hi', 'lite']) {
  const out = path.join(dst, mode); fs.mkdirSync(out, { recursive: true }); let sum = 0;
  for (const f of fs.readdirSync(src).filter(f => f.endsWith('.glb')).sort()) {
    const d = await io.read(path.join(src, f)); d.setLogger(new Logger(Logger.Verbosity.SILENT)); const R = d.getRoot(), before = tris(d), key = f.slice(0, -4);
    for (const m of R.listMaterials()) { if (mode === 'hi') { m.setNormalTexture(null).setMetallicRoughnessTexture(null).setOcclusionTexture(null).setBaseColorTexture(null).setEmissiveTexture(null); continue; } m.setNormalTexture(null).setMetallicRoughnessTexture(null).setOcclusionTexture(null).setMetallicFactor(0).setRoughnessFactor(1); }
    const skin = R.listSkins().length > 0; // 캐릭터는 여럿이 동시에 움직이므로 PC에서도 재질을 합친다
    if (mode === 'lite') {
      const one = d.createMaterial('lite'), glow = new Map();
      for (const mesh of R.listMeshes()) for (const p of mesh.listPrimitives()) {
        const m = p.getMaterial(), t = m.getBaseColorTexture(), f4 = m.getBaseColorFactor(), k = metal(m); let c = [1, 1, 1];
        if (t) { const { data, info } = await sharp(t.getImage()).removeAlpha().raw().toBuffer({ resolveWithObject: true }); c = [0, 0, 0]; const n = info.width * info.height; for (let i = 0; i < n; i++) for (let j = 0; j < 3; j++) c[j] += lin(data[i * 3 + j] / 255) / n; }
        const pos = p.getAttribute('POSITION'), old = p.getAttribute('COLOR_0'), n = pos.getCount(), a = new Uint16Array(n * 4), e = []; for (let i = 0; i < n; i++) { if (old) old.getElement(i, e); else e[0] = e[1] = e[2] = 1; for (let j = 0; j < 3; j++) a[i * 4 + j] = Math.round(65535 * Math.min(1, c[j] * f4[j] * e[j] * k)); a[i * 4 + 3] = 65535; }
        p.setAttribute('COLOR_0', d.createAccessor().setType('VEC4').setArray(a).setNormalized(true).setBuffer(R.listBuffers()[0])); p.setAttribute('TEXCOORD_0', null);
        const em = m.getEmissiveFactor(), str = m.getExtension('KHR_materials_emissive_strength'); let mat = one;
        if (em[0] + em[1] + em[2] > 0.05 || f4[3] < 0.98) { const id = m.getName(); mat = glow.get(id) || d.createMaterial(id).setEmissiveFactor(em).setAlphaMode(m.getAlphaMode()).setBaseColorFactor([1, 1, 1, f4[3]]); if (str) mat.setExtension('KHR_materials_emissive_strength', str); glow.set(id, mat); }
        p.setMaterial(mat);
      }
      for (const mesh of R.listMeshes()) { const by = new Map(); for (const p of mesh.listPrimitives()) { const k = p.getMaterial(); by.set(k, [...(by.get(k) || []), p]); } for (const [, ps] of by) if (ps.length > 1) { const j = joinPrimitives(ps); ps.forEach(p => mesh.removePrimitive(p)); mesh.addPrimitive(j); } }
    }
    await d.transform(dedup({ keepUniqueNames: true }), resample(), weld());
    const goal = GOAL[mode][/^(boss|sail|heap|bighand|smallhand|nureum)$/.test(key) ? 'boss' : skin ? 'char' : 'machine'] * (mode === 'hi' && MANY.test(key) ? 0.4 : 1), ratio = Math.min(1, goal / tris(d));
    if (ratio < 1) for (const mesh of R.listMeshes()) for (const p of mesh.listPrimitives()) simplifyPrimitive(p, { simplifier: MeshoptSimplifier, ratio, error: skin ? ERR.char : mode === 'hi' && MANY.test(key) ? 0.006 : ERR[mode] });
    await d.transform(quantize({ pattern: /^(NORMAL|COLOR|JOINTS|WEIGHTS)/, quantizeNormal: 8, quantizeColor: 8, quantizeWeight: 8 }), prune({ keepLeaves: true, keepExtras: true, keepAttributes: true }));
    await io.write(path.join(out, f), d); const kb = fs.statSync(path.join(out, f)).size / 1024; sum += kb; console.log(mode, key.padEnd(13), before, '→', Math.round(tris(d)), `${kb | 0}KB`);
  }
  console.log(mode, 'total', (sum / 1024).toFixed(1), 'MB');
}
