// GLB 용량 줄이기: node optimize.mjs <넣을 폴더> <나올 폴더> [full|game|library]
//   full     그림을 WebP로 바꾼다. 모양과 움직이는 조각은 그대로다.
//   game     거기에 게임이 읽지 않는 법선·금속성 그림을 뺀다. (게임에 넣을 때 프로토타입의 pack-models가 한 번 더 줄인다)
//   library  거기에 눈에 잘 안 띄는 만큼 삼각형을 줄인다.
import { NodeIO, Logger } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { dedup, prune, quantize, resample, simplify, textureCompress, weld } from '@gltf-transform/functions';
import { MeshoptSimplifier } from 'meshoptimizer';
import sharp from 'sharp';
import fs from 'node:fs';
import path from 'node:path';
const [src, dst, mode = 'full'] = process.argv.slice(2), io = new NodeIO().registerExtensions(ALL_EXTENSIONS); let a = 0, b = 0;
await MeshoptSimplifier.ready; fs.mkdirSync(dst, { recursive: true });
for (const f of fs.readdirSync(src).filter(f => f.endsWith('.glb'))) {
  const d = await io.read(path.join(src, f)), root = d.getRoot(), skinned = root.listSkins().length > 0; d.setLogger(new Logger(Logger.Verbosity.SILENT));
  if (mode !== 'full') for (const m of root.listMaterials()) {
    if (m.getMetallicRoughnessTexture()) m.setMetallicFactor(0.3).setRoughnessFactor(0.6);
    m.setNormalTexture(null).setMetallicRoughnessTexture(null).setOcclusionTexture(null);
  }
  const steps = [dedup(), resample(), weld()];
  if (mode === 'library') steps.push(simplify({ simplifier: MeshoptSimplifier, ratio: 0.4, error: 0.004 }));
  // 위치를 정수로 바꾸면 노드 크기가 바뀐다. 조각이 따로 도는 기계는 그대로 두고, 뼈로 움직이는 캐릭터만 바꾼다.
  steps.push(quantize({ pattern: skinned ? /^(POSITION|NORMAL|COLOR|JOINTS|WEIGHTS)/ : /^(NORMAL|COLOR)/, quantizePosition: 16, quantizeNormal: 10, quantizeColor: 8, quantizeWeight: 8 }));
  steps.push(textureCompress({ encoder: sharp, targetFormat: 'webp', resize: [512, 512], quality: 82 }), prune({ keepLeaves: true, keepExtras: true, keepAttributes: true }));
  await d.transform(...steps); await io.write(path.join(dst, f), d);
  a += fs.statSync(path.join(src, f)).size; b += fs.statSync(path.join(dst, f)).size;
}
console.log(path.basename(dst), mode, (a / 1e6).toFixed(1), '→', (b / 1e6).toFixed(1), 'MB');
