// 키보드·마우스·터치 입력을 하나의 상태로 모은다
export class Input {
  constructor(canvas) {
    Object.assign(this, { f: 0, s: 0, jump: false, sprint: false, sneak: false, fire: false, fireNew: false, use: false, useNew: false, dx: 0, dy: 0, auto: false, keys: {}, sens: 1, on: () => {}, active: false, locked: false, noLock: false });
    this.cv = canvas; this.touch = matchMedia('(pointer: coarse)').matches; if (this.touch) document.body.classList.add('touch'); this.auto = this.touch; this.keyboard(); this.mouse(); this.touchy();
  }
  keyboard() {
    addEventListener('keydown', e => {
      if (e.target.matches?.('input')) return; if (['Space', 'Tab', 'ArrowUp', 'ArrowDown'].includes(e.code) || (this.active && e.ctrlKey && 'KeyS KeyD KeyW'.includes(e.code))) e.preventDefault(); if (e.repeat) return; this.keys[e.code] = true;
      if (/^(Key[WASD]|Arrow\w+)$/.test(e.code)) { const t = performance.now(); if (this.tapK === e.code && t - this.tapT < 240) { this.on('dash'); this.tapK = null; } else { this.tapK = e.code; this.tapT = t; } } if (e.code === 'AltLeft') { e.preventDefault(); this.on('dash'); }
      const m = { KeyE: 'bag', KeyI: 'bag', KeyV: 'cam', F5: 'cam', KeyR: 'rot', KeyQ: 'drop', KeyF: 'ring', Escape: 'esc', KeyJ: 'journal', KeyC: 'stats', KeyM: 'menu', KeyG: 'use', Enter: 'next', Space: 'next' }[e.code]; if (e.code === 'F5') e.preventDefault(); if (m === 'use') { this.useNew = this.use = true; } else if (m) this.on(m, e); if (/^Digit[1-9]$/.test(e.code)) this.on('slot', +e.code[5] - 1);
    });
    addEventListener('keyup', e => { this.keys[e.code] = false; if (e.code === 'KeyG') this.use = false; }); addEventListener('blur', () => { this.keys = {}; this.fire = this.use = false; });
  }
  lock() { if (this.touch || this.noLock) return; try { const p = this.cv.requestPointerLock?.(); p?.catch?.(() => this.fallback()); if (!this.cv.requestPointerLock) this.fallback(); } catch { this.fallback(); } }
  fallback() { if (this.noLock || this.locked) return; this.noLock = true; this.on('nolock'); }
  mouse() {
    document.addEventListener('pointerlockchange', () => { const was = this.locked; this.locked = document.pointerLockElement === this.cv; if (was && !this.locked) { this.fire = this.use = false; this.on('unlock'); } }); document.addEventListener('pointerlockerror', () => this.fallback());
    this.cv.addEventListener('mousedown', e => { if (this.touch && e.sourceCapabilities?.firesTouchEvents) return; this.on('wake'); if (!this.active) return; if (!this.locked && !this.noLock) { this.lock(); return; } if (e.button === 0) { this.fire = this.fireNew = true; } else if (e.button === 2) { this.use = this.useNew = true; } });
    addEventListener('mouseup', e => { if (e.button === 0) this.fire = false; if (e.button === 2) this.use = false; }); addEventListener('contextmenu', e => e.preventDefault());
    addEventListener('mousemove', e => { if (!this.active || (!this.locked && !this.noLock) || (this.touch && !this.locked)) return; if (!this.locked) { if (this.mx !== undefined) { this.dx += e.clientX - this.mx; this.dy += e.clientY - this.my; } this.mx = e.clientX; this.my = e.clientY; return; } if (Math.abs(e.movementX) > 300) return; this.dx += e.movementX; this.dy += e.movementY; });
    addEventListener('wheel', e => { if (this.active) this.on('wheel', Math.sign(e.deltaY)); }, { passive: true });
  }
  touchy() {
    const $ = id => document.getElementById(id), st = $('stick'), knob = st.firstElementChild; let sid = null, lid = null, lx, ly, lt, moved, holdT;
    const go = t => { const r = st.getBoundingClientRect(), R = r.width / 2; let x = (t.clientX - r.left - R) / R, y = (t.clientY - r.top - R) / R; const l = Math.hypot(x, y); if (l > 1) { x /= l; y /= l; } knob.style.transform = `translate(${x * R * 0.6}px,${y * R * 0.6}px)`; this.ts = l < 0.18 ? 0 : x; this.tf = l < 0.18 ? 0 : -y; };
    st.addEventListener('touchstart', e => { e.preventDefault(); sid = e.changedTouches[0].identifier; go(e.changedTouches[0]); }, { passive: false });
    this.cv.addEventListener('touchstart', e => { e.preventDefault(); this.on('wake'); if (!this.touch) { this.touch = this.auto = true; document.body.classList.add('touch'); this.on('touchmode'); } const t = e.changedTouches[0]; if (lid !== null) return; lid = t.identifier; lx = t.clientX; ly = t.clientY; lt = performance.now(); moved = 0; clearTimeout(holdT); holdT = setTimeout(() => { if (lid !== null && moved < 12) { this.fire = this.fireNew = true; this.tapFire = true; } }, 320); }, { passive: false });
    addEventListener('touchmove', e => { for (const t of e.changedTouches) { if (t.identifier === sid) go(t); else if (t.identifier === lid) { const x = t.clientX - lx, y = t.clientY - ly; moved += Math.abs(x) + Math.abs(y); lx = t.clientX; ly = t.clientY; this.dx += x * 2.6; this.dy += y * 2.6; } } }, { passive: true });
    const end = e => { for (const t of e.changedTouches) { if (t.identifier === sid) { sid = null; this.ts = this.tf = 0; knob.style.transform = ''; } if (t.identifier === lid) { lid = null; clearTimeout(holdT); if (this.tapFire) { this.fire = this.tapFire = false; } else if (moved < 12 && performance.now() - lt < 300 && this.active) { this.useNew = true; } } } }; addEventListener('touchend', end); addEventListener('touchcancel', end);
    const hold = (id, a, b) => { $(id).addEventListener('touchstart', e => { e.preventDefault(); $(id).classList.add('on'); a(); }, { passive: false }); for (const v of ['touchend', 'touchcancel']) $(id).addEventListener(v, () => { $(id).classList.remove('on'); b?.(); }); };
    hold('t-hit', () => { this.fire = this.fireNew = true; }, () => { this.fire = false; }); hold('t-use', () => { this.use = this.useNew = true; }, () => { this.use = false; }); hold('t-jump', () => { this.tj = true; }, () => { this.tj = false; }); hold('t-dash', () => this.on('dash')); hold('t-ring', () => this.on('ring')); hold('t-rot', () => this.on('rot'));
    $('t-run').addEventListener('touchstart', e => { e.preventDefault(); this.trun = !this.trun; }, { passive: false }); this.runBtn = $('t-run');
  }
  poll() {
    const k = this.keys, a = this.active; this.f = a ? (k.KeyW || k.ArrowUp ? 1 : 0) - (k.KeyS || k.ArrowDown ? 1 : 0) + (this.tf || 0) : 0; this.s = a ? (k.KeyD || k.ArrowRight ? 1 : 0) - (k.KeyA || k.ArrowLeft ? 1 : 0) + (this.ts || 0) : 0;
    if (a && this.noLock && !this.touch && this.mx !== undefined) { const u = this.mx / innerWidth - 0.5, v = this.my / innerHeight - 0.5, z = q => Math.sign(q) * Math.max(0, Math.abs(q) - 0.36) * 100; this.dx += z(u); this.dy += z(v); } // 마우스를 잠글 수 없으면 가장자리에서 계속 돈다
    this.jump = a && !!(k.Space || this.tj); this.sprint = !!(k.ShiftLeft || k.ShiftRight || this.trun); this.sneak = !!(k.ControlLeft || k.KeyX); this.runBtn.classList.toggle('on', !!this.trun); if (!a) { this.fire = this.use = this.fireNew = this.useNew = false; this.dx = this.dy = 0; } return this;
  }
  clear() { this.fireNew = this.useNew = false; this.dx = this.dy = 0; }
}
