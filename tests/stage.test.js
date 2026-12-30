// 대본 지문 바꾸기: 앞부분이 실제 대본에 있고, 화면 연출 말이 남지 않는다
import test from 'node:test';
import assert from 'node:assert/strict';
import { SCENES } from '../src/data/story.js';
import { SCENES as RAW } from '../src/data/act1.js';
import * as A2 from '../src/data/act2.js';
import * as A3 from '../src/data/act3.js';
import * as A4 from '../src/data/act4.js';
import * as A5 from '../src/data/act5.js';
import * as A6 from '../src/data/act6.js';
import { STAGE_HEADS, STAGE_ART } from '../src/data/stage.js';
import { ART_KEYS } from '../src/ui/endart.js';
const texts = o => Object.values(o).flatMap(s => { const go = t => t.flatMap(x => [x.type === 'action' ? x.text : null, ...(x.options || []).flatMap(q => go(q.reply || []))]).filter(Boolean); return go(s.steps || []); });
test('연출 지문과 그림 이름이 맞다', () => { const raw = [RAW, ...[A2, A3, A4, A5, A6].flatMap(m => Object.values(m))].flatMap(texts); for (const h of STAGE_HEADS) assert.ok(raw.some(t => t.startsWith(h)), h); for (const a of STAGE_ART) assert.ok(ART_KEYS.includes(a), a); const left = texts(SCENES).filter(t => /화면|^전투|배경음악/.test(t)); assert.deepEqual(left, []); });
