// story-data/ 의 대사와 혼잣말에서 게임이 쓰는 부분만 뽑아 src/data/act1.js 로 옮긴다.
// 사용: node tools/import-story.mjs [story-data 폴더]
import { readFileSync, writeFileSync } from 'node:fs';
const dir = process.argv[2] || 'story-data', read = f => JSON.parse(readFileSync(`${dir}/${f}.json`, 'utf8'));
const scenes = Object.fromEntries(read('dialogue').filter(s => /^S(0\d|10)$/.test(s.id)).map(s => [s.id, { title: s.title, steps: s.steps }]));
const barks = {};
for (const b of read('barks')) if (['딸깍', '배막동', '구월'].includes(b.speaker) && !b.when.includes('뒤') && !b.when.includes('5막')) (barks[b.when.replace(/_.*/, '')] ||= []).push([b.speaker, b.text]);
writeFileSync('src/data/act1.js', `// 자동으로 만든 파일입니다. 고치려면 story-data/ 를 고치고 tools/import-story.mjs 를 실행하세요.\nexport const SCENES = ${JSON.stringify(scenes, null, 1)};\nexport const BARKS = ${JSON.stringify(barks, null, 1)};\n`);
console.log('장면', Object.keys(scenes).length, '혼잣말', Object.keys(barks).join(', '));
