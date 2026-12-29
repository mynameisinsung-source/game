import {NodeIO} from '@gltf-transform/core';import {ALL_EXTENSIONS} from '@gltf-transform/extensions';import {resample,quantize,dedup,prune,weld} from '@gltf-transform/functions';import fs from 'fs';import path from 'path';
import {Logger} from '@gltf-transform/core';
const io=new NodeIO().registerExtensions(ALL_EXTENSIONS);const [src,dst]=process.argv.slice(2);fs.mkdirSync(dst,{recursive:true});let a=0,b=0;
for(const f of fs.readdirSync(src).filter(f=>f.endsWith('.glb'))){const d=await io.read(path.join(src,f));d.setLogger(new Logger(Logger.Verbosity.SILENT));await d.transform(dedup(),resample(),weld(),quantize({pattern:/^(NORMAL|COLOR|JOINTS|WEIGHTS)/,quantizeNormal:10,quantizeColor:8,quantizeWeight:8}),prune({keepLeaves:true,keepExtras:true,keepAttributes:true}));await io.write(path.join(dst,f),d);a+=fs.statSync(path.join(src,f)).size;b+=fs.statSync(path.join(dst,f)).size;}
console.log(path.basename(src),(a/1e6).toFixed(1),'→',(b/1e6).toFixed(1));
