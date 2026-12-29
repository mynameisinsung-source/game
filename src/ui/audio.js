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
export const mood = { quiet: false, night: 0, boss: false };
function music() {
  const day = [262, 294, 330, 392, 440, 523, 587, 659], dark = [220, 262, 294, 330, 392, 440, 523]; let bar = 0;
  const play = () => { if (document.hidden || mood.quiet && !mood.boss) { setTimeout(play, 1500); return; }
    const sc = mood.night > 0.5 || mood.boss ? dark : day, root = sc[[0, 3, 4, 2][bar % 4] % sc.length] / 2, gap = mood.boss ? 0.24 : 0.62;
    tone(root, gap * 7, 0.12, 'sine', root, 0, musicGain); tone(root * 1.5, gap * 7, 0.05, 'triangle', root * 1.5, 0, musicGain); let i = (Math.random() * sc.length) | 0;
    for (let k = 0; k < 8; k++) { if (mood.boss) tone(root / 2, 0.2, 0.2, 'sawtooth', root / 2, k * gap, musicGain); if (Math.random() < 0.62) { i = Math.max(0, Math.min(sc.length - 1, i + ((Math.random() * 5) | 0) - 2)); tone(sc[i] * 2, 1.6, 0.1, 'sine', sc[i] * 2, k * gap, musicGain); tone(sc[i] * 6, 0.3, 0.012, 'sine', sc[i] * 6, k * gap, musicGain); } }
    bar++; setTimeout(play, gap * 8000); };
  play();
}
