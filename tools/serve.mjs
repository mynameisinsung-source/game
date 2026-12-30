// 설치 없이 쓰는 작은 서버: node tools/serve.mjs [포트]
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
const root = normalize(fileURLToPath(new URL('..', import.meta.url))), port = +process.argv[2] || 5173;
const TYPE = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.glb': 'model/gltf-binary' };
createServer(async (q, r) => {
  try { let p = decodeURIComponent(new URL(q.url, 'http://x').pathname); if (p.endsWith('/')) p += 'index.html'; const f = normalize(join(root, p)); if (!f.startsWith(root.endsWith(sep) ? root : root + sep)) throw 0; const b = await readFile(f); r.writeHead(200, { 'content-type': TYPE[extname(f)] || 'application/octet-stream', 'cache-control': 'no-store' }); r.end(b); } catch { r.writeHead(404); r.end('not found'); }
}).listen(port, () => console.log(`게임 주소: http://localhost:${port}`));
