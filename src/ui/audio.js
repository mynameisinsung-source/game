// 파일 없이 소리를 합성한다
let ac, master, noise, musicGain; export const vol = { sfx: 0.7, music: 0.45 };
export function startAudio() {
  if (ac) { ac.resume?.(); return; }
  try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch { return; }
  master = ac.createGain(); master.connect(ac.destination); musicGain = ac.createGain(); musicGain.connect(ac.destination); setVolume();
  const b = ac.createBuffer(1, ac.sampleRate, ac.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; noise = b; music();
}
export function setVolume() { if (!ac) return; master.gain.value = vol.sfx; musicGain.gain.value = vol.music * 0.5; }
function tone(f, t, g = 0.2, type = 'sine', f2 = f, at = 0, out = master) { const o = ac.createOscillator(), a = ac.createGain(), s = ac.currentTime + at; o.type = type; o.frequency.setValueAtTime(f, s); o.frequency.exponentialRampToValueAtTime(Math.max(20, f2), s + t); a.gain.setValueAtTime(0.0001, s); a.gain.linearRampToValueAtTime(g, s + Math.min(0.02, t * 0.2)); a.gain.exponentialRampToValueAtTime(0.0001, s + t); o.connect(a).connect(out); o.start(s); o.stop(s + t + 0.02); }
function hiss(t, g, f, q = 1, type = 'bandpass', f2 = f) { const n = ac.createBufferSource(), a = ac.createGain(), l = ac.createBiquadFilter(), s = ac.currentTime; n.buffer = noise; l.type = type; l.Q.value = q; l.frequency.setValueAtTime(f, s); l.frequency.exponentialRampToValueAtTime(f2, s + t); a.gain.setValueAtTime(g, s); a.gain.exponentialRampToValueAtTime(0.0001, s + t); n.connect(l).connect(a).connect(master); n.start(s, Math.random() * 0.5); n.stop(s + t); }
const S = {
  dig: () => hiss(0.09, 0.35, 500 + Math.random() * 300, 1), breaks: () => { hiss(0.16, 0.5, 700, 0.8, 'bandpass', 250); }, place: () => { hiss(0.07, 0.4, 380, 1.4); tone(150, 0.07, 0.2, 'triangle', 90); },
  machine: () => { tone(420, 0.09, 0.12, 'square', 300); tone(880, 0.16, 0.08, 'triangle', 860, 0.04); }, step: () => hiss(0.05, 0.08, 320 + Math.random() * 200, 0.7),
  pick: () => tone(620 + Math.random() * 120, 0.09, 0.1, 'triangle', 980), craft: () => { tone(330, 0.08, 0.14, 'square', 330); tone(495, 0.1, 0.12, 'square', 495, 0.07); tone(660, 0.16, 0.12, 'triangle', 660, 0.14); },
  swing: () => hiss(0.14, 0.18, 1300, 1.2, 'bandpass', 420), hit: () => { hiss(0.1, 0.5, 1900, 2); tone(210, 0.12, 0.3, 'square', 80); }, hurt: () => { tone(240, 0.2, 0.3, 'sawtooth', 90); hiss(0.1, 0.3, 600); },
  die: () => { tone(300, 0.5, 0.2, 'sawtooth', 40); hiss(0.5, 0.3, 1500, 0.8, 'bandpass', 200); }, shoot: () => { hiss(0.2, 0.4, 2400, 0.6, 'bandpass', 500); tone(170, 0.12, 0.25, 'square', 70); },
  boom: () => { hiss(0.7, 0.9, 260, 0.6, 'lowpass', 50); tone(75, 0.6, 0.6, 'sine', 28); }, eat: () => { hiss(0.06, 0.3, 900); setTimeout(() => hiss(0.06, 0.3, 1100), 110); }, coin: () => { tone(1180, 0.08, 0.1, 'square'); tone(1570, 0.22, 0.1, 'square', 1570, 0.07); },
  level: () => [392, 494, 587, 784].forEach((f, i) => tone(f, 0.4, 0.16, 'triangle', f, i * 0.09)), quest: () => [523, 659, 784].forEach((f, i) => tone(f, 0.5, 0.13, 'triangle', f, i * 0.13)), click: () => tone(700, 0.04, 0.07, 'square', 520),
  stick: () => { tone(1250, 0.05, 0.2, 'triangle', 900); hiss(0.03, 0.25, 2100, 3); },
  hammer: () => { tone(620, 0.35, 0.22, 'triangle', 540); hiss(0.05, 0.4, 2600, 2); },
  ring: () => { for (const [f, g] of [[196, 0.4], [523, 0.2], [831, 0.12], [1245, 0.07]]) tone(f, 1.8, g, 'sine', f * 0.995); }, jump: () => tone(180, 0.1, 0.07, 'triangle', 300), beep: () => { tone(980, 0.07, 0.08, 'square', 1200); tone(1300, 0.09, 0.08, 'square', 1500, 0.08); }, bad: () => tone(160, 0.14, 0.14, 'square', 120), splash: () => hiss(0.35, 0.3, 900, 0.6, 'bandpass', 300),
};
const last = {};
export function sfx(name, dist = 0) { if (!ac || !S[name] || dist > 24) return; const t = performance.now(); if (t - (last[name] || 0) < 40) return; last[name] = t; const g = master.gain.value; if (dist > 3) { master.gain.setValueAtTime(vol.sfx * Math.max(0.05, 1 - dist / 24), ac.currentTime); S[name](); master.gain.setValueAtTime(vol.sfx, ac.currentTime + 0.12); } else S[name](); void g; }
// 오르골 같은 배경음악: 다섯 음으로 천천히 이어진다
// 종틀의 두 소리: 0은 기준음, 1은 어긋난 음
export function note(kind, g) { if (ac) tone(kind ? 494 : 523, 0.5, g, 'sine', kind ? 490 : 522); }
export const mood = { quiet: false, night: 0, boss: false, region: 'mul', healed: false, deep: false };
// 지역마다 음계, 빠르기, 악기가 다르다. 넷째 마디마다 딸깍의 자장가 가락(LULL)이 그 지역의 음계로 돌아온다
const C5 = [262, 294, 330, 392, 440, 523, 587, 659], LULL = [4, 3, 2, 3, 1, null, 0, null];
export const SONGS = {
  mul: { day: C5, dark: [220, 262, 294, 330, 392, 440, 523, 587], gap: 0.62, fill: 0.62, voice: 'box', roots: [0, 3, 4, 2] },
  baram: { day: [294, 330, 370, 440, 494, 587, 659, 740], dark: [247, 294, 330, 370, 440, 494, 587, 659], gap: 0.44, fill: 0.7, voice: 'pipe', roots: [0, 4, 1, 3] },
  soe: { day: [220, 247, 262, 330, 349, 440, 494, 523], dark: [220, 247, 262, 330, 349, 440, 494, 523], gap: 0.78, fill: 0.45, voice: 'iron', roots: [0, 0, 4, 1] },
  noon: { day: [294, 330, 349, 440, 466, 587, 659, 698], dark: [294, 330, 349, 440, 466, 587, 659, 698], gap: 0.5, fill: 0.6, voice: 'pluck', roots: [0, 3, 4, 1], beat: 3, tick: true },
  salt: { day: [262, 294, 392, 440, 523, 587, 784, 880], dark: [262, 294, 392, 440, 523, 587, 784, 880], gap: 1.05, fill: 0.3, voice: 'glass', roots: [0, 2, 0, 3] },
  axle: { day: [196, 233, 262, 294, 349, 392, 466, 523], dark: [196, 233, 262, 294, 349, 392, 466, 523], gap: 0.9, fill: 0.36, voice: 'iron', roots: [0, 0, 3, 1] },
};
const VOICE = {
  box: (f, t) => { tone(f * 2, 1.6, 0.1, 'sine', f * 2, t, musicGain); tone(f * 6, 0.3, 0.012, 'sine', f * 6, t, musicGain); },
  pipe: (f, t) => { tone(f * 2, 0.75, 0.06, 'triangle', f * 2.012, t, musicGain); tone(f * 2, 0.9, 0.035, 'sine', f * 1.994, t + 0.03, musicGain); tone(f * 4, 0.4, 0.012, 'sine', f * 4, t, musicGain); },
  iron: (f, t) => { tone(f, 2.4, 0.1, 'sine', f * 0.998, t, musicGain); tone(f * 2.76, 1.2, 0.028, 'sine', f * 2.75, t, musicGain); tone(f * 5.4, 0.5, 0.01, 'sine', f * 5.4, t, musicGain); },
  pluck: (f, t) => { tone(f * 2, 0.42, 0.1, 'triangle', f * 2, t, musicGain); tone(f * 4, 0.16, 0.025, 'square', f * 4, t, musicGain); },
  glass: (f, t) => { tone(f * 2, 3.4, 0.07, 'sine', f * 2, t, musicGain); tone(f * 4.02, 2.2, 0.018, 'sine', f * 4.02, t, musicGain); },
};
function music() {
  let bar = 0;
  const play = () => { if (document.hidden || mood.quiet && !mood.boss) { setTimeout(play, 1500); return; }
    const S0 = SONGS[mood.region] || SONGS.mul, sc = mood.healed ? S0.day : mood.night > 0.5 || mood.boss ? S0.dark : S0.day, n = S0.beat ? S0.beat * 3 : 8, gap = mood.boss ? 0.24 : S0.gap, root = sc[S0.roots[bar % 4]] / 2, v = VOICE[S0.voice], lull = !mood.boss && bar % 4 === 3;
    tone(root, gap * (n - 1), 0.12, 'sine', root, 0, musicGain); tone(root * 1.5, gap * (n - 1), 0.05, 'triangle', root * 1.5, 0, musicGain); if (mood.region === 'axle') tone(root / 2, gap * n, 0.12, 'sine', root / 2, 0, musicGain); let i = (Math.random() * sc.length) | 0;
    for (let k = 0; k < n; k++) {
      if (mood.boss) tone(root / 2, 0.2, 0.2, 'sawtooth', root / 2, k * gap, musicGain);
      if (S0.tick && !mood.boss) tone(k % 3 ? 1900 : 1400, 0.03, k % 3 ? 0.02 : 0.035, 'triangle', 1100, k * gap, musicGain);
      if (lull) { const q = LULL[k % 8]; if (q !== null && k < 8) v(sc[q], k * gap); } else if (Math.random() < (S0.beat && k % 3 === 0 ? 0.9 : S0.fill)) { i = Math.max(0, Math.min(sc.length - 1, i + ((Math.random() * 5) | 0) - 2)); v(sc[i], k * gap); }
    }
    bar++; setTimeout(play, gap * n * 1000); };
  play();
}
// ---- 주변 소리: 바람과 물은 잡음 하나를 걸러 내고, 새와 벌레와 쇳소리는 가끔 하나씩
const AIR = { mul: [420, 0.035], baram: [620, 0.13], soe: [170, 0.1], noon: [240, 0.03], salt: [900, 0.02], axle: [110, 0.12] };
let air, airT = 0, oneT = 4;
export function ambience(dt) {
  if (!ac) return; if (!air) { const n = ac.createBufferSource(), l = ac.createBiquadFilter(), a = ac.createGain(); n.buffer = noise; n.loop = true; l.type = 'lowpass'; l.Q.value = 0.8; a.gain.value = 0; n.connect(l).connect(a).connect(master); n.start(); air = { l, a }; }
  airT += dt; const [f, g] = AIR[mood.region] || AIR.mul, gust = 0.65 + 0.35 * Math.sin(airT * 0.7) * Math.sin(airT * 0.23 + 1), q = mood.quiet ? 0.25 : 1, now = ac.currentTime;
  air.a.gain.setTargetAtTime(document.hidden ? 0 : g * gust * q * (mood.deep ? 0.4 : 1), now, 0.6); air.l.frequency.setTargetAtTime(f * (0.7 + gust * 0.5) * (mood.deep ? 0.4 : 1), now, 0.6);
  if ((oneT -= dt) > 0 || mood.quiet || document.hidden) return; oneT = 3 + Math.random() * 7; const R = mood.region, r = Math.random();
  if (mood.deep) { if (r < 0.5) tone(1500 + r * 900, 0.12, 0.035, 'sine', 700); return; } // 물방울
  if (R === 'mul' && mood.night < 0.5) for (let k = 0, m = 2 + (r * 4 | 0); k < m; k++) tone(2300 + r * 900 + (k & 1) * 300, 0.09, 0.022, 'sine', 2900 + r * 700, k * 0.13);
  else if (R === 'mul') for (let k = 0; k < 5; k++) tone(4100, 0.04, 0.012, 'triangle', 4000, k * 0.07);
  else if (R === 'baram') { if (r < 0.5) hiss(1.6, 0.07, 500, 0.8, 'bandpass', 1300); else for (let k = 0; k < 3; k++) tone(1250 - k * 130, 0.22, 0.016, 'sine', 1050 - k * 130, k * 0.26); }
  else if (R === 'soe') { tone(180 + r * 160, 1.4, 0.05, 'sine', 170 + r * 150); tone((180 + r * 160) * 2.76, 0.6, 0.02, 'sine', 480); if (r > 0.6) hiss(0.5, 0.05, 1400, 3, 'bandpass', 700); }
  else if (R === 'noon') { if (r < 0.4) { tone(196, 1.8, 0.035, 'sine', 195); tone(392, 1.2, 0.015, 'sine', 391); } else hiss(0.9, 0.03, 2200, 1, 'bandpass', 900); }
  else if (R === 'axle') { tone(58 + r * 20, 2.4, 0.1, 'sine', 44); if (r < 0.4) tone(330, 0.5, 0.02, 'triangle', 240, 0.3); }
}
