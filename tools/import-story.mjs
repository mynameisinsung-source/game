// story-data/ 의 대사와 혼잣말에서 게임이 쓰는 부분만 뽑아 src/data/act1.js ~ act6.js 로 옮긴다.
// 사용: node tools/import-story.mjs [story-data 폴더]
import { readFileSync, writeFileSync } from 'node:fs';
const dir = process.argv[2] || 'story-data', read = f => JSON.parse(readFileSync(`${dir}/${f}.json`, 'utf8'));
const pick = re => Object.fromEntries(read('dialogue').filter(s => re.test(s.id)).map(s => [s.id, { title: s.title, steps: s.steps }])), scenes = pick(/^S(0\d|10)$/), act2 = pick(/^S1[1-6]$/), act3 = pick(/^S(1[7-9]|2[01])$/), act4 = pick(/^S2[2-9]$/), act5 = pick(/^S3[0-4]$/);
const act6 = pick(/^S(3[5-9]|4[0-2])$/);
const barks = {};
for (const b of read('barks')) if (['딸깍', '배막동', '구월', '나래'].includes(b.speaker) && !b.when.includes('뒤') && !b.when.includes('5막') && !/^(한낮|굴대)/.test(b.when)) (barks[b.when.replace(/_.*/, '')] ||= []).push([b.speaker, b.text]);
writeFileSync('src/data/act1.js', `// 자동으로 만든 파일입니다. 고치려면 story-data/ 를 고치고 tools/import-story.mjs 를 실행하세요.\nexport const SCENES = ${JSON.stringify(scenes, null, 1)};\nexport const BARKS = ${JSON.stringify(barks, null, 1)};\n`);
writeFileSync('src/data/act2.js', `// 자동으로 만든 파일입니다. 고치려면 story-data/ 를 고치고 tools/import-story.mjs 를 실행하세요.\nexport const SCENES2 = ${JSON.stringify(act2, null, 1)};\n`);
writeFileSync('src/data/act3.js', `// 자동으로 만든 파일입니다. 고치려면 story-data/ 를 고치고 tools/import-story.mjs 를 실행하세요.\nexport const SCENES3 = ${JSON.stringify(act3, null, 1)};\n`);
writeFileSync('src/data/act4.js', `// 자동으로 만든 파일입니다. 고치려면 story-data/ 를 고치고 tools/import-story.mjs 를 실행하세요.\nexport const SCENES4 = ${JSON.stringify(act4, null, 1)};\n`);
writeFileSync('src/data/act5.js', `// 자동으로 만든 파일입니다. 고치려면 story-data/ 를 고치고 tools/import-story.mjs 를 실행하세요.\nexport const SCENES5 = ${JSON.stringify(act5, null, 1)};\n`);
writeFileSync('src/data/act6.js', `// 자동으로 만든 파일입니다. 고치려면 story-data/ 를 고치고 tools/import-story.mjs 를 실행하세요.\nexport const SCENES6 = ${JSON.stringify(act6, null, 1)};\n`);
console.log('장면', Object.keys(scenes).length + Object.keys(act2).length + Object.keys(act3).length + Object.keys(act4).length + Object.keys(act5).length + Object.keys(act6).length, '혼잣말', Object.keys(barks).join(', '));
