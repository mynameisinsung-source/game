// 지역 음악 자료: 모든 지역에 노래가 있고 음 번호가 음계 안에 있다
import test from 'node:test';
import assert from 'node:assert/strict';
import { SONGS } from '../src/ui/audio.js';
import { REGIONS } from '../src/game/region.js';
test('지역마다 노래가 있다', () => { for (const k in REGIONS) { const s = SONGS[k]; assert.ok(s, k); for (const sc of [s.day, s.dark]) { assert.ok(sc.length >= 7, k); for (const r of s.roots) assert.ok(sc[r] > 0, k); assert.deepEqual([...sc].sort((a, b) => a - b), sc); } } });
